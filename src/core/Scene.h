#pragma once
#include "core/Camera.h"
#include "core/Types.h"

#include <cstddef>

namespace renderlab {
// Stable application asset IDs; each backend can resolve them independently.
inline constexpr MeshId TriangleMesh = 1;
inline constexpr MeshId CubeMesh = 2;
inline constexpr MeshId PlaneMesh = 3;
inline constexpr MeshId SphereMesh = 4;

class Scene {
public:
    explicit Scene(SceneKind kind = SceneKind::Showcase) { load(kind); }
    void load(SceneKind kind);
    void update(float deltaSeconds);
    void selectNext();
    void adjustSelectedHeight(float delta);
    [[nodiscard]] FrameData buildFrame(const Camera& camera) const;
    [[nodiscard]] const Entity* selected() const;
    [[nodiscard]] const std::vector<Entity>& entities() const noexcept { return entities_; }
    [[nodiscard]] SceneKind kind() const noexcept { return kind_; }
    bool animate = true;

private:
    SceneKind kind_ = SceneKind::Showcase;
    std::vector<Entity> entities_;
    std::size_t selected_ = 0;
};
} // namespace renderlab
