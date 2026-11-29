# 실습 11: 오프스크린 Render Target과 화면 출력

장면을 Back Buffer 대신 일반 텍스처에 그린 뒤, 그 텍스처를 읽어 화면에 복사합니다. 다음 단계의 그림자·후처리가 왜 여러 pass를 사용하는지 이해하는 연결 단계입니다.

## 실행

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target RenderTargetLab -Run
```

실행 파일은 build/Debug/RenderTargetLab.exe입니다. F1에서 전체 조작법을 확인합니다. B: 직접 렌더링 / 오프스크린 복사 비교, F9: 화면 BMP 저장

## 이번에 이해할 흐름

```text
장면 → offscreen RTV → 출력 연결 해제 → 동일 텍스처의 SRV → 화면 삼각형 → Back Buffer
```

## 직접 확인

1. B로 경로를 바꿔도 기본 복사 모드에서 거의 같은 화면인지 확인합니다.
2. Renderer::render의 offscreen 분기와 PostVS의 큰 삼각형을 읽습니다.
3. 창 크기를 바꿔 offscreen·depth·Back Buffer와 Projection이 함께 갱신되는지 확인합니다.

## 코드와 DX11 연결

Texture2D의 BindFlags를 RENDER_TARGET|SHADER_RESOURCE로 설정하고 RTV·SRV를 만듭니다. 읽기 SRV를 분리한 뒤 RTV로 쓰고, 화면 출력 때는 RTV 연결을 바꾼 후 SRV로 읽습니다. fullscreen triangle은 SV_VertexID와 Draw(3,0)를 사용합니다.

## 읽는 순서

1. Samples/11_RenderTarget/RenderTarget.h
2. Samples/13_PostProcessing/Post.hlsl
3. Samples/Progressive/Renderer.cpp

Main.cpp는 단계 번호로 공통 실행부를 여는 진입점입니다. Samples/Progressive/Lesson.cpp는 Win32 입력·실행 루프·검증, Renderer.cpp는 pass 연결과 Draw를 담당합니다. 처음에는 위의 해당 기능 코드와 Renderer의 관련 분기만 읽습니다. 06~15는 같은 호스트와 HLSL을 공유하며 번호에 따라 후속 기능을 활성화합니다. 01~05는 독립된 기존 코드로 유지합니다.

## 검증

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target RenderTargetLab -Test
```

직접 렌더링과 오프스크린 복사의 실제 픽셀 일치(미세 반올림 허용), resize와 리소스 hazard 관련 Debug Layer 메시지를 검사합니다.

스모크는 64프레임 동안 키 메시지로 기능을 전환하고 실제 화면을 읽어 비교합니다. 결과는 build/Debug/course/reports/lesson11-warp.json, 화면은 course/captures에 기록합니다. 실제 GPU 실행은 --warp 없이 --smoke-test를 사용하며 -gpu 파일로 분리합니다.

## 범위와 한계

R8G8B8A8_UNORM LDR, 단일 샘플·단일 밉입니다. MSAA resolve와 HDR 출력은 포함하지 않습니다. 같은 리소스를 동시에 RTV와 SRV로 사용하지 않습니다.

## 이해 확인

RTV와 SRV가 같은 이미지의 서로 다른 View라는 것은 어떤 의미인가?

이전: 실습 10 메시·재질·GPU 자원 소유와 캐시. 다음: 실습 12 빛의 깊이로 그림자 만들기.
