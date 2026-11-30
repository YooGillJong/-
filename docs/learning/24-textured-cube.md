# 실습 05: 큐브에 텍스처 입히기

실습 04의 카메라·원근 투영·깊이 검사를 유지하고 **UV 좌표와 텍스처 읽기**를 추가합니다. 정점 색상으로만 표현하던 표면에서, Pixel Shader가 이미지의 색상을 읽어 출력하도록 확장합니다.

## 실행과 조작

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target TexturedCube -Run
```

실행 파일은 `build/Debug/TexturedCube.exe`입니다. 체크무늬와 모서리 표시색이 있는 큐브 두 개가 보입니다.

| 키 | 동작 |
| --- | --- |
| T | 텍스처 표시 켜기·끄기 |
| F | Point / Linear 필터 전환 |
| U | UV 범위를 0~1 / 0~4로 전환 |
| B | Wrap 반복 / Clamp 끝 고정 전환 |
| WASD, E/Q | 이전 실습과 같은 Orbit 카메라 조작 |
| 방향키, Space | 주황 큐브 회전 / 자동 회전 |
| Tab, O | 깊이 검사 / 그리는 순서 변경 |
| R / Esc | 전체 초기화 / 종료 |

제목 표시줄에서 Texture, Filter, Repeat, Address, Depth의 현재 상태를 확인합니다. 시작은 텍스처 ON, Point, 반복 1, Wrap입니다.

## 먼저 비교할 것

1. T를 눌러 기존 정점 색상과 텍스처 적용 결과를 비교합니다.
2. 다시 T를 켜고 E로 가까이 가서 F로 체크무늬 경계를 비교합니다.
3. R로 초기화하고 U를 누릅니다. 각 면에 이미지가 가로·세로 네 번씩 반복됩니다.
4. 그 상태에서 B를 누릅니다. 반복 대신 0~1 밖에서 경계 색상이 늘어납니다.
5. 다시 B와 F를 바꿔 주소 처리와 필터링이 서로 다른 규칙임을 봅니다.

## A. UV는 무엇인가?

위치는 '물체의 점이 어디 있는가', UV는 '그 점에 이미지의 어느 위치를 붙일까'를 나타냅니다. 이번 이미지에서 u는 왼쪽→오른쪽, v는 위→아래 방향입니다.

```text
UV (0,0) ───────── (1,0)
   │     이미지       │
UV (0,1) ───────── (1,1)
```

UV는 화면 픽셀 번호가 아닙니다. 0~1을 이미지 전체에 대응시킨 정규화 좌표로 사용합니다. 1을 넘는 좌표도 사용할 수 있고, 그때 Wrap/Clamp 같은 주소 규칙이 적용됩니다.

Vertex에 u/v를 추가해 이제 float 8개, 32바이트입니다. POSITION은 바이트 0, COLOR는 12, TEXCOORD는 24에서 시작합니다. Input Layout의 설명 개수도 2에서 3으로 바뀝니다. 정점 수 24, 인덱스 수 36은 그대로입니다.

```cpp
struct Vertex {
    float x, y, z;
    float r, g, b;
    float u, v;
};
```

면마다 UV를 (0,0)~(1,1)로 배치합니다. 큐브의 같은 위치라도 면마다 이미지 방향이 다를 수 있으므로 정점을 나눕니다.

## B. 텍스처는 어디에서 오나?

이번에는 TextureData.h에서 **64×64 RGBA 픽셀 배열**을 직접 만듭니다. 8×8 칸의 체크무늬와 네 모서리의 방향 표시색입니다. PNG/JPEG 파일 읽기는 이후에 추가할 수 있습니다. 지금은 픽셀 데이터가 GPU에 전달되는 과정에 집중합니다.

텍스처의 한 원소를 texel이라고 합니다. 화면의 한 픽셀과 텍스처의 한 texel은 같은 단위가 아닙니다. 카메라 거리와 필터에 따라 화면 한 픽셀이 여러 texel의 영향을 받을 수 있습니다.

각 texel은 R/G/B/A 한 바이트씩 4바이트입니다. CPU 배열은 행마다 빈 공간 없이 저장하므로:

```text
한 행의 바이트 간격 = 64 × 4 = 256
전체 크기 = 64 × 64 × 4 = 16,384바이트
```

이 간격을 CreateTexture2D 초기 데이터의 SysMemPitch에 지정합니다. 일반적으로 행 간격에는 padding이 포함될 수 있으므로 항상 가로×픽셀크기라고 가정하면 안 됩니다. 이번에 만든 CPU 배열만 그 식을 만족합니다.

## C. Texture2D, SRV, Sampler의 역할

| 대상 | 역할 | 생성 |
| --- | --- | --- |
| Texture2D | 이미지 데이터를 저장하는 GPU 리소스 | CreateTexture2D |
| Shader Resource View, SRV | 셰이더가 리소스를 읽는 접근 방식 | CreateShaderResourceView |
| Sampler State | UV에서 색을 읽을 때 사용할 필터·주소 규칙 | CreateSamplerState |

세 대상을 구분합니다. 텍스처 객체를 만들었다고 셰이더가 자동으로 읽지는 않습니다. SRV와 Sampler를 사용할 셰이더 단계에 연결해야 합니다.

이번 텍스처는 IMMUTABLE, R8G8B8A8_UNORM, MipLevels=1, BindFlags=SHADER_RESOURCE입니다. 밉맵과 색 공간 관리를 포함하는 이미지 처리 파이프라인은 아직 추가하지 않았습니다. SRV는 원본 텍스처의 참조를 유지하므로 생성 함수의 지역 texture 변수가 사라져도 리소스가 유지됩니다.

## D. 필터링과 주소 규칙

Point는 가까운 texel을 선택하고, Linear는 같은 밉 레벨에서 주변 texel을 보간합니다. 가까이서 경계를 비교하면 차이가 잘 보입니다. 이번에는 밉 레벨이 하나이므로 멀리서 보이는 앨리어싱까지 완전히 해결하지는 않습니다.

Wrap은 정규화 좌표 0~1 구간을 반복하고 Clamp는 바깥 좌표를 경계에 고정합니다. U를 눌러 UV에 4를 곱하면:

- Wrap: 이미지 전체가 가로·세로 네 번씩, 총 4×4 타일로 반복됩니다.
- Clamp: 이미지가 처음 나타나는 영역 바깥에서 마지막 행·열의 색상이 늘어납니다.

이미지 한 장 안에는 이미 8×8 체크무늬가 있습니다. 이미지 반복 수와 체크무늬 칸 수는 서로 다릅니다. Point/Linear × Wrap/Clamp의 네 샘플러를 초기화 때 한 번씩 만들고, 선택한 것을 연결합니다.

## E. CPU에서 PS에 연결하기

```cpp
context->PSSetShaderResources(0, 1, texture.view.GetAddressOf());
context->PSSetSamplers(0, 1, samplerAddress);
context->PSSetConstantBuffers(1, 1, textureOptionsBuffer.GetAddressOf());
```

각 호출은 시작 슬롯, 개수, 객체 포인터 배열을 입력받습니다. void 반환이며 Context의 연결 상태를 바꿉니다. 현재 실제 samplerAddress는 선택된 texture.samplers 항목의 GetAddressOf()입니다.

| HLSL | C++ 연결 | 의미 |
| --- | --- | --- |
| Texture2D : register(t0) | PSSetShaderResources의 슬롯 0 | 읽을 이미지의 SRV |
| SamplerState : register(s0) | PSSetSamplers의 슬롯 0 | 읽는 규칙 |
| cbuffer : register(b1) | PSSetConstantBuffers의 슬롯 1 | 표시 여부와 UV 반복 수 |
| 행렬용 cbuffer b0 | VSSetConstantBuffers의 슬롯 0 | 이전과 같은 물체 변환 |

t0/s0/b0는 숫자 0이 같아도 종류가 다른 슬롯입니다. VS의 b0와 PS의 b1도 어느 셰이더 단계인지 확인합니다. 행렬·색상의 80바이트 버퍼는 그대로 유지하고, PS용 옵션 16바이트를 별도로 추가했습니다.

## F. 셰이더에서 색상 읽기

VS는 위치 변환과 함께 입력 UV를 출력합니다. 래스터화 단계에서 원근을 고려해 보간된 UV가 PS에 도착합니다.

```hlsl
float3 sampled = checkerTexture.Sample(surfaceSampler, input.uv * uvRepeat).rgb;
return float4(sampled * input.color, 1.0);
```

Sample이 UV와 샘플러를 이용해 색상을 읽습니다. 그 결과에 기존 면 색상과 물체 색상을 곱하므로 주황·파랑 구분과 면별 밝기가 유지됩니다. 텍스처를 끄면 input.color만 출력합니다. 법선이나 실제 광원 계산은 아직 없습니다.

## 한 프레임 흐름

```text
키 입력 → 카메라·물체 상태와 텍스처 옵션 갱신
PS 옵션 버퍼에 표시 여부·UV 반복 수 복사
RTV/DSV, VB/IB, 셰이더 연결
PS에 SRV(t0)·Sampler(s0)·옵션(b1) 연결
물체별 행렬·색상(b0) 갱신 → DrawIndexed
Present
```

## 읽는 순서

1. Cube.h [텍스처 A]: 위치·색상과 별개의 UV.
2. TextureData.h [텍스처 B~C]: CPU 이미지 배열과 옵션.
3. Cube.hlsl [텍스처 F~G]: UV 전달, Sample, 최종 색상.
4. TextureResources.cpp [텍스처 D~E]: Texture2D·SRV·Sampler 생성.
5. Main.cpp [텍스처 H~J]: 버퍼 생성, Input Layout 확장, PS 연결.

Camera.h는 실습 04의 카메라·변환 코드를 유지했습니다. SmokeCheck.*는 검증 전용이므로 처음에는 건너뛰어도 됩니다.

## 검증

2026년 11월 30일 Debug 전체 테스트 11개, Release의 새 실습 테스트 2개, 하드웨어 GPU의 Debug Layer 130프레임 실행을 통과했습니다. 홈페이지에서 관련 코드와 원본 문서로 이동할 수 있습니다.

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target TexturedCube -Test
```

CPU 테스트는 UV 배치, 32바이트 정점과 16바이트 옵션, 이미지 크기·행 간격·체크무늬·모서리 색, 토글과 리셋을 확인합니다. 카메라·인덱스 검증도 유지했습니다.

130프레임 WARP 검증은 실제 GPU 출력을 읽습니다. 텍스처 켜기·끄기·복귀, Point→Linear, UV 반복, Wrap→Clamp 변경 시의 이미지 차이를 검사합니다. 깊이 ON의 그리는 순서 독립성, 깊이 OFF의 겹침 차이, 카메라 조작, 1200×600 크기 변경도 확인합니다. 일반 실행에서는 화면을 읽거나 저장하지 않습니다.

`build/Debug/lesson05/frame-0.bmp`가 기본 화면, 5가 텍스처 OFF, 6이 ON 복귀, 7이 Linear, 8이 반복 4, 9가 Clamp, 11이 초기화입니다. 44·74·104는 카메라 조작, 115·124·129는 크기 변경과 회전·리셋 확인입니다.

## 공식 참고

- [텍스처 초기 데이터와 SysMemPitch](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/ns-d3d11-d3d11_subresource_data)
- [PSSetShaderResources](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/nf-d3d11-id3d11devicecontext-pssetshaderresources)
- [Sampler State](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/nn-d3d11-id3d11samplerstate)
- [HLSL Sample](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl-to-sample)

이 실습을 마치면 '정점의 UV → 보간된 UV → 텍스처 읽기 → 최종 픽셀 색'을 자신의 말로 설명하는 것이 목표입니다. 다음에는 법선·광원을 이용해 직접 정한 면 밝기를 실제 조명 계산으로 확장할 수 있습니다.

## 추가 학습: UV는 어떤 비율로 보간될까?

2026년 12월 1일 추가한 [노트 37](37-barycentric-coordinates.md)에서 Edge Function으로 화면상의 가중치를 구하고, [노트 38](38-perspective-correct-interpolation.md)에서 클립 w를 반영해 원근 보정하는 공식을 유도합니다. Cube.hlsl의 output.uv=input.uv와 PS의 Sample 사이에 이 GPU 보간 처리가 있습니다. 노트 38에는 noperspective로 비교하는 수동 실험과 기본 설정으로 되돌리는 순서도 정리했습니다. 텍스처 필터의 Linear와 HLSL 보간 지정자 linear는 서로 다른 설정입니다.
