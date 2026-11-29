#pragma once
#include "TextureData.h"
#include <d3d11.h>
#include <wrl/client.h>
#include <array>

// SRV가 원본 텍스처의 참조를 유지합니다. 샘플러는 설정 조합마다 한 번씩 만듭니다.
struct TextureResources {
    Microsoft::WRL::ComPtr<ID3D11ShaderResourceView> view;
    std::array<Microsoft::WRL::ComPtr<ID3D11SamplerState>, 4> samplers;
};
TextureResources CreateTextureResources(ID3D11Device* device);
inline unsigned SamplerIndex(const TextureSettings& settings) {
    return (settings.linearFilter ? 1u : 0u) + (settings.clampAddress ? 2u : 0u);
}
