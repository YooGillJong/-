# 최종 목표를 향한 첫 엔진 구조

```text
Application / Win32 Input
          ↓
Scene · Camera · Transform · Material
          ↓ FrameData / Draw List
DX11 Renderer · ResourceManager
          ↓
GPU 또는 Microsoft WARP
```

## 현재 구현 위치

| 위치 | 역할 |
| --- | --- |
| src/app | 입력을 동작으로 연결하고 프레임 진행 |
| src/platform | 창, Raw Input, 포커스, DPI, 로그 |
| src/core | CPU 메시, Entity, Transform, Camera, Material, 장면 |
| src/render/dx11 | 장치·타깃·리소스·렌더링·진단 HUD |
| shaders | 엔진용 HLSL |
| Samples/01_HelloTriangle | 별도의 최소 삼각형 실습 |

Scene은 Entity 목록을 갖고 각 Entity는 MeshId, Transform, Material 등을 가진다. 복잡한 ECS 대신 vector 기반으로 시작했다. Scene::buildFrame은 보이는 엔티티를 DrawItem으로 변환해 카메라·조명 정보와 함께 FrameData를 만든다.

Core에는 ID3D11Buffer 같은 백엔드 객체를 넣지 않았다. MeshData는 CPU 정점·인덱스이고 DX11 ResourceManager가 이를 GPU 버퍼로 업로드한다. 같은 CubeMesh ID의 여러 오브젝트는 형상을 공유하며 변환·재질은 개별 전달한다. 현재는 인스턴싱 없이 개별 Draw Call이다.

Transform은 크기→회전→이동 순서다. 행 벡터/row_major 규약으로 world * view * projection을 사용하며 비균일 스케일 법선은 inverse-transpose로 변환한다. 현재 조명은 Blinn-Phong으로 PBR이 아니다.

## 제안받았던 Engine/Editor 구조와의 차이

큰 방향은 같지만 분리 수준과 폴더가 다르다. 현재 입력 수집은 Window 안에 있고, 장치·SwapChain 관리는 Dx11Renderer에 있다. Math는 DirectXMath를 사용한다. ImGui, Texture/glTF, 별도 Asset Manager, 범용 Render Pass 시스템은 미구현이다. 상태창은 Direct2D/DirectWrite다.

폴더 이동만으로 구조가 분리되지는 않는다. 역할과 소유권·의존 관계를 함께 나눠야 한다. 향후 CPU/DX12/Vulkan은 공통 장면 입력을 소비하되, 메모리·명령·동기화는 백엔드 특성에 맞춰 구현한다. WARP는 Microsoft DX11 소프트웨어 드라이버이며 직접 만든 CPU 래스터라이저가 아니다.
