# 01. 색상 삼각형 하나를 화면에 띄우기

이번 목표는 **직접 작성한 정점 3개를 화면에서 확인하는 것**입니다. 카메라, 조명, 행렬, Scene, Material, 엔진 구조는 다음 단계에서 다룹니다.

## 1. 실행

프로젝트 루트에서 실행합니다.

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target HelloTriangle -Run
```

이미 빌드했다면 `build/Debug/HelloTriangle.exe`를 실행해도 됩니다. 어두운 배경에 각 정점에서 설정한 색으로 삼각형 하나가 표시됩니다. Esc 또는 창 닫기로 종료합니다.

## 2. 지금 읽을 파일은 Triangle.h 하나

```cpp
struct Vertex {
    float x, y, z; // 위치
    float r, g, b; // 색상
};
```

정점 하나가 float 6개를 갖습니다. 이 Vertex 세 개를 배열에 담았습니다.

```cpp
inline constexpr Vertex TriangleVertices[] = {
    //   x       y      z         r      g      b
    {  0.00f,  0.65f, 0.5f,    1.0f,  0.0f,  0.0f }, // 위
    {  0.65f, -0.65f, 0.5f,    0.0f,  1.0f,  0.0f }, // 오른쪽 아래
    { -0.65f, -0.65f, 0.5f,    0.0f,  0.0f,  1.0f }  // 왼쪽 아래
};
```

위 코드는 빨강·초록·파랑으로 시작하는 예시입니다. 직접 색상을 변경했다면 실제 `Triangle.h`의 값이 화면에 반영됩니다. 현재 첫 정점을 `(1, 1, 0)`으로 바꾸었다면 위 꼭짓점이 노란색인 것이 맞습니다.

`constexpr`로 선언한 이 배열은 실행 중 수정하지 않습니다. 정점 구조체 자체가 수정 불가능한 것은 아닙니다. 이번에는 배열을 GPU의 IMMUTABLE Vertex Buffer에 한 번 복사하고, 매 프레임 같은 데이터로 그립니다. CPU의 배열과 GPU 버퍼는 별개의 저장 공간입니다.

기존 엔진의 `geometry::triangle()`도 정해진 숫자로 초기 MeshData를 생성하고, 업로드한 정점은 불변 GPU 버퍼에 보관합니다. 기존 엔진에서 오브젝트가 움직이는 것은 별도의 Transform 행렬을 적용하기 때문입니다. GPU 정점 버퍼를 직접 갱신하는 기능은 현재 그 경로에 없습니다.

## 3. 첫 실험: 위 꼭짓점의 위치만 바꾸기

먼저 실행 중인 HelloTriangle 창을 닫습니다. `Triangle.h` 첫 정점의 y만 바꿉니다.

```cpp
// 변경 전
{ 0.00f, 0.65f, 0.5f, 1.0f, 0.0f, 0.0f },

// 변경 후
{ 0.00f, 0.25f, 0.5f, 1.0f, 0.0f, 0.0f },
```

같은 빌드·실행 명령을 다시 실행합니다. 위 꼭짓점이 아래로 내려와 삼각형이 낮아집니다. 이 변경은 한 꼭짓점의 위치만 바꾸므로 삼각형 전체의 이동과는 다릅니다.

이 실습의 Vertex Shader는 입력 위치를 Clip 좌표로 그대로 내보내고 w를 1로 설정합니다. 따라서 원근 나눗셈 후에도 x, y, z가 그대로입니다.

- x: -1은 왼쪽 끝, 0은 가운데, +1은 오른쪽 끝
- y: -1은 아래 끝, 0은 가운데, +1은 위 끝
- z: 보이는 범위는 0~1; 지금은 모두 0.5로 둡니다.

픽셀 단위나 미터 단위 좌표가 아닙니다. 창이 가로로 길어지면 삼각형도 가로로 늘어납니다. 화면 비율을 보정하는 투영 행렬은 이후에 학습합니다.

## 4. 두 번째 실험: 위 꼭짓점 색만 바꾸기

위치 실험을 마친 뒤 y를 0.65로 되돌립니다. 첫 정점의 RGB만 바꿉니다.

```cpp
// 빨강: R=1, G=0, B=0
{ 0.00f, 0.65f, 0.5f, 1.0f, 0.0f, 0.0f },

// 노랑: R=1, G=1, B=0
{ 0.00f, 0.65f, 0.5f, 1.0f, 1.0f, 0.0f },
```

다시 빌드·실행하면 위 꼭짓점이 노란색으로 바뀝니다. 삼각형 내부의 색상도 함께 달라집니다. GPU가 세 정점의 색상을 내부 위치에 따라 보간하기 때문입니다.

## 5. 화면까지 가는 경로

```text
Triangle.h의 정점 3개
        ↓ CreateBuffer
GPU Vertex Buffer
        ↓ Input Layout으로 위치·색상 읽기
Triangle.hlsl의 VSMain: 위치·색상 전달
        ↓ 삼각형 조립 · 클리핑 · 래스터화 · 색상 보간
Triangle.hlsl의 PSMain: 전달받은 색상 출력
        ↓ Back Buffer에 기록
Present: 화면에 표시
```

`Main.cpp`에는 이 순서를 따라 0~9단계 주석을 붙였습니다. 처음에는 `Triangle.h`의 위치와 색상 실험만 진행하고, 그다음 `Triangle.hlsl`, 마지막으로 `Main.cpp`를 읽으면 됩니다.

정점 재사용은 아직 필요하지 않으므로 Index Buffer 없이 `Draw(3, 0)`을 사용합니다. 기존 엔진의 MeshData/DrawIndexed 경로는 이후 사각형을 그리며 연결합니다.

## 6. Main.cpp는 어느 순서로 읽어야 하나요?

**함수를 위에서부터 정의했다고 그 순서대로 실행되는 것은 아닙니다.** 정의는 함수를 준비하는 코드이고, 호출해야 그 함수 안으로 들어갑니다. 이 프로그램의 실행은 아래쪽 `wWinMain`에서 시작합니다.

```text
wWinMain
 ├─ 실행 옵션 확인
 ├─ Windows에 창 종류와 WindowProc 등록
 ├─ 0단계: 실제 창 생성·표시
 └─ Run 호출
     ├─ 3단계: Device / Context / SwapChain / RTV 생성
     ├─ 4단계: Vertex Buffer 생성
     ├─ 5단계: CompileShader → VS / PS 객체 생성
     ├─ 6단계: Input Layout과 래스터화 설정 생성
     └─ while 반복
         ├─ 창 메시지 처리 → 필요한 경우 WindowProc 호출
         ├─ 창 크기 변경 반영
         ├─ 7단계: 배경 초기화·사용할 객체 연결
         ├─ 8단계: Draw(3, 0)
         └─ 9단계: Present(1, 0)
```

1~2단계는 `Triangle.h`의 정점 정의와 데이터 작성에 해당합니다. 이 번호는 학습 과정을 나누기 위한 것이며, 숫자 순서대로 호출되는 함수 목록은 아닙니다. `WindowProc`은 창 생성 도중에도 Windows에 의해 호출될 수 있습니다.

### 위쪽 보조 함수 다섯 개

| 함수 | 받는 것 | 돌려주거나 수행하는 것 | 필요한 이유 |
| --- | --- | --- | --- |
| `Check` | API의 결과 코드, 작업 이름 | 실패하면 예외 발생 | 실패 후 잘못된 객체로 계속 실행하지 않기 위해 |
| `WindowProc` | 창 식별자, 메시지, 부가 정보 | 닫기·Esc 등의 사건 처리 | Windows와 프로그램이 창의 사건을 주고받기 위해 |
| `ShaderPath` | 없음 | HLSL 파일의 전체 경로 | 어느 폴더에서 실행해도 셰이더를 찾기 위해 |
| `CompileShader` | 시작 함수 이름, 셰이더 종류·버전 | 컴파일된 바이트코드 | HLSL 소스에서 DX11 셰이더 객체를 만들 준비를 하기 위해 |
| `CreateRenderTarget` | Device, SwapChain | Back Buffer를 가리키는 RTV | 어느 이미지에 렌더링 결과를 쓸지 지정하기 위해 |

처음에는 `Check`를 "실패 여부 검사", `ComPtr`를 "자동으로 참조를 정리하는 객체 포인터"로 이해해도 됩니다. 정확한 C++·Windows 용어는 다음 표를 참고하세요.

| 표기 | 이 코드에서의 의미 |
| --- | --- |
| `HWND` | Windows가 관리하는 창을 식별하는 핸들 |
| `HRESULT` | API의 성공·실패 상태 코드. `0`도 성공이므로 `FAILED`로 확인 |
| `nullptr` | 가리키는 대상 없음. API 인수에서는 문서에 따라 기본값·생략 등을 뜻함 |
| `DESC`와 `{}` | 생성 설정을 담는 구조체와 그 구조체의 0 초기화 |
| `ComPtr<T>` | COM 객체의 참조를 관리하며 범위를 벗어날 때 해제하는 스마트 포인터 |
| `.Get()` | 다른 함수에 넘길 실제 객체 포인터를 얻음 |
| `.GetAddressOf()` | 결과 포인터를 써 넣을 보관 공간의 주소를 얻음 |
| `.ReleaseAndGetAddressOf()` | 기존 참조를 해제한 후 새 결과를 받을 공간의 주소를 얻음 |
| `throw` / `catch` | 실패를 예외로 전달하고 시작점에서 오류 처리 |
| `W`로 끝나는 Windows 함수 | 유니코드 문자열을 사용하는 버전. `L"문자열"`과 함께 등장 |

### 0단계: 창은 그림을 보여줄 장소

`RegisterClassW`는 어떤 메시지 함수와 이름을 사용할지 등록합니다. `CreateWindowExW`는 그 설정으로 실제 창을 만들고 `HWND`를 반환합니다. `ShowWindow`는 만들어진 창을 표시합니다.

`960×720`은 그림을 그릴 내부 영역의 목표 크기입니다. 제목 표시줄과 테두리를 포함한 바깥 크기는 더 크므로 `AdjustWindowRect`로 계산합니다. 아직 이 단계에는 삼각형이나 GPU 버퍼가 없습니다.

### 1~2단계: CPU에 정점 데이터 준비

`Triangle.h`에서 `Vertex`의 모양을 정의하고, 정점 세 개를 배열에 저장합니다. 여기까지는 일반 C++ 데이터입니다. `Vertex`라는 구조체 이름이나 멤버 이름을 GPU가 자동으로 이해하지는 않습니다.

### 3단계: Device, Context, SwapChain, RTV

| 객체 | 담당하는 일 | 이 실습의 예 |
| --- | --- | --- |
| Device | DX11 리소스와 상태 객체 생성 | `CreateBuffer`, `CreateVertexShader` |
| Context | 사용할 객체 연결, 렌더링 명령 전달 | `IASetVertexBuffers`, `Draw` |
| SwapChain | 표시용 이미지 버퍼 관리, 화면 표시 요청 | `GetBuffer`, `Present` |
| Render Target View(RTV) | 이미지 리소스를 렌더링 출력 대상으로 접근 | `ClearRenderTargetView`, `OMSetRenderTargets`에 전달 |

Back Buffer는 이번 프레임의 색을 기록할 이미지입니다. RTV는 그 이미지에 렌더링 결과를 쓸 때 사용하는 View이며, 또 다른 이미지 복사본이 아닙니다. Vertex Buffer가 정점 정보를 담고, Back Buffer가 픽셀 색을 담는다는 차이도 확인하세요.

`R8G8B8A8_UNORM`은 픽셀의 R/G/B/A 성분을 각각 8비트로 저장하는 형식입니다. 셰이더에서 출력한 0~1 값이 이 정규화 형식으로 저장됩니다. `BufferCount = 2`는 표시용 버퍼 수이고, 정점 개수와 관계없습니다.

Debug Layer는 잘못된 DX11 사용을 알려주는 검사 기능입니다. WARP는 Microsoft가 제공하는 소프트웨어 DX11 드라이버입니다. 둘 다 삼각형의 모양을 정의하는 데이터와는 별개의 실행·검사 설정입니다.

### 4단계: CPU 배열을 Vertex Buffer로 복사

```cpp
buffer.ByteWidth = sizeof(TriangleVertices);
initial.pSysMem = TriangleVertices;
device->CreateBuffer(&buffer, &initial, &vertexBuffer);
```

각 정점은 float 6개, 이 환경에서 24바이트입니다. 정점이 3개이므로 전체 배열은 72바이트입니다. `ByteWidth`에 정점 개수 `3`을 적으면 데이터 크기가 맞지 않습니다.

`initial.pSysMem`은 복사할 CPU 데이터의 주소입니다. `CreateBuffer`가 초기 데이터를 복사한 뒤에는 CPU 배열과 DX11 버퍼를 따로 생각해야 합니다. 이 실습은 `IMMUTABLE` 버퍼이므로 생성 후에는 내용을 갱신하지 않습니다. 숫자를 바꾸고 다시 빌드·실행하면 변경된 배열로 버퍼를 새로 만듭니다.

### 5단계: HLSL 소스에서 셰이더 객체 준비

```text
Triangle.hlsl
 ├─ VSMain 컴파일 → 바이트코드 → CreateVertexShader → Vertex Shader 객체
 └─ PSMain 컴파일 → 바이트코드 → CreatePixelShader  → Pixel Shader 객체
```

컴파일과 실행은 다릅니다. 여기서는 셰이더를 준비하고, 7단계에서 연결한 뒤 8단계에서 그리기를 요청합니다.

`VSMain`은 입력 위치를 `float4(x, y, z, 1)`로 출력합니다. 마지막 값 `w=1` 덕분에 원근 나눗셈 후에도 x/y/z가 그대로 유지됩니다. 이 w는 색상의 알파와 다릅니다. `PSMain`은 래스터화 과정에서 보간된 색상을 받아 `float4(r, g, b, 1)`을 반환합니다. 여기의 마지막 값은 알파입니다.

### 6단계: Input Layout으로 바이트의 의미 설명

```text
정점 하나:      [ x ][ y ][ z ][ r ][ g ][ b ]
바이트 위치:      0    4    8   12   16   20
                 └─ POSITION ─┘└─ COLOR ───┘
다음 정점 시작: 24바이트 뒤
```

Input Layout은 시작 0바이트의 float 3개를 `POSITION`, 12바이트의 float 3개를 `COLOR`로 읽도록 정합니다. 이 이름들은 HLSL 입력의 콜론 뒤 시맨틱과 연결됩니다.

```cpp
// C++ Input Layout
{"POSITION", ..., offsetof(Vertex, x), ...}
{"COLOR",    ..., offsetof(Vertex, r), ...}
```

```hlsl
// HLSL VertexInput
float3 position : POSITION;
float3 color    : COLOR;
```

`R32G32B32_FLOAT`는 float 3개라는 데이터 형식 이름입니다. 이름에 R/G/B가 있어도 위치 데이터에 사용할 수 있습니다. 위치인지 색상인지는 이 형식 이름 하나로 정해지지 않습니다.

래스터화 설정도 이때 만듭니다. `SOLID`는 삼각형 내부를 채우고, `CULL_NONE`은 앞/뒷면 방향에 따른 제거를 생략합니다. Depth Clip은 보이는 깊이 범위의 클리핑이고, 물체들 사이의 가림을 판단하는 Depth Test와는 다릅니다. 이번에는 Depth Buffer를 사용하지 않습니다.

### 매 프레임의 준비: 메시지와 크기 변경

렌더링 반복문은 먼저 `PeekMessageW`로 창 메시지를 꺼냅니다. `DispatchMessageW`가 창 메시지를 `WindowProc`에 전달합니다. 닫기가 처리되면 `WM_QUIT`를 통해 반복문을 종료합니다.

창 크기가 바뀌면 Back Buffer도 새 크기로 바꾸고 RTV를 다시 만들어야 합니다. 이때 기존 RTV와 Context의 출력 연결이 가진 참조를 먼저 해제합니다. 최소화한 동안은 그리기를 잠시 쉽니다.

### 7단계: 준비한 객체를 연결

객체를 만들었다고 자동으로 그리기에 쓰이지는 않습니다. Context에 이번에 사용할 버퍼·셰이더·규칙·출력 대상을 지정해야 합니다.

| 호출 | 지정하는 내용 |
| --- | --- |
| `ClearRenderTargetView` | Back Buffer를 배경색으로 채움 |
| `OMSetRenderTargets` | 그리기 결과를 쓸 이미지의 RTV |
| `RSSetViewports` | 정규화된 위치를 대응시킬 창 안의 픽셀 영역 |
| `RSSetState` | 내부 채우기, 앞/뒷면 제거 등의 규칙 |
| `IASetVertexBuffers` | 정점을 읽을 버퍼, 정점 간 간격, 시작 위치 |
| `IASetInputLayout` | 정점 바이트를 속성으로 해석할 규칙 |
| `IASetPrimitiveTopology` | 정점들을 도형으로 묶는 규칙 |
| `VSSetShader` / `PSSetShader` | 정점·픽셀 처리에 사용할 셰이더 |

접두사 IA는 입력 조립(Input Assembler), RS는 래스터화(Rasterizer), OM은 출력 병합(Output Merger) 단계를 가리킵니다. VS/PS는 각각 Vertex/Pixel Shader입니다.

`stride = sizeof(Vertex)`는 다음 정점까지 이동할 바이트 수입니다. 버퍼의 `offset = 0`은 첫 정점부터 읽겠다는 뜻입니다. 이 값은 Input Layout의 "정점 내부에서 색상이 시작하는 12바이트 위치"와 구분해야 합니다.

Viewport의 `(0, 0)`은 창 내부의 좌상단입니다. 셰이더 좌표에서는 y가 위로 커지지만 화면 픽셀 좌표는 아래로 커집니다. Viewport 변환이 이 대응을 처리합니다.

### 8단계: Draw는 그리기 명령

```cpp
context->Draw(3, 0);
```

첫 인수는 정점 수 3, 두 번째는 시작 정점 번호 0입니다. `TRIANGLELIST`를 연결했으므로 이 정점 3개가 삼각형 하나를 이룹니다.

GPU 파이프라인은 위치·색상 읽기 → Vertex Shader → 삼각형 조립·클리핑·래스터화 → Pixel Shader → 출력 기록으로 진행합니다. 위치에 따른 색상 보간은 래스터화 과정에서 이루어집니다. 픽셀마다 실행되는 C++ for문을 작성할 필요가 없는 이유입니다.

Draw 호출이 반환되었다고 GPU의 모든 처리가 완료된 것은 아닙니다. 지금은 "연결한 설정으로 그리기를 요청한다"고 이해하고, 완료 시점과 동기화는 이후에 학습합니다.

### 9단계: Present는 표시 요청

```cpp
swapChain->Present(1, 0);
```

Draw는 Back Buffer에 그림을 그리는 명령이고, Present는 그 결과를 화면에 표시하는 요청입니다. 첫 인수 1은 화면 갱신에 맞춘 표시 간격을 요청하는 값입니다. 모니터가 무엇이든 항상 60 FPS로 고정한다는 뜻은 아닙니다.

다음 반복에서는 배경을 다시 지우고 같은 삼각형을 그립니다. 정점 데이터가 그대로이므로 매번 같은 모양이 보입니다. 화면을 계속 갱신하는 것과 도형을 움직이는 것은 서로 다른 일입니다.

### 종료 시 확인과 정리

`Run` 끝부분의 InfoQueue 코드는 DX11이 기록한 경고와 오류를 읽는 확인용 코드입니다. 화면을 만드는 흐름을 처음 공부할 때는 이 부분을 나중에 읽어도 됩니다.

`ClearState`는 Context의 연결을 해제하고, `Flush`는 남은 명령의 제출을 요청합니다. Flush도 GPU의 모든 작업 완료를 기다리는 함수는 아닙니다. 지역 `ComPtr`들이 범위를 벗어나면 해당 객체 참조가 해제되고, 시작점에서는 남은 창을 정리합니다.

## 7. 각 단계를 이해했는지 확인하기

다음 질문을 자기 말로 설명할 수 있으면 이번 실습의 핵심을 이해한 것입니다.

1. 정점 배열과 Vertex Buffer는 같은 저장 공간인가요?
2. Vertex Buffer와 Back Buffer에는 각각 무엇이 들어 있나요?
3. `CreateBuffer`로 객체를 만드는 것과 `IASetVertexBuffers`로 연결하는 것은 어떻게 다른가요?
4. GPU는 Vertex 안의 어느 숫자가 위치이고 어느 숫자가 색인지 어떻게 아나요?
5. `Draw(3, 0)`의 3과 0은 각각 무엇인가요?
6. 정점은 세 개인데 삼각형 내부에 여러 색이 나타나는 이유는 무엇인가요?
7. 셰이더의 위치에 붙이는 w=1과 색상에 붙이는 알파=1은 같은 값인가요?
8. 매 프레임 그리는데도 삼각형이 움직이지 않는 이유는 무엇인가요?

## 공식 문서로 더 확인하기

- [Device와 Device Context의 역할](https://learn.microsoft.com/en-us/windows/win32/direct3d11/overviews-direct3d-11-devices-intro)
- [Draw의 정점 개수와 시작 정점 인수](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/nf-d3d11-id3d11devicecontext-draw)
- [HLSL 시맨틱과 SV_POSITION](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl-semantics)

## 다음 단계

**[실습 02: 키보드로 삼각형 움직이기](../02_MovingTriangle/README.md)**를 추가했습니다. 기존 삼각형을 유지하면서 CPU 이동량을 상수 버퍼로 전달하는 실습입니다.

이번 결과를 이해한 뒤에는 세 정점의 x에 같은 값을 더해 삼각형 전체를 옮겨봅니다. 그다음 키 입력과 GPU 상수 버퍼를 추가해, 실행 중에도 위치를 바꾸는 방법으로 진행합니다. 이번 실습에는 이동 애니메이션을 추가하지 않았습니다.

## 자동 실행 확인

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target HelloTriangle -Test
```

WARP 디바이스에서 60프레임을 그리고 종료합니다. 사용 가능한 경우 DX11 Debug Layer의 ERROR/CORRUPTION을 검사합니다. `--warp` 없이 직접 실행하면 기본 하드웨어 디바이스를 사용합니다. Debug Layer가 없으면 해당 사실을 표준 오류에 출력하고 일반 디바이스로 실행합니다.
