#pragma once

#include "core/Types.h"
#include <d3d11.h>
#include <wrl/client.h>
#include <filesystem>
#include <unordered_map>

namespace renderlab::dx11 {
using Microsoft::WRL::ComPtr;

struct GpuMesh {
    ComPtr<ID3D11Buffer> vertexBuffer;
    ComPtr<ID3D11Buffer> indexBuffer;
    UINT indexCount = 0;
};

// Deliberately DX11-specific. Future explicit APIs own their own resource lifetimes.
class ResourceManager {
public:
    void initialize(ID3D11Device* device, const std::filesystem::path& shaderDirectory);
    void upload(MeshId id, const MeshData& mesh);
    void reloadShaders(); // compiles both stages before replacing the live pipeline
    [[nodiscard]] const GpuMesh& mesh(MeshId id) const;
    void bindPipeline(ID3D11DeviceContext* context) const;

private:
    ComPtr<ID3D11Device> device_;
    std::filesystem::path shaderDirectory_;
    std::unordered_map<MeshId, GpuMesh> meshes_;
    ComPtr<ID3D11VertexShader> vertexShader_;
    ComPtr<ID3D11PixelShader> pixelShader_;
    ComPtr<ID3D11InputLayout> inputLayout_;
};
} // namespace renderlab::dx11
