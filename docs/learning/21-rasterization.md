# 래스터화: 정점 세 개가 화면의 픽셀 후보가 되는 과정

이 노트는 2026년 11월 26일 사용자가 첨부한 다른 대화의 학습 내용을 현재 HelloTriangle 코드와 대조해 정리했다. 삼각형 내부의 픽셀을 CPU 배열에 일일이 저장하지 않아도 화면이 채워지는 이유를 설명한다.

## 정점 데이터에 들어 있는 것과 없는 것

Samples/01_HelloTriangle/Triangle.h에는 위치와 색상을 가진 정점 세 개만 있다. 정점 하나는 float 6개, 24바이트이며 배열 전체는 72바이트다. 삼각형 내부의 모든 픽셀 좌표·색상은 이 배열에 없다.

현재 코드의 꼭짓점 색은 위가 노랑, 오른쪽 아래가 초록, 왼쪽 아래가 파랑이다. 첨부 자료의 빨강·초록·파랑 삼각형은 개념 설명용 예시다. 현재 코드에서는 노란 꼭짓점의 색을 기준으로 보간된다.

## 래스터화는 무엇을 결정할까?

래스터화(Rasterization)는 삼각형 같은 도형이 화면의 어느 샘플 위치를 덮는지 판정하고, 후속 셰이딩에 필요한 속성을 준비하는 과정이다. 도형으로 표현한 정보를 픽셀 격자에 대응시킨다고 이해한다.

현재 실습은 SampleDesc.Count=1이므로 MSAA를 쓰지 않는다. 삼각형 내부에 들어오는 픽셀 중심을 기준으로 채울 위치를 판정하며, 공유 경계에는 top-left 같은 규칙을 사용한다. 픽셀의 사각형과 삼각형이 조금이라도 겹친다고 반드시 그 픽셀이 채워지는 것은 아니다. 세부 기준은 [Microsoft 래스터화 규칙](https://learn.microsoft.com/en-us/windows/win32/direct3d11/d3d10-graphics-programming-guide-rasterizer-stage-rules)에 정리되어 있다.

## 지금 실습의 파이프라인

```text
Vertex Buffer: 위치·색상 세 정점
  → Input Assembler: 입력 읽기와 TRIANGLELIST 연결 규칙
  → Vertex Shader: 정점별 Clip 위치 출력
  → 삼각형 처리: 클리핑, 원근 나눗셈, Viewport 변환
  → 커버리지 판정과 속성 보간
  → Pixel Shader: 후보 위치의 색상 출력
  → Output Merger: 해당 출력 대상에 기록
  → Back Buffer → Present
```

이는 선택적인 테셀레이션·Geometry Shader 등을 생략한 현재 실습용 흐름이다. Microsoft 문서에서는 클리핑·원근 나눗셈·Viewport 변환도 넓은 의미의 래스터라이저 단계로 다룬다. 원근 나눗셈은 Clip 위치의 x/y/z를 **w**로 나누는 것이며 z로 나누는 것이 아니다. 실습 01~03은 w=1을 유지하므로 원근 효과가 없다. [래스터라이저 단계](https://learn.microsoft.com/en-us/windows/win32/direct3d11/d3d10-graphics-programming-guide-rasterizer-stage) 참고.

## Vertex Shader, Rasterizer, Pixel Shader의 차이

| 구분 | 입력 | 하는 일 | 결과 |
| --- | --- | --- | --- |
| Vertex Shader | 정점 위치·색상 | 정점별 계산 | Clip 위치와 후속 전달 속성 |
| Rasterizer | 변환된 도형과 속성 | 화면을 덮는 위치 판정·보간 | PS에서 처리할 위치·속성 |
| Pixel Shader | 보간된 색상 등 | 셰이딩 계산 | 렌더 타깃에 전달할 색상 등 |
| Output Merger | 셰이더 결과와 출력 상태 | 깊이·스텐실·블렌딩 등의 출력 처리 | 최종 기록되는 샘플 |

지금은 깊이 버퍼와 사용자 블렌딩 설정이 없어 Output Merger 설명의 모든 기능을 사용하는 것은 아니다. 깊이 검사는 GPU에서 일찍 수행되기도 하므로 이 표를 물리 하드웨어의 고정된 실행 순서라고 외울 필요는 없다.

## 보간은 어떻게 색을 채울까?

삼각형 내부의 한 위치를 A/B/C 정점의 가중치로 나타낼 수 있다. 이를 무게중심 좌표(Barycentric Coordinates)라고 부른다. 세 가중치의 합은 1이다.

```text
color = a × colorA + b × colorB + c × colorC
a + b + c = 1
```

실습처럼 모든 정점의 w가 같으면 색상은 화면 삼각형에서 이 가중치로 선형 보간된다. 예를 들어 세 가중치가 1/3일 때 현재 꼭짓점 색을 대입하면:

```text
노랑 (1,1,0) × 1/3
초록 (0,1,0) × 1/3
파랑 (0,0,1) × 1/3
결과 = (1/3, 2/3, 1/3)
```

Pixel Shader는 현재 이 값을 그대로 출력한다.

```hlsl
float4 PSMain(PixelInput input) : SV_TARGET
{
    return float4(input.color, 1.0);
}
```

VS 출력의 COLOR가 PS 입력까지 보간되어 전달되는 것이며, PS가 세 정점을 찾아 평균 내는 코드가 아니다. 원근 투영으로 정점별 w가 달라지면 기본 보간에는 원근 보정이 적용된다. 위처럼 단순 화면 가중치만 사용하는 설명과 구분한다.

## 픽셀 후보와 최종 픽셀은 같은가?

후보가 생겼어도 깊이·스텐실 검사, PS의 discard, 출력 마스크 등으로 실제 기록이 생략될 수 있다. 따라서 래스터화 결과를 바로 완성된 화면이라고 부르면 중간 단계가 빠진다.

또한 PS 호출 횟수와 최종 기록 픽셀 수는 정확히 같지 않을 수 있다. GPU는 미분 계산을 위해 2×2 묶음의 보조 실행을 사용할 수 있고, MSAA나 샘플 단위 셰이딩도 호출 방식에 영향을 준다. 처음에는 '정점 단위 계산과 화면 위치 단위 계산이 다르다'는 구분부터 잡는다.

## 현재 Rasterizer State 코드 읽기

```cpp
D3D11_RASTERIZER_DESC raster{};
raster.FillMode = D3D11_FILL_SOLID;
raster.CullMode = D3D11_CULL_NONE;
raster.DepthClipEnable = TRUE;
Check(device->CreateRasterizerState(&raster, &rasterizer), "Create rasterizer state");
```

| 설정 | 뜻 | 혼동하기 쉬운 점 |
| --- | --- | --- |
| FILL_SOLID | 삼각형 내부를 채움 | 색상 계산 알고리즘을 직접 지정하는 옵션은 아님 |
| FILL_WIREFRAME | 삼각형의 모서리 형태로 그림 | 원본 정점을 바꾸는 기능은 아님 |
| CULL_NONE | 앞·뒷면 방향에 따른 제거 생략 | 화면 밖 도형의 클리핑까지 끄는 것은 아님 |
| CULL_BACK | 뒷면으로 판정된 삼각형 제거 | 앞뒷면 판정은 정점 연결 방향과 설정에 의존 |
| DepthClipEnable | 깊이 범위를 벗어나는 부분 클리핑 | 물체끼리 가림을 비교하는 Depth Test와 별개 |

raster는 설명 구조체, rasterizer는 생성된 상태 객체다. CreateRasterizerState는 생성이고 RSSetState(rasterizer.Get())는 연결이다. 현재 실습에서 {} 초기화 후 나머지 필드를 직접 설정하므로, {}를 '모든 DX11 권장 기본값을 자동 적용'하는 표현으로 이해하면 안 된다. [D3D11_RASTERIZER_DESC](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/ns-d3d11-d3d11_rasterizer_desc) 참고.

## Viewport는 또 무엇일까?

Viewport는 변환된 위치를 렌더 타깃의 어느 픽셀 영역에 대응시킬지 정한다. 새 이미지 메모리를 만들지 않는다. 현재는 창의 Client Area 전체를 사용한다. 화면에서는 y가 아래로 증가하므로 NDC의 위쪽과 픽셀 좌표의 위쪽을 변환할 때 방향 차이가 있다.

```cpp
const D3D11_VIEWPORT viewport{0, 0, float(width), float(height), 0, 1};
context->RSSetViewports(1, &viewport);
```

## CPU로 직접 만든다면?

아래는 원리를 보여주는 의사 코드이며 현재 엔진에 CPU 래스터라이저를 추가한 것은 아니다.

```text
삼각형의 화면상 Bounding Box를 구한다.
각 픽셀의 중심 (x+0.5, y+0.5)을 살펴본다.
Edge Function으로 삼각형 안쪽인지 확인한다.
가중치로 색상 등 필요한 속성을 보간한다.
필요한 깊이 검사와 셰이딩을 거쳐 이미지에 기록한다.
```

Bounding Box는 검사할 사각 범위, Edge Function은 선의 어느 쪽에 있는지 판단하는 계산이다. GPU가 이 의사 코드를 그대로 직렬 실행하는 것은 아니다.

## 직접 확인할 실험

Samples/01_HelloTriangle/Main.cpp에서 FillMode를 WIREFRAME으로 바꾸고 HelloTriangle만 다시 빌드하면 내부 채우기와 경계를 비교할 수 있다. 확인 후 SOLID로 되돌린다. PSMain에서 input.color 대신 고정된 빨강 float4(1,0,0,1)을 반환하면, 같은 삼각형 커버리지에 최종 색상만 달라지는 것을 볼 수 있다. 수정 후 원래 코드로 되돌린다.

숫자·인자별 해석은 노트 22, Input Layout은 노트 15, Draw/Present는 노트 18과 연결해서 읽는다.

## 추가 학습: 가중치를 구하는 공식과 원근 보정

2026년 12월 1일 전달된 추가 자료는 노트 37~38로 정리했다. [노트 37](37-barycentric-coordinates.md)은 외적·Edge Function의 부호 있는 넓이를 이용해 가중치를 구하는 이유와 C++ 계산 예시를 설명한다. [노트 38](38-perspective-correct-interpolation.md)은 화면 공간 가중치를 클립 w로 보정하는 이유, UV와 깊이의 차이, HLSL의 linear/noperspective를 설명한다. 이 노트의 개요를 이해한 뒤 두 글을 읽으면 된다.
