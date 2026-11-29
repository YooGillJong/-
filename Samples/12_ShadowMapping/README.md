# 실습 12: 빛의 깊이로 그림자 만들기

빛의 시점에서 가장 가까운 표면 깊이를 저장합니다. 카메라에서 보이는 표면을 빛 기준으로 다시 투영하고, 저장 깊이보다 뒤라면 빛에 가려진 표면으로 판단합니다.

## 실행

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target ShadowLab -Run
```

실행 파일은 build/Debug/ShadowLab.exe입니다. F1에서 전체 조작법을 확인합니다. H: 그림자 켜기·끄기, Space: 물체 회전, 카메라 이동으로 바닥의 그림자 확인

## 이번에 이해할 흐름

```text
빛 View×직교 Projection → depth pass → shadow SRV → PS에서 lightClip 변환 → SampleCmpLevelZero
```

## 직접 확인

1. H로 바닥의 그림자 차이를 비교합니다.
2. main pass와 shadow pass가 서로 다른 카메라와 Viewport를 쓰는지 확인합니다.
3. 카메라 밖 물체도 그림자를 만들 수 있으므로 shadow pass에 카메라 컬링 결과가 아닌 전체 caster를 넣는 이유를 설명합니다.

## 코드와 DX11 연결

R32_TYPELESS 리소스에 D32_FLOAT DSV와 R32_FLOAT SRV를 만듭니다. 1024×1024 그림자 맵에 깊이만 쓰고, 비교 샘플러 s1으로 읽습니다. Clip에서 UV로 바꿀 때 y 방향을 뒤집습니다. raster depth bias와 비교 bias로 self-shadow acne를 완화합니다.

## 읽는 순서

1. Samples/12_ShadowMapping/ShadowMap.h
2. Samples/06_Lighting/Scene.hlsl
3. Samples/Progressive/Renderer.cpp

Main.cpp는 단계 번호로 공통 실행부를 여는 진입점입니다. Samples/Progressive/Lesson.cpp는 Win32 입력·실행 루프·검증, Renderer.cpp는 pass 연결과 Draw를 담당합니다. 처음에는 위의 해당 기능 코드와 Renderer의 관련 분기만 읽습니다. 06~15는 같은 호스트와 HLSL을 공유하며 번호에 따라 후속 기능을 활성화합니다. 01~05는 독립된 기존 코드로 유지합니다.

## 검증

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target ShadowLab -Test
```

H 전후의 실제 바닥 픽셀 차이, DSV/SRV 전환과 bias pass의 Debug Layer 오류 여부를 확인합니다.

스모크는 64프레임 동안 키 메시지로 기능을 전환하고 실제 화면을 읽어 비교합니다. 결과는 build/Debug/course/reports/lesson12-warp.json, 화면은 course/captures에 기록합니다. 실제 GPU 실행은 --warp 없이 --smoke-test를 사용하며 -gpu 파일로 분리합니다.

## 범위와 한계

방향광 한 개, 고정된 직교 범위 28×28의 단일 shadow map입니다. CSM·접촉 그림자·투명 그림자는 없습니다. 범위 밖은 밝게 처리하며 bias 값과 해상도에 따라 계단 현상·peter-panning이 남을 수 있습니다.

## 이해 확인

카메라 깊이 버퍼와 빛의 그림자 깊이 버퍼는 같은 정보를 담는가?

이전: 실습 11 오프스크린 Render Target과 화면 출력. 다음: 실습 13 화면 이미지 후처리.
