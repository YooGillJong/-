#pragma once

#include "core/Scene.h"
#include "platform/Window.h"
#include "render/dx11/Dx11Renderer.h"
#include <filesystem>

namespace renderlab {

struct Options {
    bool warp = false;
    bool smokeTest = false;
    bool requireDebug = false;
#ifdef RENDERLAB_DEBUG
    bool debug = true;
#else
    bool debug = false;
#endif
    bool ui = true;
    unsigned frames = 0;
    SceneKind scene = SceneKind::Showcase;
    std::filesystem::path capture;
};

class Application {
public:
    Application(HINSTANCE instance, int showCommand, Options options);
    int run();

private:
    void handleInput(float dt);
    void loadScene(SceneKind kind);
    void smokeStep(unsigned frame);

    Options options_;
    Window window_;
    dx11::Dx11Renderer renderer_;
    Camera camera_;
    Scene scene_;
    bool vsync_ = true;
    bool showUi_ = true;
    bool showHelp_ = false;
    bool screenshot_ = false;
    std::wstring notification_;
    float notificationSeconds_ = 0;
};
} // namespace renderlab
