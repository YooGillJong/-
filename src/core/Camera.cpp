#include "core/Camera.h"

#include <algorithm>
#include <cmath>

namespace renderlab {
using namespace DirectX;

void Camera::reset(bool triangle) noexcept {
    position_ = triangle ? XMFLOAT3{0.0f, 0.0f, -3.0f} : XMFLOAT3{0.0f, 3.4f, -9.0f};
    pitch_ = triangle ? 0.0f : 0.21f;
    yaw_ = 0.0f;
}

void Camera::look(float dx, float dy) noexcept {
    yaw_ = std::remainder(yaw_ + dx * 0.0025f, XM_2PI);
    pitch_ = std::clamp(pitch_ + dy * 0.0025f, -XM_PIDIV2 + 0.02f, XM_PIDIV2 - 0.02f);
}

void Camera::move(float right, float up, float forward, float dt, bool fast) noexcept {
    const XMMATRIX rotation = XMMatrixRotationRollPitchYaw(pitch_, yaw_, 0.0f);
    XMVECTOR direction = XMVector3TransformNormal(XMVectorSet(right, 0.0f, forward, 0.0f), rotation);
    direction = XMVectorAdd(direction, XMVectorSet(0.0f, up, 0.0f, 0.0f));
    if (XMVectorGetX(XMVector3LengthSq(direction)) > 0.00001f) {
        direction = XMVector3Normalize(direction);
        XMStoreFloat3(&position_, XMVectorMultiplyAdd(direction, XMVectorReplicate(dt * (fast ? 12.0f : 4.0f)), XMLoadFloat3(&position_)));
    }
}

void Camera::setAspect(float aspect) noexcept {
    aspect_ = std::max(aspect, 0.01f);
}

XMMATRIX Camera::view() const noexcept {
    const XMVECTOR forward = XMVector3TransformNormal(XMVectorSet(0, 0, 1, 0), XMMatrixRotationRollPitchYaw(pitch_, yaw_, 0));
    return XMMatrixLookToLH(XMLoadFloat3(&position_), forward, XMVectorSet(0, 1, 0, 0));
}

XMMATRIX Camera::projection() const noexcept {
    return XMMatrixPerspectiveFovLH(XM_PIDIV4, aspect_, 0.05f, 250.0f);
}
} // namespace renderlab
