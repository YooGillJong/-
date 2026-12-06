# 다음 이론 학습 순서: DX11 실습 07~15 중심

> 2026-12-07 · 현재 방향: **조명 수식의 추가 심화보다 렌더링 엔진 구조를 우선**  
> 이 문서는 실습을 직접 완료했다는 기록이 아니라, **앞으로 공부할 순서와 이해 점검표**다. 실습의 기존 소스와 검증 자료는 변경하지 않았다.

## 추천 순서 (현재 저장소 코드 기준)

| 우선순위 | 실습/노트 | 핵심 개념 | 이번에 이해할 질문 |
| --- | --- | --- | --- |
| 1 | [07 자유 카메라](27-free-camera.md) | Raw Input, yaw/pitch, 방향벡터, deltaTime, View 행렬 | 카메라 회전이 왜 View 행렬을 바꾸는가? |
| 2 | [08 Asset Loading](28-asset-loading.md) | OBJ/PPM, 파싱, CPU Mesh/Image → VB/IB/SRV | 파일의 숫자가 GPU 리소스가 되기까지 어떤 단계가 필요한가? |
| 3 | [09 Scene Graph](29-scene-graph.md) | Local/World, 부모·자식, 계층 변환 | 부모 이동이 자식 위치에 어떻게 영향을 주는가? |
| 4 | [10 Resource Cache](30-resource-cache.md) | Mesh/Material/Texture 소유, 공유, ComPtr, 캐시 키 | 동일 메시를 100개 객체가 참조할 때 왜 100번 업로드하지 않는가? |
| 5 | [11 Render Target](31-render-target.md) | 오프스크린 RTV→SRV, Fullscreen Triangle | 화면에 직접 그리지 않고 텍스처에 먼저 그리는 이유는? |
| 6 | [13 Post Processing](33-post-processing.md) | 입력 색상 텍스처 → Pixel Shader → 화면 | 3D 물체별이 아니라 완성된 화면 전체를 어떻게 처리하는가? |
| 7 | [14 Instancing/Culling](34-instancing-culling.md) | Frustum, Bounding Sphere, DrawIndexedInstanced | GPU에 보이지 않는 물체를 왜 제출하지 않아야 하는가? |
| 8 | [15 Profiling](35-engine-showcase.md) | CPU submit / GPU timestamp, 비동기 Query | Draw 수가 줄면 GPU 시간도 반드시 줄어드는가? |

**실습 12 [Shadow Mapping](32-shadow-mapping.md)**은 11 뒤나 13 뒤에 배치하되, 당장은 '빛 View에서 Depth를 생성하고 Scene Pass에서 SRV로 읽는 두 Pass 구조'에 집중한다. PCF/바이어스/CSM 같은 조명·그림자 품질 심화는 뒤로 미뤄도 된다.

## 개념별 경계와 저장소 현재 구현

### 07 카메라
Raw Input → yaw/pitch → forward/right 계산 → 정규화 이동×dt → \`XMMatrixLookToLH\` → ViewProjection. W+D의 대각선 이동 속도가 증가하지 않도록 정규화. 현재 카메라 충돌/중력은 없다.

### 08 에셋
OBJ/ASCII PPM 파서는 교육용 범위이며 glTF/FBX/PNG/JPEG 로더가 아니다. 파일 오류·인덱스 검증이 중요. 이후 glTF가 필요하면 \`buffer/bufferView/accessor\`를 기존 UploadMesh와 연결하는 별도 로더가 필요.

### 09 Scene
부모의 World 변환을 자식의 Local과 합성하여 최종 World를 만든다(행렬 곱 관례 확인). 기존 구현은 부모→자식 생성 순서를 전제한 단순 배열 Scene이다. ECS/재부모화/영구 ID/직렬화는 미구현.

### 10 GPU 리소스
같은 GPU Mesh를 공유해도 객체마다 World Matrix는 다르게 설정할 수 있다. 캐시 키와 리소스 실제 소유권, 장치 수명, ComPtr의 공유 관계를 분리해서 이해한다. LRU 퇴출·비동기 로딩·장치 손실 복구는 미구현.

### 11, 13 렌더링 Pass
장면을 Back Buffer가 아닌 **Offscreen RTV**에 그린 다음, 그 색상 텍스처를 **SRV로 읽어** PostPS에서 화면 삼각형을 그린다. 현재는 R8G8B8A8_UNORM **LDR**이고 HDR 톤매핑/블룸은 구현되지 않았다.

### 14 성능
Bounding Sphere/World Frustum으로 가시 목록을 만들고, Mesh/Material 기준으로 묶어 인스턴스 스트림에 전송 후 \`DrawIndexedInstanced\`를 호출한다. Occlusion Culling과 GPU-driven Indirect Draw는 범위 밖이다.

### 15 측정
CPU \`steady_clock\`과 GPU TIMESTAMP/DISJOINT Query를 구분한다. GPU Query는 비동기로 결과가 늦게 나오므로 프레임 번호를 함께 기록해 비교한다. WARP는 렌더링 동작 검증용이며 실제 GPU 성능과 동일시하면 안 된다.

## 권장 학습 방식

**이론 → 코드 경로 추적 → 수동 옵션/출력 비교 → 이해 점검** 순서. 지금 실습이 어려운 상황이면 우선 **데이터 흐름과 소유권, 호출 관계**를 그림으로 그리며 학습한다.

초반 가장 중요한 연결:

    파일(OBJ/PPM)
       ↓ 파서
    CPU Mesh/Image
       ↓ GPU Upload / 캐시
    Vertex/Index Buffer + Texture SRV
       ↓ Scene Node가 Mesh/Material ID 참조
    World Transform → Renderer Draw List
       ↓
    DrawIndexed(또는 Instanced)
       ↓
    Offscreen RTV → Post Process → Present

실습 준비·자동 테스트 통과와 **사용자가 이해/직접 실행 완료한 상태를 혼동하지 않는다**. 학습 상태는 계속 '학습 중'이다.

## 연결

- [전체 실습 범위](36-dx11-course-complete.md)
- [조명/재질/glTF 보충](39-specular-pbr-gltf.md)
- [Forward/Deferred와 Render Graph](40-render-architecture-theory.md)

## 이해 점검

1. Scene의 두 객체가 같은 Mesh를 공유해도 화면에서 다른 위치에 그려지는 이유는?
2. RTV에 쓰던 Texture를 다음 Pass의 SRV로 읽으려면 렌더링 순서가 어떻게 되어야 하는가?
3. Frustum Culling과 GPU Instancing은 각각 어떤 비용을 줄이는가?
4. CPU Submit Time과 GPU Time은 왜 다를 수 있는가?
