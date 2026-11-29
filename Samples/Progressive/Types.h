#pragma once
#include <DirectXMath.h>
#include <cstdint>
#include <string>
#include <vector>
#include <stdexcept>
#include <cmath>

namespace course {
// 06~15 공통 데이터: 위치·법선·UV. 법선은 표면이 향하는 방향이며 위치와 다릅니다.
struct Vertex { DirectX::XMFLOAT3 position, normal; DirectX::XMFLOAT2 uv; };
static_assert(sizeof(Vertex) == 32);
struct Mesh {
    std::vector<Vertex> vertices;
    std::vector<std::uint32_t> indices;
    DirectX::XMFLOAT3 center{};
    float radius = 0;
};
struct Image { unsigned width = 0, height = 0; std::vector<std::uint8_t> rgba; };
struct Transform {
    DirectX::XMFLOAT3 position{}, rotation{}, scale{1,1,1};
    DirectX::XMMATRIX matrix() const {
        using namespace DirectX;
        return XMMatrixScaling(scale.x,scale.y,scale.z) * XMMatrixRotationRollPitchYaw(rotation.x,rotation.y,rotation.z)
            * XMMatrixTranslation(position.x,position.y,position.z);
    }
};
inline DirectX::XMMATRIX NormalMatrix(DirectX::FXMMATRIX world) {
    // [06] 비균등 확대에서도 법선과 접평면이 수직이 되도록 역행렬의 전치를 사용합니다.
    if(std::abs(DirectX::XMVectorGetX(DirectX::XMMatrixDeterminant(world)))<1e-8f)
        throw std::runtime_error("Normal transform requires a nonzero scale/invertible World matrix");
    return DirectX::XMMatrixTranspose(DirectX::XMMatrixInverse(nullptr,world));
}
void UpdateBounds(Mesh& mesh);
Mesh MakeCube();
Mesh MakePlane();
Image MakeChecker();
}
