# 실습 09: Scene·Transform과 부모/자식 관계

Scene은 이름·메시 번호·재질 번호·Local Transform·부모 번호를 보관합니다. GPU 포인터는 Scene에 넣지 않습니다. 부모의 World 변환을 상속해 계층을 표현합니다.

## 실행

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target SceneLab -Run
```

실행 파일은 build/Debug/SceneLab.exe입니다. F1에서 전체 조작법을 확인합니다. Tab: 물체 선택, 방향키: 선택한 물체의 Local x/y 이동, Space: 부모 모델 회전, R: 초기화

## 이번에 이해할 흐름

```text
Node Local S×R×T → Local × ParentWorld → World 목록 → 렌더링 입력
```

## 직접 확인

1. 피라미드 위 작은 큐브가 부모 모델의 자식인지 Scene.cpp에서 확인합니다.
2. Tab으로 부모를 선택한 뒤 방향키로 옮겨 자식도 함께 움직이는지 봅니다.
3. Space로 부모를 회전시키고 자식 Local 위치와 World 위치의 차이를 설명합니다.

## 코드와 DX11 연결

Scene::worlds()는 CPU에서 계층 행렬을 계산합니다. 현재 노드보다 앞에 있는 부모만 허용해 순환을 거절합니다. 부모가 숨겨지면 자식의 visibility도 꺼집니다. Renderer가 이 결과를 상수 버퍼에 넣습니다.

## 읽는 순서

1. Samples/09_Scene/Scene.h
2. Samples/09_Scene/Scene.cpp
3. Samples/Progressive/Types.h

Main.cpp는 단계 번호로 공통 실행부를 여는 진입점입니다. Samples/Progressive/Lesson.cpp는 Win32 입력·실행 루프·검증, Renderer.cpp는 pass 연결과 Draw를 담당합니다. 처음에는 위의 해당 기능 코드와 Renderer의 관련 분기만 읽습니다. 06~15는 같은 호스트와 HLSL을 공유하며 번호에 따라 후속 기능을 활성화합니다. 01~05는 독립된 기존 코드로 유지합니다.

## 검증

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target SceneLab -Test
```

자식의 World 위치, 부모 visibility 상속, 잘못된 부모·순환 거절, 선택 노드 이동에 따른 화면 변화를 확인합니다.

스모크는 64프레임 동안 키 메시지로 기능을 전환하고 실제 화면을 읽어 비교합니다. 결과는 build/Debug/course/reports/lesson09-warp.json, 화면은 course/captures에 기록합니다. 실제 GPU 실행은 --warp 없이 --smoke-test를 사용하며 -gpu 파일로 분리합니다.

## 범위와 한계

간단한 배열 기반 Scene입니다. ECS·편집기 UI·직렬화·안정적인 영구 Entity ID·노드 삭제/재부모화는 포함하지 않습니다. 생성 순서가 부모→자식이라는 제약을 명시합니다.

## 이해 확인

자식의 Local 위치를 그대로 두어도 부모가 움직이면 World 위치가 바뀌는 이유는?

이전: 실습 8 OBJ 모델과 PPM 이미지 파일 읽기. 다음: 실습 10 메시·재질·GPU 자원 소유와 캐시.
