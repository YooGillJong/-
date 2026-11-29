# 실습 13: 화면 이미지 후처리

물체를 다시 그리는 대신 렌더링한 화면 이미지를 입력으로 색을 계산합니다. 회색조와 비네트를 통해 장면 셰이딩과 화면 후처리를 구분합니다.

## 실행

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target PostProcessLab -Run
```

실행 파일은 build/Debug/PostProcessLab.exe입니다. F1에서 전체 조작법을 확인합니다. P: 복사→회색조→비네트 순환, +/-: LDR 밝기 계수, B: 오프스크린 경로, R: 초기화

## 이번에 이해할 흐름

```text
장면 색상 텍스처 → PostPS → copy / grayscale / vignette → Back Buffer
```

## 직접 확인

1. B가 ON인지 확인하고 P로 세 모드를 비교합니다.
2. 회색조에서 RGB가 같은 값으로 출력되는지 PS 코드를 읽습니다.
3. +/-로 밝기를 바꾸고 B를 꺼 후처리가 적용되는 경로 자체를 비교합니다.

## 코드와 DX11 연결

PS b2의 16바이트 옵션에 mode와 exposure를 전달합니다. sceneImage t0와 Clamp Linear 샘플러 s0를 사용합니다. 회색조는 RGB 가중합, 비네트는 화면 중심에서의 거리에 따른 감쇠를 적용합니다.

## 읽는 순서

1. Samples/13_PostProcessing/Post.hlsl
2. Samples/11_RenderTarget/RenderTarget.h
3. Samples/Progressive/Renderer.cpp

Main.cpp는 단계 번호로 공통 실행부를 여는 진입점입니다. Samples/Progressive/Lesson.cpp는 Win32 입력·실행 루프·검증, Renderer.cpp는 pass 연결과 Draw를 담당합니다. 처음에는 위의 해당 기능 코드와 Renderer의 관련 분기만 읽습니다. 06~15는 같은 호스트와 HLSL을 공유하며 번호에 따라 후속 기능을 활성화합니다. 01~05는 독립된 기존 코드로 유지합니다.

## 검증

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target PostProcessLab -Test
```

회색조 화면의 RGB 일치, 다른 모드의 이미지 변화와 resize를 확인합니다.

스모크는 64프레임 동안 키 메시지로 기능을 전환하고 실제 화면을 읽어 비교합니다. 결과는 build/Debug/course/reports/lesson13-warp.json, 화면은 course/captures에 기록합니다. 실제 GPU 실행은 --warp 없이 --smoke-test를 사용하며 -gpu 파일로 분리합니다.

## 범위와 한계

LDR 텍스처에 계수를 곱하고 saturate하는 연습입니다. exposure라는 변수명이 있어도 HDR tone mapping·bloom·색 공간 관리가 구현된 것은 아닙니다.

## 이해 확인

회색조 PS는 3D 모델의 정점을 다시 읽어야 하는가?

이전: 실습 12 빛의 깊이로 그림자 만들기. 다음: 실습 14 절두체 컬링과 GPU 인스턴싱.
