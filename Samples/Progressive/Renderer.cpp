#include "Renderer.h"
#include "AssetLoader.h"
#include <d3dcompiler.h>
#include <d3d11sdklayers.h>
#include <map>
#include <cstring>
#include <fstream>
#include <limits>

namespace course {
namespace {
ComPtr<ID3DBlob> Compile(const std::filesystem::path& file,const char* entry,const char* profile) {
    ComPtr<ID3DBlob> code,error;
    auto hr=D3DCompileFromFile(file.c_str(),nullptr,nullptr,entry,profile,D3DCOMPILE_ENABLE_STRICTNESS,0,&code,&error);
    if(FAILED(hr)) throw std::runtime_error(error?std::string(static_cast<const char*>(error->GetBufferPointer()),error->GetBufferSize()):"Cannot read HLSL file");
    return code;
}
template<class T> ComPtr<ID3D11Buffer> Constants(ID3D11Device* device) {
    static_assert(sizeof(T)%16==0);D3D11_BUFFER_DESC desc{};desc.ByteWidth=sizeof(T);desc.Usage=D3D11_USAGE_DEFAULT;desc.BindFlags=D3D11_BIND_CONSTANT_BUFFER;
    ComPtr<ID3D11Buffer> buffer;Check(device->CreateBuffer(&desc,nullptr,&buffer),"Create constant buffer");return buffer;
}
void Viewport(ID3D11DeviceContext* context,unsigned width,unsigned height) {
    const D3D11_VIEWPORT viewport{0,0,float(width),float(height),0,1};context->RSSetViewports(1,&viewport);
}
}
Renderer::Renderer(HWND window,unsigned lesson,bool warp,const std::filesystem::path& files):level(lesson),directory(files) {
    DXGI_SWAP_CHAIN_DESC desc{};desc.BufferDesc.Format=DXGI_FORMAT_R8G8B8A8_UNORM;desc.SampleDesc.Count=1;
    desc.BufferUsage=DXGI_USAGE_RENDER_TARGET_OUTPUT;desc.BufferCount=2;desc.OutputWindow=window;desc.Windowed=TRUE;desc.SwapEffect=DXGI_SWAP_EFFECT_FLIP_DISCARD;
    UINT flags=D3D11_CREATE_DEVICE_DEBUG;const D3D_FEATURE_LEVEL features[]={D3D_FEATURE_LEVEL_11_0};
    auto create=[&]{return D3D11CreateDeviceAndSwapChain(nullptr,warp?D3D_DRIVER_TYPE_WARP:D3D_DRIVER_TYPE_HARDWARE,nullptr,flags,
        features,1,D3D11_SDK_VERSION,&desc,swap_.ReleaseAndGetAddressOf(),device.ReleaseAndGetAddressOf(),nullptr,context.ReleaseAndGetAddressOf());};
    auto hr=create();if(hr==DXGI_ERROR_SDK_COMPONENT_MISSING){flags=0;hr=create();}Check(hr,"Create lesson DX11 device");
    ComPtr<IDXGIDevice> dxgi;Check(device.As(&dxgi),"Query DXGI device");ComPtr<IDXGIAdapter> adapter;Check(dxgi->GetAdapter(&adapter),"Get adapter");
    DXGI_ADAPTER_DESC adapterDesc{};Check(adapter->GetDesc(&adapterDesc),"Get adapter description");
    int count=WideCharToMultiByte(CP_UTF8,0,adapterDesc.Description,-1,nullptr,0,nullptr,nullptr);
    adapterName.resize(count);WideCharToMultiByte(CP_UTF8,0,adapterDesc.Description,-1,adapterName.data(),count,nullptr,nullptr);adapterName.pop_back();
    createStates();reloadShaders();reloadResources();
    frameBuffer_=Constants<FrameConstants>(device.Get());objectBuffer_=Constants<ObjectConstants>(device.Get());postBuffer_=Constants<PostConstants>(device.Get());
    if(level>=14) {
        D3D11_BUFFER_DESC b{};b.ByteWidth=sizeof(InstanceData)*8192;b.Usage=D3D11_USAGE_DYNAMIC;b.BindFlags=D3D11_BIND_VERTEX_BUFFER;b.CPUAccessFlags=D3D11_CPU_ACCESS_WRITE;
        Check(device->CreateBuffer(&b,nullptr,&instanceBuffer_),"Create instance stream");
    }
    if(level>=12)shadow_.create(device.Get());
    if(level>=15)profiler.create(device.Get());
    RECT client{};if(!GetClientRect(window,&client))throw std::runtime_error("Cannot read client size");resize(client.right,client.bottom);
}
void Renderer::createStates() {
    D3D11_DEPTH_STENCIL_DESC d{};d.DepthEnable=TRUE;d.DepthWriteMask=D3D11_DEPTH_WRITE_MASK_ALL;d.DepthFunc=D3D11_COMPARISON_LESS;
    d.FrontFace={D3D11_STENCIL_OP_KEEP,D3D11_STENCIL_OP_KEEP,D3D11_STENCIL_OP_KEEP,D3D11_COMPARISON_ALWAYS};d.BackFace=d.FrontFace;
    Check(device->CreateDepthStencilState(&d,&depthState_),"Create depth state");d.DepthEnable=FALSE;d.DepthWriteMask=D3D11_DEPTH_WRITE_MASK_ZERO;
    Check(device->CreateDepthStencilState(&d,&noDepth_),"Create screen depth state");
    D3D11_RASTERIZER_DESC r{};r.FillMode=D3D11_FILL_SOLID;r.CullMode=D3D11_CULL_NONE;r.DepthClipEnable=TRUE;
    Check(device->CreateRasterizerState(&r,&solid_),"Create solid rasterizer");r.FillMode=D3D11_FILL_WIREFRAME;
    Check(device->CreateRasterizerState(&r,&wire_),"Create wireframe rasterizer");r.FillMode=D3D11_FILL_SOLID;r.DepthBias=100;r.SlopeScaledDepthBias=1.5f;
    Check(device->CreateRasterizerState(&r,&shadowRaster_),"Create shadow bias rasterizer");
    D3D11_SAMPLER_DESC s{};s.Filter=D3D11_FILTER_MIN_MAG_MIP_LINEAR;s.AddressU=s.AddressV=s.AddressW=D3D11_TEXTURE_ADDRESS_WRAP;
    s.MaxAnisotropy=1;s.ComparisonFunc=D3D11_COMPARISON_NEVER;s.MaxLOD=D3D11_FLOAT32_MAX;
    Check(device->CreateSamplerState(&s,&colorSampler_),"Create color sampler");s.AddressU=s.AddressV=s.AddressW=D3D11_TEXTURE_ADDRESS_CLAMP;
    Check(device->CreateSamplerState(&s,&screenSampler_),"Create screen sampler");
    s.Filter=D3D11_FILTER_COMPARISON_MIN_MAG_LINEAR_MIP_POINT;s.ComparisonFunc=D3D11_COMPARISON_LESS_EQUAL;
    s.AddressU=s.AddressV=s.AddressW=D3D11_TEXTURE_ADDRESS_BORDER;
    for(auto& c:s.BorderColor)c=1;
    Check(device->CreateSamplerState(&s,&shadowSampler_),"Create comparison sampler");
}
void Renderer::reloadShaders() {
    // [15] 임시 Pipeline이 완성된 뒤 교체합니다. 실패하면 기존 셰이더가 유지됩니다.
    Pipeline next;
    auto vertex=Compile(directory/L"Scene.hlsl","SceneVS","vs_5_0"),pixel=Compile(directory/L"Scene.hlsl","ScenePS","ps_5_0");
    Check(device->CreateVertexShader(vertex->GetBufferPointer(),vertex->GetBufferSize(),nullptr,&next.sceneVS),"Create scene VS");
    Check(device->CreatePixelShader(pixel->GetBufferPointer(),pixel->GetBufferSize(),nullptr,&next.scenePS),"Create scene PS");
    std::vector<D3D11_INPUT_ELEMENT_DESC> layout={
        {"POSITION",0,DXGI_FORMAT_R32G32B32_FLOAT,0,0,D3D11_INPUT_PER_VERTEX_DATA,0},
        {"NORMAL",0,DXGI_FORMAT_R32G32B32_FLOAT,0,12,D3D11_INPUT_PER_VERTEX_DATA,0},
        {"TEXCOORD",0,DXGI_FORMAT_R32G32_FLOAT,0,24,D3D11_INPUT_PER_VERTEX_DATA,0}};
    Check(device->CreateInputLayout(layout.data(),static_cast<UINT>(layout.size()),vertex->GetBufferPointer(),vertex->GetBufferSize(),&next.layout),"Create scene layout");
    if(level>=14) {
        auto code=Compile(directory/L"Scene.hlsl","InstancedVS","vs_5_0");
        Check(device->CreateVertexShader(code->GetBufferPointer(),code->GetBufferSize(),nullptr,&next.instancedVS),"Create instanced VS");
        for(unsigned i=0;i<4;++i)layout.push_back({"WORLD",i,DXGI_FORMAT_R32G32B32A32_FLOAT,1,i*16,D3D11_INPUT_PER_INSTANCE_DATA,1});
        for(unsigned i=0;i<4;++i)layout.push_back({"NORMALMATRIX",i,DXGI_FORMAT_R32G32B32A32_FLOAT,1,64+i*16,D3D11_INPUT_PER_INSTANCE_DATA,1});
        layout.push_back({"INSTANCECOLOR",0,DXGI_FORMAT_R32G32B32A32_FLOAT,1,128,D3D11_INPUT_PER_INSTANCE_DATA,1});
        Check(device->CreateInputLayout(layout.data(),static_cast<UINT>(layout.size()),code->GetBufferPointer(),code->GetBufferSize(),&next.instancedLayout),"Create instance layout");
    }
    if(level>=12) {
        auto code=Compile(directory/L"Scene.hlsl","ShadowVS","vs_5_0");
        Check(device->CreateVertexShader(code->GetBufferPointer(),code->GetBufferSize(),nullptr,&next.shadowVS),"Create shadow VS");
        if(level>=14){code=Compile(directory/L"Scene.hlsl","ShadowInstancedVS","vs_5_0");
            Check(device->CreateVertexShader(code->GetBufferPointer(),code->GetBufferSize(),nullptr,&next.shadowInstancedVS),"Create instanced shadow VS");}
    }
    if(level>=11) {
        auto v=Compile(directory/L"Post.hlsl","PostVS","vs_5_0"),p=Compile(directory/L"Post.hlsl","PostPS","ps_5_0");
        Check(device->CreateVertexShader(v->GetBufferPointer(),v->GetBufferSize(),nullptr,&next.postVS),"Create screen VS");
        Check(device->CreatePixelShader(p->GetBufferPointer(),p->GetBufferSize(),nullptr,&next.postPS),"Create screen PS");
    }
    pipeline_=std::move(next);
}
void Renderer::reloadResources() {
    // [10] Context의 참조 → 렌더러의 참조 → 캐시의 참조 순서로 분리한 뒤 재생성합니다.
    if(context)context->ClearState();meshes_.clear();images_.clear();
    if(cache_)cache_->clear();else cache_=std::make_unique<ResourceCache>(device.Get());
    std::vector<Mesh> cpu={MakeCube(),MakePlane()};if(level>=8)cpu.push_back(LoadObj(directory/L"model.obj"));
    for(unsigned i=0;i<cpu.size();++i) {
        auto key="mesh-"+std::to_string(i);
        meshes_.push_back(level>=10?cache_->mesh(key,cpu[i]):UploadMesh(device.Get(),cpu[i]));
        if(level>=10) {auto duplicate=cache_->mesh(key,cpu[i]);if(duplicate.vertices.Get()!=meshes_.back().vertices.Get())throw std::runtime_error("Mesh cache did not reuse resource");}
    }
    std::vector<Image> pictures={MakeChecker(),level>=8?LoadPpm(directory/L"albedo.ppm"):MakeChecker()};
    for(unsigned i=0;i<pictures.size();++i) {
        auto key="image-"+std::to_string(i);
        images_.push_back(level>=10?cache_->image(key,pictures[i]):UploadImage(device.Get(),pictures[i]));
        if(level>=10){auto duplicate=cache_->image(key,pictures[i]);if(duplicate.Get()!=images_.back().Get())throw std::runtime_error("Image cache did not reuse resource");}
    }
}
unsigned Renderer::meshUploads() const{return cache_?cache_->meshUploads:0;}
unsigned Renderer::cacheHits() const{return cache_?cache_->hits:0;}
void Renderer::resize(unsigned newWidth,unsigned newHeight) {
    if(!newWidth||!newHeight)return;
    ID3D11ShaderResourceView* empty[2]{};context->PSSetShaderResources(0,2,empty);context->OMSetRenderTargets(0,nullptr,nullptr);
    back_.Reset();depth_.Reset();
    if(width)Check(swap_->ResizeBuffers(0,newWidth,newHeight,DXGI_FORMAT_UNKNOWN,0),"Resize lesson buffers");
    width=newWidth;height=newHeight;
    ComPtr<ID3D11Texture2D> buffer;Check(swap_->GetBuffer(0,IID_PPV_ARGS(&buffer)),"Get lesson back buffer");
    Check(device->CreateRenderTargetView(buffer.Get(),nullptr,&back_),"Create lesson RTV");
    D3D11_TEXTURE2D_DESC d{};d.Width=width;d.Height=height;d.MipLevels=d.ArraySize=1;d.Format=DXGI_FORMAT_D32_FLOAT;d.SampleDesc.Count=1;
    d.Usage=D3D11_USAGE_DEFAULT;d.BindFlags=D3D11_BIND_DEPTH_STENCIL;
    ComPtr<ID3D11Texture2D> texture;Check(device->CreateTexture2D(&d,nullptr,&texture),"Create lesson depth texture");
    Check(device->CreateDepthStencilView(texture.Get(),nullptr,&depth_),"Create lesson DSV");
    if(level>=11)offscreen_.resize(device.Get(),width,height);
}
void Renderer::draw(const Scene& scene,const std::vector<Item>& items,bool shadowPass,bool instancing) {
    auto bind=[&](unsigned mesh,unsigned material) {
        auto& gpu=meshes_.at(mesh);UINT stride=sizeof(Vertex),offset=0;
        context->IASetVertexBuffers(0,1,gpu.vertices.GetAddressOf(),&stride,&offset);context->IASetIndexBuffer(gpu.indices.Get(),DXGI_FORMAT_R32_UINT,0);
        if(!shadowPass)context->PSSetShaderResources(0,1,images_.at(scene.materials.at(material).texture).GetAddressOf());
    };
    if(instancing) {
        std::map<std::pair<unsigned,unsigned>,std::vector<InstanceData>> batches;
        for(const auto& item:items) {
            const auto& node=scene.nodes[item.node];if(shadowPass&&!node.castsShadow)continue;
            InstanceData data{};data.world=item.world;
            DirectX::XMStoreFloat4x4(&data.normal,NormalMatrix(DirectX::XMLoadFloat4x4(&item.world)));
            data.tint=scene.materials.at(node.material).tint;batches[{node.mesh,node.material}].push_back(data);
        }
        context->IASetInputLayout(pipeline_.instancedLayout.Get());
        context->VSSetShader(shadowPass?pipeline_.shadowInstancedVS.Get():pipeline_.instancedVS.Get(),nullptr,0);
        for(auto& [key,instances]:batches) {
            if(instances.size()>8192)throw std::runtime_error("Instance stream capacity exceeded");
            D3D11_MAPPED_SUBRESOURCE mapped{};Check(context->Map(instanceBuffer_.Get(),0,D3D11_MAP_WRITE_DISCARD,0,&mapped),"Map instance stream");
            std::memcpy(mapped.pData,instances.data(),instances.size()*sizeof(InstanceData));context->Unmap(instanceBuffer_.Get(),0);
            bind(key.first,key.second);UINT stride=sizeof(InstanceData),offset=0;context->IASetVertexBuffers(1,1,instanceBuffer_.GetAddressOf(),&stride,&offset);
            context->DrawIndexedInstanced(meshes_[key.first].count,static_cast<UINT>(instances.size()),0,0,0);
            if(shadowPass)++stats.shadowDraws;else{++stats.mainDraws;stats.instances+=static_cast<unsigned>(instances.size());}
        }
    } else {
        context->IASetInputLayout(pipeline_.layout.Get());context->VSSetShader(shadowPass?pipeline_.shadowVS.Get():pipeline_.sceneVS.Get(),nullptr,0);
        for(const auto& item:items) {
            const auto& node=scene.nodes[item.node];if(shadowPass&&!node.castsShadow)continue;bind(node.mesh,node.material);
            ObjectConstants constants{};constants.world=item.world;constants.tint=scene.materials.at(node.material).tint;
            DirectX::XMStoreFloat4x4(&constants.normal,NormalMatrix(DirectX::XMLoadFloat4x4(&item.world)));
            context->UpdateSubresource(objectBuffer_.Get(),0,nullptr,&constants,0,0);context->DrawIndexed(meshes_[node.mesh].count,0,0);
            if(shadowPass)++stats.shadowDraws;else ++stats.mainDraws;
        }
    }
}
void Renderer::render(const Camera& camera,const Scene& scene,const Options& options,unsigned frame) {
    using namespace DirectX;stats={};if(level>=15){profiler.collect(context.Get());profiler.begin(context.Get(),frame);}
    auto view=camera.view(),projection=XMMatrixPerspectiveFovLH(XM_PIDIV4,float(width)/height,.1f,150);
    auto lightView=XMMatrixLookAtLH(XMVectorSet(-8,12,-6,1),XMVectorSet(0,0,4,1),XMVectorSet(0,1,0,0));
    auto lightProjection=XMMatrixOrthographicLH(28,28,.1f,60);
    FrameConstants constants{};XMStoreFloat4x4(&constants.viewProjection,view*projection);XMStoreFloat4x4(&constants.lightViewProjection,lightView*lightProjection);
    auto direction=XMVector3Normalize(XMVectorSet(8,-12,10,0));XMStoreFloat4(&constants.lightDirectionAmbient,direction);constants.lightDirectionAmbient.w=.18f;
    constants.options={options.lighting?1.0f:0.0f,options.texture?1.0f:0.0f,level>=12&&options.shadows?1.0f:0.0f,options.normals?1.0f:0.0f};
    context->UpdateSubresource(frameBuffer_.Get(),0,nullptr,&constants,0,0);
    context->VSSetConstantBuffers(0,1,frameBuffer_.GetAddressOf());context->PSSetConstantBuffers(0,1,frameBuffer_.GetAddressOf());
    context->VSSetConstantBuffers(1,1,objectBuffer_.GetAddressOf());context->IASetPrimitiveTopology(D3D11_PRIMITIVE_TOPOLOGY_TRIANGLELIST);
    auto worlds=scene.worlds();auto active=scene.visibility();auto frustum=WorldFrustum(projection,view);std::vector<Item> all,visible;
    for(unsigned i=0;i<scene.nodes.size();++i)if(active[i]) {
        const auto& node=scene.nodes[i];const auto& mesh=meshes_.at(node.mesh);all.push_back({i,worlds[i]});
        if(level>=14&&options.culling&&!Visible(frustum,mesh.center,mesh.radius,XMLoadFloat4x4(&worlds[i])))++stats.culled;
        else visible.push_back({i,worlds[i]});
    }
    stats.visible=static_cast<unsigned>(visible.size());bool instancing=level>=14&&options.instancing;
    ID3D11ShaderResourceView* empty[2]{};context->PSSetShaderResources(0,2,empty);
    if(level>=12&&options.shadows) {
        // [12] 먼저 빛 기준 깊이를 씁니다. 카메라 밖의 물체도 그림자를 만들 수 있어 all을 사용합니다.
        context->OMSetRenderTargets(0,nullptr,shadow_.dsv.Get());context->ClearDepthStencilView(shadow_.dsv.Get(),D3D11_CLEAR_DEPTH,1,0);
        context->OMSetDepthStencilState(depthState_.Get(),0);context->RSSetState(shadowRaster_.Get());Viewport(context.Get(),ShadowMap::Size,ShadowMap::Size);
        context->PSSetShader(nullptr,nullptr,0);draw(scene,all,true,instancing);
    }
    bool offscreen=level>=11&&options.offscreen;
    auto target=offscreen?offscreen_.rtv.Get():back_.Get();const float clear[]={.035f,.05f,.08f,1};
    context->OMSetRenderTargets(1,&target,depth_.Get());context->ClearRenderTargetView(target,clear);context->ClearDepthStencilView(depth_.Get(),D3D11_CLEAR_DEPTH,1,0);
    context->OMSetDepthStencilState(depthState_.Get(),0);context->RSSetState(options.wireframe?wire_.Get():solid_.Get());Viewport(context.Get(),width,height);
    context->PSSetShader(pipeline_.scenePS.Get(),nullptr,0);context->PSSetSamplers(0,1,colorSampler_.GetAddressOf());context->PSSetSamplers(1,1,shadowSampler_.GetAddressOf());
    if(level>=12&&options.shadows)context->PSSetShaderResources(1,1,shadow_.srv.GetAddressOf());
    draw(scene,visible,false,instancing);
    if(offscreen) {
        // [11/13] RTV로 쓰던 자원을 분리한 뒤 SRV로 읽습니다. 같은 자원 동시 읽기/쓰기를 피합니다.
        context->OMSetRenderTargets(1,back_.GetAddressOf(),nullptr);context->OMSetDepthStencilState(noDepth_.Get(),0);context->RSSetState(solid_.Get());
        PostConstants post;post.mode=level>=13?float(options.postMode):0;post.exposure=level>=13?options.exposure:1;
        context->UpdateSubresource(postBuffer_.Get(),0,nullptr,&post,0,0);context->PSSetConstantBuffers(2,1,postBuffer_.GetAddressOf());
        context->IASetInputLayout(nullptr);context->VSSetShader(pipeline_.postVS.Get(),nullptr,0);context->PSSetShader(pipeline_.postPS.Get(),nullptr,0);
        context->PSSetShaderResources(0,1,offscreen_.srv.GetAddressOf());context->PSSetSamplers(0,1,screenSampler_.GetAddressOf());context->Draw(3,0);
        context->PSSetShaderResources(0,2,empty);
    }
    if(level>=15)profiler.end(context.Get());
}
void Renderer::present(){Check(swap_->Present(1,0),"Present lesson");}
std::vector<std::uint8_t> Renderer::capture(unsigned& w,unsigned& h) {
    ComPtr<ID3D11Texture2D> source,staging;Check(swap_->GetBuffer(0,IID_PPV_ARGS(&source)),"Capture back buffer");
    D3D11_TEXTURE2D_DESC d{};source->GetDesc(&d);w=d.Width;h=d.Height;d.Usage=D3D11_USAGE_STAGING;d.BindFlags=0;d.CPUAccessFlags=D3D11_CPU_ACCESS_READ;d.MiscFlags=0;
    Check(device->CreateTexture2D(&d,nullptr,&staging),"Create capture staging");context->OMSetRenderTargets(0,nullptr,nullptr);context->CopyResource(staging.Get(),source.Get());
    std::vector<std::uint8_t> pixels(static_cast<std::size_t>(w)*h*4);D3D11_MAPPED_SUBRESOURCE map{};Check(context->Map(staging.Get(),0,D3D11_MAP_READ,0,&map),"Map capture");
    for(unsigned y=0;y<h;++y)std::memcpy(pixels.data()+static_cast<std::size_t>(y)*w*4,static_cast<const char*>(map.pData)+static_cast<std::size_t>(y)*map.RowPitch,w*4);
    context->Unmap(staging.Get(),0);return pixels;
}
void Renderer::saveCapture(const std::filesystem::path& path) {
    unsigned w,h;auto pixels=capture(w,h);for(std::size_t i=0;i<pixels.size();i+=4)std::swap(pixels[i],pixels[i+2]);
    BITMAPFILEHEADER file{};file.bfType=0x4d42;file.bfOffBits=sizeof(file)+sizeof(BITMAPINFOHEADER);file.bfSize=file.bfOffBits+static_cast<DWORD>(pixels.size());
    BITMAPINFOHEADER info{};info.biSize=sizeof(info);info.biWidth=static_cast<LONG>(w);info.biHeight=-static_cast<LONG>(h);info.biPlanes=1;info.biBitCount=32;info.biCompression=BI_RGB;
    std::filesystem::create_directories(path.parent_path());std::ofstream output(path,std::ios::binary);
    output.write(reinterpret_cast<const char*>(&file),sizeof(file));output.write(reinterpret_cast<const char*>(&info),sizeof(info));output.write(reinterpret_cast<const char*>(pixels.data()),pixels.size());
    if(!output)throw std::runtime_error("Cannot save lesson BMP");
}
void Renderer::verifyDebug() {
    ComPtr<ID3D11InfoQueue> queue;if(FAILED(device.As(&queue)))return;
    for(UINT64 i=0;i<queue->GetNumStoredMessagesAllowedByRetrievalFilter();++i) {
        SIZE_T size=0;Check(queue->GetMessage(i,nullptr,&size),"Debug message size");std::vector<unsigned char> bytes(size);auto* message=reinterpret_cast<D3D11_MESSAGE*>(bytes.data());
        Check(queue->GetMessage(i,message,&size),"Debug message");
        if(message->Severity<=D3D11_MESSAGE_SEVERITY_WARNING)std::fprintf(stderr,"%s\n",message->pDescription);
        if(message->Severity<=D3D11_MESSAGE_SEVERITY_ERROR)throw std::runtime_error("DX11 debug layer error in progressive lesson");
    }
}
}
