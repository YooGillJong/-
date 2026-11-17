#pragma once

#include <Windows.h>
#include <array>
#include <utility>

namespace renderlab {

class Window {
public:
    Window(HINSTANCE instance, int showCommand);
    ~Window();
    Window(const Window&) = delete;
    Window& operator=(const Window&) = delete;

    bool pump();
    void finishInputFrame() noexcept;
    [[nodiscard]] bool held(unsigned key) const noexcept { return key < held_.size() && held_[key]; }
    [[nodiscard]] bool pressed(unsigned key) const noexcept { return key < pressed_.size() && pressed_[key]; }
    [[nodiscard]] HWND handle() const noexcept { return handle_; }
    [[nodiscard]] UINT width() const noexcept { return width_; }
    [[nodiscard]] UINT height() const noexcept { return height_; }
    [[nodiscard]] bool active() const noexcept { return active_; }
    [[nodiscard]] bool minimized() const noexcept { return minimized_; }
    [[nodiscard]] bool looking() const noexcept { return looking_; }
    [[nodiscard]] int quitCode() const noexcept { return quitCode_; }
    [[nodiscard]] std::pair<float, float> mouseDelta() const noexcept { return {mouseX_, mouseY_}; }
    void setClientSize(UINT width, UINT height);

private:
    static LRESULT CALLBACK dispatch(HWND hwnd, UINT message, WPARAM wParam, LPARAM lParam) noexcept;
    LRESULT process(UINT message, WPARAM wParam, LPARAM lParam);
    void beginLook();
    void endLook() noexcept;

    HINSTANCE instance_{};
    HWND handle_{};
    UINT width_ = 1440;
    UINT height_ = 900;
    bool active_ = true;
    bool minimized_ = false;
    bool looking_ = false;
    int quitCode_ = 0;
    unsigned cursorHideCalls_ = 0;
    POINT savedCursor_{};
    std::array<bool, 256> held_{};
    std::array<bool, 256> pressed_{};
    float mouseX_ = 0;
    float mouseY_ = 0;
};
} // namespace renderlab
