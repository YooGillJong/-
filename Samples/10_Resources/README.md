# 실습 10: 메시·재질·GPU 자원 소유와 캐시

Scene의 데이터와 GPU 객체의 수명을 분리하고, 같은 key로 요청한 Mesh/Image를 한 번 업로드해 재사용합니다. Material은 색상과 텍스처 번호를 참조합니다.

## 실행

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target ResourceLab -Run
```

실행 파일은 build/Debug/ResourceLab.exe입니다. F1에서 전체 조작법을 확인합니다. G: 같은 메시를 쓰는 물체 추가, K: GPU 자원 해제·재생성, 제목 표시줄의 Uploads/Cache hits 확인

## 이번에 이해할 흐름

```text
CPU Mesh/Image + key → 캐시 조회 → 없으면 업로드 → ComPtr 공유 → Scene은 번호만 참조
```

## 직접 확인

1. 기본 모델·큐브·바닥의 3개 GPU 메시 업로드를 확인합니다.
2. G로 물체를 추가해도 mesh upload 수가 늘지 않고 그리기 입력만 늘어나는지 봅니다.
3. K로 캐시를 비우고 재생성하면 누적 업로드 수가 증가하지만 화면은 복구되는지 확인합니다.

## 코드와 DX11 연결

CreateBuffer와 CreateTexture2D 결과를 unordered_map에 보관합니다. 같은 key의 재요청은 동일한 COM 객체를 반환하는지 실행 중 검증합니다. 재생성할 때 ClearState → 렌더러 참조 해제 → 캐시 해제 순서로 처리합니다.

## 읽는 순서

1. Samples/10_Resources/ResourceCache.h
2. Samples/10_Resources/ResourceCache.cpp
3. Samples/09_Scene/Scene.h

Main.cpp는 단계 번호로 공통 실행부를 여는 진입점입니다. Samples/Progressive/Lesson.cpp는 Win32 입력·실행 루프·검증, Renderer.cpp는 pass 연결과 Draw를 담당합니다. 처음에는 위의 해당 기능 코드와 Renderer의 관련 분기만 읽습니다. 06~15는 같은 호스트와 HLSL을 공유하며 번호에 따라 후속 기능을 활성화합니다. 01~05는 독립된 기존 코드로 유지합니다.

## 검증

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target ResourceLab -Test
```

같은 요청이 같은 GPU 포인터인지, 복제 시 업로드 3개 유지, K 이후 자원 재생성과 Debug Layer 오류 여부를 확인합니다.

스모크는 64프레임 동안 키 메시지로 기능을 전환하고 실제 화면을 읽어 비교합니다. 결과는 build/Debug/course/reports/lesson10-warp.json, 화면은 course/captures에 기록합니다. 실제 GPU 실행은 --warp 없이 --smoke-test를 사용하며 -gpu 파일로 분리합니다.

## 범위와 한계

동기식 교육용 캐시입니다. 경로 정규화·백그라운드 로딩·메모리 예산·LRU 퇴출·장치 손실 복구는 없습니다. key의 의미를 바꿨다면 명시적으로 비우거나 다른 key를 사용해야 합니다.

## 이해 확인

ComPtr 복사가 GPU 데이터를 다시 업로드하는 것인가? 캐시를 지워도 Context가 참조할 수 있는가?

이전: 실습 9 Scene·Transform과 부모/자식 관계. 다음: 실습 11 오프스크린 Render Target과 화면 출력.
