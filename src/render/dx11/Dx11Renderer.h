#pragma once

#include "render/dx11/Overlay.h"
#include "render/dx11/ResourceManager.h"
#include <d3d11sdklayers.h>
#include <dxgi1_2.h>

namespace renderlab::dx11 {

struct RenderStats { unsigned drawCalls = 0; unsigned triangles = 0; };

class Dx11Renderer {
public:
    Dx11Renderer(HWND window, UINT width, UINT height, bool warp, bool requestDebug);
    ~Dx11Renderer();
    Dx11Renderer(const Dx11Renderer&) = delete;
    Dx11Renderer& operator=(const Dx11Renderer&) = delete;

    void upload(MeshId id, const MeshData& mesh) { resources_.upload(id, mesh); }
    void resize(UINT width, UINT height);
    RenderStats render(const FrameData& frame);
    void drawOverlay(const OverlayData& data) { overlay_.draw(data); }
    void present(bool vsync);
    void capture(const std::filesystem::path& file);
    void reloadShaders() { resources_.reloadShaders(); }
    bool collectDebugMessages(); // returns true for ERROR or CORRUPTION
    [[nodiscard]] UINT width() const noexcept { return width_; }
    [[nodiscard]] UINT height() const noexcept { return height_; }
    [[nodiscard]] bool debugLayer() const noexcept { return debugLayer_; }
    [[nodiscard]] const std::wstring& adapterName() const noexcept { return adapterName_; }
    bool wireframe = false;

private:
    void createTargets();
    void releaseTargets();

    HWND window_{};
    UINT width_ = 0, height_ = 0;
    bool debugLayer_ = false;
    bool hadDebugError_ = false;
    std::wstring adapterName_;
    ComPtr<ID3D11Device> device_;
    ComPtr<ID3D11DeviceContext> context_;
    ComPtr<IDXGISwapChain1> swapChain_;
    ComPtr<ID3D11RenderTargetView> renderTarget_;
    ComPtr<ID3D11DepthStencilView> depthTarget_;
    ComPtr<ID3D11Buffer> frameConstants_, objectConstants_;
    ComPtr<ID3D11RasterizerState> solidState_, wireState_;
    ComPtr<ID3D11DepthStencilState> depthState_;
    ComPtr<ID3D11InfoQueue> infoQueue_;
    ResourceManager resources_;
    Overlay overlay_;
};
} // namespace renderlab::dx11
