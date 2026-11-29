# 실습 06: 법선과 기본 조명

표면의 방향인 법선 N과 표면에서 광원으로 향하는 단위 방향 L의 내적을 이용해 밝기를 계산합니다. dot(N,L)이 음수면 0으로 제한하고 환경광을 더합니다. 지금까지 직접 정한 면별 밝기를 셰이더의 계산으로 바꿉니다.

## 실행

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target LightingLab -Run
```

실행 파일은 build/Debug/LightingLab.exe입니다. F1에서 전체 조작법을 확인합니다. L: 조명 켜기·끄기, N: 법선 색상 표시, T: 텍스처, Space: 물체 회전

## 이번에 이해할 흐름

```text
CPU World와 inverse-transpose 계산 → 상수 버퍼 → VS 법선 변환 → PS 보간 법선 normalize → Lambert diffuse + ambient
```

## 직접 확인

1. L을 꺼서 조명 전의 기본 색상을 확인합니다.
2. L을 켜고 Space로 물체를 회전시킵니다. 같은 광원 아래에서 표면 방향에 따라 밝기가 바뀝니다.
3. N으로 World 법선을 RGB로 표시합니다. 색은 위치가 아니라 방향을 나타냅니다.

## 코드와 DX11 연결

VS/PS 상수 버퍼 b0에는 카메라·광원·옵션, VS b1에는 World·법선 행렬·색상을 전달합니다. float3 NORMAL은 Vertex의 바이트 12에서 읽습니다. diffuse=saturate(dot(normalize(N), normalize(-lightDirection)))이며 lightDirection은 빛이 진행하는 방향입니다.

## 읽는 순서

1. Samples/06_Lighting/Scene.hlsl
2. Samples/Progressive/Types.h

Main.cpp는 단계 번호로 공통 실행부를 여는 진입점입니다. Samples/Progressive/Lesson.cpp는 Win32 입력·실행 루프·검증, Renderer.cpp는 pass 연결과 Draw를 담당합니다. 처음에는 위의 해당 기능 코드와 Renderer의 관련 분기만 읽습니다. 06~15는 같은 호스트와 HLSL을 공유하며 번호에 따라 후속 기능을 활성화합니다. 01~05는 독립된 기존 코드로 유지합니다.

## 검증

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target LightingLab -Test
```

역전치 법선과 변환한 접선의 직교, 0 배율 거절, 실제 조명·법선 모드의 픽셀 변화를 확인합니다.

스모크는 64프레임 동안 키 메시지로 기능을 전환하고 실제 화면을 읽어 비교합니다. 결과는 build/Debug/course/reports/lesson06-warp.json, 화면은 course/captures에 기록합니다. 실제 GPU 실행은 --warp 없이 --smoke-test를 사용하며 -gpu 파일로 분리합니다.

## 범위와 한계

방향광 한 개와 환경광입니다. PBR·반사광·감마 보정은 포함하지 않습니다. 비균등 확대에서는 법선에 World를 그대로 쓰지 않고 역행렬의 전치를 사용합니다. 0 배율은 역행렬을 만들 수 없어 오류로 거절합니다.

## 이해 확인

법선은 위치와 어떻게 다른가? 왜 PS에서 다시 normalize하는가?

이전: 실습 05 텍스처 큐브. 다음: 실습 7 마우스와 WASD 자유 이동 카메라.
