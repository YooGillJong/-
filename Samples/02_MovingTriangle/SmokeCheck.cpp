#include "SmokeCheck.h"

#include <wrl/client.h>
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
    Require(SUCCEEDED(result), "Cannot read the rendered frame for movement verification.");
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
    Require(static_cast<bool>(file), "Cannot save the movement verification BMP.");
}
}

void VerifyMovementFrame(ID3D11Device* device, ID3D11DeviceContext* context,
    IDXGISwapChain* swapChain, const MovementConstants& movement, unsigned frame,
    const std::filesystem::path& capturePath) {
    // Test-only GPU readback. Ordinary interactive frames never run this code.
    static Bounds baseline{};
    static bool hasBaseline = false;
    const float expectedX = frame == 0 || frame == 59 ? 0.0f : std::min(MovementLimit, MovementSpeed * 0.5f);
    const float expectedY = frame == 45 ? std::min(MovementLimit, MovementSpeed * 0.25f) : 0.0f;
    Require(std::abs(movement.moveX - expectedX) < 0.0001f && std::abs(movement.moveY - expectedY) < 0.0001f,
        "Scripted input did not produce the expected CPU translation.");

    ComPtr<ID3D11Texture2D> source, staging;
    CheckCapture(swapChain->GetBuffer(0, IID_PPV_ARGS(&source)));
    D3D11_TEXTURE2D_DESC desc{};
    source->GetDesc(&desc);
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
    if (frame == 0) { baseline = current; hasBaseline = true; }
    else {
        Require(hasBaseline, "Movement baseline was not captured.");
        const auto dx = static_cast<int>(std::lround(movement.moveX * static_cast<float>(desc.Width) * 0.5f));
        const auto dy = static_cast<int>(std::lround(-movement.moveY * static_cast<float>(desc.Height) * 0.5f));
        Require(std::abs(current.left - baseline.left - dx) <= 2 && std::abs(current.right - baseline.right - dx) <= 2 &&
                std::abs(current.top - baseline.top - dy) <= 2 && std::abs(current.bottom - baseline.bottom - dy) <= 2,
            "GPU triangle position does not match the constant-buffer translation.");
    }
    SaveBmp(capturePath, desc.Width, desc.Height, std::move(pixels));
}
