# 실습 02: 키보드로 삼각형 움직이기

실습 01은 고정된 정점과 색상으로 매 프레임 같은 삼각형을 그린다. 실습 02는 원본 정점 버퍼를 그대로 두고 **이동량만 CPU에서 바꿔 GPU로 전달**한다. 학습 범위를 작게 유지하기 위해 행렬·카메라·조명은 아직 추가하지 않았다. 두 실습은 별도 실행 파일이다.

## 실행과 조작

프로젝트 루트의 PowerShell에서 실행한다.

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target MovingTriangle -Run
```

빌드된 프로그램은 build/Debug/MovingTriangle.exe다. WASD 또는 방향키를 누르고 있으면 움직이며 R은 원점 복귀, Esc는 종료다. 삼각형 전체가 보이도록 이동량은 x/y 각각 -0.3~+0.3으로 제한했다. 원래 꼭짓점 범위는 +/-0.65다. 창의 다른 영역을 눌렀다가 돌아올 때는 키를 다시 눌러 이동한다.

## 가장 먼저 볼 흐름

```text
WindowProc: 키가 눌렸는지 기록
  → CPU: 이동 방향 × 초당 속도 × 지난 시간
  → UpdateSubresource: 이동량을 GPU 상수 버퍼에 복사
  → VSSetConstantBuffers: Vertex Shader 슬롯 b0에 연결
  → Vertex Shader: 원래 위치 + 이동량
  → 기존과 같은 Draw / Present
```

## 1. 무엇을 저장하나: Movement.h

```cpp
struct alignas(16) MovementConstants {
    float moveX = 0.0f;
    float moveY = 0.0f;
    float paddingX = 0.0f;
    float paddingY = 0.0f;
};
```

moveX/moveY는 픽셀 좌표가 아니라 원래 위치에 더할 좌표 변화량이다. 이번 셰이더는 Clip 위치의 w=1을 유지하므로 x/y의 변화가 NDC에서도 같은 크기로 적용된다. 세 정점 모두 같은 이동량을 사용해 모양은 유지된다.

DX11 상수 버퍼의 크기는 16바이트 배수여야 하므로 float 네 개로 맞췄다. padding은 빈 공간을 맞추는 용도다. static_assert로 전체 16바이트인지 확인한다. HLSL의 float2 translation과 float2 padding이 CPU 구조체와 같은 바이트 배치를 사용해야 한다. 변수 이름만 같게 만든다고 자동으로 연결되는 것은 아니다.

## 2. 키 입력과 시간: Main.cpp [추가 C, E]

WM_KEYDOWN이면 heldKeys의 해당 항목을 true로, WM_KEYUP이면 false로 바꾼다. 매 프레임 이 상태를 읽는다. 키 반복 메시지가 몇 번 왔는지로 이동하면 운영체제의 키 반복 설정에 속도가 영향을 받기 때문이다. 포커스를 잃으면 상태를 비워, 키를 뗀 메시지를 놓쳐 계속 움직이는 현상을 막는다.

UpdateMovement는 DX11 호출 없이 CPU에서 이동량만 계산한다.

```text
거리 = 초당 속도 × deltaSeconds
```

프레임마다 고정 거리를 더하면 프레임 수가 많은 컴퓨터에서 더 빨라진다. 이번에는 이전 프레임부터 지난 시간을 초로 구한다. 긴 중단 후 갑자기 이동하지 않도록 일반 실행의 시간 간격은 최대 0.05초로 제한한다. 대각선 방향 (1,1)의 길이를 1로 맞춰 대각선만 빨라지지 않게 하고, 반대 키는 서로 상쇄한다.

## 3. 생성·갱신·연결은 각각 다른 일: Main.cpp [추가 D~F]

| 시점 | 호출 | 목적 |
| --- | --- | --- |
| 초기화 한 번 | CreateBuffer | 상수 버퍼 공간을 만든다 |
| 매 프레임 | UpdateSubresource | CPU의 현재 이동량을 그 버퍼에 복사한다 |
| Draw 전 | VSSetConstantBuffers | 셰이더가 읽을 버퍼를 슬롯 0에 연결한다 |

정점 버퍼는 IMMUTABLE로 만들지만 상수 버퍼는 DEFAULT로 만들어 갱신한다. 여기의 constant는 프로그램 실행 내내 절대 안 바뀐다는 뜻이 아니다. CPU는 Draw 사이에 값을 바꿀 수 있고, 이 Draw에서 처리하는 세 정점은 같은 상수 값을 읽는다.

VSSetConstantBuffers의 슬롯 0은 HLSL register(b0)에 대응한다. IASetVertexBuffers의 슬롯 0과는 별개다. 이동량은 VS에서만 사용하므로 이번에는 PS에 연결할 필요가 없다.

## 4. 실제 위치 변경: Triangle.hlsl [추가 G]

```hlsl
cbuffer MovementConstants : register(b0)
{
    float2 translation;
    float2 padding;
};

// VSMain 내부
float3 movedPosition = input.position;
movedPosition.x += translation.x;
movedPosition.y += translation.y;
output.position = float4(movedPosition, 1.0);
```

Vertex Shader가 출력 위치를 바꾸므로 화면의 삼각형이 이동한다. 원본 Vertex Buffer의 위치·색상을 다시 작성하지 않는다. Pixel Shader의 색상 처리와 기존 Draw(3,0), Present 흐름은 그대로 사용한다.

## 읽는 순서

Movement.h의 데이터 → Triangle.hlsl의 덧셈 → UpdateMovement 계산 → Main.cpp의 [추가 C~F] 순으로 읽는다. 자세한 단계별 설명은 Samples/02_MovingTriangle/README.md에 있다. SmokeCheck.*는 테스트 전용이므로 처음에는 건너뛰어도 된다.

## 무엇을 검증했나?

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target MovingTriangle -Test
```

- CPU 테스트: 시간 기준 이동, 대각선 속도, 반대 입력, 범위 제한, 원점 복귀.
- WARP 테스트: 60프레임 동안 입력·상수 버퍼·셰이더를 연결한 실제 렌더링.
- 화면 확인: 시작, 오른쪽 이동, 위 이동, 원점 복귀 프레임을 읽어 삼각형 경계 위치를 비교.
- Debug 전체 테스트 5개, Release의 실습 테스트 2개, 실제 GPU Debug 실행을 통과.

검증 모드는 일정한 시간을 사용하고 WindowProc에 키 메시지를 보내 재현한다. frame-0.bmp, frame-30.bmp, frame-45.bmp, frame-59.bmp가 build/Debug/lesson02에 저장된다. 일반 실행에서는 테스트용 화면 읽기나 파일 저장을 수행하지 않는다.

## 직접 바꾸며 확인하기

MovementSpeed를 작게 바꾸고 다시 빌드하면 더 천천히 움직인다. 셰이더의 x 덧셈만 뺄셈으로 바꾸면 좌우 이동이 뒤집힌다. 확인 후 되돌린다. 이 변경은 화면 이동 검증의 예상 방향과 달라지므로 테스트 실패가 정상이다.

회전·확대와 변환 행렬을 추가한 실습 03은 Samples/03_TransformTriangle에 구현했고 노트 20에 정리했다. 그다음 3D 큐브·깊이 버퍼·카메라로 확장한다. 이번에는 상수 버퍼의 역할과 CPU 계산이 GPU 출력으로 이어지는 과정을 먼저 이해한다.
