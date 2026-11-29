#pragma once
#include "Dx.h"
namespace course {
struct ShadowMap {
    static constexpr UINT Size=1024;
    ComPtr<ID3D11DepthStencilView> dsv;ComPtr<ID3D11ShaderResourceView> srv;
    void create(ID3D11Device* device) {
        // [12] 저장 리소스는 TYPELESS, 깊이 쓰기 View는 D32, 셰이더 읽기 View는 R32입니다.
        D3D11_TEXTURE2D_DESC desc{};desc.Width=desc.Height=Size;desc.MipLevels=desc.ArraySize=1;
        desc.Format=DXGI_FORMAT_R32_TYPELESS;desc.SampleDesc.Count=1;desc.Usage=D3D11_USAGE_DEFAULT;
        desc.BindFlags=D3D11_BIND_DEPTH_STENCIL|D3D11_BIND_SHADER_RESOURCE;
        ComPtr<ID3D11Texture2D> texture;Check(device->CreateTexture2D(&desc,nullptr,&texture),"Create shadow texture");
        D3D11_DEPTH_STENCIL_VIEW_DESC depth{};depth.Format=DXGI_FORMAT_D32_FLOAT;depth.ViewDimension=D3D11_DSV_DIMENSION_TEXTURE2D;
        Check(device->CreateDepthStencilView(texture.Get(),&depth,&dsv),"Create shadow DSV");
        D3D11_SHADER_RESOURCE_VIEW_DESC read{};read.Format=DXGI_FORMAT_R32_FLOAT;read.ViewDimension=D3D11_SRV_DIMENSION_TEXTURE2D;read.Texture2D.MipLevels=1;
        Check(device->CreateShaderResourceView(texture.Get(),&read,&srv),"Create shadow SRV");
    }
};
}
