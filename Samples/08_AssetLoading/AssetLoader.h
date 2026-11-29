#pragma once
#include "Types.h"
#include <filesystem>
namespace course {
// [08] 교육용 OBJ·PPM(P3) 로더입니다. 외부 라이브러리 없이 파일→CPU 데이터 흐름을 확인합니다.
Mesh LoadObj(const std::filesystem::path& path);
Image LoadPpm(const std::filesystem::path& path);
}
