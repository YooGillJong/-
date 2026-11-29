#pragma once
#include "Dx.h"
#include "Types.h"
#include "FreeCamera.h"
#include "Scene.h"
#include "ResourceCache.h"
#include "RenderTarget.h"
#include "ShadowMap.h"
#include "Visibility.h"
#include "GpuProfiler.h"
#include <dxgi.h>
#include <filesystem>
#include <memory>
namespace course {
struct Options {
    bool lighting=true,texture=true,normals=false,offscreen=true,shadows=true,culling=true,instancing=true;
    bool animate=false,wireframe=false;unsigned postMode=0;float exposure=1;
};
struct Stats {unsigned visible=0,culled=0,mainDraws=0,shadowDraws=0,instances=0;};
struct alignas(16) FrameConstants {DirectX::XMFLOAT4X4 viewProjection,lightViewProjection;DirectX::XMFLOAT4 lightDirectionAmbient,options;};
struct alignas(16) ObjectConstants {DirectX::XMFLOAT4X4 world,normal;DirectX::XMFLOAT4 tint;};
struct alignas(16) PostConstants {float mode=0,exposure=1,padding[2]{};};
static_assert(sizeof(FrameConstants)==160&&sizeof(ObjectConstants)==144&&sizeof(PostConstants)==16);
class Renderer {
public:
    Renderer(HWND window,unsigned lesson,bool warp,const std::filesystem::path& files);
    void resize(unsigned width,unsigned height);
    void render(const Camera& camera,const Scene& scene,const Options& options,unsigned frame);
    void present();
    std::vector<std::uint8_t> capture(unsigned& width,unsigned& height);
    void saveCapture(const std::filesystem::path& file);
    void verifyDebug();
    void reloadShaders();
    void reloadResources();
    Stats stats;GpuProfiler profiler;
    unsigned meshUploads() const;unsigned cacheHits() const;
    unsigned width=0,height=0,level;std::string adapterName;
    std::filesystem::path directory;
    ComPtr<ID3D11Device> device;ComPtr<ID3D11DeviceContext> context;
private:
    struct Pipeline {
        ComPtr<ID3D11VertexShader> sceneVS,instancedVS,shadowVS,shadowInstancedVS,postVS;
        ComPtr<ID3D11PixelShader> scenePS,postPS;
        ComPtr<ID3D11InputLayout> layout,instancedLayout;
    } pipeline_;
    struct Item {unsigned node;DirectX::XMFLOAT4X4 world;};
    ComPtr<IDXGISwapChain> swap_;
    ComPtr<ID3D11RenderTargetView> back_;
    ComPtr<ID3D11DepthStencilView> depth_;
    ComPtr<ID3D11DepthStencilState> depthState_,noDepth_;
    ComPtr<ID3D11RasterizerState> solid_,wire_,shadowRaster_;
    ComPtr<ID3D11SamplerState> colorSampler_,screenSampler_,shadowSampler_;
    ComPtr<ID3D11Buffer> frameBuffer_,objectBuffer_,postBuffer_,instanceBuffer_;
    std::unique_ptr<ResourceCache> cache_;
    std::vector<GpuMesh> meshes_;std::vector<ComPtr<ID3D11ShaderResourceView>> images_;
    RenderTarget offscreen_;ShadowMap shadow_;
    void createStates();
    void draw(const Scene& scene,const std::vector<Item>& items,bool shadow,bool instancing);
};
}
