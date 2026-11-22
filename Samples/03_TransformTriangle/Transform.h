#pragma once

#include <DirectXMath.h>
#include <algorithm>
#include <cmath>

// [행렬 A] CPU가 보관하는 '사람이 편집하기 쉬운 값'입니다. 아직 행렬은 아닙니다.
// 원본 정점은 물체 자체의 Local 좌표이고, 이 값들이 물체를 어디에 어떻게 놓을지 정합니다.
struct TransformState {
    float moveX = 0.0f;
    float moveY = 0.0f;
    float angleRadians = 0.0f; // 각도 단위: 라디안. pi 라디안 = 180도.
    float scale = 1.0f;       // 1은 원래 크기, 0.5는 절반, 2는 두 배.
};

// GPU에는 최종 4x4 행렬 하나(16개의 float = 64바이트)만 전달합니다.
// XMMATRIX는 계산용, XMFLOAT4X4는 계산 결과를 저장·전송하기 위한 타입입니다.
struct alignas(16) TransformConstants {
    DirectX::XMFLOAT4X4 localToClip;
};
static_assert(sizeof(TransformConstants) == 64);

struct TransformInput {
    bool left = false, right = false, up = false, down = false;
    bool turnLeft = false, turnRight = false;
    bool shrink = false, grow = false;
    bool reset = false;
};

inline constexpr float TransformMoveSpeed = 0.6f;
inline constexpr float TransformTurnSpeed = DirectX::XM_PIDIV2; // 초당 90도.
inline constexpr float TransformScaleSpeed = 0.6f;
inline constexpr float TransformMoveLimit = 0.35f;
inline constexpr float TransformMinScale = 0.25f;
inline constexpr float TransformMaxScale = 1.25f;

// [행렬 B] 매 프레임 CPU 상태만 바꿉니다. DX11 호출이나 GPU 전송은 여기서 하지 않습니다.
// 입력: 현재 상태, 누른 키, 지난 시간(초). 출력: state를 직접 갱신합니다.
inline void UpdateTransform(TransformState& state, const TransformInput& input, float deltaSeconds) {
    if (input.reset) { state = TransformState{}; return; }
    const float dt = std::max(0.0f, deltaSeconds);
    const float dx = static_cast<float>(input.right) - static_cast<float>(input.left);
    const float dy = static_cast<float>(input.up) - static_cast<float>(input.down);
    const float length = std::sqrt(dx * dx + dy * dy);
    if (length > 0.0f) {
        state.moveX += dx / length * TransformMoveSpeed * dt;
        state.moveY += dy / length * TransformMoveSpeed * dt;
    }
    state.moveX = std::clamp(state.moveX, -TransformMoveLimit, TransformMoveLimit);
    state.moveY = std::clamp(state.moveY, -TransformMoveLimit, TransformMoveLimit);
    const float turn = static_cast<float>(input.turnLeft) - static_cast<float>(input.turnRight);
    // 1회전(2*pi) 단위로 각도를 정리해 오래 눌러도 숫자가 끝없이 커지지 않게 합니다.
    state.angleRadians = std::remainder(state.angleRadians + turn * TransformTurnSpeed * dt, DirectX::XM_2PI);
    const float grow = static_cast<float>(input.grow) - static_cast<float>(input.shrink);
    state.scale = std::clamp(state.scale + grow * TransformScaleSpeed * dt,
        TransformMinScale, TransformMaxScale);
}

// [행렬 C] S(확대), R(회전), T(이동)를 하나의 행렬로 합쳐 GPU 전송용 데이터로 저장합니다.
// 이번 규약: 행 벡터 p * M, DirectXMath의 S * R * T, HLSL의 row_major + mul(p, M).
// HLSL에서도 같은 규약을 선언했으므로 XMMatrixTranspose를 추가하지 않습니다.
inline TransformConstants BuildTransformConstants(const TransformState& state, float aspectRatio) {
    using namespace DirectX;
    const XMMATRIX scale = XMMatrixScaling(state.scale, state.scale, 1.0f);
    // Z축을 중심으로 회전하므로 x/y만 변하고 z는 0.5를 유지합니다.
    const XMMATRIX rotation = XMMatrixRotationZ(state.angleRadians);
    const XMMATRIX translation = XMMatrixTranslation(state.moveX, state.moveY, 0.0f);
    const XMMATRIX world = scale * rotation * translation;

    // 창이 가로로 길어져도 회전 중 모양이 찌그러지지 않게 x를 가로/세로 비율로 나눕니다.
    // 카메라나 원근 투영을 추가한 것은 아닙니다. z와 w를 유지하는 간단한 2D 화면 보정입니다.
    const float safeAspect = aspectRatio > 0.0f ? aspectRatio : 1.0f;
    const XMMATRIX screen = XMMatrixScaling(1.0f / safeAspect, 1.0f, 1.0f);
    TransformConstants constants{};
    XMStoreFloat4x4(&constants.localToClip, world * screen);
    return constants;
}
