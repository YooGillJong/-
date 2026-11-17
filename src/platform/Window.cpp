#include "platform/Window.h"
#include "platform/Diagnostics.h"

#include <vector>

namespace renderlab {
namespace { constexpr wchar_t WindowClass[] = L"RenderLabWindow"; }

Window::Window(HINSTANCE instance, int showCommand) : instance_(instance) {
    // Per-monitor awareness keeps the viewport sharp on high DPI displays.
    SetProcessDpiAwarenessContext(DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2);
    WNDCLASSEXW wc{sizeof(WNDCLASSEXW)};
    wc.style = CS_HREDRAW | CS_VREDRAW;
    wc.lpfnWndProc = dispatch;
    wc.hInstance = instance;
    wc.hCursor = LoadCursorW(nullptr, IDC_ARROW);
    wc.hIcon = LoadIconW(nullptr, IDI_APPLICATION);
    wc.lpszClassName = WindowClass;
    if (!RegisterClassExW(&wc)) throw std::runtime_error("RegisterClassExW failed.");
    RECT rect{0, 0, static_cast<LONG>(width_), static_cast<LONG>(height_)};
    AdjustWindowRectEx(&rect, WS_OVERLAPPEDWINDOW, FALSE, 0);
    handle_ = CreateWindowExW(0, WindowClass, L"RenderLab | Direct3D 11", WS_OVERLAPPEDWINDOW,
        CW_USEDEFAULT, CW_USEDEFAULT, rect.right - rect.left, rect.bottom - rect.top,
        nullptr, nullptr, instance, this);
    if (!handle_) {
        UnregisterClassW(WindowClass, instance_);
        throw std::runtime_error("CreateWindowExW failed.");
    }
    RAWINPUTDEVICE mouse{0x01, 0x02, 0, handle_};
    if (!RegisterRawInputDevices(&mouse, 1, sizeof(mouse))) {
        DestroyWindow(handle_);
        UnregisterClassW(WindowClass, instance_);
        throw std::runtime_error("RegisterRawInputDevices failed.");
    }
    ShowWindow(handle_, showCommand);
}

Window::~Window() {
    endLook();
    if (IsWindow(handle_)) DestroyWindow(handle_);
    UnregisterClassW(WindowClass, instance_);
}

bool Window::pump() {
    MSG msg{};
    while (PeekMessageW(&msg, nullptr, 0, 0, PM_REMOVE)) {
        if (msg.message == WM_QUIT) { quitCode_ = static_cast<int>(msg.wParam); return false; }
        TranslateMessage(&msg);
        DispatchMessageW(&msg);
    }
    return IsWindow(handle_) != FALSE;
}

void Window::finishInputFrame() noexcept {
    pressed_.fill(false);
    mouseX_ = mouseY_ = 0;
}

void Window::setClientSize(UINT width, UINT height) {
    RECT rect{0, 0, static_cast<LONG>(width), static_cast<LONG>(height)};
    AdjustWindowRectExForDpi(&rect, WS_OVERLAPPEDWINDOW, FALSE, 0, GetDpiForWindow(handle_));
    if (!SetWindowPos(handle_, nullptr, 0, 0, rect.right - rect.left, rect.bottom - rect.top,
        SWP_NOMOVE | SWP_NOZORDER | SWP_NOACTIVATE)) throw std::runtime_error("SetWindowPos failed.");
}

void Window::beginLook() {
    if (looking_) return;
    looking_ = true;
    GetCursorPos(&savedCursor_);
    SetCapture(handle_);
    RECT rect{};
    GetClientRect(handle_, &rect);
    POINT topLeft{rect.left, rect.top}, bottomRight{rect.right, rect.bottom};
    ClientToScreen(handle_, &topLeft);
    ClientToScreen(handle_, &bottomRight);
    rect = {topLeft.x, topLeft.y, bottomRight.x, bottomRight.y};
    ClipCursor(&rect);
    int count;
    do { count = ShowCursor(FALSE); ++cursorHideCalls_; } while (count >= 0);
}

void Window::endLook() noexcept {
    if (!looking_) return;
    looking_ = false;
    ClipCursor(nullptr);
    if (GetCapture() == handle_) ReleaseCapture();
    while (cursorHideCalls_ > 0) { ShowCursor(TRUE); --cursorHideCalls_; }
    SetCursorPos(savedCursor_.x, savedCursor_.y);
    mouseX_ = mouseY_ = 0;
}

LRESULT CALLBACK Window::dispatch(HWND hwnd, UINT message, WPARAM wParam, LPARAM lParam) noexcept {
    auto* self = reinterpret_cast<Window*>(GetWindowLongPtrW(hwnd, GWLP_USERDATA));
    if (message == WM_NCCREATE) {
        self = static_cast<Window*>(reinterpret_cast<CREATESTRUCTW*>(lParam)->lpCreateParams);
        self->handle_ = hwnd;
        SetWindowLongPtrW(hwnd, GWLP_USERDATA, reinterpret_cast<LONG_PTR>(self));
    }
    // Never unwind a C++ exception through the Win32 callback boundary.
    try { return self ? self->process(message, wParam, lParam) : DefWindowProcW(hwnd, message, wParam, lParam); }
    catch (const std::exception& error) {
        log(std::string("Window callback: ") + error.what());
        PostQuitMessage(1);
        return 0;
    }
}

LRESULT Window::process(UINT message, WPARAM wParam, LPARAM lParam) {
    switch (message) {
    case WM_SIZE:
        width_ = LOWORD(lParam);
        height_ = HIWORD(lParam);
        minimized_ = wParam == SIZE_MINIMIZED || width_ == 0 || height_ == 0;
        endLook();
        return 0;
    case WM_GETMINMAXINFO:
        reinterpret_cast<MINMAXINFO*>(lParam)->ptMinTrackSize = {800, 560};
        return 0;
    case WM_DPICHANGED: {
        const auto& rect = *reinterpret_cast<RECT*>(lParam);
        SetWindowPos(handle_, nullptr, rect.left, rect.top, rect.right - rect.left, rect.bottom - rect.top,
            SWP_NOZORDER | SWP_NOACTIVATE);
        return 0;
    }
    case WM_ACTIVATEAPP:
        active_ = wParam != 0;
        if (!active_) { held_.fill(false); pressed_.fill(false); endLook(); }
        return 0;
    case WM_KILLFOCUS:
        held_.fill(false);
        pressed_.fill(false);
        endLook();
        return 0;
    case WM_KEYDOWN:
        if (wParam < held_.size()) {
            held_[wParam] = true;
            if (!(lParam & (1LL << 30))) pressed_[wParam] = true;
        }
        return 0;
    case WM_KEYUP:
        if (wParam < held_.size()) held_[wParam] = false;
        return 0;
    case WM_RBUTTONDOWN: beginLook(); return 0;
    case WM_RBUTTONUP: endLook(); return 0;
    case WM_CANCELMODE:
    case WM_CAPTURECHANGED: endLook(); return 0;
    case WM_INPUT: {
        if (looking_) {
            UINT size = 0;
            const auto rawHandle = reinterpret_cast<HRAWINPUT>(lParam);
            if (GetRawInputData(rawHandle, RID_INPUT, nullptr, &size, sizeof(RAWINPUTHEADER)) == 0) {
                std::vector<BYTE> bytes(size);
                if (GetRawInputData(rawHandle, RID_INPUT, bytes.data(), &size, sizeof(RAWINPUTHEADER)) == size && size >= sizeof(RAWINPUT)) {
                    const auto& raw = *reinterpret_cast<const RAWINPUT*>(bytes.data());
                    if (raw.header.dwType == RIM_TYPEMOUSE && !(raw.data.mouse.usFlags & MOUSE_MOVE_ABSOLUTE)) {
                        mouseX_ += static_cast<float>(raw.data.mouse.lLastX);
                        mouseY_ += static_cast<float>(raw.data.mouse.lLastY);
                    }
                }
            }
        }
        // DefWindowProc performs the required foreground WM_INPUT cleanup.
        return DefWindowProcW(handle_, message, wParam, lParam);
    }
    case WM_ERASEBKGND: return 1;
    case WM_CLOSE: DestroyWindow(handle_); return 0;
    case WM_DESTROY: endLook(); PostQuitMessage(0); return 0;
    default: return DefWindowProcW(handle_, message, wParam, lParam);
    }
}
} // namespace renderlab
