#pragma once

#include <algorithm>
#include <cmath>

// [추가 A] 이번 실습에서 새로 배우는 데이터입니다.
// 세 정점의 원래 위치는 그대로 두고, 삼각형 전체에 더할 이동량만 바꿉니다.
// DX11 상수 버퍼의 크기는 16바이트 배수여야 하므로 float 두 개를 더 둡니다.
// padding은 위치가 아니라 공간 맞추기용입니다. 셰이더와 메모리 배치를 맞춥니다.
struct alignas(16) MovementConstants {
    float moveX = 0.0f;
    float moveY = 0.0f;
    float paddingX = 0.0f;
    float paddingY = 0.0f;
};
static_assert(sizeof(MovementConstants) == 16);

// 한 프레임에서 사용할 키 상태입니다. 키를 누르고 있으면 true입니다.
struct MovementInput {
    bool left = false;
    bool right = false;
    bool up = false;
    bool down = false;
    bool reset = false;
};

inline constexpr float MovementSpeed = 0.6f; // 정규화 좌표에서 초당 이동할 거리.
inline constexpr float MovementLimit = 0.3f; // 원래 정점의 +/-0.65를 화면 안에 유지할 이동 범위.

// [추가 B] CPU에서 현재 이동량을 갱신합니다. DX11을 호출하지 않는 순수 계산입니다.
// deltaSeconds는 '이전 프레임부터 지난 초'입니다. 거리 = 속도 × 시간으로 계산합니다.
// 일반 함수로 작성해 CPU 이동 계산과 GPU 데이터 전송을 분리해 읽을 수 있게 했습니다.
inline void UpdateMovement(MovementConstants& movement, const MovementInput& input, float deltaSeconds) {
    if (input.reset) {
        movement = MovementConstants{};
        return;
    }

    float directionX = 0.0f;
    float directionY = 0.0f;
    if (input.left) directionX -= 1.0f;
    if (input.right) directionX += 1.0f;
    if (input.up) directionY += 1.0f;
    if (input.down) directionY -= 1.0f;

    // 대각선 입력 (1,1)은 길이가 sqrt(2)이므로 길이 1로 맞춥니다.
    // 이렇게 해야 대각선으로 움직일 때만 더 빨라지지 않습니다.
    const float length = std::sqrt(directionX * directionX + directionY * directionY);
    if (length > 0.0f) {
        const float distance = MovementSpeed * std::max(0.0f, deltaSeconds);
        movement.moveX += directionX / length * distance;
        movement.moveY += directionY / length * distance;
    }

    movement.moveX = std::clamp(movement.moveX, -MovementLimit, MovementLimit);
    movement.moveY = std::clamp(movement.moveY, -MovementLimit, MovementLimit);
}
