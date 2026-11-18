# 실행하고 한 가지씩 바꾸며 확인하기

프로젝트 루트의 PowerShell에서 첫 실습만 빌드·실행한다.

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target HelloTriangle -Run
```

실행 중인 창을 닫고 Triangle.h의 숫자 하나만 바꾼다. y를 바꾸면 한 꼭짓점이 움직이고, RGB를 바꾸면 해당 꼭짓점과 내부의 보간 색상이 달라진다. 이 실습은 Clip 좌표에 w=1을 쓰므로 x/y의 -1~1이 화면 경계에 대응하고 z는 0~1이다. 미터나 픽셀 단위가 아니다.

창 비율을 바꾸면 모양도 늘어난다. 비율을 보정하는 투영 행렬은 다음 학습 내용이다. 전체를 움직이는 다음 실습은 별도 실행 파일 MovingTriangle로 구현했다. 원본 정점은 유지하고 상수 버퍼의 이동량을 세 정점에 똑같이 더한다. 자세한 설명은 노트 19와 Samples/02_MovingTriangle/README.md에서 읽는다.

## 현재까지의 읽기 순서

```text
Triangle.h
 → Triangle.hlsl
 → Main.cpp 아래쪽 wWinMain
 → Run의 초기화 3~6단계
 → 호출되는 보조 함수 A~E
```

## 7~9단계 연결 복습

1. Windows 메시지를 처리하고 창 크기 변화를 반영한다.
2. 7단계: 배경을 지우고 RTV, Viewport, Vertex Buffer, Input Layout, VS/PS를 연결한다.
3. 8단계: Draw(3,0)으로 0번부터 정점 세 개의 그리기를 요청한다.
4. 9단계: Present(1,0)으로 화면 갱신에 맞춘 표시를 요청한다.

Draw의 반환이나 Flush가 GPU의 모든 작업 완료를 뜻하지는 않는다. 현재 HUD의 프레임 시간도 GPU timestamp가 아닌 CPU 측 프레임 간격이다. 자세한 동기화는 이후에 배운다.

## 검증

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Test
```

2026년 11월 19일 검증에서는 Debug의 Core, 엔진 WARP, HelloTriangle WARP, 이동 수학, MovingTriangle WARP 테스트 다섯 개가 통과했다. Release의 이동 수학과 MovingTriangle WARP 테스트도 통과했다. MovingTriangle은 하드웨어 GPU에서 Debug Layer를 켜고 60프레임 실행을 통과했으며, GPU 결과를 읽어 이동·원점 복귀를 확인했다. 기존 하드웨어 확인 장치는 GTX 1070이다.

## 이해 확인

- 객체 생성·연결·Draw 호출은 각각 어떤 역할인가?
- 72바이트, stride 24, COLOR 오프셋 12, 속성 수 2, 정점 수 3을 구분할 수 있는가?
- VS 위치의 w와 PS 색상의 알파는 같은 것인가?
- 같은 정점으로 매 프레임 다시 그리면 왜 움직이지 않는가?
- Input Layout의 POSITION/COLOR는 HLSL의 어디와 연결되는가?

## 학습 노트를 갱신하는 흐름

docs/learning의 Markdown을 수정하고 Git에 커밋한 뒤, tools/sync-study-site.mjs로 사이트 체크아웃에 반영한다. 동기화는 기존 데이터베이스 노트를 수정하지 않는다. 사이트 소스의 테스트·빌드·배포를 마쳐야 새 내용이 게시된다. Sites 소스는 GitHub의 site-notes 브랜치에도 기록한다. 자세한 절차는 docs/SITE-SYNC.md에 적는다.
