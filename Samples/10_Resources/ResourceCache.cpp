#include "ResourceCache.h"
namespace course {
GpuMesh UploadMesh(ID3D11Device* device,const Mesh& mesh) {
    if(mesh.vertices.empty()||mesh.indices.empty()||mesh.vertices.size()>3000000||mesh.indices.size()>9000000)
        throw std::runtime_error("Invalid mesh upload size");
    for(auto index:mesh.indices) if(index>=mesh.vertices.size())throw std::runtime_error("Mesh index out of range");
    GpuMesh result;result.count=static_cast<UINT>(mesh.indices.size());result.center=mesh.center;result.radius=mesh.radius;
    D3D11_BUFFER_DESC desc{};desc.Usage=D3D11_USAGE_IMMUTABLE;desc.BindFlags=D3D11_BIND_VERTEX_BUFFER;
    desc.ByteWidth=static_cast<UINT>(mesh.vertices.size()*sizeof(Vertex));D3D11_SUBRESOURCE_DATA data{};data.pSysMem=mesh.vertices.data();
    Check(device->CreateBuffer(&desc,&data,&result.vertices),"Upload vertex buffer");
    desc.BindFlags=D3D11_BIND_INDEX_BUFFER;desc.ByteWidth=static_cast<UINT>(mesh.indices.size()*sizeof(std::uint32_t));data.pSysMem=mesh.indices.data();
    Check(device->CreateBuffer(&desc,&data,&result.indices),"Upload index buffer");return result;
}
ComPtr<ID3D11ShaderResourceView> UploadImage(ID3D11Device* device,const Image& image) {
    if(!image.width||!image.height||image.rgba.size()!=static_cast<std::size_t>(image.width)*image.height*4)
        throw std::runtime_error("Invalid image upload size");
    D3D11_TEXTURE2D_DESC desc{};desc.Width=image.width;desc.Height=image.height;desc.MipLevels=1;desc.ArraySize=1;
    desc.Format=DXGI_FORMAT_R8G8B8A8_UNORM;desc.SampleDesc.Count=1;desc.Usage=D3D11_USAGE_IMMUTABLE;desc.BindFlags=D3D11_BIND_SHADER_RESOURCE;
    D3D11_SUBRESOURCE_DATA data{};data.pSysMem=image.rgba.data();data.SysMemPitch=image.width*4;
    ComPtr<ID3D11Texture2D> texture;Check(device->CreateTexture2D(&desc,&data,&texture),"Upload image");
    ComPtr<ID3D11ShaderResourceView> view;Check(device->CreateShaderResourceView(texture.Get(),nullptr,&view),"Create image SRV");return view;
}
}
