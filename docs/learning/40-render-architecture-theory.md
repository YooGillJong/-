# 렌더링 구조: Forward·Deferred·Render Pass·Render Graph

> 정리: 2026-12-07 · 대화 이론 학습 기록 · **DX11 실습 코드 수정 없음** · 상태: 학습 중  
> 관련 구현: [11 Render Target](31-render-target.md), [12 Shadow Map](32-shadow-mapping.md), [13 Post Processing](33-post-processing.md).

## 1. Forward Rendering

삼각형을 래스터화할 때 Pixel Shader에서 **표면의 텍스처와 조명을 계산하여 최종 색상**을 만든다.

    VB/IB → VS → Rasterizer → PS(재질+조명) → Depth/RTV

구조가 직관적이고 투명 물체 및 일반 MSAA와 결합하기 쉽다. 광원이 많을 때 단순 구현은 픽셀마다 많은 조명을 검사할 수 있으며, 조명 목록 관리(Forward+/Clustered)로 개선할 수 있다. Early-Z, Depth Pre-Pass 등으로 가려진 픽셀의 계산을 줄일 수 있다.

## 2. Deferred Rendering

불투명 기하의 조명을 바로 계산하는 대신 먼저 **G-Buffer**에 가시 표면 정보를 기록한 뒤, 별도 Lighting Pass에서 최종 조명을 계산한다.

    Geometry Pass → G-Buffer(Albedo/Normal/Material/Depth)
                               ↓
                      Lighting Pass → 최종 Color

G-Buffer는 여러 Render Target(MRT)을 쓰거나 값을 패킹하여 구성할 수 있다. 월드 위치는 Depth와 역 ViewProjection으로 복원할 수도 있다. 화면에 보이는 표면을 기준으로 조명 계산을 하여 광원이 많은 장면에 유리할 수 있지만, G-Buffer **VRAM/메모리 대역폭 비용**, 투명 표현, MSAA 처리가 복잡해진다. Deferred가 항상 빠른 것은 아니다. 타일/클러스터별 Light Culling 여부가 중요하다.

## 3. Render Pass

**Pass는 특정 출력물을 만들기 위한 작업 단위**이지 반드시 단일 Draw Call이나 단일 API 호출이 아니다.

예시:
1. Shadow Pass → 광원 기준 Depth Texture
2. Scene Pass → 카메라 기준 색상 텍스처(HDR 또는 LDR)
3. Post Pass → 색보정/그레이스케일/비네트
4. Back Buffer → Present

현재 저장소의 **실습 11은 LDR 오프스크린 RTV→SRV→화면 삼각형**, **실습 12는 방향광 한 개의 고정 shadow map**, **실습 13은 LDR 후처리**다. HDR/톤매핑/블룸을 이미 완성했다고 혼동하지 말자.

## 4. RTV와 SRV, 동일 리소스의 상태 전환

실습 11의 핵심 구조:

    [Scene pass]   Texture2D를 RTV로 묶고 색 기록
           ↓
    이전 RTV 연결 해제 / 다음 출력 대상 설정
           ↓
    [Post pass]    같은 Texture2D를 SRV로 묶고 샘플
           ↓
        Back Buffer RTV로 기록

동일한 리소스/서브리소스를 동시에 읽기용 SRV와 쓰기용 RTV로 연결할 수 없다. DX11 런타임의 자동 충돌 처리를 믿고 설계하기보다, **Pass 경계에서 바인딩을 의도적으로 관리**한다.

## 5. Render Graph

Pass 각각이 **무슨 리소스를 읽고 쓰는지**를 기술한 의존성 그래프(DAG)다.

    Shadow Pass --ShadowDepth--> Scene Pass --SceneColor--> Post Pass --> Back Buffer
                                              | 
                                      (필요시 Bloom 등 추가)

그 결과 엔진은:
- 읽기/쓰기 관계를 바탕으로 실행 순서 검증 또는 결정
- Render Target과 깊이 리소스의 수명 관리
- 종료된 임시 이미지 메모리의 재사용 가능성 판단
- 잘못된 동시 읽기/쓰기 사용 탐지
등을 구현할 수 있다.

Render Graph는 DX11이 기본 제공하는 단일 클래스가 아니라 엔진이 구현하는 **상위 수준의 구조**다. DX12/Vulkan에서는 리소스 접근 동기화/레이아웃 등의 고려가 더 명시적이다. 지금 단계에서 완전한 Graph를 먼저 구현하기보다, 실습 11과 13의 명시적 Pass/RTV/SRV 관계를 먼저 이해하자.

## 6. 렌더링 엔진과 게임 엔진의 우선순위

조명/PBR은 **시각적 품질**에 매우 중요하지만, 게임 엔진 전체를 만들 때에는 Camera, Asset, Scene, Resource Lifetime, Culling, Profiling, Input/Physics/Editor 등의 시스템도 근본적이다. 학습 방향은 **조명 심화 잠시 보류 → 실습 07~10 엔진 구조 → 11/13 패스 → 14/15 성능**을 권장한다.

## 연결 문서

- [27 자유 카메라](27-free-camera.md) / [29 Scene Graph](29-scene-graph.md) / [30 Resource Cache](30-resource-cache.md)
- [31 Offscreen RTV](31-render-target.md) / [32 Shadow Map](32-shadow-mapping.md) / [33 Post Processing](33-post-processing.md)
- [34 Frustum Culling/Instancing](34-instancing-culling.md)
- [Microsoft OMSetRenderTargets](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/nf-d3d11-id3d11devicecontext-omsetrendertargets)

## 이해 확인

1. Forward와 Deferred는 왜 '조명을 계산하는 시점'에서 구분되는가?
2. Geometry Pass와 Lighting Pass 사이에 어떤 데이터가 필요할까?
3. 같은 Texture2D를 RTV 다음 SRV로 사용할 때 무엇을 조심해야 하나?
4. Render Pass와 Render Graph의 가장 큰 차이는 무엇인가?
