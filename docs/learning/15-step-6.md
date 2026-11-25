# 6단계: 정점 바이트와 HLSL 입력의 연결

Vertex Buffer는 C++ 구조체 이름과 주석을 이해하지 않는다. Input Layout은 버퍼에서 바이트를 어떤 형식으로 읽어 셰이더 입력에 연결할지 설명한다.

```text
정점 하나:    x    y    z    r    g    b
바이트 위치:  0    4    8   12   16   20
             └─ POSITION ─┘└─ COLOR ───┘
전체 크기: 24바이트
```

```cpp
const D3D11_INPUT_ELEMENT_DESC elements[]{
    {"POSITION", 0, DXGI_FORMAT_R32G32B32_FLOAT,
     0, offsetof(Vertex, x), D3D11_INPUT_PER_VERTEX_DATA, 0},
    {"COLOR", 0, DXGI_FORMAT_R32G32B32_FLOAT,
     0, offsetof(Vertex, r), D3D11_INPUT_PER_VERTEX_DATA, 0}
};
```

## 한 줄에 적힌 값의 의미

| 항목 | 현재 실습에서의 의미 |
| --- | --- |
| 시맨틱 이름 | POSITION 또는 COLOR |
| 시맨틱 번호 0 | 같은 이름의 속성을 구분하는 번호 |
| R32G32B32_FLOAT | 32비트 float 세 개로 읽음 |
| 입력 슬롯 0 | 0번 정점 버퍼 입력에서 읽음 |
| offsetof | 정점 내부에서 속성이 시작하는 바이트 위치 |
| PER_VERTEX_DATA | 정점마다 읽는 데이터 |
| 마지막 0 | 정점별 데이터이므로 인스턴스 간격은 0 |

## HLSL과의 대응

```hlsl
struct VertexInput {
    float3 position : POSITION;
    float3 color : COLOR;
};
```

콜론 뒤 시맨틱이 Input Layout과 연결된다. C++ 멤버 이름 x/r과 HLSL 변수 이름 position/color가 같을 필요는 없다. R32G32B32라는 형식 이름도 색상 전용이 아니라 float 세 개의 형식이므로 위치에 사용할 수 있다.

offsetof(Vertex,x)는 현재 0, offsetof(Vertex,r)는 12다. 숫자를 하드코딩하지 않고 C++ 메모리 배치에서 계산한다.

## 객체 생성

CreateInputLayout에 설명 배열, 원소 수 2, VS 바이트코드 주소·크기, 결과 주소를 전달한다. **2는 정점 수가 아니라 속성 설명 수**다. 컴파일된 VS에는 입력 서명이 있어 이 규칙과 대조할 수 있다.

## 추가 래스터화 설정

```cpp
D3D11_RASTERIZER_DESC raster{};
raster.FillMode = D3D11_FILL_SOLID;
raster.CullMode = D3D11_CULL_NONE;
raster.DepthClipEnable = TRUE;
```

SOLID는 내부 채우기, CULL_NONE은 앞·뒷면 방향에 따른 제거 생략, DepthClipEnable은 깊이 방향의 클리핑이다. 물체 간 가림을 비교하는 Depth Test와는 다르다. 이 실습에는 Depth Buffer가 없다.

6단계에서는 두 종류의 상태 객체를 생성한다. 7단계에서 Context에 연결해야 그리기에 사용된다.

래스터화 자체의 의미와 색상 보간은 보충 노트 21, 각 함수 인자와 이름 풀이는 참조 노트 22에서 이어서 읽는다.

참고: [입력 요소](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/ns-d3d11-d3d11_input_element_desc), [Input Layout 생성](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/nf-d3d11-id3d11device-createinputlayout), [래스터화 설정](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/ns-d3d11-d3d11_rasterizer_desc).
