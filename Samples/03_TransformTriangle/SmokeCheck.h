#pragma once

#include "Transform.h"
#include <d3d11.h>
#include <filesystem>

// 자동 검증 전용입니다. 처음 학습할 때는 읽지 않아도 됩니다.
// GPU 이미지의 위치·모양·색을 독립적인 수식과 비교해 행렬 전송과 적용을 확인합니다.
void VerifyTransformFrame(ID3D11Device* device, ID3D11DeviceContext* context,
    IDXGISwapChain* swapChain, const TransformState& state, unsigned frame,
    const std::filesystem::path& capturePath);
