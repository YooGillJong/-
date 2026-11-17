#pragma once

#include <DirectXMath.h>

namespace renderlab {

class Camera {
public:
    void reset(bool triangle = false) noexcept;
    void look(float deltaX, float deltaY) noexcept;
    void move(float right, float up, float forward, float deltaSeconds, bool fast) noexcept;
    void setAspect(float aspect) noexcept;
    [[nodiscard]] DirectX::XMMATRIX view() const noexcept;
    [[nodiscard]] DirectX::XMMATRIX projection() const noexcept;
    [[nodiscard]] DirectX::XMFLOAT3 position() const noexcept { return position_; }
    [[nodiscard]] float pitch() const noexcept { return pitch_; }
    [[nodiscard]] float yaw() const noexcept { return yaw_; }

private:
    DirectX::XMFLOAT3 position_{0.0f, 3.4f, -9.0f};
    float pitch_ = 0.21f;
    float yaw_ = 0.0f;
    float aspect_ = 16.0f / 9.0f;
};

} // namespace renderlab
