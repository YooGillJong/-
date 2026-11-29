#pragma once
#include "Types.h"
#include <stdexcept>
namespace course {
struct Material { DirectX::XMFLOAT4 tint{1,1,1,1}; unsigned texture=0; };
struct Node {
    std::string name; unsigned mesh=0,material=0; int parent=-1;
    Transform local; bool visible=true,castsShadow=true;
};
// [09] Scene은 CPU 데이터입니다. DirectX 리소스 포인터를 갖지 않습니다.
class Scene {
public:
    std::vector<Node> nodes;std::vector<Material> materials;
    unsigned add(Node node) {
        if(node.parent>=static_cast<int>(nodes.size())||node.parent< -1) throw std::runtime_error("Parent must already exist");
        nodes.push_back(std::move(node));return static_cast<unsigned>(nodes.size()-1);
    }
    std::vector<DirectX::XMFLOAT4X4> worlds() const {
        std::vector<DirectX::XMFLOAT4X4> result(nodes.size());
        for(std::size_t i=0;i<nodes.size();++i) {
            auto world=nodes[i].local.matrix();
            if(nodes[i].parent>=0) {
                if(nodes[i].parent>=static_cast<int>(i)) throw std::runtime_error("Scene parent order/cycle invalid");
                // 행 벡터 규약: 자식 Local → 부모 World.
                world=world*DirectX::XMLoadFloat4x4(&result[nodes[i].parent]);
            }
            DirectX::XMStoreFloat4x4(&result[i],world);
        }
        return result;
    }
    std::vector<bool> visibility() const {
        std::vector<bool> result(nodes.size());
        for(std::size_t i=0;i<nodes.size();++i) {
            if(nodes[i].parent>=static_cast<int>(i)||nodes[i].parent< -1)throw std::runtime_error("Invalid visibility parent");
            result[i]=nodes[i].visible&&(nodes[i].parent<0||result[nodes[i].parent]);
        }
        return result;
    }
};
Scene MakeScene(unsigned level);
}
