# DX11 실습 06~15 실행·학습 안내

01~05의 기초에서 이어지는 열 개의 실행 가능한 실습입니다. 기능은 누적되며 각 Main.cpp의 단계 번호로 사용할 기능을 선택합니다. 창·입력·DX11 초기화·검증은 공통 실행부가 담당하고, 핵심 구현은 번호별 폴더에서 읽습니다.

## 순서와 실행 파일

| 단계 | 내용 | build.ps1의 Target |
| --- | --- | --- |
| 06 | 법선·Lambert 방향광·환경광 | LightingLab |
| 07 | Raw Input과 자유 이동 카메라 | FreeCameraLab |
| 08 | OBJ·PPM 파일 로딩 | AssetLoadingLab |
| 09 | Scene·Local/World·부모/자식 | SceneLab |
| 10 | Mesh·Material·Texture와 GPU 캐시 | ResourceLab |
| 11 | Offscreen RTV/SRV와 화면 복사 | RenderTargetLab |
| 12 | 빛의 깊이와 Shadow Mapping | ShadowLab |
| 13 | 회색조·비네트·LDR 밝기 | PostProcessLab |
| 14 | 절두체 컬링·GPU 인스턴싱 | InstancingLab |
| 15 | CPU/GPU 측정·셰이더 재로드·최종 장면 | EngineShowcase |

각 단계 폴더의 README와 홈페이지의 26~35번 노트가 같은 구현을 설명합니다. 코드 구현 완료를 학습 이해 완료로 처리하지 않으며 노트 상태는 학습 중으로 유지합니다.

## 빌드와 실행

```powershell
# 첫 단계부터 실행
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target LightingLab -Run

# 최종 통합 장면
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target EngineShowcase -Run

# 06~15 전체 빌드와 테스트
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target Curriculum -Test

# Release 확인
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Configuration Release -Target Curriculum -Test
```

Visual Studio 2022의 C++·CMake 도구와 Windows SDK를 사용합니다. 외부 패키지를 설치하지 않습니다. 생성된 실행 파일은 build/Debug 또는 build/Release에 있습니다. 공유 HLSL과 원본 asset은 빌드할 때 course 하위 폴더로 복사됩니다. 실행 폴더를 옮길 때는 course도 함께 옮깁니다.

## 기본 조작

F1은 조작 도움말입니다. L 조명, N 법선 색상, T 텍스처, Space 애니메이션, F2 와이어프레임, F9 화면 BMP, R 초기화, Esc 종료를 사용합니다.

07부터 오른쪽 마우스 버튼+이동으로 시점을 돌리고 WASD로 이동합니다. Q/E는 아래/위, Shift는 가속입니다. 09부터 Tab으로 물체를 선택하고 방향키로 Local x/y를 바꿉니다. 제목 표시줄에 선택 이름과 상태를 표시합니다.

10의 G는 공유 메시 복제, K는 GPU 자원 재생성입니다. 11의 B는 직접/오프스크린, 12의 H는 그림자, 13의 P는 후처리 모드와 +/- 밝기, 14의 C/I는 컬링/인스턴싱입니다. 15의 F5는 HLSL 재컴파일입니다. 후속 단계 기능은 해당 번호부터 사용합니다.

## 파일을 읽는 방법

Samples/Progressive/Types.h에는 CPU 데이터, Geometry.cpp에는 기본 메시, Lesson.cpp에는 Win32 이벤트·업데이트·검증, Renderer.cpp에는 GPU 자원 연결과 pass 순서가 있습니다. 렌더링 순서는 shadow → scene → post입니다. 12 이전에는 shadow pass가 없고 11 이전에는 scene을 직접 Back Buffer에 그립니다.

처음에는 해당 단계 README의 핵심 파일을 읽고 그 기능이 호출되는 Renderer 부분을 찾습니다. 예를 들어 06에서는 normalMatrix와 ScenePS, 11에서는 RenderTarget와 offscreen 분기, 14에서는 Visible과 draw의 인스턴스 배치를 연결합니다. 공통 소스는 뒤 단계 구현도 포함하지만 실행 번호로 기능을 구분합니다.

## 검증 결과 파일

2026년 11월 30일 기준, 기존 01~05의 11개 회귀 검사와 새 과정의 Debug·Release 11개 검사(수학/파일/Scene 공통 1개 + WARP 10개)를 통과했습니다. 새 실행 파일 10개는 실제 NVIDIA GeForce GTX 1070에서도 각각 64프레임 검증을 통과했습니다. 총 30개의 렌더링 보고서(Debug WARP/실제 GPU, Release WARP)와 최종 CSV 형식은 tools/validate-curriculum.mjs로 확인했고 요약을 docs/validation/dx11-curriculum.json에 보관합니다.

실제 GPU의 최종 장면에서 유효 timestamp 표본 64개를 수집했습니다. 한 프레임의 시간만으로 성능 우열을 결론 내리지 않으며, 해상도·기능 설정·CPU/GPU 프레임을 함께 비교합니다. 이번 검증은 모든 가능한 장면·드라이버·입력 장치의 동작을 보장하지 않습니다.

자동 스모크는 실제 키 메시지와 GPU 화면을 사용해 64프레임 동안 실행합니다. Debug/Release의 course/reports에 lesson06-warp.json부터 lesson15-warp.json까지 기록하며, 실제 GPU에서는 -gpu 접미사로 분리합니다. 화면 BMP는 course/captures에 저장합니다. 일반 실행 중에는 F9를 누른 경우만 화면을 읽습니다.

15번의 CSV에는 CPU 프레임·CPU submit ms와 별도의 GPU 프레임·GPU ms, 현재 해상도, Draw/visible 수와 기능 옵션을 기록합니다. GPU 결과는 늦게 도착하므로 gpu_frame 값을 같은 번호의 cpu_frame 행과 연결해 당시 설정을 확인합니다. 최신 GPU 값을 현재 CPU 프레임의 값으로 단정하지 않습니다.

CPU 측정은 입력·Scene 업데이트·Present 대기를 제외한 Renderer::render 범위입니다. GPU query는 shadow/main/post 범위이며 캡처·Present를 제외합니다. GPU 미완료·disjoint·미지원이면 유효 시간으로 기록하지 않습니다. WARP는 소프트웨어 검증이며 실제 GPU 성능 측정과 구분합니다.

## 범위와 후속 작업

이 과정은 작은 DX11 학습용 렌더러를 끝까지 구성하는 범위입니다. OBJ는 볼록 다각형·위치/UV/법선·음수 인덱스, 이미지는 PPM P3를 지원합니다. glTF/FBX·PNG/JPEG·스키닝·비동기 asset 로딩·장치 손실 복구·편집기 UI는 포함하지 않습니다. shadow map은 단일 방향광·고정 범위이며, 후처리는 LDR입니다.

마우스 실제 조작과 포커스·커서 복귀, 의도적으로 HLSL 문법을 틀린 뒤 F5 복구하는 사용자 흐름은 직접 확인할 항목입니다. 자동 검증은 정상 재로드와 각 기능의 이미지/수학/상태를 확인합니다.

CPU 렌더러·DX12·Vulkan은 처음 논의한 장기 후속 과정이며 이번 06~15 완료 범위에는 포함하지 않습니다.

## 공식 참고

- [GPU 인스턴싱과 DrawIndexedInstanced](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/nf-d3d11-id3d11devicecontext-drawindexedinstanced)
- [GPU timestamp의 유효성·Frequency·Disjoint](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/ns-d3d11-d3d11_query_data_timestamp_disjoint)
- [D3D11 Query 종류](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/ne-d3d11-d3d11_query)
