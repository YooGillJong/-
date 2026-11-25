# 실습 03: 변환 행렬로 삼각형 이동·회전·확대하기

이번 실습은 이전의 키보드 이동에 **회전·확대와 4×4 변환 행렬**을 추가한다. 원본 Vertex Buffer는 그대로 두고, CPU에서 계산한 행렬 하나를 상수 버퍼로 전달한다. 카메라나 조명으로 바로 넘어가지 않고 좌표 변환을 먼저 이해한다.

## 실행과 조작

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target TransformTriangle -Run
```

실행 파일은 build/Debug/TransformTriangle.exe다. 기존 HelloTriangle과 MovingTriangle도 각각 남아 있으므로 비교할 수 있다.

| 입력 | 동작 |
| --- | --- |
| WASD / 방향키 | 이동 |
| Q / E | 화면에서 반시계 / 시계 방향 회전 |
| Z / X | 축소 / 확대 |
| R | 위치·회전·크기를 모두 초기화 |
| Esc | 종료 |

R → D로 이동 → Q로 회전 순서로 눌러 본다. 옮겨진 자리에서 회전해야 한다. 회전 중심은 원본의 Local 원점 (0,0)이며, 삼각형의 무게중심 (0,-0.65/3)과는 다르다. 이동·회전·확대를 조합하거나 창을 세로로 좁히면 일부가 화면 밖으로 나갈 수 있다. 이번에는 도형을 항상 화면 안에 가두는 기능은 넣지 않았다.

## 전체 데이터 흐름

```text
WindowProc가 누른 키를 기록
  → UpdateTransform이 위치·각도·크기를 갱신
  → BuildTransformConstants가 S × R × T × Screen 계산
  → XMStoreFloat4x4로 float 16개 저장
  → UpdateSubresource로 64바이트를 GPU에 복사
  → VSSetConstantBuffers로 b0에 연결
  → VS의 mul(위치, 행렬)
  → 기존 Draw / Present
```

## 1. CPU에서 편집하는 값과 GPU 전송 데이터

Transform.h의 TransformState는 moveX, moveY, angleRadians, scale을 가진다. 이 값들은 사람이 이해하고 편집하기 쉽다. 각도 단위는 라디안이며 pi=180도, pi/2=90도다. 크기 1은 원래 크기, 0.5는 절반이다.

GPU에는 이 네 숫자를 그대로 보내지 않고 최종 행렬을 보낸다. XMMATRIX는 DirectXMath의 계산용 타입이고 XMFLOAT4X4는 계산 결과를 float 16개로 저장하는 타입이다. TransformConstants는 64바이트이며, DX11 상수 버퍼 크기의 16바이트 배수 조건을 만족한다. 이번에는 따로 padding을 추가할 필요가 없다.

DirectXMath는 Windows SDK에 들어 있는 CPU 수학 라이브러리다. CPU가 변환 행렬을 만들고, Vertex Shader가 그 행렬을 각 정점에 적용한다. TransformState를 바꾸는 것과 GPU 버퍼를 갱신하는 것은 별개이므로 UpdateSubresource 전송이 필요하다.

## 2. 확대·회전·이동 행렬

```cpp
const XMMATRIX scale = XMMatrixScaling(s, s, 1.0f);
const XMMATRIX rotation = XMMatrixRotationZ(angleRadians);
const XMMATRIX translation = XMMatrixTranslation(moveX, moveY, 0.0f);
const XMMATRIX world = scale * rotation * translation;
```

이번에는 Z축을 중심으로 회전해 화면의 x/y가 변한다. z=0.5는 유지한다. 카메라·원근 투영·깊이 버퍼는 아직 없으며, Clip 위치의 w도 1로 유지된다.

## 3. 곱셈 순서는 왜 중요한가?

이번 규약은 행 벡터를 왼쪽에 두는 p × M이다. 따라서 p × S × R × T는 확대 → 회전 → 이동 순서로 적용된다. 여러 행렬을 먼저 하나로 합쳐도 같은 결과다.

점 (1,0)을 절반으로 줄이고, 90도 반시계로 돌리고, (0.2,0.1)만큼 옮기면:

```text
(1,0) → (0.5,0) → (0,0.5) → (0.2,0.6)
```

이동 후 회전하면 이동 거리까지 원점 주위로 돌아 물체가 공전하는 것처럼 보일 수 있다. 일반적으로 행렬 곱의 순서를 바꾸면 결과도 달라진다. 이번처럼 균등 확대와 Z회전만 있는 경우 두 연산은 순서를 바꿔도 같지만, 이동과 회전은 그렇지 않다.

## 4. 왜 위치를 (x,y,z,1)로 만들까?

행 벡터 규약의 이동 행렬은 다음과 같다.

```text
1   0   0   0
0   1   0   0
0   0   1   0
tx  ty  tz  1
```

(x,y,z,1)을 곱하면 (x+tx,y+ty,z+tz,1)이 된다. 마지막 1 덕분에 이동을 덧셈이 아닌 행렬 곱 안에서 함께 표현할 수 있다. 이런 표현을 동차 좌표라고 부른다. 방향을 나타내는 (x,y,z,0)에는 이동이 적용되지 않는다. w는 색상의 알파와는 다른 값이다.

## 5. 창 비율 보정

960×720 창에서 NDC의 x 한 단위와 y 한 단위는 픽셀 길이가 다르다. x를 aspect=가로/세로로 나누는 Screen 행렬을 마지막에 곱해 회전하는 모양이 찌그러지지 않게 한다.

```cpp
const XMMATRIX screen = XMMatrixScaling(1.0f / aspectRatio, 1.0f, 1.0f);
XMStoreFloat4x4(&constants.localToClip, world * screen);
```

Local → 확대·회전·이동 → World → Screen 보정 → Clip 순서다. 이동량에도 보정이 적용되므로 이제 CPU의 moveX가 그대로 NDC 이동량을 뜻하지는 않는다. 미터나 픽셀 단위도 아니다. 실제 카메라의 View/Projection 행렬은 이후 학습 내용이다.

## 6. CPU와 HLSL의 규약 맞추기

```hlsl
cbuffer TransformConstants : register(b0)
{
    row_major float4x4 localToClip;
};

// VSMain 내부
output.position = mul(float4(input.position, 1.0), localToClip);
```

DirectXMath의 행렬을 전치하지 않고 저장하고, HLSL에 row_major를 명시한다. row_major는 행 단위 메모리 저장·해석 방식이고, mul(위치,행렬)은 위치를 행 벡터로 취급하는 계산 규칙이다. 둘은 같은 개념이 아니므로 별도로 맞춰야 한다. 다른 예제의 XMMatrixTranspose만 추가하면 규약이 섞일 수 있다. Microsoft의 [DirectXMath 규약](https://learn.microsoft.com/en-us/windows/win32/dxmath/pg-xnamath-getting-started), [mul 설명](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl-mul), [row_major 선언](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl-variable-syntax)도 참고한다.

## 주석을 따라 읽기

- Triangle.h: 이전과 같은 정점을 이번에는 Local 좌표로 사용.
- Transform.h [행렬 A]: CPU 편집용 상태와 64바이트 전송 구조체.
- Transform.h [행렬 B]: 시간 기준 이동·회전·크기 변경.
- Transform.h [행렬 C]: S × R × T × Screen 계산과 저장.
- Main.cpp [행렬 D~E]: 버퍼 생성, 키 입력, 계산, 전송.
- Triangle.hlsl [행렬 F]: 행렬 읽기와 정점별 적용.

SmokeCheck.*는 자동 검증 전용이므로 처음에는 건너뛴다. 자세한 실습 안내는 Samples/03_TransformTriangle/README.md에 있다.

## 검증 결과와 직접 해볼 실험

2026년 11월 23일 Debug 전체 테스트 7개, Release의 실습 테스트 2개, 하드웨어 GPU의 Debug Layer 120프레임 실행이 통과했다. CPU 테스트는 알려진 점의 변환 결과와 w=0/1 차이, 메모리 배치, 프레임 수와 무관한 제어·범위·리셋을 확인한다. WARP/GPU 화면 검증은 이동·45도 회전·축소·창 크기 변경·리셋 후의 외곽과 내부 색상 위치를 독립적인 수식으로 비교한다.

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target TransformTriangle -Test
```

검증 이미지는 build/Debug/lesson03의 frame-0, 30, 60, 90, 105, 119.bmp다. 일반 실행에서는 이미지 읽기나 저장을 하지 않는다.

직접 world의 순서를 scale × translation × rotation으로 바꿔 이동 후 회전을 비교한다. 또는 screen 대신 XMMatrixIdentity()를 써서 창 비율의 영향을 본다. 한 번에 하나만 바꾸고 확인 후 되돌린다. 자동 검증은 원래 동작을 예상하므로 실험 중 테스트가 실패할 수 있다.

다음 학습은 Samples/04_CubeCamera와 노트 23에 구현·정리했다. 3D 큐브, Orbit 카메라, 원근 투영, 깊이 버퍼와 그리기 순서를 비교한다. 이번에는 행렬이 왜 필요한지, 정점에 어디서 적용되는지부터 이해한다.
