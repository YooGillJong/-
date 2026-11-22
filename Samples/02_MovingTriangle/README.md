# 02. 키보드로 삼각형 움직이기

다음 실습: [03. 행렬로 삼각형 이동·회전·확대하기](../03_TransformTriangle/README.md)

첫 실습의 삼각형을 실행 중에 움직입니다. **원래 정점 3개는 그대로 두고, 삼각형 전체에 더할 이동량을 CPU에서 바꾸어 Vertex Shader에 전달**합니다.

이번 목표는 CPU 변수와 GPU 버퍼가 자동으로 연결되어 있지 않다는 점, 상수 버퍼를 통해 매 프레임 데이터를 전달하는 흐름을 이해하는 것입니다. 행렬·카메라·조명은 아직 추가하지 않습니다.

## 실행

프로젝트 루트에서 다음 명령을 실행합니다.

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target MovingTriangle -Run
```

이미 빌드했다면 `build/Debug/MovingTriangle.exe`를 실행합니다. Visual Studio에서는 시작 항목을 `MovingTriangle.exe`로 선택합니다.

| 입력 | 동작 |
| --- | --- |
| A / D 또는 좌우 방향키 | 왼쪽 / 오른쪽 |
| W / S 또는 상하 방향키 | 위 / 아래 |
| R | 시작 위치로 복귀 |
| Esc | 종료 |

키를 누르고 있으면 계속 이동합니다. 두 방향을 함께 누르면 대각선으로 이동하며 속도는 같습니다. 창의 포커스가 사라지면 키 상태를 비워 입력이 붙잡힌 채 계속 움직이지 않도록 합니다.

이동 범위는 x/y 각각 -0.3~+0.3입니다. 원래 꼭짓점의 범위가 +/-0.65여서, 삼각형 전체를 화면 안에 유지하기 위한 제한입니다. 화면 끝에서 멈추는 것은 의도한 동작입니다.

## 실습 01과의 차이

| 구분 | 01 HelloTriangle | 02 MovingTriangle |
| --- | --- | --- |
| 원본 정점 | 한 번 GPU 버퍼에 복사 | 동일하게 유지 |
| 실행 중 입력 | Esc 종료 | 이동·리셋 추가 |
| 매 프레임 전달 데이터 | 없음 | x/y 이동량 |
| Vertex Shader | 원래 위치 그대로 전달 | 원래 위치 + 이동량 |
| 새 DX11 기능 | — | Constant Buffer, UpdateSubresource, VSSetConstantBuffers |

## 읽는 순서

1. `Movement.h`의 MovementConstants: CPU에서 어떤 값을 저장하는가
2. `Triangle.hlsl`의 cbuffer와 VSMain: GPU가 어떤 값을 읽어 어떻게 더하는가
3. `Movement.h`의 UpdateMovement: 키와 시간으로 이동량을 계산
4. `Main.cpp`에서 `[추가 C]` 키 상태 처리
5. `[추가 D]` 상수 버퍼 생성
6. `[추가 E]` 매 프레임 계산과 데이터 전송
7. `[추가 F]` 셰이더에 상수 버퍼 연결

Main.cpp의 나머지는 실습 01의 0~9단계 흐름을 유지했습니다. 처음에는 새로 붙인 `[추가 A~G]` 주석에 집중하세요. `SmokeCheck.*`는 자동 검증용 파일이므로 학습 흐름을 이해한 뒤 읽어도 됩니다.

## A. CPU에 이동량 보관

```cpp
struct alignas(16) MovementConstants {
    float moveX = 0.0f;
    float moveY = 0.0f;
    float paddingX = 0.0f;
    float paddingY = 0.0f;
};
```

moveX와 moveY는 원래 위치에 더할 값입니다. 시작은 0이므로 원래 위치에 보입니다. padding은 정점 위치가 아니라 공간 맞추기용입니다. DX11 상수 버퍼의 크기는 16바이트 배수여야 합니다. 지금은 float 네 개, 16바이트로 맞추고 static_assert로 크기를 확인합니다.

이 데이터는 정점마다 따로 있는 것이 아닙니다. **한 번의 Draw에서 정점 세 개가 같은 이동량을 읽습니다.** 상수 버퍼의 '상수'는 프로그램 실행 내내 수정 불가라는 뜻이 아닙니다. 현재는 Draw 사이에 CPU에서 갱신합니다.

## B. CPU에서 이동량 계산

```text
키 상태 → 방향 → 방향 길이 보정 → 속도 × 지난 시간 → 현재 이동량에 더하기
```

오른쪽 방향은 +x, 위쪽은 +y입니다. A와 D처럼 반대 방향을 동시에 누르면 상쇄됩니다.

```cpp
거리 = 속도 * deltaSeconds;
```

매 프레임 고정 숫자만 더하면 120 FPS에서 60 FPS보다 빠르게 움직입니다. 지난 시간을 초로 계산하면 같은 시간 동안 비슷한 거리를 이동합니다. 긴 정지 후 복귀할 때 크게 뛰지 않도록 일반 실행의 시간 간격은 최대 0.05초로 제한했습니다.

대각선의 (1,1)은 길이가 sqrt(2)이므로 길이 1로 나눈 뒤 이동합니다. 이 부분은 방향 벡터의 정규화를 처음 접하는 작은 예시입니다. 지금은 "방향에 상관없이 같은 속도로 움직이기 위한 계산"으로 이해하면 됩니다.

## C. 키를 누르는 사건과 누르고 있는 상태

WindowProc에서 WM_KEYDOWN은 해당 키를 true로, WM_KEYUP은 false로 기록합니다. 프레임마다 이 상태를 읽습니다. 키 반복 메시지 개수에 맞춰 이동하지 않습니다.

```cpp
if (message == WM_KEYDOWN || message == WM_KEYUP) {
    if (wParam < heldKeys.size())
        heldKeys[wParam] = message == WM_KEYDOWN;
    return 0;
}
```

```cpp
input.right = heldKeys['D'] || heldKeys[VK_RIGHT];
```

D나 오른쪽 방향키 중 하나라도 눌렸다면 오른쪽 이동 입력입니다. R은 이동량을 0으로 되돌립니다. 현재는 창 하나뿐인 실습이라 키 상태표를 파일 내부 변수로 두었습니다.

## D. GPU 상수 버퍼 생성

```cpp
D3D11_BUFFER_DESC constantDesc{};
constantDesc.ByteWidth = sizeof(MovementConstants);
constantDesc.Usage = D3D11_USAGE_DEFAULT;
constantDesc.BindFlags = D3D11_BIND_CONSTANT_BUFFER;
device->CreateBuffer(&constantDesc, nullptr, &constantBuffer);
```

정점 버퍼는 IMMUTABLE로 원래 형상을 보관합니다. 상수 버퍼는 DEFAULT로 만들어 UpdateSubresource로 갱신합니다. 처음 데이터를 생략했으므로 **첫 Draw 전에 값을 전송**해야 합니다. CPUAccessFlags가 0이라고 CPU에서 절대 값을 보낼 수 없다는 뜻은 아닙니다. 직접 메모리 접근과 API를 통한 데이터 갱신은 구분합니다.

## E. 매 프레임 CPU → GPU 데이터 전달

```cpp
UpdateMovement(movement, input, deltaSeconds);
context->UpdateSubresource(
    constantBuffer.Get(), 0, nullptr, &movement, 0, 0);
```

첫 줄은 CPU 변수만 바꿉니다. 두 번째 줄이 현재 값을 DX11 버퍼에 복사합니다.

| 인수 | 의미 |
| --- | --- |
| constantBuffer.Get() | 갱신할 목적지 리소스 |
| 0 | 하위 리소스 번호 |
| nullptr | 상수 버퍼 전체를 갱신 |
| &movement | 복사할 CPU 데이터의 주소 |
| 0, 0 | 이 버퍼 갱신에서 사용하지 않는 행·깊이 간격 |

이 호출을 빼면 CPU 숫자만 바뀌고 GPU에는 새로운 이동량이 전달되지 않습니다. 바인딩만으로 CPU 변수와 GPU 리소스가 자동 동기화되지는 않습니다.

## F. Vertex Shader에 연결

```cpp
context->VSSetConstantBuffers(
    0, 1, constantBuffer.GetAddressOf());
```

VS의 0번 상수 버퍼 슬롯에 버퍼 하나를 연결합니다. HLSL의 register(b0)와 대응합니다. 이 슬롯은 IA의 정점 버퍼 입력 슬롯 0과 별개입니다. Pixel Shader는 이동량을 사용하지 않으므로 PS 쪽에는 연결하지 않습니다.

## G. HLSL에서 같은 이동량을 세 정점에 적용

```hlsl
cbuffer MovementConstants : register(b0)
{
    float2 translation;
    float2 padding;
};
```

CPU 구조체의 moveX/moveY가 앞의 float2 translation과 대응하고 나머지 두 float가 padding과 대응합니다. 멤버 이름이 아니라 **메모리 배치**를 맞춘 것입니다.

```hlsl
float3 movedPosition = input.position;
movedPosition.x += translation.x;
movedPosition.y += translation.y;
output.position = float4(movedPosition, 1.0);
```

정점 세 개에 같은 값을 더하므로 모양은 그대로이고 삼각형 전체가 이동합니다. z와 w는 그대로입니다. 아직 월드 좌표나 카메라 행렬을 쓰지 않고, 원래 실습의 Clip 좌표에서 이동합니다.

## 작은 실험: 셰이더 계산을 CPU 값과 연결해 보기

1. 정상 실행에서 D를 눌러 오른쪽 이동을 확인합니다.
2. R로 원점 복귀를 확인합니다.
3. 창을 닫고 `Triangle.hlsl`의 `+= translation.x`를 `-= translation.x`로 바꿉니다.
4. 다시 빌드·실행하면 같은 D 키인데 왼쪽으로 움직입니다. CPU 입력과 GPU 계산의 역할이 분리되어 있음을 확인합니다.
5. 실험 후 `+=`로 되돌립니다. 자동 검증은 정상 이동 방향을 검사하므로 반대로 둔 상태에서는 실패하는 것이 맞습니다.

## 확인할 질문

- 정점 버퍼를 바꾸지 않았는데 왜 삼각형 전체가 움직이나요?
- CPU의 moveX만 바꾸고 UpdateSubresource를 하지 않으면 어떻게 되나요?
- 상수 버퍼의 상수는 왜 매 프레임 수정할 수 있나요?
- b0와 정점 버퍼의 입력 슬롯 0은 같은 것인가요?
- 키 메시지마다 이동하는 것과 프레임마다 키 상태를 읽는 것은 어떻게 다른가요?

## 자동 검증

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target MovingTriangle -Test
```

- CPU 테스트: 시간 기준 이동, 대각선 속도, 반대 키 상쇄, 경계 제한, 리셋
- WARP 테스트: 창 키 메시지 → CPU 이동량 → 상수 버퍼 → 실제 렌더링 결과를 검사
- GPU 결과를 CPU로 읽어 원래 위치, 오른쪽, 위쪽, 원점 복귀의 이미지 범위를 비교
- `build/Debug/lesson02/frame-0.bmp`, `frame-30.bmp`, `frame-45.bmp`, `frame-59.bmp` 저장
- Debug Layer가 사용 가능하면 ERROR/CORRUPTION 검사

GPU 읽기와 BMP 저장은 --smoke-test에서만 수행합니다. 일반 실습의 매 프레임에는 없습니다. Debug Layer가 없으면 첫 실습과 같이 일반 장치로 재시도합니다.

## 공식 참고

- [UpdateSubresource](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/nf-d3d11-id3d11devicecontext-updatesubresource)
- [VSSetConstantBuffers](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/nf-d3d11-id3d11devicecontext-vssetconstantbuffers)
- [상수 버퍼의 16바이트 크기 규칙](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/ns-d3d11-d3d11_buffer_desc)
