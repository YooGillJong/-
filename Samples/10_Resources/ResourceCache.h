#pragma once
#include "Dx.h"
#include "Types.h"
#include <unordered_map>
namespace course {
struct GpuMesh { ComPtr<ID3D11Buffer> vertices,indices; UINT count=0; DirectX::XMFLOAT3 center{};float radius=0; };
GpuMesh UploadMesh(ID3D11Device* device,const Mesh& mesh);
ComPtr<ID3D11ShaderResourceView> UploadImage(ID3D11Device* device,const Image& image);
// [10] 캐시의 소유자는 Renderer입니다. Scene은 mesh/material 번호만 갖습니다.
// 같은 key를 재요청하면 같은 GPU 객체를 반환합니다. clear 전에 Context 연결을 해제합니다.
class ResourceCache {
public:
    explicit ResourceCache(ID3D11Device* device):device_(device){}
    GpuMesh mesh(const std::string& key,const Mesh& cpu) {
        if(auto it=meshes_.find(key);it!=meshes_.end()){++hits;return it->second;}
        auto resource=UploadMesh(device_.Get(),cpu);meshes_.emplace(key,resource);++meshUploads;return resource;
    }
    ComPtr<ID3D11ShaderResourceView> image(const std::string& key,const Image& cpu) {
        if(auto it=images_.find(key);it!=images_.end()){++hits;return it->second;}
        auto resource=UploadImage(device_.Get(),cpu);images_.emplace(key,resource);++imageUploads;return resource;
    }
    void clear(){meshes_.clear();images_.clear();}
    unsigned hits=0,meshUploads=0,imageUploads=0;
private:
    ComPtr<ID3D11Device> device_;
    std::unordered_map<std::string,GpuMesh> meshes_;
    std::unordered_map<std::string,ComPtr<ID3D11ShaderResourceView>> images_;
};
}
