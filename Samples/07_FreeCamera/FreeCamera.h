#pragma once
#include <DirectXMath.h>
#include <algorithm>
#include <cmath>
namespace course {
// [07] yaw/pitch는 카메라 방향, position은 World 위치입니다. Orbit 목표점은 없습니다.
struct Camera {
    DirectX::XMFLOAT3 position{5,3,-8}; float yaw=-0.4636476f,pitch=-0.2621529f;
    DirectX::XMVECTOR forward() const {
        return DirectX::XMVectorSet(std::sin(yaw)*std::cos(pitch),std::sin(pitch),std::cos(yaw)*std::cos(pitch),0);
    }
    DirectX::XMMATRIX view() const {
        using namespace DirectX;
        auto eye=XMLoadFloat3(&position);
        return XMMatrixLookToLH(eye,forward(),XMVectorSet(0,1,0,0));
    }
    void update(float right,float up,float forwardInput,float mouseX,float mouseY,float dt,bool fast) {
        using namespace DirectX;
        yaw=std::remainder(yaw+mouseX*0.0025f,XM_2PI);
        pitch=std::clamp(pitch-mouseY*0.0025f,-1.5f,1.5f);
        auto f=forward(),r=XMVector3Normalize(XMVector3Cross(XMVectorSet(0,1,0,0),f));
        auto direction=r*right+f*forwardInput+XMVectorSet(0,up,0,0);
        if(XMVectorGetX(XMVector3LengthSq(direction))>0) {
            auto moved=XMLoadFloat3(&position)+XMVector3Normalize(direction)*(fast?10.0f:4.0f)*std::max(0.0f,dt);
            XMStoreFloat3(&position,moved);
        }
    }
};
}
