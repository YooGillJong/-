#pragma once
#include <DirectXMath.h>
#include <algorithm>
#include <cmath>

// [큐브 B] 이번 카메라는 목표점을 바라보며 그 주위를 도는 Orbit 카메라입니다.
// yaw: 좌우 각도, pitch: 높이 각도, distance: 목표점까지 거리. 각도는 라디안입니다.
struct CubeState {
    float cameraYaw = -0.35f;
    float cameraPitch = 0.22f;
    float cameraDistance = 6.0f;
    float cubeYaw = 0.5f;
    float cubePitch = 0.2f;
    bool depthEnabled = true;
    bool reverseOrder = false;
    bool animate = false;
};
struct CubeInput {
    bool orbitLeft = false, orbitRight = false, orbitUp = false, orbitDown = false;
    bool closer = false, farther = false;
    bool turnLeft = false, turnRight = false, tiltUp = false, tiltDown = false;
    // 토글은 누르는 순간에만 true입니다. held 상태를 쓰면 한 번 눌러도 매 프레임 뒤집힙니다.
    bool toggleDepth = false, toggleOrder = false, toggleAnimation = false, reset = false;
};
inline constexpr float CameraOrbitSpeed = 1.0f;
inline constexpr float CameraZoomSpeed = 2.0f;
inline constexpr float CameraNear = 0.1f;
inline constexpr float CameraFar = 100.0f;
inline constexpr float CameraFovY = DirectX::XM_PIDIV4; // 세로 시야각 45도.

// [큐브 C] 기존 64바이트 행렬 뒤에 물체별 색상 계수 16바이트를 붙입니다.
// 두 큐브는 VB/IB/셰이더를 공유하고, 각 Draw 전에 이 80바이트만 바꿉니다.
struct alignas(16) CubeConstants {
    DirectX::XMFLOAT4X4 worldViewProjection;
    DirectX::XMFLOAT4 tint;
};
static_assert(sizeof(CubeConstants) == 80);

// CPU 제어만 담당합니다. 이번에는 WASD가 물체 이동 대신 카메라 공전에 사용됩니다.
inline void UpdateCubeState(CubeState& state, const CubeInput& input, float deltaSeconds) {
    if (input.reset) { state = CubeState{}; return; }
    const float dt = std::max(0.0f, deltaSeconds);
    const float horizontal = float(input.orbitRight) - float(input.orbitLeft);
    const float vertical = float(input.orbitUp) - float(input.orbitDown);
    state.cameraYaw = std::remainder(state.cameraYaw + horizontal * CameraOrbitSpeed * dt, DirectX::XM_2PI);
    // 정수리까지 올라가면 바라보는 방향과 Up이 평행해지므로 그 전에 제한합니다.
    state.cameraPitch = std::clamp(state.cameraPitch + vertical * CameraOrbitSpeed * dt, -1.2f, 1.2f);
    state.cameraDistance = std::clamp(state.cameraDistance +
        (float(input.farther) - float(input.closer)) * CameraZoomSpeed * dt, 3.0f, 12.0f);
    if (input.toggleDepth) state.depthEnabled = !state.depthEnabled;
    if (input.toggleOrder) state.reverseOrder = !state.reverseOrder;
    if (input.toggleAnimation) state.animate = !state.animate;
    const float spin = float(input.turnRight) - float(input.turnLeft) + (state.animate ? 0.5f : 0.0f);
    state.cubeYaw = std::remainder(state.cubeYaw + spin * dt, DirectX::XM_2PI);
    state.cubePitch = std::remainder(state.cubePitch +
        (float(input.tiltUp) - float(input.tiltDown)) * dt, DirectX::XM_2PI);
}

// 목표점은 World의 (0,0,0.6)입니다. 구면 좌표를 이용해 카메라 위치를 계산합니다.
inline DirectX::XMVECTOR CameraEye(const CubeState& state) {
    const float horizontal = std::cos(state.cameraPitch) * state.cameraDistance;
    return DirectX::XMVectorSet(std::sin(state.cameraYaw) * horizontal,
        std::sin(state.cameraPitch) * state.cameraDistance,
        0.6f - std::cos(state.cameraYaw) * horizontal, 1.0f);
}

// [큐브 D] View는 World의 점을 '카메라 기준'으로 바꾸는 행렬입니다.
// 카메라 위치, 바라볼 목표점, 위쪽 방향을 입력합니다. LH는 왼손 좌표 규약입니다.
inline DirectX::XMMATRIX BuildView(const CubeState& state) {
    return DirectX::XMMatrixLookAtLH(CameraEye(state), DirectX::XMVectorSet(0, 0, 0.6f, 1),
        DirectX::XMVectorSet(0, 1, 0, 0));
}

// [큐브 E] 원근 투영은 거리와 시야각을 반영합니다. aspect는 가로/세로입니다.
// Near/Far는 카메라 기준 거리이며 0보다 커야 합니다. 이번에는 일반적인 Near < Far를 씁니다.
inline DirectX::XMMATRIX BuildProjection(float aspect) {
    return DirectX::XMMatrixPerspectiveFovLH(CameraFovY, aspect > 0 ? aspect : 1.0f, CameraNear, CameraFar);
}

// [큐브 F] Local → World → View → Clip. 이전 실습의 Screen 보정은 Projection에 포함됩니다.
// CPU 행 벡터 / HLSL row_major + mul(p,M) 규약을 유지해 전치 없이 저장합니다.
inline CubeConstants BuildCubeConstants(const CubeState& state, float aspect, unsigned object) {
    using namespace DirectX;
    const XMMATRIX rotation = object == 0 ? XMMatrixRotationX(state.cubePitch) * XMMatrixRotationY(state.cubeYaw)
        : XMMatrixRotationX(-0.15f) * XMMatrixRotationY(-0.35f);
    const XMMATRIX scale = XMMatrixScaling(object == 0 ? 1.0f : 1.15f, object == 0 ? 1.0f : 1.15f,
        object == 0 ? 1.0f : 1.15f);
    const XMMATRIX translation = object == 0 ? XMMatrixTranslation(-0.35f, 0, 0)
        : XMMatrixTranslation(0.45f, 0.15f, 1.8f);
    CubeConstants constants{};
    XMStoreFloat4x4(&constants.worldViewProjection, scale * rotation * translation * BuildView(state) * BuildProjection(aspect));
    constants.tint = object == 0 ? XMFLOAT4(1.0f, 0.32f, 0.08f, 1) : XMFLOAT4(0.1f, 0.55f, 1.0f, 1);
    return constants;
}
