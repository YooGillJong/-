#include "TextureResources.h"
#include <stdexcept>
#include <string>

namespace {
void CheckTexture(HRESULT result, const char* operation) {
    if (FAILED(result)) throw std::runtime_error(std::string(operation) + " failed: " + std::to_string(result));
}
}

// [텍스처 D] 입력: DX11 장치. 출력: 셰이더 읽기용 SRV와 네 가지 샘플러.
// 실제 픽셀은 Texture2D에 저장되고, SRV는 셰이더가 그 자원에 접근하는 View입니다.
TextureResources CreateTextureResources(ID3D11Device* device) {
    const auto pixels = MakeCheckerTexture();
    D3D11_TEXTURE2D_DESC desc{};
    desc.Width = TextureWidth; desc.Height = TextureHeight;
    desc.MipLevels = 1; desc.ArraySize = 1;
    desc.Format = DXGI_FORMAT_R8G8B8A8_UNORM;
    desc.SampleDesc.Count = 1;
    desc.Usage = D3D11_USAGE_IMMUTABLE;
    desc.BindFlags = D3D11_BIND_SHADER_RESOURCE;
    D3D11_SUBRESOURCE_DATA initial{};
    initial.pSysMem = pixels.data();
    initial.SysMemPitch = TextureRowPitch; // 다음 행의 시작까지 CPU 메모리의 바이트 간격.
    Microsoft::WRL::ComPtr<ID3D11Texture2D> texture;
    CheckTexture(device->CreateTexture2D(&desc, &initial, &texture), "Create checker texture");
    TextureResources resources;
    CheckTexture(device->CreateShaderResourceView(texture.Get(), nullptr, &resources.view), "Create texture SRV");

    // [텍스처 E] 필터링(가까운 texel / 주변 보간)과 주소 규칙(반복 / 끝 고정)은 별개입니다.
    // SamplerIndex: 0=Point+Wrap, 1=Linear+Wrap, 2=Point+Clamp, 3=Linear+Clamp.
    for (unsigned i = 0; i < resources.samplers.size(); ++i) {
        D3D11_SAMPLER_DESC sampler{};
        sampler.Filter = (i & 1) ? D3D11_FILTER_MIN_MAG_MIP_LINEAR : D3D11_FILTER_MIN_MAG_MIP_POINT;
        sampler.AddressU = sampler.AddressV = sampler.AddressW = (i & 2) ? D3D11_TEXTURE_ADDRESS_CLAMP : D3D11_TEXTURE_ADDRESS_WRAP;
        sampler.MaxAnisotropy = 1;
        sampler.ComparisonFunc = D3D11_COMPARISON_NEVER;
        sampler.MinLOD = 0; sampler.MaxLOD = D3D11_FLOAT32_MAX;
        CheckTexture(device->CreateSamplerState(&sampler, &resources.samplers[i]), "Create texture sampler");
    }
    return resources;
}
