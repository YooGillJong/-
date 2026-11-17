#include "app/Application.h"
#include "platform/Diagnostics.h"

#include <shellapi.h>
#include <cstdio>
#include <string>

namespace {
renderlab::Options parseOptions(int count, wchar_t** args) {
    renderlab::Options options;
    for (int i = 1; i < count; ++i) {
        const std::wstring arg = args[i];
        const auto next = [&]() -> std::wstring {
            if (++i >= count) throw std::invalid_argument("Missing command line argument value.");
            return args[i];
        };
        if (arg == L"--warp") options.warp = true;
        else if (arg == L"--smoke-test") { options.smokeTest = true; options.debug = true; }
        else if (arg == L"--require-debug") { options.requireDebug = true; options.debug = true; }
        else if (arg == L"--no-debug") options.debug = false;
        else if (arg == L"--no-ui") options.ui = false;
        else if (arg == L"--capture") options.capture = next();
        else if (arg == L"--frames") {
            const auto value = next();
            if (value.empty() || value.find_first_not_of(L"0123456789") != std::wstring::npos)
                throw std::invalid_argument("--frames requires a positive integer.");
            const auto number = std::stoull(value);
            if (number < 1 || number > 1000000) throw std::invalid_argument("--frames must be in 1..1000000.");
            options.frames = static_cast<unsigned>(number);
        }
        else if (arg == L"--scene") {
            const auto value = next();
            if (value == L"triangle") options.scene = renderlab::SceneKind::Triangle;
            else if (value == L"showcase") options.scene = renderlab::SceneKind::Showcase;
            else throw std::invalid_argument("--scene must be triangle or showcase.");
        }
        else throw std::invalid_argument("Unknown command line option. See README.md for supported options.");
    }
    if (!options.capture.empty() && options.frames == 0 && !options.smokeTest)
        throw std::invalid_argument("--capture requires --frames N or --smoke-test.");
    return options;
}
}

int WINAPI wWinMain(HINSTANCE instance, HINSTANCE, PWSTR, int showCommand) {
    int count = 0;
    wchar_t** args = CommandLineToArgvW(GetCommandLineW(), &count);
    bool automated = false;
    if (args) for (int i = 1; i < count; ++i)
        if (std::wstring(args[i]) == L"--smoke-test" || std::wstring(args[i]) == L"--frames") automated = true;
    bool comInitialized = false;
    try {
        renderlab::logFile.open(renderlab::executableDirectory() / L"RenderLab.log", std::ios::trunc);
        if (!args) throw std::runtime_error("CommandLineToArgvW failed.");
        const auto options = parseOptions(count, args);
        LocalFree(args);
        args = nullptr;
        renderlab::check(CoInitializeEx(nullptr, COINIT_APARTMENTTHREADED), "Initialize COM");
        comInitialized = true;
        int result;
        {
            renderlab::Application app(instance, showCommand, options);
            result = app.run();
        }
        CoUninitialize();
        return result;
    } catch (const std::exception& error) {
        if (args) LocalFree(args);
        renderlab::log(std::string("FATAL: ") + error.what());
        std::fprintf(stderr, "RenderLab: %s\n", error.what());
        if (!automated) MessageBoxA(nullptr, error.what(), "RenderLab - startup/rendering error", MB_OK | MB_ICONERROR);
        if (comInitialized) CoUninitialize();
        return 1;
    }
}
