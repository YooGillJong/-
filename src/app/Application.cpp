#include "app/Application.h"
#include "core/Mesh.h"
#include "platform/Diagnostics.h"

#include <algorithm>
#include <chrono>
#include <cstdio>
#include <utility>

namespace renderlab {

Application::Application(HINSTANCE instance, int showCommand, Options options)
    : options_(std::move(options)),
      window_(instance, options_.smokeTest || options_.frames ? SW_SHOWNOACTIVATE : showCommand),
      renderer_(window_.handle(), window_.width(), window_.height(), options_.warp, options_.debug || options_.requireDebug),
      scene_(options_.scene), showUi_(options_.ui) {
    if (options_.requireDebug && !renderer_.debugLayer())
        throw std::runtime_error("--require-debug requested, but the Graphics Tools debug layer is not installed.");
    renderer_.upload(TriangleMesh, geometry::triangle());
    renderer_.upload(CubeMesh, geometry::cube());
    renderer_.upload(PlaneMesh, geometry::plane());
    renderer_.upload(SphereMesh, geometry::sphere());
    camera_.reset(options_.scene == SceneKind::Triangle);
    if (options_.smokeTest) vsync_ = false;
    log("Scene assets uploaded. Ready to render.");
}

void Application::loadScene(SceneKind kind) {
    scene_.load(kind);
    camera_.reset(kind == SceneKind::Triangle);
}

void Application::handleInput(float dt) {
    if (window_.pressed(VK_ESCAPE)) PostMessageW(window_.handle(), WM_CLOSE, 0, 0);
    if (window_.pressed('1')) loadScene(SceneKind::Triangle);
    if (window_.pressed('2')) loadScene(SceneKind::Showcase);
    if (window_.pressed('R')) camera_.reset(scene_.kind() == SceneKind::Triangle);
    if (window_.pressed(VK_F1)) showHelp_ = !showHelp_;
    if (window_.pressed(VK_F2)) renderer_.wireframe = !renderer_.wireframe;
    if (window_.pressed('V')) vsync_ = !vsync_;
    if (window_.pressed('H')) showUi_ = !showUi_;
    if (window_.pressed(VK_SPACE)) scene_.animate = !scene_.animate;
    if (window_.pressed(VK_TAB)) scene_.selectNext();
    if (window_.pressed(VK_OEM_PLUS) || window_.pressed(VK_ADD)) scene_.adjustSelectedHeight(0.1f);
    if (window_.pressed(VK_OEM_MINUS) || window_.pressed(VK_SUBTRACT)) scene_.adjustSelectedHeight(-0.1f);
    if (window_.pressed(VK_F9)) screenshot_ = true;
    if (window_.pressed(VK_F5)) {
        try {
            renderer_.reloadShaders();
            notification_ = L"HLSL reloaded successfully.";
        } catch (const std::exception& error) {
            log(error.what());
            notification_ = L"HLSL compile failed. Previous shaders retained; see RenderLab.log.";
        }
        notificationSeconds_ = 5;
    }
    if (window_.looking()) {
        const auto [dx, dy] = window_.mouseDelta();
        camera_.look(dx, dy);
        const float right = static_cast<float>(window_.held('D')) - static_cast<float>(window_.held('A'));
        const float up = static_cast<float>(window_.held('E')) - static_cast<float>(window_.held('Q'));
        const float forward = static_cast<float>(window_.held('W')) - static_cast<float>(window_.held('S'));
        camera_.move(right, up, forward, dt, window_.held(VK_SHIFT));
    }
}

void Application::smokeStep(unsigned frame) {
    // Exercise actual ResizeBuffers, both scenes, pipeline states and shader reload.
    switch (frame) {
    case 1: window_.setClientSize(960, 640); break;
    case 3: loadScene(SceneKind::Triangle); break;
    case 5: loadScene(SceneKind::Showcase); renderer_.wireframe = true; break;
    case 7: renderer_.wireframe = false; renderer_.reloadShaders(); break;
    case 9:
        loadScene(options_.scene);
        scene_.animate = false;
        window_.setClientSize(1280, 800);
        break;
    default: break;
    }
}

int Application::run() {
    using Clock = std::chrono::steady_clock;
    auto previous = Clock::now();
    double averageMs = 16.67;
    unsigned rendered = 0;
    const unsigned frameLimit = options_.smokeTest ? 12u : options_.frames;
    bool debugError = false;
    while (window_.pump()) {
        const auto now = Clock::now();
        const double elapsed = std::chrono::duration<double>(now - previous).count();
        previous = now;
        // Render scripted validation even when its window is not the active window.
        if (window_.minimized() || (!window_.active() && frameLimit == 0)) {
            window_.finishInputFrame();
            MsgWaitForMultipleObjectsEx(0, nullptr, 100, QS_ALLINPUT, MWMO_INPUTAVAILABLE);
            previous = Clock::now();
            continue;
        }
        const float dt = options_.smokeTest ? 1.0f / 60.0f : static_cast<float>(std::clamp(elapsed, 0.0, 0.1));
        if (options_.smokeTest) smokeStep(rendered);
        handleInput(dt);
        renderer_.resize(window_.width(), window_.height());
        camera_.setAspect(static_cast<float>(renderer_.width()) / static_cast<float>(renderer_.height()));
        scene_.update(dt);
        notificationSeconds_ = std::max(0.0f, notificationSeconds_ - dt);
        const auto stats = renderer_.render(scene_.buildFrame(camera_));
        averageMs = averageMs * 0.92 + elapsed * 1000.0 * 0.08;
        if (showUi_) {
            dx11::OverlayData ui;
            ui.scene = scene_.kind();
            ui.selected = scene_.selected();
            ui.camera = camera_.position();
            ui.adapter = renderer_.adapterName();
            ui.notification = notificationSeconds_ > 0 ? notification_ : L"";
            ui.frameMs = averageMs;
            ui.drawCalls = stats.drawCalls;
            ui.triangles = stats.triangles;
            ui.wireframe = renderer_.wireframe;
            ui.vsync = vsync_;
            ui.animate = scene_.animate;
            ui.debugLayer = renderer_.debugLayer();
            ui.help = showHelp_;
            renderer_.drawOverlay(ui);
        }
        const bool lastFrame = frameLimit != 0 && rendered + 1 >= frameLimit;
        // Capture before Present: flip-model presentation can rotate the back buffers.
        if (lastFrame && !options_.capture.empty()) renderer_.capture(options_.capture);
        if (screenshot_) {
            const auto filename = L"capture-" + std::to_wstring(GetTickCount64()) + L".png";
            const auto path = executableDirectory() / L"captures" / filename;
            try {
                renderer_.capture(path);
                notification_ = L"PNG saved to the captures folder next to RenderLab.exe.";
            } catch (const std::exception& error) {
                log(error.what());
                notification_ = L"Screenshot failed; see RenderLab.log.";
            }
            notificationSeconds_ = 5;
            screenshot_ = false;
        }
        renderer_.present(vsync_);
        debugError = renderer_.collectDebugMessages() || debugError;
        ++rendered;
        window_.finishInputFrame();
        if (lastFrame) break;
    }
    debugError = renderer_.collectDebugMessages() || debugError;
    if (window_.quitCode() != 0) throw std::runtime_error("Window message processing failed. See RenderLab.log.");
    if (frameLimit != 0 && rendered < frameLimit) throw std::runtime_error("Validation ended before all requested frames were rendered.");
    if (debugError) throw std::runtime_error("D3D11 debug layer reported errors. See RenderLab.log.");
    log("PASS: " + std::to_string(rendered) + " frames; no D3D11 errors observed"
        + std::string(renderer_.debugLayer() ? " (debug layer active)." : " (debug layer unavailable/disabled)."));
    return 0;
}
} // namespace renderlab
