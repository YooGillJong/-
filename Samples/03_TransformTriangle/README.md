# 실습 03: 행렬로 삼각형 이동·회전·확대하기

다음 실습: [04. 3D 큐브·카메라·깊이 버퍼](../04_CubeCamera/README.md)

실습 02에서는 원래 위치에 이동량을 직접 더했습니다. 이번에는 **확대·회전·이동을 하나의 행렬로 합쳐서 Vertex Shader에 전달**합니다. GPU에 보내는 통로는 이미 배운 상수 버퍼입니다. 카메라·깊이 버퍼·조명은 아직 추가하지 않습니다.

## 실행

프로젝트 루트에서 실행합니다.

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target TransformTriangle -Run
```

이미 빌드했다면 `build/Debug/TransformTriangle.exe`를 실행합니다. Visual Studio에서는 시작 항목으로 `TransformTriangle.exe`를 선택합니다.

| 입력 | 동작 |
| --- | --- |
| WASD / 방향키 | 이동 |
| Q / E | 화면에서 반시계 / 시계 방향 회전 |
| Z / X | 축소 / 확대 |
| R | 위치 0, 각도 0, 크기 1로 복귀 |
| Esc | 종료 |

키를 누르는 동안 계속 변합니다. 이동과 회전을 동시에 누를 수도 있습니다. 크기는 0.25~1.25, 이동량은 각 축 -0.35~+0.35로 제한합니다. 회전·확대·이동을 조합하거나 창을 세로로 좁히면 일부가 화면 밖으로 나갈 수 있습니다. 이번에는 도형의 경계를 계산해 화면 안에 가두지 않습니다.

## 처음 확인할 것

1. R을 눌러 시작 상태로 맞춥니다.
2. Q를 눌러 원점 주위로 도는 것을 확인합니다.
3. R을 누르고 D로 오른쪽에 옮긴 뒤 Q를 누릅니다. 옮겨진 자리에서 회전해야 합니다.
4. Z를 눌러 작게, X를 눌러 크게 만듭니다.
5. 창을 가로로 늘려 봅니다. 삼각형이 가로로 함께 늘어나지 않아야 합니다.

회전 중심은 원본 좌표의 `(0,0)`입니다. 이 삼각형의 무게중심은 `(0,-0.65/3)`이므로 눈으로 보는 가운데와 완전히 같지는 않습니다. 원점 중심 회전과 무게중심 회전은 다른 작업입니다.

## 실습 02에서 달라진 점

| 구분 | 실습 02 | 실습 03 |
| --- | --- | --- |
| CPU가 편집하는 값 | x/y 이동량 | x/y 이동량, 각도, 크기 |
| GPU에 전달하는 값 | float 4개: 이동량과 padding | float 16개: 4×4 행렬 |
| 상수 버퍼 크기 | 16바이트 | 64바이트 |
| 정점 셰이더 | 원래 위치 + 이동량 | 원래 위치 × 변환 행렬 |
| 창 비율 | 모양이 창과 함께 늘어남 | 간단한 화면 비율 보정 적용 |

Vertex Buffer의 원본 정점과 색상은 이전과 같습니다. CPU에서 정점 배열을 매 프레임 다시 쓰지 않습니다. Pixel Shader도 같은 보간 색상을 출력합니다.

## 파일을 읽는 순서

1. `Triangle.h`: 물체 자체의 Local 좌표와 색상
2. `Transform.h`의 `[행렬 A]`: 사람이 편집할 값과 GPU 전송 데이터
3. 같은 파일의 `[행렬 C]`: S, R, T 행렬을 만들고 합치기
4. `Triangle.hlsl`의 `[행렬 F]`: GPU에서 행렬 읽고 곱하기
5. `Main.cpp`의 `[행렬 D~E]`: 버퍼 생성, 입력, 계산, 전송
6. `Transform.h`의 `[행렬 B]`: 시간과 키 입력으로 상태 바꾸기

Main.cpp의 나머지 0~9단계와 보조 함수 A~E는 앞 실습의 흐름을 유지했습니다. `SmokeCheck.*`는 자동 검증 전용이므로 처음에는 건너뛰세요.

## A. 값 네 개와 행렬은 왜 분리할까?

```cpp
struct TransformState {
    float moveX = 0.0f;
    float moveY = 0.0f;
    float angleRadians = 0.0f;
    float scale = 1.0f;
};
```

이 상태는 우리가 조작하기 쉽습니다. Q를 누르면 각도만 바꿉니다. 이후 `BuildTransformConstants`가 이 상태를 행렬로 바꿉니다. 상태를 바꿨다고 GPU의 버퍼까지 자동으로 바뀌지는 않습니다.

`XMMATRIX`는 DirectXMath의 행렬 계산용 타입이고 `XMFLOAT4X4`는 float 16개를 저장하는 타입입니다. `XMStoreFloat4x4`로 계산 결과를 저장하고, `UpdateSubresource`로 64바이트를 GPU에 복사합니다. 64는 16의 배수이므로 이번에는 별도 padding이 필요 없습니다.

DirectXMath는 Windows SDK에 포함된 수학 라이브러리입니다. 행렬 계산은 CPU에서 하고, 정점별 행렬 곱은 Vertex Shader가 GPU에서 합니다.

## B. 행렬은 어떤 일을 하나?

행렬은 좌표에 적용할 계산을 숫자 표로 나타낸 것입니다. 4×4는 4행·4열, 총 16개 숫자라는 뜻입니다. 처음부터 모든 원소를 외우기보다 세 함수를 구분합니다.

```cpp
XMMatrixScaling(s, s, 1.0f);     // x/y 크기를 s배로
XMMatrixRotationZ(angleRadians); // Z축 중심 회전: 화면의 x/y가 변함
XMMatrixTranslation(x, y, 0.0f); // x/y로 이동
```

각도는 라디안입니다. `pi = 180도`, `pi/2 = 90도`이며 `XM_PIDIV2`가 pi/2 상수입니다. 이번 회전 속도는 초당 90도입니다. z는 0.5를 유지해 기존 깊이 범위 안에 있습니다.

## C. 왜 S × R × T 순서일까?

이번 코드에서는 좌표를 **행 벡터**로 취급해 왼쪽에 두고 행렬을 오른쪽에 곱합니다.

```text
Local 위치 × S × R × T = World 위치
          확대  회전  이동
```

```cpp
const XMMATRIX world = scale * rotation * translation;
```

물체를 먼저 크기 조절하고, Local 원점 주위로 회전한 뒤, 원하는 자리로 옮깁니다. 이동을 회전보다 먼저 하면 이동한 거리까지 원점 주위로 회전해서 물체가 공전하는 것처럼 보일 수 있습니다.

예를 들어 점 `(1,0)`을 절반으로 줄이고 90도 반시계로 돌린 뒤 `(0.2,0.1)`만큼 옮기면:

```text
(1,0) → (0.5,0) → (0,0.5) → (0.2,0.6)
```

행렬 곱은 일반적으로 순서를 바꾸면 결과가 다릅니다. 이번처럼 x/y를 같은 비율로 확대하면 확대와 Z회전은 순서를 바꿔도 같지만, 이동과 회전은 같지 않습니다.

## D. 창 비율 보정은 왜 마지막에 할까?

Clip/NDC의 x/y -1~1은 각각 화면 전체 가로·세로에 대응합니다. 창이 960×720이면 x 한 단위와 y 한 단위의 픽셀 길이가 다릅니다. 회전한 모양이 늘어나지 않게 x를 `aspect = 가로 / 세로`로 나눕니다.

```cpp
const XMMATRIX screen = XMMatrixScaling(1.0f / aspectRatio, 1.0f, 1.0f);
XMStoreFloat4x4(&constants.localToClip, world * screen);
```

최종 순서는 `Local × S × R × T × Screen`입니다. 화면 보정은 이동량에도 적용됩니다. 이제 이동 수치는 곧바로 NDC 변화량과 같지 않으며, 여전히 미터나 픽셀 단위도 아닙니다. 창 크기가 바뀌면 새 비율로 행렬을 다시 만듭니다. 이는 간단한 2D 보정이며 View/Projection 카메라 행렬을 추가한 것은 아닙니다.

## E. 왜 위치 뒤에 1을 붙일까?

```hlsl
output.position = mul(float4(input.position, 1.0), localToClip);
```

3D 위치 `(x,y,z)`를 4개 성분 `(x,y,z,1)`으로 만들어 4×4 행렬과 곱합니다. 이것을 동차 좌표라고 부릅니다. 지금은 **위치의 w=1 덕분에 행렬 안의 이동량도 더해진다**는 점부터 이해하면 됩니다.

행 벡터 규약의 이동 행렬은 다음 모양입니다.

```text
1   0   0   0
0   1   0   0
0   0   1   0
tx  ty  tz  1
```

`(x,y,z,1)`을 곱하면 `(x+tx, y+ty, z+tz, 1)`입니다. 마지막을 0으로 둔 방향 벡터에는 이동이 적용되지 않습니다. 이번 실습의 최종 w는 계속 1입니다. Pixel Shader에서 색상 뒤에 붙이는 알파 1과는 다른 의미입니다.

## F. row_major와 mul의 순서는 왜 함께 정하나?

| 항목 | 이번 코드 |
| --- | --- |
| CPU 행렬 | DirectXMath의 행 벡터, S × R × T |
| GPU 저장 해석 | `row_major float4x4 localToClip` |
| GPU 계산 | `mul(위치, localToClip)` |

`row_major`는 메모리에 행 단위로 저장된 숫자를 읽는 방식입니다. `mul(위치, 행렬)`은 계산할 때 위치를 행 벡터로 취급한다는 뜻입니다. 둘은 같은 개념이 아니므로 따로 맞춰야 합니다. 여기서는 CPU 값을 전치하지 않고 보내고 HLSL에 row_major를 명시합니다. 다른 예제의 `XMMatrixTranspose`만 추가하면 규약이 섞여 잘못된 결과가 나올 수 있습니다.

상수 버퍼 연결은 이전처럼 `register(b0)`와 `VSSetConstantBuffers(0,...)`입니다. 버퍼 생성, 내용 복사, 슬롯 연결은 각각 별개입니다.

## 검증

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target TransformTriangle -Test
```

CPU 테스트는 알려진 점의 변환 순서, w=0/1 차이, 행렬 저장 위치, 프레임 수와 무관한 이동·회전·확대, 대각선 속도와 리셋을 확인합니다.

WARP 테스트는 120프레임 동안 창 메시지로 이동·회전·축소·리셋을 실행합니다. 실제 렌더링 이미지를 읽어 별도의 삼각함수 계산과 외곽 위치·내부 색상을 비교하며, 창 크기 변경도 확인합니다. `BuildTransformConstants`를 예상값 계산에 재사용하지 않습니다.

검증 이미지는 `build/Debug/lesson03/frame-0.bmp`, `frame-30.bmp`, `frame-60.bmp`, `frame-90.bmp`, `frame-105.bmp`, `frame-119.bmp`입니다. 일반 실행에서는 GPU 읽기나 파일 저장을 하지 않습니다.

## 숫자 하나씩 바꿔 보기

1. `TransformTurnSpeed`를 `XM_PI`로 바꿔 회전을 두 배 빠르게 한 뒤 되돌립니다.
2. `world`를 `scale * translation * rotation`으로 바꾸고 D로 이동한 뒤 Q를 눌러 차이를 봅니다. 확인 후 되돌립니다.
3. screen 행렬 대신 `XMMatrixIdentity()`를 써서 창 비율 보정이 없을 때의 회전 모양을 봅니다. 확인 후 되돌립니다.

자동 화면 검증은 원래 속도·순서·비율을 예상하므로 위 실험 중에는 실패할 수 있습니다. 다음 실습에서는 이 행렬 전송을 바탕으로 3D 큐브와 깊이 버퍼를 학습합니다.

## 공식 참고

- [DirectXMath의 행렬·벡터 규약](https://learn.microsoft.com/en-us/windows/win32/dxmath/pg-xnamath-getting-started)
- [HLSL mul의 인수와 행·열 벡터 해석](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl-mul)
- [HLSL 변수와 row_major 선언](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl-variable-syntax)
