# 실습 07: 마우스와 WASD 자유 이동 카메라

Orbit 목표점을 제거하고 카메라 World 위치와 yaw/pitch로 시선을 표현합니다. View 행렬은 World를 카메라 기준으로 바꿉니다. 물체 정점을 움직여 카메라를 흉내 내는 과정과 구분합니다.

## 실행

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target FreeCameraLab -Run
```

실행 파일은 build/Debug/FreeCameraLab.exe입니다. F1에서 전체 조작법을 확인합니다. 마우스 오른쪽 버튼+이동: 시점, WASD: 전후좌우, Q/E: World 아래/위, Shift: 빠르게, R: 초기화

## 이번에 이해할 흐름

```text
Win32 Raw Input → yaw/pitch → forward/right 벡터 → 정규화한 이동 × dt → XMMatrixLookToLH → ViewProjection
```

## 직접 확인

1. 오른쪽 버튼을 누르고 시선을 돌립니다. 버튼을 놓으면 커서가 복귀합니다.
2. W로 보는 방향을 따라 이동하고 Q/E로 World 높이를 바꿉니다.
3. W+D를 눌러도 대각선 속도가 증가하지 않는지 확인합니다. 다른 창으로 전환해 키가 붙잡히지 않는지 봅니다.

## 코드와 DX11 연결

RegisterRawInputDevices와 WM_INPUT에서 상대 마우스 이동량을 읽습니다. SetCapture·ClipCursor·ShowCursor는 오른쪽 버튼을 누르는 동안만 사용하며 포커스 이탈·창 닫기에서 복원합니다. XMMatrixLookToLH는 카메라 위치·보는 방향·Up을 입력받습니다.

## 읽는 순서

1. Samples/07_FreeCamera/FreeCamera.h
2. Samples/Progressive/Lesson.cpp

Main.cpp는 단계 번호로 공통 실행부를 여는 진입점입니다. Samples/Progressive/Lesson.cpp는 Win32 입력·실행 루프·검증, Renderer.cpp는 pass 연결과 Draw를 담당합니다. 처음에는 위의 해당 기능 코드와 Renderer의 관련 분기만 읽습니다. 06~15는 같은 호스트와 HLSL을 공유하며 번호에 따라 후속 기능을 활성화합니다. 01~05는 독립된 기존 코드로 유지합니다.

## 검증

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target FreeCameraLab -Test
```

시간 기준 이동, yaw/pitch 한계, 실제 W 입력 전후 화면 변화와 창 크기 변경을 확인합니다. 자동 테스트는 실제 마우스 장치를 움직이지 않으므로 Raw Input·포커스 조작은 직접 확인할 항목입니다.

스모크는 64프레임 동안 키 메시지로 기능을 전환하고 실제 화면을 읽어 비교합니다. 결과는 build/Debug/course/reports/lesson07-warp.json, 화면은 course/captures에 기록합니다. 실제 GPU 실행은 --warp 없이 --smoke-test를 사용하며 -gpu 파일로 분리합니다.

## 범위와 한계

카메라 충돌·중력은 없습니다. pitch는 ±1.5라디안으로 제한해 Up과 시선의 평행을 피합니다. W 이동은 시선의 높이 방향도 포함합니다.

## 이해 확인

카메라 위치가 바뀌어도 Scene의 World 위치가 유지되는 이유는 무엇인가?

이전: 실습 6 법선과 기본 조명. 다음: 실습 8 OBJ 모델과 PPM 이미지 파일 읽기.
