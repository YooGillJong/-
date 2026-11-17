#include "core/Scene.h"

namespace renderlab {
using namespace DirectX;

void Scene::load(SceneKind kind) {
    kind_ = kind;
    entities_.clear();
    selected_ = 0;
    animate = true;
    if (kind == SceneKind::Triangle) {
        Entity triangle{"Hello Triangle", TriangleMesh};
        triangle.material.unlit = true;
        entities_.push_back(triangle);
        return;
    }

    Entity cube{"Coral / Cube", CubeMesh};
    cube.transform.position = {-2.4f, 1.05f, 0.2f};
    cube.transform.rotation = {0.08f, 0.45f, 0.0f};
    cube.transform.scale = {0.9f, 0.9f, 0.9f};
    cube.material = {{0.95f, 0.20f, 0.14f}, 0.42f};
    entities_.push_back(cube);

    Entity sphere{"Jade / Sphere", SphereMesh};
    sphere.transform.position = {0.0f, 1.15f, 1.2f};
    sphere.transform.scale = {1.1f, 1.1f, 1.1f};
    sphere.material = {{0.06f, 0.65f, 0.43f}, 0.24f};
    entities_.push_back(sphere);

    Entity tower{"Cobalt / Tower", CubeMesh};
    tower.transform.position = {2.5f, 1.65f, 1.0f};
    tower.transform.scale = {0.65f, 1.65f, 0.65f};
    tower.transform.rotation.y = -0.35f;
    tower.material = {{0.12f, 0.32f, 0.94f}, 0.32f};
    entities_.push_back(tower);

    Entity small{"Amber / Cube", CubeMesh};
    small.transform.position = {1.8f, 0.48f, -1.9f};
    small.transform.scale = {0.45f, 0.45f, 0.45f};
    small.transform.rotation.y = 0.4f;
    small.material = {{1.0f, 0.58f, 0.08f}, 0.6f};
    entities_.push_back(small);

    Entity floor{"Ground / Grid", PlaneMesh};
    floor.transform.scale = {30.0f, 1.0f, 30.0f};
    floor.material = {{0.13f, 0.16f, 0.21f}, 0.9f};
    entities_.push_back(floor);
}

void Scene::update(float dt) {
    if (!animate || kind_ == SceneKind::Triangle) return;
    entities_[0].transform.rotation.y += dt * 0.35f;
    entities_[3].transform.rotation.y -= dt * 0.55f;
}

void Scene::selectNext() {
    if (!entities_.empty()) selected_ = (selected_ + 1) % entities_.size();
}

void Scene::adjustSelectedHeight(float delta) {
    if (!entities_.empty() && entities_[selected_].mesh != PlaneMesh)
        entities_[selected_].transform.position.y += delta;
}

const Entity* Scene::selected() const {
    return entities_.empty() ? nullptr : &entities_[selected_];
}

FrameData Scene::buildFrame(const Camera& camera) const {
    FrameData frame{};
    XMStoreFloat4x4(&frame.viewProjection, camera.view() * camera.projection());
    frame.cameraPosition = camera.position();
    frame.draws.reserve(entities_.size());
    for (std::size_t i = 0; i < entities_.size(); ++i) {
        const auto& entity = entities_[i];
        if (!entity.visible) continue;
        DrawItem item{entity.mesh, {}, entity.material, i == selected_};
        XMStoreFloat4x4(&item.world, entity.transform.matrix());
        frame.draws.push_back(item);
    }
    return frame;
}
} // namespace renderlab
