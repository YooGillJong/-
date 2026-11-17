#pragma once
#include "core/Types.h"

namespace renderlab::geometry {
[[nodiscard]] MeshData triangle();
[[nodiscard]] MeshData cube();
[[nodiscard]] MeshData plane();
[[nodiscard]] MeshData sphere(std::uint32_t slices = 48, std::uint32_t stacks = 24);
} // namespace renderlab::geometry
