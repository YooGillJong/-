# 그래픽스 학습 지도 — DX11 파이프라인부터 플레이 가능한 게임 엔진까지

> 대화 정리: 2026-12-15 · 상태: **이론 학습 중** · 기존 실습 코드 변경 없음  
> 구분: **대화에서 개념을 다룸 ≠ 코드를 작성함 ≠ 사용자가 직접 검증·숙달함**

## 1. 궁극적인 목표

**C++로 직접 만든 게임 엔진에서 실제로 움직이고, 충돌하고, 점수를 얻고, 승패를 판정하는 간단한 게임을 실행**한다. DX11은 첫 렌더링 백엔드이며, 이후 소프트웨어 래스터라이저·DX12·Vulkan은 선택적인 확장 과정으로 둔다. 렌더링 이론을 무한히 심화하는 것보다 먼저 플레이 가능한 게임 하나를 완성하는 것이 우선이다.

- [실제 게임 엔진 제작 로드맵](44-playable-game-engine-roadmap.md)
- [렌더링 파이프라인·클리핑·소프트웨어 렌더러](43-rendering-pipeline-clipping-software.md)
- [원래 DX11 실습 전체 범위](36-dx11-course-complete.md)

## 2. 분야와 개념의 포함 관계

- **Computer Graphics(컴퓨터 그래픽스)**: 그래픽 생성·표현·처리와 관련된 큰 분야. Geometry, Rendering, Animation, Simulation 등과 겹친다.
- **Rendering(렌더링)**: 장면 데이터에서 이미지를 생성하는 과정. 실시간 렌더링에는 Rasterization 및 Ray Tracing 등이 사용된다.
- **Rasterization(래스터화)**: 삼각형 등의 도형이 덮는 화면 샘플/프래그먼트를 판정하고 속성을 보간하는 렌더링 파이프라인의 중요한 단계. *그래픽스 외부 분야가 아니다.*
- **Software Rendering(소프트웨어 렌더링)**: 주로 CPU 소프트웨어로 렌더링 알고리즘을 수행하는 구현 방식. *Rasterization이라는 알고리즘과 구분 기준이 다르다.*
- **Rendering Engine**: Scene에서 렌더링 데이터를 수집하고 GPU/CPU 렌더러에 작업을 맡기는 시스템.
- **Game Engine**: Rendering Engine에 더해 Game Loop, Input, Physics/Collision, Gameplay, Asset, UI/Audio 등의 시스템을 통합한다.

## 3. DX11 실습 01~15 — GitHub에 구현된 코드

| 실습 | 학습 주제 | 핵심 |
| --- | --- | --- |
| 01 | Hello Triangle | Vertex Buffer, Shader, Draw |
| 02 | Moving Triangle | 입력, 이동량, Constant Buffer |
| 03 | Transform Triangle | SRT, 변환 행렬 |
| 04 | Cube / Camera | Index Buffer, WVP, Depth |
| 05 | Texture Mapping | UV, Texture2D, SRV, Sampler |
| 06 | Lighting | Normal, Lambert, Ambient |
| 07 | Free Camera | Raw Input, yaw/pitch, View, deltaTime |
| 08 | Asset Loading | OBJ/PPM, CPU 데이터→GPU |
| 09 | Scene Graph | Local/World, 부모·자식 |
| 10 | Resource Cache | Mesh/Material/Texture 공유, COM 수명 |
| 11 | Render Target | Offscreen RTV→SRV, Fullscreen Triangle |
| 12 | Shadow Mapping | Light View/Depth Texture, Comparison Sampling |
| 13 | Post Processing | Copy/Grayscale/Vignette, LDR 노출 계수 |
| 14 | Culling/Instancing | Bounding Frustum/Sphere, DrawIndexedInstanced |
| 15 | CPU/GPU Profiling | Timestamp/Disjoint, 비동기 수집, CSV |

실습 소스는 [Samples/](../../Samples/)와 [Samples/Progressive/](../../Samples/Progressive/)에 있다. **코드와 테스트가 존재한다는 사실을 개인적인 이해·수동 실습 완료로 해석하지 않는다.**

## 4. 이론으로 학습한 내용

### C++/Win32/Direct3D 기반
- C++ 구조체·클래스·namespace·포인터/참조·RAII·ComPtr·HRESULT
- WinMain, Windows 메시지 루프, Win32 입력, Shader 컴파일, CMake
- Device(리소스 생성) vs Context(상태 설정/명령) vs SwapChain(출력)
- Vertex/Index/Constant Buffer, Input Layout, HLSL, Draw/Present

### 그래픽스 수학·기하
- 벡터 정규화, 내적/외적, 행렬, SRT, 좌표계(Local/World/View/Clip/NDC/Screen)
- Perspective/Orthographic Projection, 동차좌표, Perspective Divide, Normal Matrix
- Edge Function, Barycentric Coordinates, Perspective-Correct Interpolation
- Plane–Sphere 교차, Frustum, Bounding Volume, 보수적 컬링

### 실제 파이프라인
- Input Assembler → Vertex Shader → 선택적 HS/Tessellator/DS/GS → Rasterizer → Pixel Shader → Output Merger
- Clipping, Viewport, Rasterization, Z-Buffer, Back-face Culling, Blending
- Render Pass와 Graphics Pipeline의 차이, Framebuffer/Present
- [파이프라인 및 Clipping 상세 정리](43-rendering-pipeline-clipping-software.md)

### 셰이딩·렌더링 기술
- UV/Texture, Ambient/Diffuse/Specular, Shadow Mapping, PCF/Bias
- PBR, Cook–Torrance D/F/G, glTF 구성: [노트 39](39-specular-pbr-gltf.md)
- Forward/Deferred, G-Buffer, MRT, Pass/Render Graph: [노트 40](40-render-architecture-theory.md)
- HDR(High Dynamic Range), Exposure, Tone Mapping(Reinhard), Linear RGB/sRGB
- Gaussian Blur의 분리 가능 필터, Bloom의 밝기 추출·Blur·합성
- **구분**: HDR Tone Mapping, Bloom, Deferred, 완전한 PBR은 현재 06~15 실습의 구현 완료 기능이 아니라 추가 이론/확장 계획이다.

### 렌더링 엔진·최적화
- Scene Graph/Transform, Asset ID, Resource Cache 및 소유권
- Draw List, Frustum Culling, GPU Instancing, Batching
- CPU Submit Time vs GPU Timestamp, 비동기 Query, WARP와 실제 GPU의 차이
- CPU/GPU 병목, Pixel/Vertex/대역폭 병목, 픽셀 오버드로우

### 게임 엔진 구성 — 개념 학습
- Rendering Engine과 Game Engine의 역할 구분
- Engine Core, Game Loop, deltaTime, FixedUpdate/Update
- Entity/Component, Scene Management, Input, Collision, Game State, UI, Asset Serialization
- **구분**: 플레이 가능한 게임과 범용 Engine Core는 현재 목표이며, 위 DX11 실습을 완료했다고 자동으로 완성된 것은 아니다.

## 5. 현재 위치 / 아직 하지 않은 것

| 항목 | 현재 |
| --- | --- |
| DX11 실습 01~15 | 저장소에 구현·검증 기록 존재, 이론을 순서대로 설명받음 |
| 정점→화면 파이프라인 | 전체 흐름과 주요 수학을 한 차례 학습 |
| 소프트웨어 래스터라이저 | 정의·구조·구현 순서를 학습, **직접 구현 전** |
| HDR/PBR/Deferred/Bloom | 원리와 일부 수식 학습, **해당 고급 구현 전** |
| 재사용 가능한 게임 엔진 | 설계 방향 논의, **게임 플레이용 시스템 구현 전** |
| DX12/Vulkan | 장기 후속 단계 |

## 6. 이후 학습의 선택

1. **우선 경로**: [Engine Core → Collision/Gameplay → 플레이 가능한 미니게임](44-playable-game-engine-roadmap.md).
2. **선택적 병행**: [CPU 소프트웨어 렌더러](43-rendering-pipeline-clipping-software.md)를 같은 CPU Scene 데이터에서 실행하여 DX11 결과와 비교.
3. **그 이후**: 고급 Render Pass/PBR/Deferred, DX12, Vulkan.

원칙: **개념 → 관련 소스 코드 찾기 → 직접 실행·실험 → 결과 검증 → 다음 단계**. 노트가 존재하거나 자동 스모크 테스트를 통과한 상태를 사용자의 숙달로 표시하지 않는다.
