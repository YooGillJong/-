# RenderLab — DX11 렌더링 엔진

**01~15 DX11 실습 구현을 완료했습니다.** 06~15의 순서·조작·지원 범위는 [과정 안내](Samples/Progressive/README.md)에 있습니다. 최종 장면 실행:

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target EngineShowcase -Run
```

조명 → 자유 이동 카메라 → OBJ/PPM 로딩 → Scene → 자원 캐시 → Render Target → 그림자 → 후처리 → 컬링·인스턴싱 → CPU/GPU 측정을 순서대로 학습합니다. [검증 기록](docs/validation/dx11-curriculum.json)과 [홈페이지 학습 노트](https://rendering-lab-notes.lovablehummingbird3.chatgpt.site)에서 결과를 확인할 수 있습니다. 기존 RenderLab 데모와 01~05 실행 파일도 유지합니다.

[학습 노트 사이트](https://rendering-lab-notes.lovablehummingbird3.chatgpt.site) · [이번 세션의 학습 기록](docs/learning/00-session-overview.md) · [Git·사이트 동기화 방법](docs/SITE-SYNC.md)

보충 학습: [래스터화와 보간](docs/learning/21-rasterization.md) · [DX11 함수·변수와 입력·출력 사전](docs/learning/22-dx11-api-reference.md)

처음 학습한다면 **[01. 색상 삼각형 하나를 화면에 띄우기](Samples/01_HelloTriangle/README.md)**부터 시작하세요. `HelloTriangle`은 정점 위치·색상과 Draw 호출만으로 구성한 별도 실습입니다.

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target HelloTriangle -Run
```

첫 실습 다음은 **[02. 키보드로 삼각형 움직이기](Samples/02_MovingTriangle/README.md)**입니다. 원본 정점은 유지하고, 실행 중 이동량을 상수 버퍼로 전달합니다.

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target MovingTriangle -Run
```

그다음은 **[03. 행렬로 삼각형 이동·회전·확대하기](Samples/03_TransformTriangle/README.md)**입니다. S × R × T 행렬을 상수 버퍼로 전달하고, 창 비율도 보정합니다.

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target TransformTriangle -Run
```

**[04. 3D 큐브·카메라·깊이 버퍼](Samples/04_CubeCamera/README.md)**에서는 Index Buffer와 World × View × Projection을 사용합니다. 깊이 검사와 그리기 순서를 바꾸며 겹침 결과를 비교합니다.

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target CubeCamera -Run
```

**[05. 큐브에 텍스처 입히기](Samples/05_TexturedCube/README.md)**에서는 UV·SRV·Sampler와 Pixel Shader의 Sample을 연결합니다. 텍스처 표시·필터링·반복·경계 처리를 직접 비교할 수 있습니다.

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target TexturedCube -Run
```

C++20 / Win32 / Direct3D 11로 만든 첫 번째 실행 가능한 렌더러입니다. 삼각형에서 시작해 자유 이동 카메라가 있는 3D 장면까지 구현했습니다. Windows SDK의 DirectXMath와 Direct2D/DirectWrite를 사용하며, 다운로드해야 하는 외부 라이브러리는 없습니다.

![DX11 데모](docs/preview.png)

## 추가 학습 노트: 렌더링에서 게임 엔진까지 (2026-12-15)

[42 — 전체 학습 지도](docs/learning/42-graphics-study-map.md) · [43 — 렌더링 파이프라인/Clipping/Software Renderer](docs/learning/43-rendering-pipeline-clipping-software.md) · [44 — 플레이 가능한 게임 엔진 로드맵](docs/learning/44-playable-game-engine-roadmap.md)

*주의: 42~44는 학습 정리 및 구현 계획이다. 기존 실습 01~15의 코드/검증 상태와 별도로, 플레이 가능한 게임 엔진과 CPU 소프트웨어 래스터라이저는 아직 구현 전이다.*

## 바로 실행하기

이미 빌드한 Debug 실행 파일: `build/Debug/RenderLab.exe`

프로젝트 폴더에서 PowerShell로 빌드·검증·실행합니다.

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Test -Run
```

Release 빌드:

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Configuration Release -Test -Run
```

필요 환경은 Windows 10/11, Visual Studio 2022의 **Desktop development with C++**, Windows SDK, **C++ CMake tools for Windows**(CMake 3.25 이상)입니다. `build.ps1`은 PATH에 CMake가 없어도 VS 설치 위치에서 찾아 실행합니다. 시스템 설정이나 PATH를 변경하지 않습니다.

Visual Studio에서는 이 폴더를 **Open Folder**로 열어 `vs2022` 프리셋을 선택하고 `RenderLab.exe`를 시작 항목으로 지정합니다. 또는 생성된 `build/RenderLab.sln`을 엽니다.

CMake가 PATH에 있는 환경에서는 다음 명령도 사용할 수 있습니다.

```powershell
cmake --preset vs2022
cmake --build --preset debug --parallel
ctest --preset debug
& .\build\Debug\RenderLab.exe
```

## 조작

| 입력 | 동작 |
| --- | --- |
| 마우스 오른쪽 버튼 + 마우스 이동 | 카메라 회전; 버튼을 놓으면 커서 복귀 |
| 오른쪽 버튼을 누른 상태에서 W/A/S/D | 카메라 전후좌우 이동 |
| 오른쪽 버튼을 누른 상태에서 Q/E | 카메라 월드 수직 이동 |
| Shift | 카메라 이동 가속 |
| R | 현재 장면의 시작 카메라로 복귀 |
| 1 / 2 | Hello Triangle / 3D Material Study 장면 |
| Tab | 다음 오브젝트 선택 |
| + / - | 선택 오브젝트의 높이 조절; 바닥 제외 |
| Space | 회전 애니메이션 재생/일시정지 |
| F2 | 와이어프레임 전환 |
| V | VSync 전환 |
| F5 | 런타임 HLSL 다시 컴파일; 실패하면 기존 셰이더 유지 |
| F9 | 실행 파일 옆 `captures/`에 PNG 저장 |
| H | HUD 표시/숨김 |
| F1 | 도움말 |
| Esc | 종료 |

HUD의 Inspector는 선택한 오브젝트의 이름·위치·회전·크기·재질을 표시합니다. 현재 편집은 키보드를 이용한 높이 조절까지 지원합니다. 폭이 1100px보다 작으면 오른쪽 Inspector를 숨깁니다. 프레임 시간은 CPU에서 측정한 프레임 간격으로, VSync 대기 등을 포함합니다. GPU 실행 시간 측정값은 아닙니다.

## 구현 범위

- Win32 메시지 루프, DPI 변경, 포커스 이탈 시 입력·마우스 잠금 해제
- D3D11 Device / Immediate Context, DXGI flip-discard 더블 버퍼 SwapChain
- 크기 변경 시 RTV·Depth Buffer·Direct2D 참조 해제 및 재생성
- Debug Layer와 메시지 수집, HRESULT 오류 로그, 하드웨어 실패 시 WARP 폴백
- 불변 Vertex/Index Buffer, 동적 Frame/Object Constant Buffer, VS/PS, DrawIndexed, Present
- Transform의 S → R → T, 왼손 좌표계, 자유 이동 카메라, 원근 투영
- 삼각형·큐브·평면·구의 CPU 메시 생성 및 DX11 리소스 캐시
- 깊이 검사, Back-face Culling, 방향광·환경광·Blinn-Phong 반사광, 그리드·축·거리 안개
- Scene → FrameData/Draw List 변환, 재질, 선택 표시, 셰이더 핫 리로드
- Windows Imaging Component를 통한 PNG 캡처
- Core 단위 검증과 WARP 기반 렌더링 스모크 테스트

현재는 학습용 Forward 단일 geometry pass와 HUD pass입니다. PBR, 그림자, 텍스처·glTF 로더, 씬 저장, 마우스 피킹, ImGui 편집기, CPU 래스터라이저, DX12/Vulkan은 아직 구현하지 않았습니다. WARP는 DX11 API를 실행하는 Microsoft 소프트웨어 드라이버이며, 직접 구현한 CPU 래스터라이저와는 별개입니다.

## 코드 구조

```text
Application / Win32 Input             src/app, src/platform
            ↓
Scene · Camera · Transform · Material src/core
            ↓ FrameData / DrawItem / MeshData
DX11 Render Pass · Resource Manager   src/render/dx11
            ↓
D3D11 Device / Context / DXGI         GPU 또는 WARP
```

```text
src/
  app/Application.*             입력, 장면 전환, 프레임 루프, 자동 검증
  core/Types.h                  Transform, Material, MeshData, FrameData
  core/Camera.*                 뷰·투영·자유 이동
  core/Mesh.*                   기본 도형의 정점·인덱스 생성
  core/Scene.*                  엔티티·애니메이션·Draw List 생성
  platform/Window.*             Win32 창, Raw Input, DPI, 포커스
  platform/Diagnostics.h        로그·HRESULT·실행 파일 경로
  render/dx11/Dx11Renderer.*     디바이스·프레임·깊이·크기 변경·캡처
  render/dx11/ResourceManager.*  메시 GPU 업로드·캐시·셰이더 컴파일
  render/dx11/Overlay.*          Direct2D/DirectWrite 진단 HUD
shaders/Scene.hlsl               VSMain / PSMain (Shader Model 5.0)
tests/CoreTests.cpp              수학·메시·장면 검증
```

`core`에는 `ID3D11Device` 같은 백엔드 객체가 없습니다. DirectXMath는 CPU 수학 라이브러리로 사용합니다. CPU 메시를 DX11 `ResourceManager`에 업로드하고, 매 프레임 장면이 생성한 `FrameData`를 DX11 렌더러가 소비합니다. 향후 CPU/DX12/Vulkan 구현도 이 장면 입력을 소비하되, 각자 메모리·명령·동기화 수명 관리를 갖도록 확장하면 됩니다. DX11의 Immediate Context를 모든 백엔드의 저수준 공통 인터페이스로 강제하지 않습니다.

렌더링 순서를 따라가려면 다음 순서로 읽으세요.

1. `main.cpp`: 옵션, COM, 애플리케이션 생성과 오류 처리
2. `Application.cpp`: 메시지 처리 → 입력 → 장면 업데이트 → Draw List → 렌더링 → HUD → Present
3. `Dx11Renderer.cpp`: 디바이스·타깃 초기화, 패스 상태 바인딩, 상수 업로드, DrawIndexed
4. `Scene.hlsl`: 정점 좌표 변환, 법선 변환, 픽셀 조명

행 벡터와 `row_major`를 일관되게 사용하며, CPU에서는 `world * view * projection`, HLSL에서는 `mul(position, matrix)` 순서입니다. 비균일 스케일의 법선은 world의 inverse-transpose로 변환합니다. Material의 roughness는 Blinn-Phong 지수에 매핑한 학습용 값입니다.

## 셰이더 수정

원본은 `shaders/Scene.hlsl`입니다. 빌드할 때 실행 파일 옆 `shaders/`로 복사하며, 작업 디렉터리와 관계없이 실행 파일 기준으로 찾습니다.

- 원본 HLSL을 수정했다면 `cmake --build --preset debug`로 복사한 뒤 실행 창에서 F5를 누릅니다.
- 실행 중 즉시 실험하려면 `build/Debug/shaders/Scene.hlsl`을 직접 수정하고 F5를 누릅니다. 이 복사본은 다음 빌드에서 원본으로 덮어씁니다.
- 두 스테이지와 Input Layout 생성이 모두 성공한 경우에만 새 셰이더를 적용합니다.
- 오류 전문은 실행 파일 옆 `RenderLab.log` 또는 VS Output 창에 기록됩니다.

## 자동 검증과 캡처

```powershell
# 소프트웨어 DX11로 크기 변경, 두 장면, 와이어프레임, 셰이더 재로딩 검증
& .\build\Debug\RenderLab.exe --warp --smoke-test --require-debug --capture .\build\warp.png

# 기본 GPU에서 같은 검증
& .\build\Debug\RenderLab.exe --smoke-test --require-debug --capture .\build\gpu.png

# 삼각형만 3프레임 실행하고 HUD 없는 이미지 저장
& .\build\Debug\RenderLab.exe --scene triangle --frames 3 --no-ui --capture .\build\triangle.png
```

| 옵션 | 의미 |
| --- | --- |
| `--scene triangle` / `--scene showcase` | 시작 장면; 기본 showcase |
| `--warp` | Microsoft WARP 소프트웨어 DX11 디바이스 사용 |
| `--smoke-test` | 12프레임 동안 상태 전환을 검증하고 종료; 디버그 레이어 요청 |
| `--frames N` | N프레임 실행 후 종료 |
| `--capture PATH` | 마지막 프레임을 PNG로 저장; frames 또는 smoke-test 필요 |
| `--require-debug` | 디버그 레이어가 없으면 실패 처리 |
| `--no-debug` | 디버그 레이어 요청 비활성화 |
| `--no-ui` | HUD 생략 |

Debug 구성은 디버그 레이어를 기본 요청합니다. Windows의 **Graphics Tools** 선택적 기능이 없으면 로그를 남기고 일반 디바이스로 계속 실행합니다. 디버그 검증을 필수로 할 때는 `--require-debug`를 사용하세요. 렌더링 오류, 캡처 실패, 디버그 레이어 ERROR/CORRUPTION은 자동 실행의 종료 코드 1로 반환합니다. `--no-debug`와 `--require-debug`를 함께 사용하면 require-debug가 우선합니다. 자동 검증 로그는 실행마다 덮어씁니다.

Core 테스트는 정점 인덱스·퇴화 삼각형·면 방향, 카메라 이동 속도·회전 제한·투영, 변환 순서, 선택과 Draw List, 애니메이션 정지를 검사합니다. DX11 스모크 테스트는 실제 Win32 창과 WARP 디바이스가 필요하므로 Windows 데스크톱 세션에서 실행하세요.

## 다음 확장 순서

1. 텍스처와 UV, 샘플러, sRGB 입력·출력 정리
2. ImGui를 연결해 Transform·Material Inspector를 편집 가능한 UI로 교체
3. glTF 2.0 로더와 Asset ID/리소스 수명 관리 확장
4. 그림자, PBR, Forward/Deferred 패스 비교
5. 같은 MeshData/FrameData를 입력으로 하는 CPU 래스터라이저
6. DX12/Vulkan 백엔드, GPU timestamp query와 Draw Call 실험

## 공식 참고 자료

- [Direct3D 11 프로그래밍 안내](https://learn.microsoft.com/en-us/windows/win32/direct3d11/dx-graphics-overviews)
- [D3D11CreateDevice 및 Debug Layer 실패 조건](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/nf-d3d11-d3d11createdevice)
- [ResizeBuffers와 기존 버퍼 참조 해제](https://learn.microsoft.com/en-us/windows/win32/api/dxgi/nf-dxgi-idxgiswapchain-resizebuffers)
- [DirectXMath](https://learn.microsoft.com/en-us/windows/win32/dxmath/directxmath-portal)
