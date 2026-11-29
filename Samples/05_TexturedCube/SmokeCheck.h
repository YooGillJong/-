#pragma once
#include "Camera.h"
#include "TextureData.h"
#include <d3d11.h>
#include <filesystem>

// 테스트 전용입니다. 처음에는 UV, SRV, Sampler, PSMain 흐름부터 읽으세요.
void QueueTextureSmokeInput(HWND window, unsigned frame);
bool IsTextureCaptureFrame(unsigned frame);
void VerifyTextureFrame(ID3D11Device* device, ID3D11DeviceContext* context, IDXGISwapChain* swapChain,
    const CubeState& state, const TextureSettings& settings, unsigned frame, const std::filesystem::path& capturePath);
