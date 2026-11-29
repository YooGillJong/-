#pragma once
#include "Types.h"
#include <DirectXCollision.h>
#include <cmath>
namespace course {
// [14] 카메라의 절두체를 World로 옮긴 뒤 보수적인 Bounding Sphere와 비교합니다.
inline DirectX::BoundingFrustum WorldFrustum(DirectX::FXMMATRIX projection,DirectX::CXMMATRIX view) {
    DirectX::BoundingFrustum camera,world;DirectX::BoundingFrustum::CreateFromMatrix(camera,projection);
    camera.Transform(world,DirectX::XMMatrixInverse(nullptr,view));return world;
}
inline bool Visible(const DirectX::BoundingFrustum& frustum,const DirectX::XMFLOAT3& center,float radius,DirectX::FXMMATRIX world) {
    using namespace DirectX;
    BoundingSphere sphere;XMStoreFloat3(&sphere.Center,XMVector3TransformCoord(XMLoadFloat3(&center),world));
    // Frobenius norm은 임의의 부모 비균등 확대·회전으로 생기는 shear에도 보수적인 상한입니다.
    XMFLOAT4X4 m;XMStoreFloat4x4(&m,world);
    float squared=m._11*m._11+m._12*m._12+m._13*m._13+m._21*m._21+m._22*m._22+m._23*m._23+m._31*m._31+m._32*m._32+m._33*m._33;
    sphere.Radius=radius*std::sqrt(squared);
    return frustum.Contains(sphere)!=DISJOINT;
}
struct InstanceData { DirectX::XMFLOAT4X4 world,normal;DirectX::XMFLOAT4 tint; };
static_assert(sizeof(InstanceData)==144);
}
