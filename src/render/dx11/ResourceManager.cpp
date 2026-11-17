#include "render/dx11/ResourceManager.h"
#include "platform/Diagnostics.h"

#include <d3dcompiler.h>
#include <cstddef>
#include <limits>

namespace renderlab::dx11 {
namespace {
ComPtr<ID3DBlob> compile(const std::filesystem::path& path, const char* entry, const char* target) {
    UINT flags = D3DCOMPILE_ENABLE_STRICTNESS | D3DCOMPILE_WARNINGS_ARE_ERRORS;
#ifdef RENDERLAB_DEBUG
    flags |= D3DCOMPILE_DEBUG | D3DCOMPILE_SKIP_OPTIMIZATION;
#else
    flags |= D3DCOMPILE_OPTIMIZATION_LEVEL3;
#endif
    ComPtr<ID3DBlob> bytecode, errors;
    const auto hr = D3DCompileFromFile(path.c_str(), nullptr, D3D_COMPILE_STANDARD_FILE_INCLUDE,
        entry, target, flags, 0, &bytecode, &errors);
    if (FAILED(hr)) {
        const std::string details = errors ? std::string(static_cast<const char*>(errors->GetBufferPointer()), errors->GetBufferSize()) : "No compiler diagnostics.";
        throw std::runtime_error(std::string("HLSL ") + entry + ": " + details);
    }
    return bytecode;
}
}

void ResourceManager::initialize(ID3D11Device* device, const std::filesystem::path& shaderDirectory) {
    device_ = device;
    shaderDirectory_ = shaderDirectory;
    reloadShaders();
}

void ResourceManager::upload(MeshId id, const MeshData& data) {
    if (data.vertices.empty() || data.indices.empty() || data.indices.size() % 3 != 0)
        throw std::invalid_argument("A triangle mesh requires vertices and complete index triples.");
    if (data.vertices.size() > std::numeric_limits<UINT>::max() / sizeof(Vertex) ||
        data.indices.size() > std::numeric_limits<UINT>::max() / sizeof(std::uint32_t))
        throw std::invalid_argument("Mesh is too large for DX11 buffers.");
    for (const auto index : data.indices)
        if (index >= data.vertices.size()) throw std::invalid_argument("Mesh index out of bounds.");

    GpuMesh gpu;
    D3D11_BUFFER_DESC desc{};
    desc.Usage = D3D11_USAGE_IMMUTABLE;
    desc.ByteWidth = static_cast<UINT>(data.vertices.size() * sizeof(Vertex));
    desc.BindFlags = D3D11_BIND_VERTEX_BUFFER;
    D3D11_SUBRESOURCE_DATA initial{data.vertices.data(), 0, 0};
    check(device_->CreateBuffer(&desc, &initial, &gpu.vertexBuffer), "Create vertex buffer");
    desc.ByteWidth = static_cast<UINT>(data.indices.size() * sizeof(std::uint32_t));
    desc.BindFlags = D3D11_BIND_INDEX_BUFFER;
    initial.pSysMem = data.indices.data();
    check(device_->CreateBuffer(&desc, &initial, &gpu.indexBuffer), "Create index buffer");
    gpu.indexCount = static_cast<UINT>(data.indices.size());
    meshes_.insert_or_assign(id, std::move(gpu));
}

void ResourceManager::reloadShaders() {
    const auto vsCode = compile(shaderDirectory_ / L"Scene.hlsl", "VSMain", "vs_5_0");
    const auto psCode = compile(shaderDirectory_ / L"Scene.hlsl", "PSMain", "ps_5_0");
    ComPtr<ID3D11VertexShader> vs;
    ComPtr<ID3D11PixelShader> ps;
    ComPtr<ID3D11InputLayout> layout;
    check(device_->CreateVertexShader(vsCode->GetBufferPointer(), vsCode->GetBufferSize(), nullptr, &vs), "Create vertex shader");
    check(device_->CreatePixelShader(psCode->GetBufferPointer(), psCode->GetBufferSize(), nullptr, &ps), "Create pixel shader");
    const D3D11_INPUT_ELEMENT_DESC elements[]{
        {"POSITION", 0, DXGI_FORMAT_R32G32B32_FLOAT, 0, offsetof(Vertex, position), D3D11_INPUT_PER_VERTEX_DATA, 0},
        {"NORMAL", 0, DXGI_FORMAT_R32G32B32_FLOAT, 0, offsetof(Vertex, normal), D3D11_INPUT_PER_VERTEX_DATA, 0},
        {"COLOR", 0, DXGI_FORMAT_R32G32B32_FLOAT, 0, offsetof(Vertex, color), D3D11_INPUT_PER_VERTEX_DATA, 0}
    };
    check(device_->CreateInputLayout(elements, static_cast<UINT>(std::size(elements)), vsCode->GetBufferPointer(), vsCode->GetBufferSize(), &layout), "Create input layout");
    vertexShader_ = std::move(vs);
    pixelShader_ = std::move(ps);
    inputLayout_ = std::move(layout);
    log("HLSL pipeline loaded (VSMain / PSMain, Shader Model 5.0).");
}

const GpuMesh& ResourceManager::mesh(MeshId id) const { return meshes_.at(id); }

void ResourceManager::bindPipeline(ID3D11DeviceContext* context) const {
    context->IASetInputLayout(inputLayout_.Get());
    context->IASetPrimitiveTopology(D3D11_PRIMITIVE_TOPOLOGY_TRIANGLELIST);
    context->VSSetShader(vertexShader_.Get(), nullptr, 0);
    context->PSSetShader(pixelShader_.Get(), nullptr, 0);
    context->GSSetShader(nullptr, nullptr, 0);
    context->HSSetShader(nullptr, nullptr, 0);
    context->DSSetShader(nullptr, nullptr, 0);
}
} // namespace renderlab::dx11
