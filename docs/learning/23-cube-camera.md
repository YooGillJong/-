# 실습 04: 3D 큐브·카메라·원근 투영·깊이 버퍼

실습 03의 행렬을 실제 3D 장면으로 확장합니다. 겹치는 주황색·파란색 큐브를 그리며 **카메라가 보는 좌표**, **멀수록 작게 보이는 투영**, **가까운 표면을 남기는 깊이 검사**를 확인합니다. 기존 엔진에 의존하지 않는 별도 실행 파일입니다.

## 실행

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target CubeCamera -Run
```

실행 파일은 `build/Debug/CubeCamera.exe`입니다. Visual Studio에서는 `CubeCamera.exe`를 시작 항목으로 선택합니다. 처음에는 자동 회전이 꺼져 있어 차근차근 비교할 수 있습니다.

| 키 | 동작 |
| --- | --- |
| A / D | 카메라가 목표점 주위를 좌우로 공전 |
| W / S | 카메라의 위·아래 각도 변경 |
| E / Q | 카메라를 목표점에 가까이 / 멀리 |
| 좌우 방향키 | 주황 큐브의 Y축 회전 |
| 상하 방향키 | 주황 큐브의 X축 회전 |
| Space | 주황 큐브 자동 회전 켜기·끄기 |
| Tab | 깊이 검사 켜기·끄기 |
| O | 주황→파랑 / 파랑→주황 그리기 순서 변경 |
| R | 카메라·큐브·실험 옵션 초기화 |
| Esc | 종료 |

제목 표시줄에 Depth ON/OFF와 그리기 순서를 표시합니다. 카메라는 **Orbit 방식**입니다. 목표점 (0,0,0.6)을 바라보며 회전하고 거리를 바꾸며, 마우스 자유 시점 카메라는 아직 추가하지 않았습니다.

## 먼저 해 볼 실험

1. R로 초기화합니다. 앞의 주황 큐브가 뒤의 파란 큐브 일부를 가립니다.
2. O로 그리기 순서를 바꿉니다. 깊이가 켜져 있으면 같은 모습이어야 합니다.
3. Tab으로 깊이를 끕니다. 큐브의 뒷면이나 뒤 물체가 덮어 그려질 수 있습니다.
4. O를 눌러 순서가 화면에 영향을 주는 것을 봅니다. 다시 Tab으로 깊이를 켭니다.
5. R로 초기화하고 A/D, W/S로 카메라 위치를 바꿉니다.
6. E/Q로 가까이·멀리 이동합니다. 원본 정점 크기는 같은데 화면 크기가 달라집니다.
7. 방향키로 큐브를 회전합니다. 카메라 회전과 물체 회전이 다른 조작임을 확인합니다.

이번 장면은 불투명 물체이며 서로 다른 표면 깊이를 비교합니다. 같은 깊이로 겹치는 표면이나 투명 블렌딩까지 항상 순서와 무관하다는 뜻은 아닙니다.

## 이전 실습과 달라진 점

| 실습 03 | 실습 04 |
| --- | --- |
| 삼각형, 정점 세 개 | 큐브, 정점 24개·인덱스 36개 |
| World와 간단한 Screen 보정 | World × View × Projection |
| w=1 유지 | 투영 후 w가 달라지고 GPU가 원근 나눗셈 |
| Draw(3,0) | DrawIndexed(36,0,0)를 물체마다 호출 |
| 색상용 RTV | 색상 RTV + 깊이 DSV |
| 상수 버퍼 64바이트 | 행렬 64 + 물체 색상 16 = 80바이트 |

## A. 큐브를 왜 삼각형 12개로 만들까?

한 면은 사각형이며 삼각형 두 개로 나눕니다. 6면 × 2삼각형 = 12삼각형, 12 × 3 = 인덱스 36개입니다. `Cube.h`를 먼저 읽으세요.

```text
한 면의 정점 번호: 0, 1, 2, 3
첫 삼각형:       0, 1, 2
둘째 삼각형:     0, 2, 3
```

위치만 보면 정육면체 꼭짓점은 8개입니다. 이번 Vertex에는 색상도 있으므로, 같은 위치라도 면마다 밝기가 다르면 다른 정점 데이터입니다. 면당 4개씩 24개를 준비해 면 경계를 구분합니다. 면의 밝기는 미리 정한 색상이며 실제 광원·법선 계산은 아닙니다.

Index Buffer는 정점의 재사용 순서를 저장합니다. 데이터는 `std::uint16_t`이므로 GPU에서도 `DXGI_FORMAT_R16_UINT`로 읽습니다. 버퍼 크기는 36 × 2 = 72바이트지만 DrawIndexed의 첫 인자는 **바이트 수가 아닌 인덱스 수 36**입니다.

## B. 카메라는 무엇을 바꾸나?

카메라 위치와 목표점을 이용해 View 행렬을 만듭니다.

```cpp
XMMatrixLookAtLH(eye, target, up);
```

- eye: World 공간의 카메라 위치
- target: 카메라가 바라볼 World 위치
- up: 위쪽 방향, 현재 (0,1,0)

View는 World의 점을 카메라 기준 좌표로 바꾸는 행렬입니다. 카메라 위치 자체를 곧바로 물체에 더하는 행렬이 아닙니다. 카메라가 움직여도 큐브의 World 위치는 유지되고, 카메라에서 본 상대 위치가 바뀝니다. LH 규약에서 View의 +Z는 카메라 앞쪽입니다.

카메라 위치는 Camera.h의 yaw·pitch·distance로 계산합니다. pitch를 위아래 1.2라디안 안으로 제한해 바라보는 방향과 up이 평행해지는 상황을 피합니다. distance는 목표점까지 거리이며 3~12 범위로 제한합니다. 두 물체 중심을 자유롭게 추적하는 카메라는 아닙니다.

## C. 원근 투영은 무엇을 바꾸나?

```cpp
XMMatrixPerspectiveFovLH(fovY, aspect, nearDistance, farDistance);
```

| 인자 | 현재 값 | 의미 |
| --- | --- | --- |
| fovY | pi/4, 45도 | 세로 시야각 |
| aspect | 창 가로 / 세로 | 화면 비율 |
| nearDistance | 0.1 | 가까운 클리핑 평면의 거리 |
| farDistance | 100 | 먼 클리핑 평면의 거리 |

이전 Screen 보정 역할이 Projection에 포함됩니다. VS는 Clip 좌표를 출력하며, 투영 이후 w는 일반적으로 1이 아닙니다. GPU가 클리핑 후 x/y/z를 w로 나눕니다. 같은 물체가 더 멀리 있으면 작게 보이는 원근 효과가 생깁니다. VS에서 w를 임의로 1로 덮어쓰면 이 관계가 깨집니다.

```text
Local 정점 × World × View × Projection = Clip 위치
              물체     카메라      원근
```

CPU의 행 벡터 규약과 HLSL의 `row_major`, `mul(위치,행렬)`은 실습 03과 같습니다. 전치하지 않고 XMFLOAT4X4로 저장합니다.

## D. 깊이 버퍼는 왜 필요할까?

깊이 버퍼는 각 화면 샘플에서 지금까지 통과한 표면의 깊이를 저장합니다. 색상을 저장하는 Back Buffer와 별도 리소스입니다. 이번 일반적인 투영에서는 Near가 0, Far가 1에 대응하며 가까운 표면의 값이 더 작습니다. 깊이는 보통 World의 거리 그 자체나 선형 거리 값이 아닙니다.

```cpp
depthDesc.DepthEnable = TRUE;
depthDesc.DepthWriteMask = D3D11_DEPTH_WRITE_MASK_ALL;
depthDesc.DepthFunc = D3D11_COMPARISON_LESS;
```

새 표면의 깊이가 저장된 값보다 작으면 검사에 통과하고 색상·깊이를 기록합니다. 따라서 뒤의 물체를 나중에 그려도 앞 물체를 덮지 못합니다. 한 큐브 자체에서도 앞면이 뒷면에 덮이지 않게 해 줍니다. 이번에는 앞뒤 면 제거를 끈 CULL_NONE을 유지해 깊이 검사의 효과를 확인합니다.

DepthClipEnable은 범위 밖 도형을 자르는 옵션이며 이 깊이 비교와 별개입니다.

## E. 개념과 DX11 객체를 연결하기

| 개념 | 생성 또는 계산 | 연결·실행 |
| --- | --- | --- |
| 원본 메시 | CreateBuffer: Vertex Buffer | IASetVertexBuffers |
| 삼각형 연결 순서 | CreateBuffer: Index Buffer | IASetIndexBuffer, DrawIndexed |
| 카메라 기준 변환 | XMMatrixLookAtLH | 상수 버퍼를 통해 VS에 적용 |
| 원근 투영 | XMMatrixPerspectiveFovLH | 같은 상수 버퍼로 VS에 적용 |
| 깊이 저장 공간 | CreateTexture2D, CreateDepthStencilView | OMSetRenderTargets의 세 번째 인자 |
| 깊이 비교 규칙 | CreateDepthStencilState | OMSetDepthStencilState |

깊이 텍스처는 `D32_FLOAT`, 샘플 수 1입니다. DSV는 그 텍스처를 깊이 출력 대상으로 접근하는 View입니다. 깊이 저장 공간과 비교 규칙은 서로 다른 객체입니다. D32_FLOAT에는 스텐실 성분이 없으며 이번에는 스텐실을 사용하지 않습니다.

## F. 한 프레임에서 달라진 처리

```text
키 입력 → 카메라·큐브 상태 갱신
색상 버퍼 지우기
깊이 버퍼를 1로 지우기
RTV와 DSV 연결, 깊이 규칙 연결
VB·IB·셰이더·상수 버퍼 연결
물체 0의 행렬·색상 전송 → DrawIndexed
물체 1의 행렬·색상 전송 → DrawIndexed
Present
```

`ClearDepthStencilView(dsv, D3D11_CLEAR_DEPTH, 1.0f, 0)`의 1은 가장 먼 초기 깊이입니다. 마지막 0은 스텐실 값 인자지만 이번 Clear 플래그에서는 스텐실을 지우지 않습니다. 이전 프레임의 깊이가 남지 않도록 매 프레임 초기화합니다.

두 큐브는 동일한 VB·IB·VS·PS를 공유합니다. 각 Draw 전에 상수 버퍼의 행렬과 tint만 바꿉니다. 물체마다 메시나 셰이더를 복제할 필요가 없다는 것을 보여주는 작은 예입니다. 인스턴싱으로 한 Draw에 묶는 것은 이후 내용입니다.

## G. 창 크기 변경과 입력 처리

크기 변경 시 출력 연결을 해제하고 기존 RTV·DSV 참조를 놓은 뒤 색상 버퍼와 깊이 버퍼를 새 크기에 맞춥니다. Projection의 aspect도 새 창 크기로 계산합니다. 색상과 깊이 대상의 크기·샘플 수가 맞아야 합니다.

WASD는 누르고 있는 상태를 매 프레임 읽습니다. Tab/O/Space는 누른 순간만 처리합니다. 이를 구분하지 않으면 한 번 누르는 동안 매 프레임 옵션이 반전됩니다. 포커스를 잃으면 키 상태를 비웁니다.

## 코드 읽는 순서

1. Cube.h [큐브 A]: 24정점과 36인덱스.
2. Camera.h [큐브 B~F]: 상태, View, Projection, 최종 행렬.
3. Cube.hlsl [큐브 G]: 행렬 적용과 색상 전달.
4. Main.cpp [큐브 H~K]: DSV·깊이 규칙·Index Buffer·상수 버퍼 생성.
5. Main.cpp [큐브 L~M]과 8단계: 입력, Clear, 연결, 물체별 DrawIndexed.

SmokeCheck.*는 자동 검증 전용이므로 처음에는 건너뛰어도 됩니다.

## 검증

2026년 11월 26일 Debug 전체 테스트 9개, Release의 실습 테스트 2개, 하드웨어 GPU의 Debug Layer 120프레임 실행이 통과했습니다. 이 노트와 실습 README는 같은 구현을 설명하며, 사이트에서 관련 코드와 원본 문서로 이동할 수 있습니다.

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target CubeCamera -Test
```

CPU 테스트는 인덱스 범위·삼각형 방향, 카메라 위치의 View 원점 변환, Near/Far 깊이 범위, 거리에 따른 축소와 화면 비율, 시간 기준 조작·자동 회전·리셋을 확인합니다.

120프레임 WARP 검증은 키 메시지로 깊이·순서·카메라를 조작하고 실제 이미지를 읽습니다. 깊이가 켜진 서로 다른 그리기 순서의 픽셀 일치, 깊이를 끄면 달라지는 겹침, 카메라 변경, 1200×600 크기 변경을 검사합니다. 일반 실행에서는 화면 읽기나 이미지 저장을 하지 않습니다.

캡처는 `build/Debug/lesson04/frame-0.bmp`부터 1,2,3,4,34,64,94,105,114,119번 프레임입니다. 특히 0/1은 깊이 ON의 순서 비교, 2/3은 깊이 OFF의 순서 비교입니다.

## 공식 참고

- [View 행렬: XMMatrixLookAtLH](https://learn.microsoft.com/en-us/windows/win32/api/directxmath/nf-directxmath-xmmatrixlookatlh)
- [원근 투영: XMMatrixPerspectiveFovLH](https://learn.microsoft.com/en-us/windows/win32/api/directxmath/nf-directxmath-xmmatrixperspectivefovlh)
- [깊이·스텐실 구성](https://learn.microsoft.com/en-us/windows/win32/direct3d11/d3d10-graphics-programming-guide-depth-stencil)
- [깊이 버퍼 초기화](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/nf-d3d11-id3d11devicecontext-cleardepthstencilview)

다음에는 UV·텍스처 또는 법선·조명을 한 가지씩 추가합니다. 이번 실습에서는 조작 가능한 3D 장면과 가림 처리가 어떻게 연결되는지 먼저 설명할 수 있으면 됩니다.
