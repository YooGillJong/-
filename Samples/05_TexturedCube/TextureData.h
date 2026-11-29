#pragma once
#include <array>
#include <cstdint>

// [텍스처 B] 외부 파일 로딩 없이 '픽셀 데이터 → GPU 텍스처' 흐름부터 배웁니다.
// RGBA 각 8비트. texel은 텍스처의 한 원소이며 최종 화면 픽셀과 구별합니다.
struct Texel { std::uint8_t r, g, b, a; };
static_assert(sizeof(Texel) == 4);
inline constexpr unsigned TextureWidth = 64, TextureHeight = 64;
inline constexpr unsigned TextureRowPitch = TextureWidth * sizeof(Texel); // 이번 밀집 배열은 256바이트.
using TexturePixels = std::array<Texel, TextureWidth * TextureHeight>;

// y=0부터 위→아래, 각 행은 x=0부터 왼쪽→오른쪽 순서로 저장합니다.
// 8x8 체크무늬와 네 모서리의 방향 표시색을 직접 만듭니다. alpha는 모두 255입니다.
inline TexturePixels MakeCheckerTexture() {
    TexturePixels pixels{};
    for (unsigned y = 0; y < TextureHeight; ++y) {
        for (unsigned x = 0; x < TextureWidth; ++x) {
            const auto shade = static_cast<std::uint8_t>(((x / 8 + y / 8) % 2) ? 235 : 55);
            Texel texel{shade, shade, shade, 255};
            if (x < 8 && y < 8) texel = {255, 45, 45, 255};
            if (x >= 56 && y < 8) texel = {45, 255, 45, 255};
            if (x < 8 && y >= 56) texel = {45, 80, 255, 255};
            if (x >= 56 && y >= 56) texel = {255, 220, 45, 255};
            pixels[y * TextureWidth + x] = texel;
        }
    }
    return pixels;
}

// [텍스처 C] Pixel Shader 슬롯 b1로 전달할 옵션입니다. 행렬용 b0와 분리합니다.
struct alignas(16) TextureConstants {
    float repeat = 1.0f;
    float enabled = 1.0f;
    float paddingX = 0, paddingY = 0;
};
static_assert(sizeof(TextureConstants) == 16);
struct TextureSettings {
    TextureConstants constants;
    bool linearFilter = false;
    bool clampAddress = false;
};
struct TextureInput {
    bool toggleTexture = false, toggleFilter = false, toggleRepeat = false, toggleAddress = false, reset = false;
};

// 입력은 '누른 순간'의 플래그입니다. CPU 상태만 바꾸며 GPU에는 아직 전송하지 않습니다.
inline void UpdateTextureSettings(TextureSettings& settings, const TextureInput& input) {
    if (input.reset) { settings = TextureSettings{}; return; }
    if (input.toggleTexture) settings.constants.enabled = settings.constants.enabled > 0.5f ? 0.0f : 1.0f;
    if (input.toggleFilter) settings.linearFilter = !settings.linearFilter;
    if (input.toggleRepeat) settings.constants.repeat = settings.constants.repeat == 1.0f ? 4.0f : 1.0f;
    if (input.toggleAddress) settings.clampAddress = !settings.clampAddress;
}
