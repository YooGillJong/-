#include "render/dx11/Dx11Renderer.h"
#include "core/Scene.h"
#include "platform/Diagnostics.h"

#include <wincodec.h>
#include <cstring>
#include <cmath>
#include <limits>
#include <vector>

namespace renderlab::dx11 {
using namespace DirectX;
namespace {
struct alignas(16) FrameConstants {
    XMFLOAT4X4 viewProjection;
    XMFLOAT4 cameraPosition;
    XMFLOAT4 lightDirectionIntensity;
};
struct alignas(16) ObjectConstants {
    XMFLOAT4X4 world;
    XMFLOAT4X4 normalMatrix;
    XMFLOAT4 albedoRoughness;
    XMFLOAT4 flags;
};
static_assert(sizeof(FrameConstants) == 96);
static_assert(sizeof(ObjectConstants) == 160);

template<class T>
void createConstants(ID3D11Device* device, ComPtr<ID3D11Buffer>& buffer) {
    static_assert(sizeof(T) % 16 == 0);
    D3D11_BUFFER_DESC desc{};
    desc.ByteWidth = sizeof(T);
    desc.Usage = D3D11_USAGE_DYNAMIC;
    desc.BindFlags = D3D11_BIND_CONSTANT_BUFFER;
    desc.CPUAccessFlags = D3D11_CPU_ACCESS_WRITE;
    check(device->CreateBuffer(&desc, nullptr, &buffer), "Create constant buffer");
}
template<class T>
void updateConstants(ID3D11DeviceContext* context, ID3D11Buffer* buffer, const T& value) {
    D3D11_MAPPED_SUBRESOURCE mapped{};
    check(context->Map(buffer, 0, D3D11_MAP_WRITE_DISCARD, 0, &mapped), "Map constant buffer");
    std::memcpy(mapped.pData, &value, sizeof(T));
    context->Unmap(buffer, 0);
}
}

Dx11Renderer::Dx11Renderer(HWND window, UINT width, UINT height, bool warp, bool requestDebug)
    : window_(window), width_(width), height_(height) {
    const D3D_FEATURE_LEVEL levels[]{D3D_FEATURE_LEVEL_11_1, D3D_FEATURE_LEVEL_11_0};
    D3D_FEATURE_LEVEL actual{};
    UINT flags = D3D11_CREATE_DEVICE_BGRA_SUPPORT | (requestDebug ? D3D11_CREATE_DEVICE_DEBUG : 0);
    const auto create = [&](D3D_DRIVER_TYPE driver) {
        return D3D11CreateDevice(nullptr, driver, nullptr, flags, levels, static_cast<UINT>(std::size(levels)),
            D3D11_SDK_VERSION, device_.ReleaseAndGetAddressOf(), &actual, context_.ReleaseAndGetAddressOf());
    };
    auto driver = warp ? D3D_DRIVER_TYPE_WARP : D3D_DRIVER_TYPE_HARDWARE;
    HRESULT result = create(driver);
    if (result == DXGI_ERROR_SDK_COMPONENT_MISSING && requestDebug) {
        log("Graphics Tools debug layer is unavailable; retrying without it.");
        flags &= ~D3D11_CREATE_DEVICE_DEBUG;
        result = create(driver);
    }
    if (FAILED(result) && !warp) {
        log("Hardware device unavailable; retrying with WARP software rendering.");
        driver = D3D_DRIVER_TYPE_WARP;
        result = create(driver);
    }
    check(result, "D3D11CreateDevice (feature level 11.0 or newer required)");
    debugLayer_ = (flags & D3D11_CREATE_DEVICE_DEBUG) != 0;
    if (debugLayer_) check(device_.As(&infoQueue_), "Query debug info queue");
    log("Device created; feature level " + std::to_string(static_cast<unsigned>(actual))
        + (debugLayer_ ? "; debug layer ON." : "; debug layer OFF."));

    ComPtr<IDXGIDevice> dxgiDevice;
    ComPtr<IDXGIAdapter> adapter;
    ComPtr<IDXGIFactory2> factory;
    check(device_.As(&dxgiDevice), "Query DXGI device");
    check(dxgiDevice->GetAdapter(&adapter), "Get adapter");
    check(adapter->GetParent(IID_PPV_ARGS(&factory)), "Get DXGI factory");
    DXGI_ADAPTER_DESC adapterDescription{};
    check(adapter->GetDesc(&adapterDescription), "Get adapter description");
    adapterName_ = adapterDescription.Description;
    log("Adapter: " + utf8(adapterName_));

    DXGI_SWAP_CHAIN_DESC1 swap{};
    swap.Width = width_;
    swap.Height = height_;
    swap.Format = DXGI_FORMAT_B8G8R8A8_UNORM;
    swap.SampleDesc.Count = 1;
    swap.BufferUsage = DXGI_USAGE_RENDER_TARGET_OUTPUT;
    swap.BufferCount = 2;
    swap.SwapEffect = DXGI_SWAP_EFFECT_FLIP_DISCARD;
    swap.Scaling = DXGI_SCALING_STRETCH;
    swap.AlphaMode = DXGI_ALPHA_MODE_IGNORE;
    check(factory->CreateSwapChainForHwnd(device_.Get(), window_, &swap, nullptr, nullptr, &swapChain_), "Create flip-model swap chain");
    check(factory->MakeWindowAssociation(window_, DXGI_MWA_NO_ALT_ENTER), "Disable automatic exclusive fullscreen");

    createConstants<FrameConstants>(device_.Get(), frameConstants_);
    createConstants<ObjectConstants>(device_.Get(), objectConstants_);
    D3D11_RASTERIZER_DESC raster{};
    raster.FillMode = D3D11_FILL_SOLID;
    raster.CullMode = D3D11_CULL_BACK;
    raster.DepthClipEnable = TRUE;
    check(device_->CreateRasterizerState(&raster, &solidState_), "Create solid rasterizer state");
    raster.FillMode = D3D11_FILL_WIREFRAME;
    raster.CullMode = D3D11_CULL_NONE;
    check(device_->CreateRasterizerState(&raster, &wireState_), "Create wireframe rasterizer state");
    D3D11_DEPTH_STENCIL_DESC depth{};
    depth.DepthEnable = TRUE;
    depth.DepthWriteMask = D3D11_DEPTH_WRITE_MASK_ALL;
    depth.DepthFunc = D3D11_COMPARISON_LESS;
    check(device_->CreateDepthStencilState(&depth, &depthState_), "Create depth stencil state");

    resources_.initialize(device_.Get(), executableDirectory() / L"shaders");
    overlay_.initialize();
    createTargets();
}

Dx11Renderer::~Dx11Renderer() {
    if (context_) {
        context_->ClearState();
        context_->Flush();
    }
}

void Dx11Renderer::createTargets() {
    ComPtr<ID3D11Texture2D> backBuffer;
    check(swapChain_->GetBuffer(0, IID_PPV_ARGS(&backBuffer)), "Get swap chain back buffer");
    check(device_->CreateRenderTargetView(backBuffer.Get(), nullptr, &renderTarget_), "Create render target view");
    D3D11_TEXTURE2D_DESC depth{};
    depth.Width = width_;
    depth.Height = height_;
    depth.MipLevels = 1;
    depth.ArraySize = 1;
    depth.Format = DXGI_FORMAT_D24_UNORM_S8_UINT;
    depth.SampleDesc.Count = 1;
    depth.Usage = D3D11_USAGE_DEFAULT;
    depth.BindFlags = D3D11_BIND_DEPTH_STENCIL;
    ComPtr<ID3D11Texture2D> depthTexture;
    check(device_->CreateTexture2D(&depth, nullptr, &depthTexture), "Create depth texture");
    check(device_->CreateDepthStencilView(depthTexture.Get(), nullptr, &depthTarget_), "Create depth target view");
    ComPtr<IDXGISurface> surface;
    check(backBuffer.As(&surface), "Query UI surface");
    overlay_.attach(surface.Get());
}

void Dx11Renderer::releaseTargets() {
    context_->OMSetRenderTargets(0, nullptr, nullptr);
    overlay_.detach(); // Direct2D also owns references to the back buffer.
    renderTarget_.Reset();
    depthTarget_.Reset();
    context_->Flush();
}

void Dx11Renderer::resize(UINT width, UINT height) {
    if (width == 0 || height == 0 || (width == width_ && height == height_)) return;
    releaseTargets();
    check(swapChain_->ResizeBuffers(0, width, height, DXGI_FORMAT_UNKNOWN, 0), "Resize swap chain buffers");
    width_ = width;
    height_ = height;
    createTargets();
    log("Viewport resized to " + std::to_string(width_) + "x" + std::to_string(height_) + ".");
}

RenderStats Dx11Renderer::render(const FrameData& frame) {
    RenderStats stats;
    const float clear[]{0.065f, 0.085f, 0.12f, 1.0f};
    context_->ClearRenderTargetView(renderTarget_.Get(), clear);
    context_->ClearDepthStencilView(depthTarget_.Get(), D3D11_CLEAR_DEPTH | D3D11_CLEAR_STENCIL, 1, 0);
    // Flip-model Present and Direct2D can unbind/change state. Set all pass state each frame.
    context_->OMSetRenderTargets(1, renderTarget_.GetAddressOf(), depthTarget_.Get());
    context_->OMSetDepthStencilState(depthState_.Get(), 0);
    context_->OMSetBlendState(nullptr, nullptr, 0xFFFFFFFF);
    context_->RSSetState(wireframe ? wireState_.Get() : solidState_.Get());
    const D3D11_VIEWPORT viewport{0, 0, static_cast<float>(width_), static_cast<float>(height_), 0, 1};
    context_->RSSetViewports(1, &viewport);
    resources_.bindPipeline(context_.Get());
    const FrameConstants constants{frame.viewProjection,
        {frame.cameraPosition.x, frame.cameraPosition.y, frame.cameraPosition.z, 1},
        {frame.lightDirection.x, frame.lightDirection.y, frame.lightDirection.z, frame.lightIntensity}};
    updateConstants(context_.Get(), frameConstants_.Get(), constants);
    ID3D11Buffer* buffers[]{frameConstants_.Get(), objectConstants_.Get()};
    context_->VSSetConstantBuffers(0, 2, buffers);
    context_->PSSetConstantBuffers(0, 2, buffers);

    for (const auto& item : frame.draws) {
        ObjectConstants object{};
        object.world = item.world;
        XMVECTOR determinant;
        const auto inverse = XMMatrixInverse(&determinant, XMLoadFloat4x4(&item.world));
        if (std::abs(XMVectorGetX(determinant)) < 1e-8f) continue; // singular transform has no valid normals
        XMStoreFloat4x4(&object.normalMatrix, XMMatrixTranspose(inverse));
        const auto& material = item.material;
        object.albedoRoughness = {material.albedo.x, material.albedo.y, material.albedo.z, material.roughness};
        object.flags = {material.unlit ? 1.0f : 0.0f, item.mesh == PlaneMesh ? 1.0f : 0.0f, item.selected ? 1.0f : 0.0f, 0};
        updateConstants(context_.Get(), objectConstants_.Get(), object);
        const auto& mesh = resources_.mesh(item.mesh);
        const UINT stride = sizeof(Vertex), offset = 0;
        context_->IASetVertexBuffers(0, 1, mesh.vertexBuffer.GetAddressOf(), &stride, &offset);
        context_->IASetIndexBuffer(mesh.indexBuffer.Get(), DXGI_FORMAT_R32_UINT, 0);
        context_->DrawIndexed(mesh.indexCount, 0, 0);
        ++stats.drawCalls;
        stats.triangles += mesh.indexCount / 3;
    }
    // End the D3D pass before Direct2D or a staging copy consumes the surface.
    context_->OMSetRenderTargets(0, nullptr, nullptr);
    return stats;
}

void Dx11Renderer::present(bool vsync) {
    const HRESULT result = swapChain_->Present(vsync ? 1 : 0, 0);
    if (result == DXGI_ERROR_DEVICE_REMOVED || result == DXGI_ERROR_DEVICE_RESET) {
        check(device_->GetDeviceRemovedReason(), "Graphics device lost; restart RenderLab");
    }
    check(result, "Present");
}

bool Dx11Renderer::collectDebugMessages() {
    if (!infoQueue_) return hadDebugError_;
    const auto count = infoQueue_->GetNumStoredMessagesAllowedByRetrievalFilter();
    for (UINT64 i = 0; i < count; ++i) {
        SIZE_T size = 0;
        check(infoQueue_->GetMessage(i, nullptr, &size), "Get debug message size");
        std::vector<BYTE> bytes(size);
        auto* message = reinterpret_cast<D3D11_MESSAGE*>(bytes.data());
        check(infoQueue_->GetMessage(i, message, &size), "Get debug message");
        if (message->Severity <= D3D11_MESSAGE_SEVERITY_WARNING) {
            log(std::string("D3D11: ") + message->pDescription);
            if (message->Severity <= D3D11_MESSAGE_SEVERITY_ERROR) hadDebugError_ = true;
        }
    }
    infoQueue_->ClearStoredMessages();
    return hadDebugError_;
}

void Dx11Renderer::capture(const std::filesystem::path& file) {
    ComPtr<ID3D11Texture2D> source, staging;
    check(swapChain_->GetBuffer(0, IID_PPV_ARGS(&source)), "Get capture back buffer");
    D3D11_TEXTURE2D_DESC desc{};
    source->GetDesc(&desc);
    desc.Usage = D3D11_USAGE_STAGING;
    desc.BindFlags = 0;
    desc.CPUAccessFlags = D3D11_CPU_ACCESS_READ;
    desc.MiscFlags = 0;
    check(device_->CreateTexture2D(&desc, nullptr, &staging), "Create capture staging texture");
    context_->CopyResource(staging.Get(), source.Get());
    D3D11_MAPPED_SUBRESOURCE mapped{};
    check(context_->Map(staging.Get(), 0, D3D11_MAP_READ, 0, &mapped), "Read captured frame");
    // Copy once, then release the GPU mapping before any filesystem/codec operation can throw.
    std::vector<BYTE> pixels;
    try {
        pixels.resize(static_cast<std::size_t>(width_) * height_ * 4);
        for (UINT y = 0; y < height_; ++y)
            std::memcpy(pixels.data() + static_cast<std::size_t>(y) * width_ * 4,
                static_cast<const BYTE*>(mapped.pData) + static_cast<std::size_t>(y) * mapped.RowPitch,
                static_cast<std::size_t>(width_) * 4);
    } catch (...) { context_->Unmap(staging.Get(), 0); throw; }
    context_->Unmap(staging.Get(), 0);
    if (pixels.size() > std::numeric_limits<UINT>::max()) throw std::runtime_error("Screenshot is too large.");

    if (file.has_parent_path()) std::filesystem::create_directories(file.parent_path());
    ComPtr<IWICImagingFactory> factory;
    ComPtr<IWICStream> stream;
    ComPtr<IWICBitmapEncoder> encoder;
    ComPtr<IWICBitmapFrameEncode> frame;
    check(CoCreateInstance(CLSID_WICImagingFactory, nullptr, CLSCTX_INPROC_SERVER, IID_PPV_ARGS(&factory)), "Create PNG imaging factory");
    check(factory->CreateStream(&stream), "Create PNG stream");
    check(stream->InitializeFromFilename(file.c_str(), GENERIC_WRITE), "Open screenshot file");
    check(factory->CreateEncoder(GUID_ContainerFormatPng, nullptr, &encoder), "Create PNG encoder");
    check(encoder->Initialize(stream.Get(), WICBitmapEncoderNoCache), "Initialize PNG encoder");
    check(encoder->CreateNewFrame(&frame, nullptr), "Create PNG frame");
    check(frame->Initialize(nullptr), "Initialize PNG frame");
    check(frame->SetSize(width_, height_), "Set PNG dimensions");
    WICPixelFormatGUID format = GUID_WICPixelFormat32bppBGRA;
    check(frame->SetPixelFormat(&format), "Set PNG pixel format");
    if (!IsEqualGUID(format, GUID_WICPixelFormat32bppBGRA)) throw std::runtime_error("PNG encoder does not accept BGRA pixels.");
    // Direct2D alpha is ignored; make exported PNG fully opaque as well.
    for (std::size_t i = 3; i < pixels.size(); i += 4) pixels[i] = 255;
    check(frame->WritePixels(height_, width_ * 4, static_cast<UINT>(pixels.size()), pixels.data()), "Write PNG pixels");
    check(frame->Commit(), "Commit PNG frame");
    check(encoder->Commit(), "Commit PNG file");
    log("PNG capture saved.");
}
} // namespace renderlab::dx11
