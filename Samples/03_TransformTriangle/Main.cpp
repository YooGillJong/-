// 실습 03: 상수 버퍼의 이동량을 '확대·회전·이동을 합친 행렬'로 바꿉니다.
// 먼저 읽을 파일: Transform.h → Triangle.hlsl → 이 파일의 [행렬 D~E] 주석.
// SmokeCheck.cpp는 자동 검증용이므로 처음에는 건너뛰어도 됩니다.
// 이 파일의 읽는 순서는 아래쪽 wWinMain → Run → 필요할 때 위쪽 보조 함수입니다.
// 위에 정의된 함수부터 실행되는 것이 아닙니다. 함수는 호출되는 시점에 실행됩니다.
// 0단계는 wWinMain, 1~2단계는 Triangle.h, 3~9단계는 Run에 있습니다.
#include "Triangle.h"
#include "Transform.h"
#include "SmokeCheck.h"

#include <Windows.h>
#include <d3d11.h>
#include <d3d11sdklayers.h>
#include <d3dcompiler.h>
#include <shellapi.h>
#include <wrl/client.h>
#include <cstddef>
#include <array>
#include <chrono>
#include <cstdio>
#include <filesystem>
#include <stdexcept>
#include <string>
#include <vector>

// DX11 객체는 일반적인 new/delete 대신 COM의 참조 횟수로 수명을 관리합니다.
// ComPtr<T>는 그 참조를 관리하는 스마트 포인터입니다.
// 범위를 벗어나면 Release를 호출하므로 객체마다 직접 해제 코드를 쓰지 않아도 됩니다.
// .Get(): 보관한 객체의 포인터를 다른 함수에 전달할 때 사용합니다.
// .GetAddressOf() 또는 &ComPtr: 생성 함수가 결과 포인터를 써 넣을 자리를 전달합니다.
// .ReleaseAndGetAddressOf(): 이전 참조를 먼저 해제하고 새 결과를 받을 때 사용합니다.
// ComPtr의 &는 연산자가 재정의되어 기존 참조도 해제합니다. 일반 변수의 &와 동작이 다릅니다.
using Microsoft::WRL::ComPtr;

// 이름 없는 namespace 안의 보조 함수는 이 cpp 파일 안에서 사용합니다.
namespace {
// [추가 C] 창 하나만 사용하는 실습의 키 상태표입니다.
// WM_KEYDOWN에서 true, WM_KEYUP에서 false로 바꿉니다.
// 한 번의 키 메시지마다 이동하지 않고, 매 프레임 이 상태를 읽어 계속 이동합니다.
std::array<bool, 256> heldKeys{};

// [보조 함수 A] DX11/Windows 함수의 성공 여부를 확인합니다.
// 입력 result: API가 반환한 HRESULT 상태 코드. operation: 어떤 작업이었는지 적은 이름.
// 성공하면 아무 일도 하지 않고 돌아옵니다. 실패하면 설명을 담은 예외를 던집니다.
// HRESULT는 bool이 아닙니다. S_OK(0)도 성공이므로 if (!result)로 실패를 판단하면 안 됩니다.
// 예외는 아래쪽 wWinMain의 catch가 받아 메시지를 표시하고 프로그램을 종료합니다.
void Check(HRESULT result, const char* operation) {
    if (FAILED(result))
        throw std::runtime_error(std::string(operation) + " failed. HRESULT=" + std::to_string(static_cast<unsigned long>(result)));
}

// [보조 함수 B] Windows가 창에서 발생한 일을 알려줄 때 호출하는 콜백입니다.
// window(HWND): 어느 창인지 나타내는 식별자. message: 닫기/키 입력 등의 사건 종류.
// wParam/lParam: 그 사건의 부가 정보. 키 입력에서는 wParam이 키 번호입니다.
// CALLBACK은 Windows가 기대하는 호출 규약이며, LRESULT는 메시지 처리 결과 타입입니다.
// 아래에서 windowClass.lpfnWndProc에 등록하고, DispatchMessageW가 이 함수로 전달합니다.
LRESULT CALLBACK WindowProc(HWND window, UINT message, WPARAM wParam, LPARAM lParam) {
    if (message == WM_CLOSE || (message == WM_KEYDOWN && wParam == VK_ESCAPE)) {
        // 창을 파괴하면 WM_DESTROY가 전달됩니다. 여기서 프로세스가 즉시 끝나지는 않습니다.
        DestroyWindow(window);
        return 0;
    }
    // PostQuitMessage는 메시지 큐에 WM_QUIT를 넣습니다. Run의 반복문이 이를 읽고 멈춥니다.
    if (message == WM_DESTROY) { PostQuitMessage(0); return 0; }
    if (message == WM_KEYDOWN || message == WM_KEYUP) {
        if (wParam < heldKeys.size()) heldKeys[wParam] = message == WM_KEYDOWN;
        return 0;
    }
    // 다른 창으로 전환할 때 키를 놓는 메시지를 못 받아도 계속 움직이지 않게 초기화합니다.
    if (message == WM_KILLFOCUS) { heldKeys.fill(false); return 0; }
    // 배경은 DX11이 매 프레임 칠하므로 Windows의 별도 배경 지우기는 생략합니다.
    if (message == WM_ERASEBKGND) return 1;
    // 직접 처리하지 않은 메시지는 Windows의 기본 처리에 맡깁니다.
    return DefWindowProcW(window, message, wParam, lParam);
}

// [보조 함수 C] 실행할 셰이더 파일의 전체 경로를 만듭니다.
// 반환 예: .../build/Debug/lesson03/Triangle.hlsl
// 실행할 때의 현재 폴더는 매번 다를 수 있어 exe가 있는 폴더를 기준으로 찾습니다.
// CMake가 빌드할 때 원본 Triangle.hlsl을 이 위치로 복사해 줍니다.
// W가 붙은 Windows 함수와 L"문자열"은 한글 경로도 표현하는 wchar_t 문자열을 사용합니다.
std::filesystem::path ShaderPath() {
    // 경로를 받을 공간을 먼저 확보합니다. length는 실제로 써진 문자 수입니다.
    std::wstring path(32768, L'\0');
    const DWORD length = GetModuleFileNameW(nullptr, path.data(), static_cast<DWORD>(path.size()));
    if (length == 0 || length >= path.size()) throw std::runtime_error("Cannot find executable path.");
    path.resize(length); // 사용하지 않은 뒤쪽 공간을 제거합니다.
    // filesystem::path의 / 연산자는 경로를 연결합니다. 숫자 나눗셈이 아닙니다.
    return std::filesystem::path(path).parent_path() / L"lesson03" / L"Triangle.hlsl";
}

// [보조 함수 D] 사람이 읽는 HLSL 파일을 컴파일해 셰이더 바이트코드를 반환합니다.
// entry: 파일 안에서 시작할 함수 이름("VSMain" 또는 "PSMain").
// target: 셰이더 종류와 버전("vs_5_0"은 Vertex Shader Model 5.0).
// ID3DBlob은 바이트 덩어리를 담는 객체입니다. 여기서는 컴파일 결과 또는 오류 문장을 담습니다.
// 이 함수는 셰이더를 실행하지 않습니다. 반환한 결과로 5단계에서 DX11 셰이더 객체를 만듭니다.
ComPtr<ID3DBlob> CompileShader(const char* entry, const char* target) {
    ComPtr<ID3DBlob> code, errors;
    // 이번 셰이더는 매크로나 #include를 사용하지 않아 관련 인수를 nullptr로 둡니다.
    // &code와 &errors는 컴파일러가 결과 객체를 돌려줄 출력 매개변수입니다.
    const HRESULT result = D3DCompileFromFile(ShaderPath().c_str(), nullptr, nullptr, entry, target,
        D3DCOMPILE_ENABLE_STRICTNESS, 0, &code, &errors);
    if (FAILED(result)) {
        // 컴파일 실패 시 errors에 담긴 문법 오류 등의 내용을 꺼내 예외로 전달합니다.
        const std::string details = errors
            ? std::string(static_cast<const char*>(errors->GetBufferPointer()), errors->GetBufferSize())
            : "Triangle.hlsl could not be loaded.";
        throw std::runtime_error(details);
    }
    return code;
}

// [보조 함수 E] SwapChain의 Back Buffer에 그림을 쓸 수 있는 View(RTV)를 만듭니다.
// Back Buffer: 이번 프레임의 색상을 기록할 2D 텍스처.
// Render Target View: 그 텍스처를 '렌더링 출력 대상'으로 접근할 때 사용하는 객체.
// View를 만든다고 화면 이미지를 하나 더 복사하는 것은 아닙니다.
// 입력 device는 View 생성에, swapChain은 Back Buffer를 얻는 데 사용합니다.
// 반환한 RTV는 7단계의 화면 지우기와 출력 대상 연결에 사용합니다.
ComPtr<ID3D11RenderTargetView> CreateRenderTarget(ID3D11Device* device, IDXGISwapChain* swapChain) {
    ComPtr<ID3D11Texture2D> backBuffer;
    ComPtr<ID3D11RenderTargetView> target;
    // 0은 Back Buffer 인덱스입니다. IID_PPV_ARGS는 원하는 COM 인터페이스와
    // 결과를 받을 주소를 API가 요구하는 형태로 전달하는 도우미 매크로입니다.
    Check(swapChain->GetBuffer(0, IID_PPV_ARGS(&backBuffer)), "Get back buffer");
    // 가운데 nullptr은 텍스처 형식에 맞는 기본 View 설정을 사용한다는 뜻입니다.
    Check(device->CreateRenderTargetView(backBuffer.Get(), nullptr, &target), "Create render target");
    return target;
}

// [렌더링 본체] 0단계에서 만든 창을 받아 DX11을 준비하고, 닫힐 때까지 계속 그립니다.
// window: 출력할 창. warp: true이면 GPU 대신 Microsoft 소프트웨어 드라이버를 사용.
// smokeTest: true이면 120프레임 후 종료하는 자동 확인 모드. 일반 실습에서는 false입니다.
// 함수 앞부분의 3~6단계는 한 번만 실행됩니다. while 안의 7~9단계는 매 프레임 반복됩니다.
int Run(HWND window, bool warp, bool smokeTest) {
    // ── 3단계: 그리기를 위한 장치와 화면 버퍼 준비 ──
    // Device: 버퍼·셰이더·View 등의 DX11 객체를 만드는 역할.
    // Context: 객체를 파이프라인에 연결하고 Draw 같은 명령을 내리는 역할.
    // SwapChain: 창에 표시할 이미지 버퍼들을 관리하고 Present로 표시를 요청하는 역할.
    // *_DESC는 '이런 설정으로 만들어 달라'는 설명 구조체입니다. {}로 먼저 0 초기화합니다.
    ComPtr<ID3D11Device> device;
    ComPtr<ID3D11DeviceContext> context;
    ComPtr<IDXGISwapChain> swapChain;
    DXGI_SWAP_CHAIN_DESC swap{};
    // Width/Height는 0으로 두었으므로 생성 시 창의 내부 크기에서 결정됩니다.
    swap.BufferDesc.Format = DXGI_FORMAT_R8G8B8A8_UNORM; // 픽셀당 RGBA 각 8비트, 합계 4바이트.
    swap.SampleDesc.Count = 1; // 픽셀당 샘플 1개. 이번에는 MSAA(다중 샘플)를 사용하지 않습니다.
    swap.BufferUsage = DXGI_USAGE_RENDER_TARGET_OUTPUT; // 버퍼에 렌더링 결과를 기록합니다.
    swap.BufferCount = 2; // 이미지 버퍼 2개를 사용합니다. 삼각형 개수와는 관계없습니다.
    swap.OutputWindow = window; // 결과를 표시할 Win32 창.
    swap.Windowed = TRUE; // 독점 전체화면이 아닌 창 모드.
    swap.SwapEffect = DXGI_SWAP_EFFECT_FLIP_DISCARD; // flip 방식으로 표시. 이전 내용 보존에 의존하지 않습니다.
    const D3D_FEATURE_LEVEL levels[]{D3D_FEATURE_LEVEL_11_0}; // 이번 셰이더가 요구하는 장치 기능 수준.
    UINT flags = D3D11_CREATE_DEVICE_DEBUG; // 잘못된 API 사용을 알려주는 Debug Layer를 요청합니다.
    // [&] 람다는 바깥의 변수들을 참조해 쓰는 작은 함수입니다.
    // Debug Layer 유무에 따라 같은 생성 절차를 재시도하려고 한 번 정의해 둡니다.
    const auto createDevice = [&]() {
        return D3D11CreateDeviceAndSwapChain(
            nullptr, // 특정 그래픽 어댑터를 직접 지정하지 않습니다.
            warp ? D3D_DRIVER_TYPE_WARP : D3D_DRIVER_TYPE_HARDWARE, // 소프트웨어 또는 기본 하드웨어 장치.
            nullptr, // 별도 소프트웨어 드라이버 모듈 없음. WARP도 여기에는 nullptr을 사용합니다.
            flags, // 위에서 정한 Debug Layer 옵션.
            levels, 1, // 요청하는 기능 수준 배열과 배열 원소 개수.
            D3D11_SDK_VERSION, // DX11 API가 요구하는 SDK 버전 상수.
            &swap, // 입력: 위에서 작성한 SwapChain 생성 설정의 주소.
            swapChain.ReleaseAndGetAddressOf(), // 출력: 생성된 SwapChain을 받을 자리.
            device.ReleaseAndGetAddressOf(), // 출력: 생성된 Device를 받을 자리.
            nullptr, // 실제 선택된 기능 수준을 받을 출력은 이번에 생략합니다.
            context.ReleaseAndGetAddressOf()); // 출력: 생성된 Immediate Context를 받을 자리.
    };
    HRESULT result = createDevice();
    // Graphics Tools가 없는 환경에서도 실습할 수 있게 Debug Layer 없이 다시 시도합니다.
    // 하드웨어 생성 실패 전부를 여기서 재시도하는 것은 아닙니다. 필요하면 --warp로 실행합니다.
    if (result == DXGI_ERROR_SDK_COMPONENT_MISSING) {
        std::fprintf(stderr, "Graphics Tools unavailable; continuing without the debug layer.\n");
        flags = 0;
        result = createDevice();
    }
    Check(result, "Create DX11 device and swap chain (try --warp if hardware is unavailable)");
    auto renderTarget = CreateRenderTarget(device.Get(), swapChain.Get()); // 위쪽 보조 함수 E.

    // ── 4단계: CPU 정점 배열 → GPU가 사용할 Vertex Buffer ──
    // TriangleVertices는 CPU 메모리의 배열입니다. CreateBuffer가 그 내용을 복사합니다.
    // GPU가 C++의 배열 변수를 직접 읽는 방식이 아니므로 두 저장 공간을 구분해야 합니다.
    // IMMUTABLE은 생성 후 이 버퍼 내용을 수정하지 않겠다는 사용 방식입니다.
    ComPtr<ID3D11Buffer> vertexBuffer;
    D3D11_BUFFER_DESC buffer{};
    buffer.ByteWidth = sizeof(TriangleVertices); // 정점 개수가 아니라 전체 바이트 수. 여기서는 3 × 24 = 72.
    buffer.Usage = D3D11_USAGE_IMMUTABLE;
    buffer.BindFlags = D3D11_BIND_VERTEX_BUFFER;
    D3D11_SUBRESOURCE_DATA initial{};
    initial.pSysMem = TriangleVertices; // 복사할 원본 CPU 데이터의 시작 주소.
    Check(device->CreateBuffer(&buffer, &initial, &vertexBuffer), "Create vertex buffer");

    // [행렬 D] 정점 버퍼와 별도로, 행렬 하나를 담을 64바이트 상수 버퍼를 만듭니다.
    // 정점의 원본 모양은 IMMUTABLE로 유지합니다. CPU 편집용 값과 GPU 전송 데이터는 별개입니다.
    // '상수'는 영원히 수정 불가라는 뜻이 아닙니다. 한 Draw의 정점들이 함께 읽는 입력입니다.
    // DEFAULT 리소스는 UpdateSubresource로 내용을 갱신할 수 있습니다.
    TransformState transform;
    ComPtr<ID3D11Buffer> constantBuffer;
    D3D11_BUFFER_DESC constantDesc{};
    constantDesc.ByteWidth = sizeof(TransformConstants); // 64바이트 = float 16개. 16의 배수.
    constantDesc.Usage = D3D11_USAGE_DEFAULT;
    constantDesc.BindFlags = D3D11_BIND_CONSTANT_BUFFER;
    // 초기 데이터는 생략합니다. 첫 Draw 전에 반드시 UpdateSubresource로 값을 넣습니다.
    Check(device->CreateBuffer(&constantDesc, nullptr, &constantBuffer), "Create transform constant buffer");

    // ── 5단계: 정점 처리용/색상 계산용 셰이더 준비 ──
    // 같은 HLSL 파일에서 서로 다른 진입 함수를 각각 컴파일합니다(보조 함수 D).
    // VSMain은 위치와 색을 전달하고, PSMain은 보간된 색을 출력합니다.
    // 컴파일 결과를 Create*Shader에 전달해 파이프라인에 연결할 DX11 객체를 만듭니다.
    // 여기서는 아직 실행하지 않습니다. 실제 그리기는 8단계의 Draw로 요청합니다.
    const auto vsCode = CompileShader("VSMain", "vs_5_0");
    const auto psCode = CompileShader("PSMain", "ps_5_0");
    ComPtr<ID3D11VertexShader> vertexShader;
    ComPtr<ID3D11PixelShader> pixelShader;
    Check(device->CreateVertexShader(vsCode->GetBufferPointer(), vsCode->GetBufferSize(), nullptr, &vertexShader), "Create vertex shader");
    Check(device->CreatePixelShader(psCode->GetBufferPointer(), psCode->GetBufferSize(), nullptr, &pixelShader), "Create pixel shader");

    // ── 6단계: Vertex의 메모리를 셰이더 입력으로 해석하는 규칙 ──
    // GPU는 Vertex라는 C++ 타입을 모릅니다. Input Layout으로 바이트의 의미를 알려줍니다.
    // 정점 하나: [x y z][r g b] = float 6개 = 이 환경에서 24바이트.
    // POSITION은 시작 0바이트에서 float 3개, COLOR는 12바이트에서 float 3개를 읽습니다.
    // 이름 POSITION/COLOR는 Triangle.hlsl의 VertexInput에 적힌 시맨틱과 연결됩니다.
    ComPtr<ID3D11InputLayout> inputLayout;
    // 각 줄: 시맨틱 이름, 시맨틱 번호, 데이터 형식, 입력 슬롯, 시작 위치, 정점별 입력 여부, 인스턴스 간격.
    // R32G32B32_FLOAT는 float 3개라는 뜻입니다. POSITION에도 사용하는 데이터 형식 이름입니다.
    // offsetof는 멤버의 시작 위치를 바이트 단위로 계산해 0/12를 직접 적는 일을 줄여 줍니다.
    const D3D11_INPUT_ELEMENT_DESC elements[]{
        {"POSITION", 0, DXGI_FORMAT_R32G32B32_FLOAT, 0, offsetof(Vertex, x), D3D11_INPUT_PER_VERTEX_DATA, 0},
        {"COLOR", 0, DXGI_FORMAT_R32G32B32_FLOAT, 0, offsetof(Vertex, r), D3D11_INPUT_PER_VERTEX_DATA, 0}
    };
    Check(device->CreateInputLayout(elements, 2, vsCode->GetBufferPointer(), vsCode->GetBufferSize(), &inputLayout), "Create input layout");

    // [6단계의 추가 설정] 래스터화는 삼각형이 덮는 화면 샘플을 판정하는 과정입니다.
    // SOLID는 내부를 채우고, CULL_NONE은 정점 연결 순서에 따른 앞/뒷면 제거를 하지 않습니다.
    // DepthClipEnable은 깊이 방향의 클리핑 설정입니다. 물체 간 깊이를 비교하는 Depth Test와는 다릅니다.
    // 이번 실습에는 Depth Buffer를 만들지 않았으며, 셰이더 출력 z는 모두 0.5입니다.
    ComPtr<ID3D11RasterizerState> rasterizer;
    D3D11_RASTERIZER_DESC raster{};
    raster.FillMode = D3D11_FILL_SOLID;
    raster.CullMode = D3D11_CULL_NONE;
    raster.DepthClipEnable = TRUE;
    Check(device->CreateRasterizerState(&raster, &rasterizer), "Create rasterizer state");

    // [확인용 준비] Debug Layer가 기록한 경고/오류를 종료 전에 읽기 위한 인터페이스입니다.
    // As는 같은 장치에서 다른 COM 인터페이스를 요청합니다. 장치를 새로 만드는 작업이 아닙니다.
    ComPtr<ID3D11InfoQueue> infoQueue;
    if (flags & D3D11_CREATE_DEVICE_DEBUG) Check(device.As(&infoQueue), "Get debug messages");
    UINT previousWidth = 0, previousHeight = 0;
    unsigned frames = 0;
    bool running = true;
    auto previousFrame = std::chrono::steady_clock::now();
    // 여기부터 한 번 돌 때마다 한 프레임을 준비합니다. 위에서 만든 버퍼/셰이더는 재사용합니다.
    while (running) {
        // [매 프레임 A] 창 닫기/키 입력 등의 Windows 메시지를 먼저 처리합니다.
        // PeekMessage는 메시지가 없어도 기다리지 않고 돌아와 렌더링을 계속할 수 있습니다.
        // PM_REMOVE는 꺼낸 메시지를 큐에서 제거합니다. WM_QUIT는 창 함수 대신 여기서 처리합니다.
        MSG message{};
        while (PeekMessageW(&message, nullptr, 0, 0, PM_REMOVE)) {
            if (message.message == WM_QUIT) { running = false; break; }
            TranslateMessage(&message); // 키 메시지에서 문자 메시지를 만드는 등 필요한 변환.
            DispatchMessageW(&message); // 위쪽 WindowProc으로 전달합니다.
        }
        if (!running) break;

        // [매 프레임 B] 테두리/제목 표시줄을 제외한 실제 그림 영역(Client Area)의 크기를 읽습니다.
        RECT client{};
        if (!GetClientRect(window, &client)) throw std::runtime_error("Cannot get client dimensions.");
        const UINT width = static_cast<UINT>(client.right);
        const UINT height = static_cast<UINT>(client.bottom);
        // 최소화/0 크기에서는 그리기를 쉬고 다음 반복으로 갑니다. Sleep의 단위는 밀리초입니다.
        if (IsIconic(window) || width == 0 || height == 0) {
            Sleep(16);
            previousFrame = std::chrono::steady_clock::now();
            continue;
        }
        if (previousWidth != 0 && (width != previousWidth || height != previousHeight)) {
            // 크기 변경 전에는 Context와 RTV가 가진 기존 Back Buffer 참조를 먼저 해제해야 합니다.
            context->OMSetRenderTargets(0, nullptr, nullptr); // 현재 출력 대상 연결 해제.
            renderTarget.Reset(); // 기존 RTV의 COM 참조 해제.
            Check(swapChain->ResizeBuffers(0, width, height, DXGI_FORMAT_UNKNOWN, 0), "Resize buffers");
            renderTarget = CreateRenderTarget(device.Get(), swapChain.Get()); // 새 버퍼의 RTV를 생성.
        }
        previousWidth = width;
        previousHeight = height;

        // [추가 E-1] 지난 프레임부터 흐른 시간을 초 단위로 계산합니다.
        // 오래 멈췄다가 돌아온 경우 한 번에 크게 이동하지 않도록 최대 0.05초로 제한합니다.
        const auto now = std::chrono::steady_clock::now();
        const float elapsed = std::chrono::duration<float>(now - previousFrame).count();
        previousFrame = now;
        const float deltaSeconds = smokeTest ? 1.0f / 60.0f : std::clamp(elapsed, 0.0f, 0.05f);

        // [행렬 E-1] 이전 실습의 이동 입력에 회전(Q/E), 크기(Z/X)를 추가합니다.
        if (smokeTest) {
            // 자동 확인에서는 외부 키보드 대신 창에 고정된 키 메시지를 전달합니다.
            // 실제 실습과 같은 WindowProc → heldKeys → TransformInput 경로를 확인합니다.
            heldKeys.fill(false);
            for (const wchar_t key : {'D', 'W', 'Q', 'E', 'Z', 'X', 'R'}) SendMessageW(window, WM_KEYUP, key, 0);
            if (frames >= 1 && frames <= 30) SendMessageW(window, WM_KEYDOWN, 'D', 0);
            if (frames >= 31 && frames <= 60) SendMessageW(window, WM_KEYDOWN, 'Q', 0);
            if (frames >= 61 && frames <= 90) SendMessageW(window, WM_KEYDOWN, 'Z', 0);
            if (frames == 119) SendMessageW(window, WM_KEYDOWN, 'R', 0);
        }
        TransformInput input;
        input.left = heldKeys['A'] || heldKeys[VK_LEFT];
        input.right = heldKeys['D'] || heldKeys[VK_RIGHT];
        input.up = heldKeys['W'] || heldKeys[VK_UP];
        input.down = heldKeys['S'] || heldKeys[VK_DOWN];
        input.turnLeft = heldKeys['Q'];
        input.turnRight = heldKeys['E'];
        input.shrink = heldKeys['Z'];
        input.grow = heldKeys['X'];
        input.reset = heldKeys['R'];
        UpdateTransform(transform, input, deltaSeconds); // CPU에서 편집할 값 갱신: Transform.h.

        // [행렬 E-2] 현재 창 비율로 행렬을 계산한 뒤 64바이트를 GPU 상수 버퍼에 복사합니다.
        // 인수: 목적지, 하위 리소스 0, 전체 갱신(nullptr), 원본 주소, 버퍼에서는 쓰지 않는 간격 0/0.
        // transform만 바꾸면 GPU 버퍼가 자동 변경되는 것은 아닙니다. 이 전송이 필요합니다.
        const float aspectRatio = static_cast<float>(width) / static_cast<float>(height);
        const TransformConstants constants = BuildTransformConstants(transform, aspectRatio);
        context->UpdateSubresource(constantBuffer.Get(), 0, nullptr, &constants, 0, 0);

        // ── 7단계: 이번 프레임의 배경과 파이프라인 연결 ──
        // Clear는 지정한 버퍼를 한 색으로 채웁니다. RGB 뒤의 1.0은 알파(불투명도) 값입니다.
        // Flip 방식의 Present 후 출력 대상이 해제될 수 있으므로 매 프레임 다시 연결합니다.
        const float background[]{0.04f, 0.06f, 0.10f, 1.0f};
        context->ClearRenderTargetView(renderTarget.Get(), background);
        context->OMSetRenderTargets(1, renderTarget.GetAddressOf(), nullptr); // 출력 대상 1개, 깊이 대상 없음.
        // Viewport: 좌상단 (0,0), 가로/세로는 창 크기, 깊이 범위는 0~1.
        // 셰이더 출력 위치를 실제 화면 픽셀 영역에 대응시키는 설정입니다.
        const D3D11_VIEWPORT viewport{0, 0, static_cast<float>(width), static_cast<float>(height), 0, 1};
        context->RSSetViewports(1, &viewport);
        context->RSSetState(rasterizer.Get());
        // stride: 다음 정점까지 이동할 바이트 수(24). offset: 버퍼에서 읽기 시작할 바이트 위치(0).
        // 6단계의 offsetof는 '정점 안의 속성 위치', 여기의 offset은 '버퍼 안의 시작 위치'입니다.
        const UINT stride = sizeof(Vertex), offset = 0;
        context->IASetVertexBuffers(0, 1, vertexBuffer.GetAddressOf(), &stride, &offset);
        context->IASetInputLayout(inputLayout.Get()); // 바이트를 위치·색상으로 해석할 규칙.
        context->IASetPrimitiveTopology(D3D11_PRIMITIVE_TOPOLOGY_TRIANGLELIST); // 정점 3개씩을 독립 삼각형으로 조립.
        context->VSSetShader(vertexShader.Get(), nullptr, 0);
        context->PSSetShader(pixelShader.Get(), nullptr, 0);
        // [추가 F] VS 상수 버퍼 슬롯 0에 연결합니다. HLSL의 register(b0)와 대응합니다.
        // IA의 정점 버퍼 슬롯 0과는 별도의 연결 지점입니다. PS에는 이번 행렬이 필요 없습니다.
        context->VSSetConstantBuffers(0, 1, constantBuffer.GetAddressOf());

        // ── 8단계: 연결한 설정으로 삼각형 그리기 요청 ──
        // Draw(정점 개수, 시작 정점 번호). 3과 0은 픽셀 수나 바이트 수가 아닙니다.
        // 0번부터 정점 3개를 읽고, VS → 래스터화 → PS → 출력 대상으로 이어지는 처리를 요청합니다.
        // 정점 색을 중간 화면 위치에 맞게 보간하는 것은 래스터화 과정입니다.
        // 정점을 재사용하지 않는 첫 실습이므로 Index Buffer 없이 Draw를 사용합니다.
        // CPU의 이 호출이 돌아왔다고 GPU의 모든 작업까지 끝났다는 뜻은 아닙니다.
        context->Draw(3, 0);

        if (smokeTest && (frames == 0 || frames == 30 || frames == 60 || frames == 90 || frames == 105 || frames == 119)) {
            // 검증용: 시작/이동/45도 회전/축소/리셋의 GPU 이미지와 독립 계산 결과를 비교합니다.
            VerifyTransformFrame(device.Get(), context.Get(), swapChain.Get(), transform, frames,
                ShaderPath().parent_path() / (L"frame-" + std::to_wstring(frames) + L".bmp"));
        }

        // ── 9단계: 그린 버퍼를 창에 표시하도록 요청 ──
        // Draw는 버퍼에 그림을 그리는 명령이고 Present는 그 결과를 표시하는 요청입니다.
        // 첫 인수 1은 화면 갱신에 맞춘 표시 간격(VSync)을 요청합니다. 두 번째 0은 추가 옵션 없음.
        // 실제 표시 시점은 GPU 작업 진행과 운영체제의 화면 합성 등에 따라 결정됩니다.
        Check(swapChain->Present(1, 0), "Present");
        if (smokeTest && frames == 95) {
            // 자동 확인 전용: 가로가 긴 창으로 바꿔 ResizeBuffers와 화면 비율 보정도 확인합니다.
            RECT resized{0, 0, 1200, 600};
            if (!AdjustWindowRect(&resized, WS_OVERLAPPEDWINDOW, FALSE) ||
                !SetWindowPos(window, nullptr, 0, 0, resized.right - resized.left, resized.bottom - resized.top,
                    SWP_NOMOVE | SWP_NOZORDER | SWP_NOACTIVATE))
                throw std::runtime_error("Cannot resize transform verification window.");
        }
        ++frames;
        if (smokeTest && frames >= 120) break;
    }

    // [종료 시 확인] 처음 읽을 때는 이 블록을 건너뛰어도 삼각형 흐름을 이해할 수 있습니다.
    // GetMessage를 두 번 호출하는 이유: 먼저 메시지를 담을 크기를 묻고, 그 크기의 공간에 내용을 받습니다.
    // WARNING은 출력하고, ERROR/CORRUPTION은 실패로 처리합니다. 자동 테스트에서도 같은 기준입니다.
    bool debugError = false;
    if (infoQueue) {
        const auto count = infoQueue->GetNumStoredMessagesAllowedByRetrievalFilter();
        for (UINT64 i = 0; i < count; ++i) {
            SIZE_T size = 0;
            Check(infoQueue->GetMessage(i, nullptr, &size), "Read debug message size");
            std::vector<BYTE> bytes(size);
            auto* message = reinterpret_cast<D3D11_MESSAGE*>(bytes.data());
            Check(infoQueue->GetMessage(i, message, &size), "Read debug message");
            if (message->Severity <= D3D11_MESSAGE_SEVERITY_WARNING) std::fprintf(stderr, "%s\n", message->pDescription);
            if (message->Severity <= D3D11_MESSAGE_SEVERITY_ERROR) debugError = true;
        }
    }
    context->ClearState(); // Context가 연결해 둔 리소스/상태 참조를 해제합니다.
    context->Flush(); // 남아 있는 명령의 제출을 요청합니다. GPU 완료까지 기다리는 함수는 아닙니다.
    if (debugError) throw std::runtime_error("DX11 debug layer reported an error.");
    if (smokeTest && frames < 120) throw std::runtime_error("Smoke test closed before rendering 120 frames.");
    std::fprintf(stdout, "PASS: %u frames rendered; debug layer %s.\n", frames, infoQueue ? "ON" : "OFF");
    return 0;
}
} // namespace

// [프로그램 시작점] Windows GUI 프로그램은 이 wWinMain부터 사용자 코드 실행을 시작합니다.
// instance(HINSTANCE)는 현재 실행 프로그램의 식별자, showCommand는 초기 창 표시 방식입니다.
// WINAPI는 Windows가 기대하는 호출 규약입니다. 반환값 0은 이 프로그램의 정상 종료를 뜻합니다.
// 실행 순서: 옵션 읽기 → 창 종류 등록 → 0단계 창 생성 → Run → 자원 정리.
// 1~2단계의 Vertex 정의와 배열은 Triangle.h에 이미 준비되어 있어 여기에서 별도 함수를 부르지 않습니다.
int WINAPI wWinMain(HINSTANCE instance, HINSTANCE, PWSTR, int showCommand) {
    bool smokeTest = false, warp = false;
    HWND window = nullptr;
    try {
        // [실행 옵션] 기본 실행은 실제 GPU를 쓰며 창을 닫을 때까지 계속 그립니다.
        // --warp는 소프트웨어 DX11, --smoke-test는 120프레임 자동 확인 모드입니다.
        int count = 0;
        wchar_t** args = CommandLineToArgvW(GetCommandLineW(), &count);
        if (!args) throw std::runtime_error("Cannot read command line.");
        for (int i = 1; i < count; ++i) {
            if (std::wstring(args[i]) == L"--smoke-test") smokeTest = true;
            if (std::wstring(args[i]) == L"--warp") warp = true;
        }
        LocalFree(args); // CommandLineToArgvW가 확보한 인수 배열 메모리를 반환합니다.
        SetProcessDpiAwarenessContext(DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2); // 고해상도 화면 배율에 대응.
        // [창 등록] WNDCLASS는 C++ class가 아니라 Windows 창의 설정 구조체입니다.
        // 아직 창을 만들지는 않습니다. 어떤 메시지 함수/커서/이름을 사용할지 먼저 등록합니다.
        WNDCLASSW windowClass{};
        windowClass.lpfnWndProc = WindowProc; // 함수 호출이 아니라 콜백 함수의 주소를 저장합니다.
        windowClass.hInstance = instance;
        windowClass.hCursor = LoadCursorW(nullptr, IDC_ARROW);
        windowClass.lpszClassName = L"RenderLabLesson03";
        if (!RegisterClassW(&windowClass)) throw std::runtime_error("Cannot register window class.");

        // ── 0단계: 그림을 표시할 실제 Win32 창 생성 ──
        // 목표 Client Area는 960×720입니다. 창 전체에는 테두리와 제목 표시줄도 필요하므로
        // AdjustWindowRect가 외부 크기를 계산합니다. 오른쪽-왼쪽, 아래-위가 가로/세로 길이입니다.
        RECT rect{0, 0, 960, 720};
        AdjustWindowRect(&rect, WS_OVERLAPPEDWINDOW, FALSE);
        window = CreateWindowExW(0, windowClass.lpszClassName,
            L"Lesson 03 - Transform | WASD: Move | Q/E: Rotate | Z/X: Scale | R: Reset | Esc: Exit",
            WS_OVERLAPPEDWINDOW, CW_USEDEFAULT, CW_USEDEFAULT,
            rect.right - rect.left, rect.bottom - rect.top, nullptr, nullptr, instance, nullptr);
        if (!window) throw std::runtime_error("Cannot create window.");
        ShowWindow(window, smokeTest ? SW_SHOWNOACTIVATE : showCommand); // 만든 창을 표시합니다.
        const int result = Run(window, warp, smokeTest); // 3단계로 이동. 종료 전까지 여기서 돌아오지 않습니다.
        if (IsWindow(window)) DestroyWindow(window);
        UnregisterClassW(windowClass.lpszClassName, instance);
        return result;
    } catch (const std::exception& error) {
        // Check나 셰이더 컴파일에서 던진 예외가 여기로 옵니다.
        // Run의 지역 ComPtr들은 예외로 빠져나올 때도 자동 정리됩니다. 남은 창도 닫습니다.
        if (IsWindow(window)) DestroyWindow(window);
        std::fprintf(stderr, "%s\n", error.what());
        if (!smokeTest) MessageBoxA(nullptr, error.what(), "TransformTriangle", MB_OK | MB_ICONERROR);
        return 1;
    }
}
