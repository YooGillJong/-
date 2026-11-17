#pragma once

#include <Windows.h>
#include <filesystem>
#include <fstream>
#include <iomanip>
#include <sstream>
#include <stdexcept>
#include <string>
#include <string_view>

namespace renderlab {

inline std::ofstream logFile;

inline std::string utf8(std::wstring_view value) {
    if (value.empty()) return {};
    const auto length = static_cast<int>(value.size());
    const int size = WideCharToMultiByte(CP_UTF8, 0, value.data(), length, nullptr, 0, nullptr, nullptr);
    if (!size) throw std::runtime_error("UTF-8 conversion failed.");
    std::string result(static_cast<std::size_t>(size), '\0');
    if (!WideCharToMultiByte(CP_UTF8, 0, value.data(), length, result.data(), size, nullptr, nullptr))
        throw std::runtime_error("UTF-8 conversion failed.");
    return result;
}

inline void log(const std::string& message) {
    if (logFile) { logFile << message << '\n'; logFile.flush(); }
    OutputDebugStringA((message + "\n").c_str());
}

inline std::filesystem::path executableDirectory() {
    std::wstring path(32768, L'\0');
    const DWORD size = GetModuleFileNameW(nullptr, path.data(), static_cast<DWORD>(path.size()));
    if (size == 0 || size >= path.size()) throw std::runtime_error("Cannot resolve executable directory.");
    path.resize(size);
    return std::filesystem::path(path).parent_path();
}

inline void check(HRESULT result, const char* operation) {
    if (FAILED(result)) {
        std::ostringstream message;
        message << operation << " failed (HRESULT 0x" << std::hex << std::uppercase
                << static_cast<unsigned long>(result) << ").";
        throw std::runtime_error(message.str());
    }
}

} // namespace renderlab
