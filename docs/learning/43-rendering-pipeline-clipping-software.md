# 렌더링 파이프라인·클리핑·소프트웨어 렌더러

> 대화 정리: 2026-12-15 · 상태: **이론 학습 중** · 코드 변경 없음  
> 관련: [전체 학습 지도](42-graphics-study-map.md), [래스터화](21-rasterization.md), [무게중심 좌표](37-barycentric-coordinates.md), [원근 보정 보간](38-perspective-correct-interpolation.md), [Pass/Render Graph](40-render-architecture-theory.md)

## 1. 렌더링 파이프라인을 이해하는 세 가지 스케일

### A. 게임 엔진이 한 프레임을 만드는 흐름

~~~text
Game/Scene/Camera 갱신 (CPU)
  → 보이는 객체 선택(Culling) / Draw List 및 Batching 준비
  → Render Pass 실행: Shadow → Scene → Post ...
  → Back Buffer → Present
~~~

이것은 **전체 프레임 처리 흐름**이지 Direct3D의 고정된 하드웨어 스테이지 명칭이 아니다.

### B. Direct3D 11의 그래픽스 파이프라인

~~~text
Input Assembler (IA)
  → Vertex Shader (VS)
  → [Hull Shader → Tessellator → Domain Shader] (선택)
  → [Geometry Shader] (선택)
  → Rasterizer (RS)
  → Pixel Shader (PS)
  → Output Merger (OM)
~~~

- IA: VB/IB와 Input Layout을 이용해 정점과 Primitive를 조립.
- VS: 정점의 위치·속성을 변환. 행벡터 규약에서 clipPos = localPos × World × View × Projection.
- HS/DS/Tessellator, GS: 특수한 기하 처리에 필요한 경우에만 사용.
- RS: View Frustum Clipping, Perspective Divide/Viewport, 삼각형 커버리지·속성 보간 등과 관련.
- PS: 텍스처, 조명, 그림자 등을 이용해 프래그먼트의 색상 계산.
- OM: Depth/Stencil, Blending, Render Target에 출력. 일부 깊이 검사는 Early-Z로 PS 전에도 실행 가능.

### C. Render Pass는 파이프라인 스테이지가 아님

~~~text
Shadow Pass:  빛의 Depth Texture 생성
Scene Pass:   카메라의 Color/Depth 생성
Post Pass:    Scene Color SRV → Fullscreen Triangle → Back Buffer
~~~

Pass마다 같은 Graphics Pipeline을 서로 다른 입력/출력/상태로 **다시 실행**한다. Render Graph는 Pass 사이의 리소스 읽기·쓰기 의존성을 기술하는 엔진 수준 구조다.

## 2. Clipping(클리핑)은 무엇인가?

**가시 영역에 일부만 걸친 Primitive를 경계에서 잘라, 내부 부분을 남기는 처리**다. 삼각형의 정점 하나가 시야 밖에 있다고 삼각형 전체를 버려서는 안 된다.

동차 Clip Space의 기본 DX11 가시 영역은 다음과 같다.

\[
-w \le x \le w,\qquad
-w \le y \le w,\qquad
0 \le z \le w
\]

이 검사는 일반적으로 **Perspective Divide 이전**에 진행한다. 카메라의 뒤쪽이나 Near Plane을 가로지르는 삼각형에서 단순히 먼저 x/w, y/w를 계산하면 부정확하거나 불안정해질 수 있다.

### 평면과 선분의 교차

내부를 양수로 정의한 경계 함수 f(P)에 대해 선분 A→B가 평면을 통과할 때:

\[
P(t)=A+t(B-A),\qquad
t=\frac{f(A)}{f(A)-f(B)},\quad 0\le t\le1
\]

교차 정점의 Clip 좌표뿐 아니라 **UV, Color, Normal 등 보간할 속성**도 같은 t로 보간한다. 잘라낸 결과가 사각형이면 다시 삼각형으로 분할한다. 기초 구현에는 Sutherland–Hodgman 방식의 다각형 클리핑을 적용할 수 있다.

### Frustum Culling과 구분

| | Frustum Culling | Clipping |
| --- | --- | --- |
| 단위 | 객체/Mesh의 Bounding Volume | Primitive/삼각형 |
| 목표 | 완전히 시야 밖인 객체의 Draw 생략 | 일부가 보이는 삼각형의 내부 부분 유지 |
| 일반적 위치 | 엔진의 CPU/GPU 가시성 처리 | GPU Rasterizer 전후 관련 고정 파이프라인 |
| 결과 | 그릴지 여부 | 변경된 기하/정점 |

기본적인 평면–Bounding Sphere 판정: 안쪽을 향하는 단위 법선 n, 구 중심 C, 반지름 r이면 **dot(n,C)+d < -r**일 때 완전히 바깥이다.

## 3. Rasterization은 컴퓨터 그래픽스다

- Computer Graphics는 Rendering, Geometry, Animation, Simulation 등을 포함·연결하는 넓은 분야.
- Rasterization은 **Rendering에 속하는 핵심 알고리즘**.
- Software Rendering은 **알고리즘 종류가 아니라 실행 구현 방식**: CPU로 Rasterization을 구현할 수도, Ray Tracing을 구현할 수도 있다.

정점 처리 뒤 삼각형 A/B/C가 화면의 어느 픽셀 중심을 포함하는지 판정하고, 정점 속성을 보간한다. 무게중심 좌표를 사용하면:

\[
P=\lambda_0 A+\lambda_1 B+\lambda_2 C,\quad
\lambda_0+\lambda_1+\lambda_2=1
\]

(경계 규칙을 별도로 적용한다는 전제에서) 내부 점은 대체로 모든 \(\lambda_i\ge0\)을 만족한다.

원근이 있는 텍스처 매핑에서 선형 Screen-Space UV 보간만 하면 왜곡된다. Clip w 값을 이용해:

\[
u(P)=
\frac{\sum_i \lambda_i\,u_i/w_i}
{\sum_i \lambda_i/w_i}
\]

처럼 **원근 보정 보간**을 적용한다. 깊이도 사용하는 표현/좌표에 맞게 일관되게 보간하고 Depth Test에 사용해야 한다.

## 4. DX11과 직접 만든 소프트웨어 래스터라이저의 차이

| 처리 | DX11 GPU 렌더링 | C++ CPU 렌더러 |
| --- | --- | --- |
| Vertex/Index | GPU Buffer를 바인딩 | CPU 배열을 순회 |
| VS | HLSL Vertex Shader | C++로 World/View/Projection 계산 |
| Clipping | GPU 파이프라인 | 직접 평면 교차·정점 생성 |
| Rasterization | 하드웨어 Rasterizer | 삼각형 Bounding Box, Edge Function |
| UV/Texture | 보간기·Texture Sampler | 원근 보정·CPU Texture Sampling |
| PS | HLSL Pixel Shader | C++ Shade 함수 |
| Depth/Blend | GPU 상태·Depth Buffer·OM | CPU 깊이 배열/색상 블렌딩 |
| Present | SwapChain/Present | CPU Framebuffer를 Win32/GDI 등으로 출력 |

DX11의 DrawIndexed()는 GPU 작업을 **요청**하는 함수이며, 소프트웨어에서는 아래처럼 알고리즘을 직접 연결해야 한다(의사 코드).

~~~cpp
for (size_t i = 0; i < indices.size(); i += 3) {
    ClipVertex a = Transform(vertices[indices[i]], wvp);
    ClipVertex b = Transform(vertices[indices[i+1]], wvp);
    ClipVertex c = Transform(vertices[indices[i+2]], wvp);

    auto clippedTriangles = ClipAgainstFrustum(a, b, c);
    for (const auto& tri : clippedTriangles) {
        auto screenTri = PerspectiveDivideAndViewport(tri);
        RasterizeTriangle(screenTri, colorBuffer, depthBuffer);
    }
}
~~~

RasterizeTriangle에서는 Bounding Box에 포함된 픽셀을 순회하면서 Coverage 판정 → 속성 보간 → Depth Test → Shade → Framebuffer 기록을 수행한다. 실제 구현에는 **화면 가장자리 Clamping, Degenerate Triangle, 경계 포함 규칙(top-left), 음수/0 근처의 w, Depth Range** 등을 주의해야 한다.

### WARP와의 차이

WARP는 Microsoft가 제공하는 **Direct3D 소프트웨어 드라이버**다. CPU에서 Direct3D를 실행한다는 점에서 소프트웨어 렌더링이지만, C++로 Rasterizer를 직접 작성한 것과는 다르다. WARP 스모크 테스트 수치를 실제 그래픽카드 성능으로 해석하지 않는다.

## 5. 권장 소프트웨어 렌더러 실습 (선택적 병행)

1. CPU Framebuffer와 화면 출력(단색, Clear).
2. 2D 점·선·삼각형 채우기.
3. Edge Function·Barycentric Color 보간.
4. 3D 큐브의 World/View/Projection.
5. 동차 Clip Space의 Near/좌우/상하/Far Clipping.
6. Perspective Divide, Viewport, CPU Z-Buffer.
7. 원근 보정된 UV 및 Texture Sampling(Nearest→Bilinear).
8. 기본 Normal/Lambert 조명과 Material.
9. DX11 출력과 동일한 Scene/Camera/입력으로 이미지 비교.
10. 필요 시 Tile, SIMD(AVX), 멀티스레딩 및 캐시 최적화.

### 아키텍처 원칙

~~~text
Scene / Camera / CPU Mesh / Material (공통)
             ├─ Dx11Renderer → GPU Buffer/Shader/RTV
             └─ SoftwareRenderer → CPU Framebuffer/DepthBuffer
~~~

**기존 DX11 코드를 삭제하거나 게임 로직을 복제하지 않는다.** Renderer마다 리소스 수명과 명령 방식은 달라질 수 있으므로 무리하게 모든 저수준 DX11 인터페이스를 공통화하지 않는다.

## 6. 다른 렌더링 이론과의 연결

- HDR = High Dynamic Range, 넓은 밝기 범위의 보존. RGBA16_FLOAT 같은 부동소수점 RT 활용.
- Tone Mapping(예: Reinhard): \(T(x)=x/(1+x)\)로 HDR의 넓은 범위를 표시 가능한 값으로 압축.
- Gaussian Blur: 2D 가우시안의 분리 가능성을 활용해 가로/세로 두 Pass로 계산.
- Bloom: HDR의 밝은 부분 추출 → Blur/다운샘플 → 원본과 합성 → Tone Mapping.
- **현재 실습 13은 LDR Grayscale/Vignette/밝기 계수**이고 HDR Tone Mapping/Bloom은 미구현 이론 확장.
- CPU 시간 측정과 GPU Timestamp Query는 서로 다른 구간이며, GPU 결과는 여러 프레임 늦게 수집될 수 있음(실습 15).

## 7. 이해 점검

1. 정점 하나가 시야 밖에 있는데 삼각형 전체를 삭제하면 어떤 오류가 생기는가?
2. Clipping을 Perspective Divide 전에 하는 이유는 무엇인가?
3. Rasterization과 Software Rendering은 왜 서로 다른 분류 기준인가?
4. 같은 Scene을 DX11과 CPU 렌더러에 모두 전달하려면 어떤 데이터를 공통으로 두어야 하는가?
