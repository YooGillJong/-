#pragma once

#include "core/Types.h"
#include <d2d1.h>
#include <dwrite.h>
#include <dxgi.h>
#include <wrl/client.h>
#include <string>

namespace renderlab::dx11 {

struct OverlayData {
    SceneKind scene = SceneKind::Showcase;
    const Entity* selected = nullptr;
    DirectX::XMFLOAT3 camera{};
    std::wstring adapter;
    std::wstring notification;
    double frameMs = 0;
    unsigned drawCalls = 0;
    unsigned triangles = 0;
    bool wireframe = false;
    bool vsync = true;
    bool animate = true;
    bool debugLayer = false;
    bool help = false;
};

// An SDK-only diagnostics UI. Can be replaced by an ImGui editor later.
class Overlay {
public:
    void initialize();
    void attach(IDXGISurface* surface);
    void detach() noexcept;
    void draw(const OverlayData& data);

private:
    void text(const std::wstring& value, float x, float y, float width, float size,
              D2D1_COLOR_F color, bool bold = false);
    void box(float x, float y, float width, float height, D2D1_COLOR_F color);
    Microsoft::WRL::ComPtr<ID2D1Factory> factory_;
    Microsoft::WRL::ComPtr<IDWriteFactory> writeFactory_;
    Microsoft::WRL::ComPtr<IDWriteTextFormat> normal_, small_, heading_, title_;
    Microsoft::WRL::ComPtr<ID2D1RenderTarget> target_;
    Microsoft::WRL::ComPtr<ID2D1SolidColorBrush> brush_;
};
} // namespace renderlab::dx11
