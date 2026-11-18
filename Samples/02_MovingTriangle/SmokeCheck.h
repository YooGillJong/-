#pragma once

#include "Movement.h"
#include <d3d11.h>
#include <filesystem>

// 자동 확인용 보조 함수입니다. 처음에는 Movement.h와 Main.cpp의 [추가] 부분만 읽으세요.
// 실제 렌더링 결과를 CPU로 읽어 삼각형 위치를 비교하고 BMP 이미지를 남깁니다.
void VerifyMovementFrame(ID3D11Device* device, ID3D11DeviceContext* context,
    IDXGISwapChain* swapChain, const MovementConstants& movement, unsigned frame,
    const std::filesystem::path& capturePath);
