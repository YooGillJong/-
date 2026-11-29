#include "Camera.h"
#include "Cube.h"
#include "TextureResources.h"
#include <iterator>
#include <iostream>
#include <stdexcept>

namespace {
void Require(bool value, const char* message) { if (!value) throw std::runtime_error(message); }
bool Near(float a, float b) { return std::abs(a - b) < 0.0001f; }
DirectX::XMFLOAT4 Project(float x, float y, float z, DirectX::FXMMATRIX matrix) {
    DirectX::XMFLOAT4 result;
    DirectX::XMStoreFloat4(&result, DirectX::XMVector4Transform(DirectX::XMVectorSet(x, y, z, 1), matrix));
    return result;
}
}
int main() {
    try {
        Require(std::size(CubeVertices) == 24 && std::size(CubeIndices) == CubeIndexCount, "Cube geometry counts are invalid.");
        Require(sizeof(Vertex) == 32 && offsetof(Vertex,u) == 24 && sizeof(TextureConstants) == 16,
            "Vertex UV and constant buffer layouts must match HLSL.");
        for (unsigned face=0;face<6;++face) {
            const float expected[4][2]{{0,1},{0,0},{1,0},{1,1}};
            for (unsigned corner=0;corner<4;++corner) {
                const auto& vertex = CubeVertices[face*4+corner];
                Require(vertex.u == expected[corner][0] && vertex.v == expected[corner][1], "UV orientation must agree on all faces.");
            }
        }
        const auto pixels = MakeCheckerTexture();
        Require(sizeof(pixels) == 16384 && TextureRowPitch == 256, "Texture size and row pitch must match the packed RGBA array.");
        Require(pixels[8*64+8].r == 55 && pixels[8*64+16].r == 235, "Checker cells must alternate.");
        Require(pixels[0].r == 255 && pixels[63].g == 255 && pixels[63*64].b == 255 && pixels.back().g == 220,
            "Four texture corner markers must preserve orientation.");
        for (const auto& pixel : pixels) Require(pixel.a == 255, "All texture texels must be opaque.");
        TextureSettings texture;
        Require(SamplerIndex(texture) == 0, "Default sampler must be Point+Wrap.");
        TextureInput options; options.toggleTexture = options.toggleFilter = options.toggleRepeat = options.toggleAddress = true;
        UpdateTextureSettings(texture,options);
        Require(texture.constants.enabled == 0 && texture.constants.repeat == 4 && SamplerIndex(texture) == 3,
            "Texture options must toggle independently to Linear+Clamp.");
        options = TextureInput{}; options.reset = true; UpdateTextureSettings(texture,options);
        Require(texture.constants.enabled == 1 && texture.constants.repeat == 1 && SamplerIndex(texture) == 0,
            "Reset must restore texture options.");
        for (const auto index : CubeIndices) Require(index < std::size(CubeVertices), "Cube index is outside the vertex buffer.");
        for (unsigned i = 0; i < CubeIndexCount; i += 3) {
            const auto& a = CubeVertices[CubeIndices[i]]; const auto& b = CubeVertices[CubeIndices[i + 1]];
            const auto& c = CubeVertices[CubeIndices[i + 2]];
            const float nx = (b.y-a.y)*(c.z-a.z)-(b.z-a.z)*(c.y-a.y);
            const float ny = (b.z-a.z)*(c.x-a.x)-(b.x-a.x)*(c.z-a.z);
            const float nz = (b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
            Require(nx * a.x + ny * a.y + nz * a.z > 0, "Cube triangles must be nondegenerate and wind outward.");
        }
        CubeState state;
        const auto view = BuildView(state);
        DirectX::XMFLOAT4 eyeInView;
        DirectX::XMStoreFloat4(&eyeInView, DirectX::XMVector4Transform(CameraEye(state), view));
        Require(Near(eyeInView.x,0) && Near(eyeInView.y,0) && Near(eyeInView.z,0), "View must place the camera at the origin.");
        const auto target = Project(0,0,0.6f,view);
        Require(Near(target.x,0) && Near(target.y,0) && Near(target.z,state.cameraDistance), "Orbit target must lie on the forward view axis.");
        const auto projection = BuildProjection(2.0f);
        const auto nearPoint = Project(0,0,CameraNear,projection), farPoint = Project(0,0,CameraFar,projection);
        Require(Near(nearPoint.z/nearPoint.w,0) && Near(farPoint.z/farPoint.w,1), "Standard depth projection must map near/far to 0/1.");
        const auto closePoint = Project(1,0,2,projection), distantPoint = Project(1,0,4,projection);
        Require(Near(closePoint.x/closePoint.w,2*distantPoint.x/distantPoint.w) && Near(closePoint.w,2),
            "Perspective divide must make distant points appear smaller.");
        const auto square = Project(1,0,2,BuildProjection(1));
        Require(Near(square.x/square.w,2*closePoint.x/closePoint.w), "Aspect must be included in perspective projection.");
        const auto constants = BuildCubeConstants(state, 4.0f/3.0f, 0);
        const auto center = Project(0,0,0,DirectX::XMLoadFloat4x4(&constants.worldViewProjection));
        Require(center.w > 0 && center.z / center.w > 0 && center.z / center.w < 1, "Cube center must be in the camera depth range.");

        CubeState once, many;
        CubeInput input; input.orbitRight = input.orbitUp = input.closer = input.turnRight = true;
        UpdateCubeState(once,input,0.25f);
        for (int i=0;i<30;++i) UpdateCubeState(many,input,0.25f/30);
        Require(Near(once.cameraYaw,many.cameraYaw) && Near(once.cameraPitch,many.cameraPitch) &&
            Near(once.cameraDistance,many.cameraDistance) && Near(once.cubeYaw,many.cubeYaw), "Controls must depend on time, not frame count.");
        UpdateCubeState(many,input,100);
        Require(Near(many.cameraPitch,1.2f) && Near(many.cameraDistance,3), "Camera limits must avoid invalid look-at geometry.");
        CubeInput toggles; toggles.toggleDepth = toggles.toggleOrder = toggles.toggleAnimation = true;
        UpdateCubeState(many,toggles,0);
        Require(!many.depthEnabled && many.reverseOrder && many.animate, "Experiment toggles must change independently.");
        const float beforeAnimation = many.cubeYaw;
        UpdateCubeState(many,CubeInput{},0.2f);
        Require(Near(many.cubeYaw,beforeAnimation+0.1f), "Automatic rotation must progress with elapsed time.");
        CubeInput stop; stop.toggleAnimation=true;
        UpdateCubeState(many,stop,0.2f);
        Require(!many.animate && Near(many.cubeYaw,beforeAnimation+0.1f), "Stopping animation must preserve cube orientation.");
        CubeInput reset; reset.reset=true; UpdateCubeState(many,reset,0);
        Require(Near(many.cameraYaw,state.cameraYaw) && Near(many.cameraDistance,state.cameraDistance) &&
            many.depthEnabled && !many.reverseOrder && !many.animate, "Reset must restore camera and experiment options.");
        std::cout << "PASS: UV layout, checker RGBA/pitch/orientation, texture controls, cube camera and reset.\n";
        return 0;
    } catch (const std::exception& error) { std::cerr << error.what() << '\n'; return 1; }
}
