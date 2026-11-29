# 실습 14: 절두체 컬링과 GPU 인스턴싱

293개 노드 장면에서 화면 밖 물체의 제출을 생략하고, 같은 mesh/material 물체를 묶어 DrawIndexedInstanced로 그립니다. 컬링과 인스턴싱은 서로 다른 비용을 줄입니다.

## 실행

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target InstancingLab -Run
```

실행 파일은 build/Debug/InstancingLab.exe입니다. F1에서 전체 조작법을 확인합니다. C: 절두체 컬링, I: 인스턴싱, 제목의 Visible/Culled/Draw 수 비교

## 이번에 이해할 흐름

```text
Scene World → Bounding Sphere/World Frustum → 보이는 목록 → mesh/material 배치 → instance stream → DrawIndexedInstanced
```

## 직접 확인

1. I를 꺼 개별 Draw 수가 늘어나도 같은 화면인지 확인합니다.
2. C를 꺼 제출하는 물체 수가 늘어나는 것을 봅니다.
3. 카메라를 이동해 컬링 결과가 바뀌고, shadow pass는 별도로 전체 caster를 쓰는지 확인합니다.

## 코드와 DX11 연결

DirectXCollision BoundingFrustum과 BoundingSphere를 비교합니다. 반지름은 부모의 shear까지 보수적으로 포함하도록 3×3 행렬 Frobenius norm으로 확대합니다. 인스턴스 데이터는 World 64+법선 64+색상 16=144바이트이며 stream 1의 PER_INSTANCE_DATA, StepRate=1로 읽습니다. Map(WRITE_DISCARD)로 동적 버퍼를 갱신합니다.

## 읽는 순서

1. Samples/14_Instancing/Visibility.h
2. Samples/Progressive/Renderer.cpp
3. Samples/06_Lighting/Scene.hlsl

Main.cpp는 단계 번호로 공통 실행부를 여는 진입점입니다. Samples/Progressive/Lesson.cpp는 Win32 입력·실행 루프·검증, Renderer.cpp는 pass 연결과 Draw를 담당합니다. 처음에는 위의 해당 기능 코드와 Renderer의 관련 분기만 읽습니다. 06~15는 같은 호스트와 HLSL을 공유하며 번호에 따라 후속 기능을 활성화합니다. 01~05는 독립된 기존 코드로 유지합니다.

## 검증

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target InstancingLab -Test
```

sphere의 포함·제외, 실제 컬링 수와 배치 draw 감소, 개별/인스턴스 및 컬링 ON/OFF의 픽셀 동등성을 비교합니다.

스모크는 64프레임 동안 키 메시지로 기능을 전환하고 실제 화면을 읽어 비교합니다. 결과는 build/Debug/course/reports/lesson14-warp.json, 화면은 course/captures에 기록합니다. 실제 GPU 실행은 --warp 없이 --smoke-test를 사용하며 -gpu 파일로 분리합니다.

## 범위와 한계

절두체와 보수적인 sphere만 사용하며 occlusion culling은 없습니다. 인스턴스 스트림은 배치당 8192개 한도입니다. 투명 정렬·GPU-driven indirect drawing은 포함하지 않습니다. draw 감소가 모든 장면의 GPU 시간 감소를 보장하지는 않습니다.

## 이해 확인

인스턴싱이 정점 처리 횟수 자체를 물체 한 개만큼으로 줄이는가?

이전: 실습 13 화면 이미지 후처리. 다음: 실습 15 CPU·GPU 프로파일링과 최종 데모.
