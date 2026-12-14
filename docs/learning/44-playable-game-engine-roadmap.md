# 실제로 플레이 가능한 게임 엔진 제작 로드맵

> 목표 확정: 2026-12-15 · **계획 문서**, 새 게임/엔진 구현 완료 기록이 아님  
> 관련: [전체 학습 지도](42-graphics-study-map.md), [소프트웨어 렌더러](43-rendering-pipeline-clipping-software.md), [현재 프로젝트 구조](16-architecture.md)

## 1. 최종 산출물

**C++20 + Windows + DirectX 11 기반으로 직접 만든 엔진**에서, 조작 가능하고 승패가 있는 작은 게임 하나를 실행 파일로 제공한다.

첫 게임은 추가 모델/애니메이션 없이도 엔진 필수 시스템을 검증할 수 있는 **3D 아이템 수집·장애물 회피**로 정한다.

- WASD 이동 및 따라오는 카메라.
- 아이템과 겹치면 아이템 제거, 점수 증가.
- 움직이는 장애물과 충돌하면 체력 감소(무적 시간 등의 중복 충돌 방지).
- 모든 아이템 수집 시 Win, 체력 0이면 Lose.
- 점수·체력 UI, 승리/패배 메시지, R 키 재시작.
- 시작→플레이→종료→재시작이 오류 없이 실행.
- Debug 및 Release 빌드, 실제 Windows에서 단독 실행할 수 있도록 필요한 Asset 패키징.

**완료 기준**: 엔진의 API를 사용해 Game 코드에서 이동/충돌/스폰/상태를 구현하고, Renderer 내부에 게임별 규칙을 넣지 않는다. 게임 하나가 돌아가는 것이 1차 완료이며 상용 범용 엔진 수준은 장기 목표다.

## 2. 지금 가지고 있는 기반

현재 저장소에는 두 흐름이 있다.

- **src/**: 이미 Application, Window, Scene, Camera, CPU Mesh, Material, DX11 Renderer, ResourceManager, Overlay가 분리된 기존 RenderLab.
- **Samples/Progressive/**: 실습 06~15의 Shadow/Offscreen/Post/Culling/Instancing/GPU Profiling 등을 단계별로 구현한 학습용 경로.

**권장**: src/를 실사용 엔진의 초기 기반으로 삼고, Samples/Progressive/를 기능 참고/이식 원본으로 유지. 모든 실습을 한 번에 옮길 필요는 없다. 기존 소스와 테스트는 보존한다.

현재 src/core/Scene은 vector<Entity>와 Transform/Material을 사용하고, src/core/Types.h에는 Backend-independent CPU MeshData/FrameData가 있다. 이 의존성 방향을 유지한다.

## 3. 목표 구성

~~~text
Games/CollectGame/
  ├─ PlayerController / Collectible / EnemyController
  └─ GameRules / GameState
           |
           v
Engine/Core (Engine, Time, GameLoop)
  ├─ Input (InputSystem)
  ├─ Scene (Scene, Entity, Components)
  ├─ PhysicsLite (Collision, Trigger)
  ├─ Assets (AssetId, Load, Lifetime, Scene Save/Load)
  ├─ UI (HUD, Menus)
  └─ Rendering
        ├─ DX11 Backend   ← 1차 목표에서 사용
        └─ Software Backend (선택, 추후 확장)
           [DX12 / Vulkan은 장기 후속]
~~~

이 경로는 **목표 역할 분리 예시**이며, 실제 개발에서 필요한 기능이 생길 때 점진적으로 나눌 것. 단지 폴더 이름만 변경해서 아키텍처가 완성되지는 않는다.

## 4. 추천 진행 순서 — 다음 실습 16~25

| 단계 | 시스템 | 이 단계의 눈에 보이는 결과 | 검증 조건 |
| --- | --- | --- | --- |
| 16 | Engine Core와 Game 분리 | 기존 Demo를 Game 모듈에서도 실행 | Engine에 특정 게임의 점수/승패 로직이 없음 |
| 17 | Game Loop/Time | 일정한 FixedUpdate와 렌더링 | 프레임 속도 변화에도 이동/충돌 시간이 안정적 |
| 18 | Input System | WASD 이동 및 카메라 | 키 Down/Held/Up, 포커스 이탈 처리 |
| 19 | Entity/Component 최소화 | Player, Item, Enemy를 데이터로 생성 | 동일 Transform/Render 컴포넌트 재사용 |
| 20 | Scene/State 전환 | Menu/Playing/Win/Lose/Restart | 전환 후 객체 상태 초기화 |
| 21 | Physics Lite | AABB/Sphere Trigger, 이동과 충돌 | 아이템 1회 획득, 체력 중복 감소 방지 |
| 22 | Gameplay | 점수·적 이동·게임 규칙 | 실제 플레이 루프 성립 |
| 23 | UI | 점수·체력·승패 HUD | 해상도 변경 및 글자 확인 |
| 24 | Asset/Scene 저장 | 외부 데이터로 맵·아이템 배치 | 저장→재실행→동일 씬 로드 |
| 25 | 통합·빌드·패키징 | 독립 실행 가능한 게임 | Release, 자산 동봉, 회귀/수동 테스트 |

**선택적 기능**: Audio, 복잡한 물리, Animation, 범용 Editor, ECS 최적화, Job System, HDR/PBR, DX12/Vulkan은 첫 게임 완성 이후 추가해도 된다. 엔진 자체 기능을 과하게 일반화하기보다 1개 게임을 제대로 완성하는 쪽이 우선이다.

## 5. Engine/Game/Renderer 책임 경계

| 계층 | 담당 | 담당하지 않을 것 |
| --- | --- | --- |
| Game | 아이템 점수, 적 행동, 승패, 레벨 규칙 | DX11 버퍼 생성 |
| Engine Core | 프레임 루프, 시간, 서비스 수명 | 특정 게임 규칙 |
| Scene/Entity | 객체 데이터·Transform·수명 | HLSL 컴파일 |
| Input | 키 상태·액션 매핑 | 플레이어의 게임 규칙 |
| Physics Lite | 충돌/Trigger 검출 | 아이템 점수 증가 결정 |
| Renderer | Scene/Draw List를 GPU/CPU 이미지로 변환 | 승패/체력 규칙 |
| Assets | 파일 읽기, 리소스 ID/캐시 | 게임별 적 이동 정책 |

### 업데이트 루프의 개념

~~~cpp
const double fixedDt = 1.0 / 60.0;
double accumulator = 0.0;

while (engine.Running()) {
    engine.PumpEvents();
    double dt = engine.DeltaTimeClamped();  // 긴 멈춤에 대한 상한
    accumulator += dt;

    game.ReadInput(engine.Input());

    int steps = 0;
    while (accumulator >= fixedDt && steps < maxFixedSteps) {
        game.FixedUpdate(fixedDt);  // 물리·고정 주기 이동
        accumulator -= fixedDt;
        ++steps;
    }
    game.Update(dt);                // 일반 상태·연출 업데이트
    engine.Render(game.Scene());   // DX11 Render Pass들
    engine.Present();
}
~~~

이 코드는 **설계 의사 코드**다. 직접 구현 시 Input 이벤트의 프레임/틱 처리 규칙, Overrun 시 누적 시간 정책, 이동 보간과 리소스 종료 순서 등을 결정한다. FixedUpdate는 물리의 시간 간격을 안정화하지만 게임이 자동으로 모든 FPS에서 완벽히 동일하게 보인다는 보장은 아니다.

## 6. Collision 입문 범위

처음부터 범용 Physics Engine을 만들 필요는 없다. 게임 플레이에는 간단한 Collider/Trigger로 충분하다.

- AABB: 각 축에서 두 상자의 구간이 모두 겹치면 충돌.
- Sphere–Sphere: 두 구 중심의 거리 제곱 ≤ 두 반지름 합의 제곱.
- Trigger: 겹침을 탐지하고 Game에 이벤트 전달. 물체를 물리적으로 밀어낼 필요는 없음.
- Player 위치·충돌체·Mesh는 별도 데이터. 충돌은 Renderer/Pixel Shader에서 처리하지 않는다.

~~~cpp
bool Intersects(const Sphere& a, const Sphere& b) {
    Vec3 delta = a.center - b.center;
    float r = a.radius + b.radius;
    return Dot(delta, delta) <= r * r;
}
~~~

이는 예시 자료구조를 사용한 의사 코드이며 기존 저장소에 지금 있는 함수라는 뜻이 아니다.

## 7. 실제 완료 판정 체크리스트

- [ ] Engine/Core와 Game 코드 분리, Renderer가 게임 규칙을 모름.
- [ ] 프로그램 실행/종료, Resize, 입력 포커스 복구.
- [ ] 플레이어 이동 및 카메라 추적.
- [ ] Collider/Trigger에 의한 아이템 수집.
- [ ] 체력 감소, 무적 시간, GameOver/Win.
- [ ] HUD, 재시작 시 객체·점수·시간 초기화.
- [ ] 저장된 Scene/Asset을 외부 파일에서 불러오기.
- [ ] 실제 하드웨어 DX11 실행, 오류 로그, Release 패키지 검증.
- [ ] 엔진 코드는 재사용하고 Game 규칙만 바꾼 두 번째 작은 씬 또는 게임 동작 확인.

체크하지 않은 항목을 구현 완료로 표시하지 않는다. 이전 실습 01~15의 완료/검증 기록은 별개로 유지한다.

## 8. 이후 확장

첫 게임이 완료되면 Editor(선택·이동·Inspector), glTF/PNG 등의 에셋, Animation, Audio, PBR/Deferred/Render Graph, 물리 엔진, 멀티스레딩, DX12/Vulkan 순으로 필요에 맞춰 확장한다.

**바로 다음 실습**: 16 Engine Core — 기존 src/app/Application 루프를 읽고, Renderer 밖의 Game 인터페이스/상태/수명 경계를 정의하여 게임 규칙을 독립시킨다.
