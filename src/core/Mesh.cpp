#include "core/Mesh.h"

#include <array>
#include <cmath>
#include <stdexcept>

namespace renderlab::geometry {
using namespace DirectX;

MeshData triangle() {
    return {
        {{{0.0f, 1.0f, 0.0f}, {0, 0, -1}, {1.0f, 0.25f, 0.28f}},
         {{1.0f, -1.0f, 0.0f}, {0, 0, -1}, {0.2f, 0.85f, 0.65f}},
         {{-1.0f, -1.0f, 0.0f}, {0, 0, -1}, {0.2f, 0.45f, 1.0f}}},
        {0, 1, 2}
    };
}

MeshData cube() {
    MeshData data;
    // Each face owns four vertices so normals remain flat at the edges.
    const std::array<XMFLOAT3, 6> normals{{{0,0,-1}, {0,0,1}, {-1,0,0}, {1,0,0}, {0,1,0}, {0,-1,0}}};
    const std::array<std::array<XMFLOAT3, 4>, 6> faces{{
        {{{-1,-1,-1}, {-1,1,-1}, {1,1,-1}, {1,-1,-1}}},
        {{{1,-1,1}, {1,1,1}, {-1,1,1}, {-1,-1,1}}},
        {{{-1,-1,1}, {-1,1,1}, {-1,1,-1}, {-1,-1,-1}}},
        {{{1,-1,-1}, {1,1,-1}, {1,1,1}, {1,-1,1}}},
        {{{-1,1,-1}, {-1,1,1}, {1,1,1}, {1,1,-1}}},
        {{{-1,-1,1}, {-1,-1,-1}, {1,-1,-1}, {1,-1,1}}}
    }};
    for (std::uint32_t face = 0; face < 6; ++face) {
        const auto base = static_cast<std::uint32_t>(data.vertices.size());
        for (const auto& point : faces[face]) data.vertices.push_back({point, normals[face]});
        for (const auto index : {0u, 1u, 2u, 0u, 2u, 3u}) data.indices.push_back(base + index);
    }
    return data;
}

MeshData plane() {
    return {
        {{{-1,0,-1}, {0,1,0}}, {{-1,0,1}, {0,1,0}}, {{1,0,1}, {0,1,0}}, {{1,0,-1}, {0,1,0}}},
        {0,1,2,0,2,3}
    };
}

MeshData sphere(std::uint32_t slices, std::uint32_t stacks) {
    if (slices < 3 || stacks < 2 || slices > 512 || stacks > 512)
        throw std::invalid_argument("Sphere requires 3..512 slices and 2..512 stacks.");
    MeshData data;
    for (std::uint32_t y = 0; y <= stacks; ++y) {
        const float latitude = XM_PI * static_cast<float>(y) / static_cast<float>(stacks);
        for (std::uint32_t x = 0; x <= slices; ++x) {
            const float longitude = XM_2PI * static_cast<float>(x) / static_cast<float>(slices);
            const XMFLOAT3 p{std::sin(latitude) * std::cos(longitude), std::cos(latitude), std::sin(latitude) * std::sin(longitude)};
            data.vertices.push_back({p, p});
        }
    }
    for (std::uint32_t y = 0; y < stacks; ++y) {
        for (std::uint32_t x = 0; x < slices; ++x) {
            const auto a = y * (slices + 1) + x;
            const auto b = a + slices + 1;
            // Skip degenerate pole triangles.
            if (y > 0) for (const auto i : {a, a+1, b}) data.indices.push_back(i);
            if (y + 1 < stacks) for (const auto i : {a+1, b+1, b}) data.indices.push_back(i);
        }
    }
    return data;
}
} // namespace renderlab::geometry
