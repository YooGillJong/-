#pragma once

#include <DirectXMath.h>
#include <cstdint>
#include <string>
#include <vector>

namespace renderlab {

using MeshId = std::uint32_t;

struct Vertex {
    DirectX::XMFLOAT3 position;
    DirectX::XMFLOAT3 normal;
    DirectX::XMFLOAT3 color{1.0f, 1.0f, 1.0f};
};

// CPU-owned geometry. No device, context or GPU buffer leaks into the scene.
struct MeshData {
    std::vector<Vertex> vertices;
    std::vector<std::uint32_t> indices;
};

struct Transform {
    DirectX::XMFLOAT3 position{};
    DirectX::XMFLOAT3 rotation{}; // radians: pitch, yaw, roll
    DirectX::XMFLOAT3 scale{1.0f, 1.0f, 1.0f};

    [[nodiscard]] DirectX::XMMATRIX matrix() const noexcept {
        using namespace DirectX;
        return XMMatrixScaling(scale.x, scale.y, scale.z)
            * XMMatrixRotationRollPitchYaw(rotation.x, rotation.y, rotation.z)
            * XMMatrixTranslation(position.x, position.y, position.z);
    }
};

struct Material {
    DirectX::XMFLOAT3 albedo{1.0f, 1.0f, 1.0f};
    float roughness = 0.5f;
    bool unlit = false;
};

struct Entity {
    std::string name;
    MeshId mesh = 0;
    Transform transform;
    Material material;
    bool visible = true;
};

struct DrawItem {
    MeshId mesh;
    DirectX::XMFLOAT4X4 world;
    Material material;
    bool selected = false;
};

struct FrameData {
    DirectX::XMFLOAT4X4 viewProjection;
    DirectX::XMFLOAT3 cameraPosition;
    DirectX::XMFLOAT3 lightDirection{0.4f, -1.0f, 0.35f}; // direction light travels
    float lightIntensity = 2.2f;
    std::vector<DrawItem> draws;
};

enum class SceneKind { Triangle, Showcase };

} // namespace renderlab
