#pragma once
#include "Dx.h"
namespace course {
// [11] 이번 프레임의 색상을 SwapChain 대신 텍스처에 씁니다. RTV와 SRV는 같은 리소스의 View입니다.
struct RenderTarget {
    ComPtr<ID3D11RenderTargetView> rtv;ComPtr<ID3D11ShaderResourceView> srv;
    void resize(ID3D11Device* device,UINT width,UINT height) {
        rtv.Reset();srv.Reset();
        D3D11_TEXTURE2D_DESC desc{};desc.Width=width;desc.Height=height;desc.MipLevels=1;desc.ArraySize=1;
        desc.Format=DXGI_FORMAT_R8G8B8A8_UNORM;desc.SampleDesc.Count=1;desc.Usage=D3D11_USAGE_DEFAULT;
        desc.BindFlags=D3D11_BIND_RENDER_TARGET|D3D11_BIND_SHADER_RESOURCE;
        ComPtr<ID3D11Texture2D> texture;Check(device->CreateTexture2D(&desc,nullptr,&texture),"Create offscreen texture");
        Check(device->CreateRenderTargetView(texture.Get(),nullptr,&rtv),"Create offscreen RTV");
        Check(device->CreateShaderResourceView(texture.Get(),nullptr,&srv),"Create offscreen SRV");
    }
};
}
