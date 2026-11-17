#include "core/Camera.h"
#include "core/Mesh.h"
#include "core/Scene.h"

#include <cmath>
#include <iostream>
#include <stdexcept>

using namespace renderlab;
using namespace DirectX;
namespace {
void require(bool condition, const char* message) {
    if (!condition) throw std::runtime_error(message);
}
bool near(float a, float b, float epsilon = 0.0001f) { return std::abs(a - b) < epsilon; }

void validateMesh(const MeshData& mesh) {
    require(!mesh.vertices.empty() && mesh.indices.size() % 3 == 0, "Mesh must contain complete triangles.");
    for (const auto index : mesh.indices) require(index < mesh.vertices.size(), "Invalid mesh index.");
    for (std::size_t i = 0; i < mesh.indices.size(); i += 3) {
        const auto& a = mesh.vertices[mesh.indices[i]];
        const auto& b = mesh.vertices[mesh.indices[i + 1]];
        const auto& c = mesh.vertices[mesh.indices[i + 2]];
        const auto cross = XMVector3Cross(XMLoadFloat3(&b.position) - XMLoadFloat3(&a.position), XMLoadFloat3(&c.position) - XMLoadFloat3(&a.position));
        require(XMVectorGetX(XMVector3LengthSq(cross)) > 1e-10f, "Degenerate triangle.");
        require(XMVectorGetX(XMVector3Dot(cross, XMLoadFloat3(&a.normal))) > 0, "Inconsistent winding / normal.");
    }
}

void cameraTests() {
    Camera camera;
    camera.reset(true);
    const auto p = XMVector3TransformCoord(XMVectorZero(), camera.view() * camera.projection());
    require(near(XMVectorGetX(p), 0) && near(XMVectorGetY(p), 0), "Camera must aim at origin.");
    require(XMVectorGetZ(p) > 0 && XMVectorGetZ(p) < 1, "Origin must be inside depth range.");
    camera.move(0, 0, 1, 0.5f, false);
    require(near(camera.position().z, -1), "Camera movement must be time based.");
    camera.reset(true);
    camera.move(1, 0, 1, 1, false);
    const auto position = camera.position();
    require(near(std::hypot(position.x, position.z + 3), 4), "Diagonal motion must not be faster.");
    camera.look(1e5f, 1e5f);
    require(std::abs(camera.pitch()) < XM_PIDIV2 && std::abs(camera.yaw()) <= XM_PI, "Camera angles must remain bounded.");
}

void sceneTests() {
    Transform t;
    t.position = {3, 4, 5};
    t.scale = {2, 3, 4};
    const auto p = XMVector3TransformCoord(XMVectorSet(1, 1, 1, 1), t.matrix());
    require(near(XMVectorGetX(p), 5) && near(XMVectorGetY(p), 7) && near(XMVectorGetZ(p), 9), "Transform must apply scale before translation.");
    Scene scene;
    Camera camera;
    auto frame = scene.buildFrame(camera);
    require(frame.draws.size() == 5 && frame.draws[0].selected, "Showcase draw list / selection is invalid.");
    scene.selectNext();
    scene.adjustSelectedHeight(0.5f);
    require(near(scene.selected()->transform.position.y, 1.65f), "Selection edits must affect the selected entity.");
    scene.animate = false;
    const float yaw = scene.entities()[0].transform.rotation.y;
    scene.update(1);
    require(near(scene.entities()[0].transform.rotation.y, yaw), "Paused scene must remain still.");
    scene.animate = true;
    scene.update(1);
    require(scene.entities()[0].transform.rotation.y > yaw, "Animated scene must advance.");
    scene.load(SceneKind::Triangle);
    require(scene.buildFrame(camera).draws.size() == 1 && scene.selected()->material.unlit, "Triangle scene must be unlit.");
}
}

int main() {
    try {
        validateMesh(geometry::triangle());
        validateMesh(geometry::cube());
        validateMesh(geometry::plane());
        validateMesh(geometry::sphere());
        bool rejected = false;
        try { (void)geometry::sphere(2, 1); } catch (const std::invalid_argument&) { rejected = true; }
        require(rejected, "Invalid sphere tessellation must be rejected.");
        cameraTests();
        sceneTests();
        std::cout << "PASS: geometry winding, indices, camera, transforms, draw lists and animation.\n";
        return 0;
    } catch (const std::exception& error) {
        std::cerr << "FAIL: " << error.what() << '\n';
        return 1;
    }
}
