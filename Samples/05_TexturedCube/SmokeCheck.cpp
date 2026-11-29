#include "SmokeCheck.h"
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
void Require(bool value, const char* message) { if (!value) throw std::runtime_error(message); }
void CheckCapture(HRESULT result) { Require(SUCCEEDED(result), "Cannot capture cube frame."); }
bool Near(float a, float b) { return std::abs(a - b) < 0.0001f; }

void SaveBmp(const std::filesystem::path& path, UINT width, UINT height, std::vector<BYTE> pixels) {
    for (std::size_t i = 0; i < pixels.size(); i += 4) { std::swap(pixels[i], pixels[i + 2]); pixels[i + 3] = 255; }
    BITMAPFILEHEADER header{};
    header.bfType = 0x4D42;
    header.bfOffBits = sizeof(BITMAPFILEHEADER) + sizeof(BITMAPINFOHEADER);
    header.bfSize = header.bfOffBits + static_cast<DWORD>(pixels.size());
    BITMAPINFOHEADER info{};
    info.biSize = sizeof(info); info.biWidth = static_cast<LONG>(width); info.biHeight = -static_cast<LONG>(height);
    info.biPlanes = 1; info.biBitCount = 32; info.biCompression = BI_RGB;
    info.biSizeImage = static_cast<DWORD>(pixels.size());
    std::ofstream file(path, std::ios::binary);
    file.write(reinterpret_cast<const char*>(&header), sizeof(header));
    file.write(reinterpret_cast<const char*>(&info), sizeof(info));
    file.write(reinterpret_cast<const char*>(pixels.data()), static_cast<std::streamsize>(pixels.size()));
    Require(static_cast<bool>(file), "Cannot save cube verification BMP.");
}

std::size_t DifferentPixels(const std::vector<BYTE>& a, const std::vector<BYTE>& b) {
    Require(a.size() == b.size(), "Comparison frame dimensions differ.");
    std::size_t different = 0;
    for (std::size_t i = 0; i < a.size(); i += 4)
        if (a[i] != b[i] || a[i + 1] != b[i + 1] || a[i + 2] != b[i + 2]) ++different;
    return different;
}
}

void QueueTextureSmokeInput(HWND window, unsigned frame) {
    for (const unsigned key : {unsigned('A'), unsigned('D'), unsigned('W'), unsigned('S'), unsigned('Q'), unsigned('E'),
        unsigned('O'), unsigned('R'), unsigned('T'), unsigned('F'), unsigned('U'), unsigned('B'),
        unsigned(VK_TAB), unsigned(VK_SPACE), unsigned(VK_RIGHT)})
        SendMessageW(window, WM_KEYUP, key, 0);
    if (frame == 1 || frame == 3) SendMessageW(window, WM_KEYDOWN, 'O', 0);
    if (frame == 2 || frame == 4) SendMessageW(window, WM_KEYDOWN, VK_TAB, 0);
    if (frame == 5 || frame == 6) SendMessageW(window, WM_KEYDOWN, 'T', 0);
    if (frame == 7) SendMessageW(window, WM_KEYDOWN, 'F', 0);
    if (frame == 8) SendMessageW(window, WM_KEYDOWN, 'U', 0);
    if (frame == 9) SendMessageW(window, WM_KEYDOWN, 'B', 0);
    if (frame == 11 || frame == 125) SendMessageW(window, WM_KEYDOWN, 'R', 0);
    if (frame >= 15 && frame <= 44) SendMessageW(window, WM_KEYDOWN, 'D', 0);
    if (frame >= 45 && frame <= 74) SendMessageW(window, WM_KEYDOWN, 'W', 0);
    if (frame >= 75 && frame <= 104) SendMessageW(window, WM_KEYDOWN, 'E', 0);
    if (frame >= 105 && frame <= 124) SendMessageW(window, WM_KEYDOWN, VK_RIGHT, 0);
}

bool IsTextureCaptureFrame(unsigned frame) {
    return frame <= 9 || frame == 11 || frame == 44 || frame == 74 || frame == 104 || frame == 115 || frame == 124 || frame == 129;
}

void VerifyTextureFrame(ID3D11Device* device, ID3D11DeviceContext* context, IDXGISwapChain* swapChain,
    const CubeState& state, const TextureSettings& settings, unsigned frame, const std::filesystem::path& capturePath) {
    static std::vector<BYTE> baseline, depthOffReverse, previousCamera, previousTexture;
    const CubeState initial;
    if (frame <= 4) {
        Require(state.depthEnabled == (frame != 2 && frame != 3) && state.reverseOrder == (frame == 1 || frame == 2),
            "Depth/order key toggles did not reach the expected state.");
    }
    if (frame == 44) Require(Near(state.cameraYaw, initial.cameraYaw + 0.5f), "Camera horizontal input failed.");
    if (frame == 74) Require(Near(state.cameraPitch, initial.cameraPitch + 0.5f), "Camera vertical input failed.");
    if (frame == 104) Require(Near(state.cameraDistance, 5.0f), "Camera distance input failed.");
    if (frame == 124) Require(Near(state.cubeYaw, initial.cubeYaw + 20.0f / 60.0f), "Cube rotation input failed.");
    if (frame == 129) Require(Near(state.cameraYaw, initial.cameraYaw) && Near(state.cameraPitch, initial.cameraPitch) &&
        Near(state.cameraDistance, initial.cameraDistance) && Near(state.cubeYaw, initial.cubeYaw) &&
        state.depthEnabled && !state.reverseOrder && !state.animate, "Scene reset failed.");

    ComPtr<ID3D11Texture2D> source, staging;
    CheckCapture(swapChain->GetBuffer(0, IID_PPV_ARGS(&source)));
    D3D11_TEXTURE2D_DESC desc{}; source->GetDesc(&desc);
    if (frame >= 115) Require(desc.Width == 1200 && desc.Height == 600, "Resize did not update the render target.");
    Require(desc.Format == DXGI_FORMAT_R8G8B8A8_UNORM, "Unexpected capture format.");
    const std::size_t bytes = static_cast<std::size_t>(desc.Width) * desc.Height * 4;
    Require(bytes < std::numeric_limits<DWORD>::max() - 54, "Capture is too large.");
    desc.Usage = D3D11_USAGE_STAGING; desc.BindFlags = 0;
    desc.CPUAccessFlags = D3D11_CPU_ACCESS_READ; desc.MiscFlags = 0;
    CheckCapture(device->CreateTexture2D(&desc, nullptr, &staging));
    context->OMSetRenderTargets(0, nullptr, nullptr);
    context->CopyResource(staging.Get(), source.Get());
    std::vector<BYTE> pixels(bytes);
    D3D11_MAPPED_SUBRESOURCE mapped{};
    CheckCapture(context->Map(staging.Get(), 0, D3D11_MAP_READ, 0, &mapped));
    for (UINT y = 0; y < desc.Height; ++y)
        std::memcpy(pixels.data() + static_cast<std::size_t>(y) * desc.Width * 4,
            static_cast<const BYTE*>(mapped.pData) + static_cast<std::size_t>(y) * mapped.RowPitch,
            static_cast<std::size_t>(desc.Width) * 4);
    context->Unmap(staging.Get(), 0);

    std::size_t orange = 0, blue = 0;
    for (std::size_t i = 0; i < pixels.size(); i += 4) {
        if (pixels[i] > 40 && pixels[i] > pixels[i + 2] * 2) ++orange;
        if (pixels[i + 2] > 40 && pixels[i + 2] > pixels[i] * 2) ++blue;
    }
    Require(orange > 100 && blue > 100, "Both colored cubes must be visible.");
    if (frame == 0) { baseline = pixels; previousCamera = pixels; }
    if (frame == 1 || frame == 4 || frame == 6 || frame == 11)
        Require(DifferentPixels(baseline, pixels) == 0, "Opaque rendering with depth must be independent of object draw order.");
    if (frame == 2) {
        Require(DifferentPixels(baseline, pixels) > 100, "Disabling depth must visibly change cube occlusion.");
        depthOffReverse = pixels;
    }
    if (frame == 3)
        Require(DifferentPixels(depthOffReverse, pixels) > 100, "Without depth, changing draw order must change the overlap.");
    if (frame == 5) {
        Require(settings.constants.enabled == 0 && DifferentPixels(baseline, pixels) > 100,
            "Disabling texture must reveal the original vertex colors.");
    }
    if (frame == 6) { Require(settings.constants.enabled == 1, "Texture did not re-enable."); previousTexture = pixels; }
    if (frame >= 7 && frame <= 9) {
        Require(settings.linearFilter && settings.constants.repeat == (frame >= 8 ? 4.0f : 1.0f) &&
            settings.clampAddress == (frame == 9), "Texture option keys did not reach expected states.");
        Require(DifferentPixels(previousTexture, pixels) > 100,
            "Changing filtering, UV repeat, or addressing must affect the GPU image.");
        previousTexture = pixels;
    }
    if (frame == 11 || frame == 129) Require(settings.constants.enabled == 1 && settings.constants.repeat == 1 &&
        !settings.linearFilter && !settings.clampAddress, "Texture settings did not reset.");
    if (frame == 44 || frame == 74 || frame == 104) {
        Require(DifferentPixels(previousCamera, pixels) > 100, "Camera update did not change the GPU image.");
        previousCamera = pixels;
    }
    SaveBmp(capturePath, desc.Width, desc.Height, std::move(pixels));
}
