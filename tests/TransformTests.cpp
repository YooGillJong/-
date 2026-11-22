#include "Transform.h"

#include <iostream>
#include <stdexcept>

namespace {
void Require(bool value, const char* message) {
    if (!value) throw std::runtime_error(message);
}
bool Near(float a, float b) { return std::abs(a - b) < 0.0001f; }

// 실제 전송할 XMFLOAT4X4를 다시 읽어 알려진 점과 방향의 변환 결과를 확인합니다.
DirectX::XMFLOAT4 Apply(const TransformConstants& constants, float x, float y, float w = 1.0f) {
    DirectX::XMFLOAT4 result;
    DirectX::XMStoreFloat4(&result, DirectX::XMVector4Transform(DirectX::XMVectorSet(x, y, 0.5f, w),
        DirectX::XMLoadFloat4x4(&constants.localToClip)));
    return result;
}
}

int main() {
    try {
        TransformState state;
        const auto identity = Apply(BuildTransformConstants(state, 1.0f), 0.4f, -0.2f);
        Require(Near(identity.x, 0.4f) && Near(identity.y, -0.2f) && Near(identity.z, 0.5f) && Near(identity.w, 1),
            "Default square-view transform must preserve position and w.");

        state.moveX = 0.2f; state.moveY = 0.1f;
        state.angleRadians = DirectX::XM_PIDIV2; state.scale = 0.5f;
        const auto constants = BuildTransformConstants(state, 2.0f);
        const auto point = Apply(constants, 1, 0);
        // (1,0) -> scale (.5,0) -> rotate (0,.5) -> move (.2,.6) -> aspect (.1,.6).
        Require(Near(point.x, 0.1f) && Near(point.y, 0.6f) && Near(point.z, 0.5f) && Near(point.w, 1),
            "Point must be scaled, rotated, translated, then aspect-corrected in that order.");
        const auto direction = Apply(constants, 1, 0, 0);
        Require(Near(direction.x, 0) && Near(direction.y, 0.5f) && Near(direction.w, 0),
            "Translation must affect positions with w=1, but not directions with w=0.");
        Require(Near(constants.localToClip._41, 0.1f) && Near(constants.localToClip._42, 0.1f),
            "Untransposed row-major upload must store translation in the fourth row.");

        // 같은 시간이면 프레임 수가 달라도 결과가 같아야 합니다.
        TransformState once, many;
        TransformInput combined;
        combined.right = combined.up = combined.turnLeft = combined.shrink = true;
        UpdateTransform(once, combined, 0.25f);
        for (int i = 0; i < 30; ++i) UpdateTransform(many, combined, 0.25f / 30.0f);
        Require(Near(once.moveX, many.moveX) && Near(once.moveY, many.moveY) &&
            Near(once.angleRadians, many.angleRadians) && Near(once.scale, many.scale) &&
            Near(std::hypot(once.moveX, once.moveY), TransformMoveSpeed * 0.25f),
            "All transform controls must depend on elapsed time and normalize diagonal movement.");

        TransformInput opposing;
        opposing.left = opposing.right = opposing.up = opposing.down = true;
        opposing.turnLeft = opposing.turnRight = opposing.shrink = opposing.grow = true;
        const auto before = once;
        UpdateTransform(once, opposing, 0.2f);
        Require(Near(once.moveX, before.moveX) && Near(once.moveY, before.moveY) &&
            Near(once.angleRadians, before.angleRadians) && Near(once.scale, before.scale),
            "Opposing keys must cancel each other.");
        UpdateTransform(once, combined, -1.0f);
        Require(Near(once.angleRadians, before.angleRadians) && Near(once.scale, before.scale),
            "Negative elapsed time must not change the transform.");

        UpdateTransform(many, combined, 100.0f);
        Require(Near(many.moveX, TransformMoveLimit) && Near(many.scale, TransformMinScale) &&
            std::abs(many.angleRadians) <= DirectX::XM_PI, "State bounds and angle wrapping must hold.");
        TransformInput grow; grow.grow = true;
        UpdateTransform(many, grow, 100.0f);
        Require(Near(many.scale, TransformMaxScale), "Scale must have an upper bound.");
        TransformInput reset; reset.reset = true;
        UpdateTransform(many, reset, 0.1f);
        Require(Near(many.moveX, 0) && Near(many.moveY, 0) && Near(many.angleRadians, 0) && Near(many.scale, 1),
            "Reset must restore position, rotation, and scale.");
        const auto fallback = Apply(BuildTransformConstants(many, 0), 0.3f, 0.2f);
        Require(Near(fallback.x, 0.3f), "Invalid aspect must fall back to a square view.");
        std::cout << "PASS: transform order, homogeneous coordinates, upload layout, time, bounds and reset.\n";
        return 0;
    } catch (const std::exception& error) {
        std::cerr << "FAIL: " << error.what() << '\n';
        return 1;
    }
}
