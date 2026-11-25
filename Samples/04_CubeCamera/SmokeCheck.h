#pragma once
#include "Camera.h"
#include <d3d11.h>
#include <filesystem>

// 테스트 전용: 실제 키 메시지로 깊이·순서·카메라·리셋을 제어합니다.
void QueueCubeSmokeInput(HWND window, unsigned frame);
bool IsCubeCaptureFrame(unsigned frame);
void VerifyCubeFrame(ID3D11Device* device, ID3D11DeviceContext* context, IDXGISwapChain* swapChain,
    const CubeState& state, unsigned frame, const std::filesystem::path& capturePath);
