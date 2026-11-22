#include "SmokeCheck.h"
#include "Triangle.h"

#include <wrl/client.h>
#include <array>
#include <cmath>
#include <cstring>
#include <fstream>
#include <limits>
#include <stdexcept>
#include <vector>

using Microsoft::WRL::ComPtr;
namespace {
struct Bounds { int left, top, right, bottom; };

void Require(bool value, const char* message) {
    if (!value) throw std::runtime_error(message);
}
void CheckCapture(HRESULT result) {
    Require(SUCCEEDED(result), "Cannot read the rendered frame for transform verification.");
}

void SaveBmp(const std::filesystem::path& path, UINT width, UINT height, std::vector<BYTE> pixels) {
    // The sample swap chain is RGBA; a 32-bit Windows BMP stores BGRA.
    for (std::size_t i = 0; i < pixels.size(); i += 4) {
        std::swap(pixels[i], pixels[i + 2]);
        pixels[i + 3] = 255;
    }
    BITMAPFILEHEADER fileHeader{};
    fileHeader.bfType = 0x4D42;
    fileHeader.bfOffBits = sizeof(BITMAPFILEHEADER) + sizeof(BITMAPINFOHEADER);
    fileHeader.bfSize = fileHeader.bfOffBits + static_cast<DWORD>(pixels.size());
    BITMAPINFOHEADER info{};
    info.biSize = sizeof(BITMAPINFOHEADER);
    info.biWidth = static_cast<LONG>(width);
    info.biHeight = -static_cast<LONG>(height); // top-down rows
    info.biPlanes = 1;
    info.biBitCount = 32;
    info.biCompression = BI_RGB;
    info.biSizeImage = static_cast<DWORD>(pixels.size());
    std::ofstream file(path, std::ios::binary);
    file.write(reinterpret_cast<const char*>(&fileHeader), sizeof(fileHeader));
    file.write(reinterpret_cast<const char*>(&info), sizeof(info));
    file.write(reinterpret_cast<const char*>(pixels.data()), static_cast<std::streamsize>(pixels.size()));
    Require(static_cast<bool>(file), "Cannot save the transform verification BMP.");
}
}

void VerifyTransformFrame(ID3D11Device* device, ID3D11DeviceContext* context,
    IDXGISwapChain* swapChain, const TransformState& state, unsigned frame,
    const std::filesystem::path& capturePath) {
    // Test-only GPU readback. Ordinary interactive frames never run this code.
    const bool reset = frame == 0 || frame == 119;
    const float expectedX = reset ? 0.0f : 0.3f;
    const float expectedAngle = !reset && frame >= 60 ? DirectX::XM_PI / 4.0f : 0.0f;
    const float expectedScale = !reset && frame >= 90 ? 0.7f : 1.0f;
    Require(std::abs(state.moveX - expectedX) < 0.0001f && std::abs(state.moveY) < 0.0001f &&
        std::abs(state.angleRadians - expectedAngle) < 0.0001f && std::abs(state.scale - expectedScale) < 0.0001f,
        "Scripted keys did not produce the expected CPU transform state.");

    ComPtr<ID3D11Texture2D> source, staging;
    CheckCapture(swapChain->GetBuffer(0, IID_PPV_ARGS(&source)));
    D3D11_TEXTURE2D_DESC desc{};
    source->GetDesc(&desc);
    if (frame == 105 || frame == 119)
        Require(desc.Width == 1200 && desc.Height == 600, "Resize verification did not reach the requested client size.");
    Require(desc.Format == DXGI_FORMAT_R8G8B8A8_UNORM, "Unexpected capture pixel format.");
    const std::size_t byteCount = static_cast<std::size_t>(desc.Width) * desc.Height * 4;
    Require(byteCount < std::numeric_limits<DWORD>::max() - 54, "Verification frame is too large.");
    desc.Usage = D3D11_USAGE_STAGING;
    desc.BindFlags = 0;
    desc.CPUAccessFlags = D3D11_CPU_ACCESS_READ;
    desc.MiscFlags = 0;
    CheckCapture(device->CreateTexture2D(&desc, nullptr, &staging));
    context->OMSetRenderTargets(0, nullptr, nullptr);
    context->CopyResource(staging.Get(), source.Get());
    std::vector<BYTE> pixels(byteCount);
    D3D11_MAPPED_SUBRESOURCE mapped{};
    CheckCapture(context->Map(staging.Get(), 0, D3D11_MAP_READ, 0, &mapped));
    for (UINT y = 0; y < desc.Height; ++y)
        std::memcpy(pixels.data() + static_cast<std::size_t>(y) * desc.Width * 4,
            static_cast<const BYTE*>(mapped.pData) + static_cast<std::size_t>(y) * mapped.RowPitch,
            static_cast<std::size_t>(desc.Width) * 4);
    context->Unmap(staging.Get(), 0);

    // Compare the triangle's actual image bounds, not just CPU values or API return codes.
    Bounds current{static_cast<int>(desc.Width), static_cast<int>(desc.Height), -1, -1};
    const int background[3]{pixels[0], pixels[1], pixels[2]};
    for (UINT y = 0; y < desc.Height; ++y) {
        for (UINT x = 0; x < desc.Width; ++x) {
            const auto index = (static_cast<std::size_t>(y) * desc.Width + x) * 4;
            if (std::abs(static_cast<int>(pixels[index]) - background[0]) <= 3 &&
                std::abs(static_cast<int>(pixels[index + 1]) - background[1]) <= 3 &&
                std::abs(static_cast<int>(pixels[index + 2]) - background[2]) <= 3) continue;
            current.left = std::min(current.left, static_cast<int>(x));
            current.right = std::max(current.right, static_cast<int>(x));
            current.top = std::min(current.top, static_cast<int>(y));
            current.bottom = std::max(current.bottom, static_cast<int>(y));
        }
    }
    Require(current.right > current.left && current.bottom > current.top, "The rendered triangle is missing.");
    // DirectXMath / BuildTransformConstants를 재사용하지 않고 독립적인 식으로 예상 픽셀을 구합니다.
    // 행렬 순서·전치·HLSL 읽기 오류가 테스트의 예상값 계산에도 그대로 섞이는 일을 피합니다.
    struct Point { float x, y; };
    std::array<Point, 3> expected{};
    const float width = static_cast<float>(desc.Width), height = static_cast<float>(desc.Height);
    const float aspect = width / height;
    const float cosine = std::cos(expectedAngle), sine = std::sin(expectedAngle);
    for (std::size_t i = 0; i < expected.size(); ++i) {
        const auto& vertex = TriangleVertices[i];
        const float x = expectedScale * (vertex.x * cosine - vertex.y * sine) + expectedX;
        const float y = expectedScale * (vertex.x * sine + vertex.y * cosine);
        expected[i] = {(x / aspect + 1.0f) * width * 0.5f, (1.0f - y) * height * 0.5f};
    }
    const float left = std::min({expected[0].x, expected[1].x, expected[2].x});
    const float right = std::max({expected[0].x, expected[1].x, expected[2].x});
    const float top = std::min({expected[0].y, expected[1].y, expected[2].y});
    const float bottom = std::max({expected[0].y, expected[1].y, expected[2].y});
    Require(std::abs(static_cast<float>(current.left) - left) <= 2.0f &&
            std::abs(static_cast<float>(current.right) - right) <= 2.0f &&
            std::abs(static_cast<float>(current.top) - top) <= 2.0f &&
            std::abs(static_cast<float>(current.bottom) - bottom) <= 2.0f,
        "GPU triangle bounds disagree with independent scale/rotation/translation/aspect calculations.");

    // 각 꼭짓점 근처의 내부 색도 비교합니다. 외곽뿐 아니라 정점 색의 이동까지 확인합니다.
    for (std::size_t corner = 0; corner < expected.size(); ++corner) {
        float x = 0, y = 0;
        for (std::size_t i = 0; i < expected.size(); ++i) {
            const float weight = i == corner ? 0.7f : 0.15f;
            x += weight * expected[i].x;
            y += weight * expected[i].y;
        }
        const int px = static_cast<int>(x), py = static_cast<int>(y);
        Require(px >= 0 && py >= 0 && px < static_cast<int>(desc.Width) && py < static_cast<int>(desc.Height),
            "Verification sample is outside the frame.");
        const auto index = (static_cast<std::size_t>(py) * desc.Width + static_cast<UINT>(px)) * 4;
        const float expectedRed = (corner == 0 ? 0.7f : 0.15f) * 255.0f;
        const float expectedGreen = (corner == 2 ? 0.3f : 0.85f) * 255.0f;
        const float expectedBlue = (corner == 2 ? 0.7f : 0.15f) * 255.0f;
        Require(std::abs(static_cast<float>(pixels[index]) - expectedRed) <= 4.0f &&
                std::abs(static_cast<float>(pixels[index + 1]) - expectedGreen) <= 4.0f &&
                std::abs(static_cast<float>(pixels[index + 2]) - expectedBlue) <= 4.0f,
            "Transformed vertex colors do not match expected positions.");
    }
    SaveBmp(capturePath, desc.Width, desc.Height, std::move(pixels));
}
