#include "render/dx11/Overlay.h"
#include "platform/Diagnostics.h"

#include <iomanip>
#include <sstream>

namespace renderlab::dx11 {
namespace {
const auto White = D2D1::ColorF(0.91f, 0.94f, 0.98f);
const auto Muted = D2D1::ColorF(0.51f, 0.60f, 0.70f);
const auto Accent = D2D1::ColorF(0.30f, 0.87f, 0.77f);
const auto Panel = D2D1::ColorF(0.035f, 0.052f, 0.078f, 0.94f);
std::wstring number(float value) {
    std::wostringstream s;
    s << std::fixed << std::setprecision(2) << value;
    return s.str();
}
std::wstring vectorText(const DirectX::XMFLOAT3& p) {
    return number(p.x) + L"    " + number(p.y) + L"    " + number(p.z);
}
}

void Overlay::initialize() {
    check(D2D1CreateFactory(D2D1_FACTORY_TYPE_SINGLE_THREADED, factory_.GetAddressOf()), "Create Direct2D factory");
    check(DWriteCreateFactory(DWRITE_FACTORY_TYPE_SHARED, __uuidof(IDWriteFactory), reinterpret_cast<IUnknown**>(writeFactory_.GetAddressOf())), "Create DirectWrite factory");
    const auto format = [this](float size, DWRITE_FONT_WEIGHT weight, IDWriteTextFormat** output) {
        check(writeFactory_->CreateTextFormat(L"Segoe UI", nullptr, weight, DWRITE_FONT_STYLE_NORMAL,
            DWRITE_FONT_STRETCH_NORMAL, size, L"en-us", output), "Create UI text format");
        (*output)->SetWordWrapping(DWRITE_WORD_WRAPPING_NO_WRAP);
    };
    format(13, DWRITE_FONT_WEIGHT_NORMAL, &normal_);
    format(11, DWRITE_FONT_WEIGHT_NORMAL, &small_);
    format(13, DWRITE_FONT_WEIGHT_SEMI_BOLD, &heading_);
    format(24, DWRITE_FONT_WEIGHT_SEMI_BOLD, &title_);
}

void Overlay::attach(IDXGISurface* surface) {
    const auto properties = D2D1::RenderTargetProperties(D2D1_RENDER_TARGET_TYPE_DEFAULT,
        D2D1::PixelFormat(DXGI_FORMAT_UNKNOWN, D2D1_ALPHA_MODE_IGNORE), 96, 96);
    check(factory_->CreateDxgiSurfaceRenderTarget(surface, &properties, &target_), "Create UI surface");
    check(target_->CreateSolidColorBrush(White, &brush_), "Create UI brush");
    target_->SetTextAntialiasMode(D2D1_TEXT_ANTIALIAS_MODE_GRAYSCALE);
}

void Overlay::detach() noexcept { brush_.Reset(); target_.Reset(); }

void Overlay::text(const std::wstring& value, float x, float y, float width, float size, D2D1_COLOR_F color, bool bold) {
    brush_->SetColor(color);
    auto* format = size >= 20 ? title_.Get() : size <= 11 ? small_.Get() : bold ? heading_.Get() : normal_.Get();
    target_->DrawText(value.c_str(), static_cast<UINT32>(value.size()), format,
        D2D1::RectF(x, y, x + width, y + size * 1.8f), brush_.Get(), D2D1_DRAW_TEXT_OPTIONS_CLIP);
}

void Overlay::box(float x, float y, float width, float height, D2D1_COLOR_F color) {
    brush_->SetColor(color);
    target_->FillRectangle(D2D1::RectF(x, y, x + width, y + height), brush_.Get());
}

void Overlay::draw(const OverlayData& data) {
    if (!target_) return;
    const auto size = target_->GetSize();
    const float w = size.width, h = size.height;
    target_->BeginDraw();
    box(0, 0, w, 68, Panel);
    box(22, 18, 4, 32, Accent);
    text(L"RenderLab", 38, 11, 200, 24, White);
    text(L"DIRECT3D 11  /  RENDERING ENGINE", 39, 43, 350, 11, Muted);
    text(data.adapter, w - 415, 16, 390, 13, White);
    text(data.debugLayer ? L"FEATURE LEVEL 11.0+   /   DEBUG LAYER ACTIVE" : L"FEATURE LEVEL 11.0+   /   DEBUG LAYER UNAVAILABLE",
        w - 415, 39, 390, 11, data.debugLayer ? Accent : Muted);

    box(22, 92, 236, 93, Panel);
    text(data.scene == SceneKind::Triangle ? L"01  /  FIRST PIXELS" : L"02  /  MATERIAL STUDY", 38, 105, 210, 11, Accent);
    text(data.scene == SceneKind::Triangle ? L"Hello Triangle" : L"Light, form & space", 38, 125, 215, 20, White);
    text(L"[1] Triangle     [2] 3D scene", 38, 161, 215, 11, Muted);

    if (w >= 1100) {
        const float x = w - 288;
        box(x, 92, 266, 350, Panel);
        box(x, 92, 266, 2, Accent);
        text(L"INSPECTOR", x + 18, 109, 220, 11, Accent);
        if (data.selected) {
            const auto& entity = *data.selected;
            text(std::wstring(entity.name.begin(), entity.name.end()), x + 18, 136, 235, 13, White, true);
            text(L"TRANSFORM   /   X          Y          Z", x + 18, 175, 230, 11, Muted);
            text(L"P  " + vectorText(entity.transform.position), x + 18, 197, 235, 13, White);
            text(L"R  " + vectorText(entity.transform.rotation), x + 18, 223, 235, 13, White);
            text(L"S  " + vectorText(entity.transform.scale), x + 18, 249, 235, 13, White);
            const auto& c = entity.material.albedo;
            box(x + 18, 294, 22, 22, D2D1::ColorF(c.x, c.y, c.z));
            text(L"Roughness  " + number(entity.material.roughness), x + 52, 295, 190, 13, White);
            text(entity.material.unlit ? L"UNLIT / VERTEX COLOR" : L"BLINN-PHONG / DIRECTIONAL LIGHT", x + 18, 332, 230, 11, Muted);
            text(L"[Tab] Select next    [+ / -] Height", x + 18, 392, 235, 11, Accent);
        }
        box(x, 458, 266, 115, Panel);
        text(L"CAMERA / FREE FLY", x + 18, 475, 230, 11, Accent);
        text(vectorText(data.camera), x + 18, 502, 230, 13, White);
        text(L"Hold RMB + WASD to explore", x + 18, 537, 230, 11, Muted);
    }

    if (data.help) {
        box(22, h - 323, 345, 240, Panel);
        text(L"KEYBOARD SHORTCUTS", 40, h - 304, 300, 11, Accent);
        text(L"RMB + mouse      Look around", 40, h - 275, 310, 13, White);
        text(L"W A S D / Q E       Move / down & up", 40, h - 249, 310, 13, White);
        text(L"Shift                      Move faster", 40, h - 223, 310, 13, White);
        text(L"F2 / V / Space       Wireframe / VSync / pause", 40, h - 197, 310, 13, White);
        text(L"R / F5                    Reset camera / reload HLSL", 40, h - 171, 310, 13, White);
        text(L"F9 / H / Esc           Screenshot / HUD / exit", 40, h - 145, 310, 13, White);
        text(L"1 / 2                       Triangle / material study", 40, h - 119, 310, 13, White);
    }
    if (!data.notification.empty()) {
        box(22, h - 80, 580, 30, Panel);
        text(data.notification, 34, h - 74, 558, 13, Accent);
    }

    box(0, h - 42, w, 42, Panel);
    std::wostringstream stats;
    stats << std::fixed << std::setprecision(1) << (data.frameMs > 0 ? 1000.0 / data.frameMs : 0)
          << L" FPS   /   " << data.frameMs << L" ms   /   " << data.drawCalls << L" draws   /   " << data.triangles << L" tris";
    text(stats.str(), 22, h - 30, 520, 13, White);
    const std::wstring modes = (data.wireframe ? L"WIRE" : L"SOLID") + std::wstring(data.vsync ? L"   VSYNC ON" : L"   VSYNC OFF")
        + (data.animate ? L"   PLAYING" : L"   PAUSED") + L"     [F1] Help";
    text(modes, w - 380, h - 29, 360, 11, Accent);
    check(target_->EndDraw(), "Draw diagnostics overlay");
}
} // namespace renderlab::dx11
