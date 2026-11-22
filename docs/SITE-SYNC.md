# Git와 렌더링 노트 사이트의 연결

## 어떤 내용이 어디에 있는가

- `main` 브랜치: C++ 엔진과 `docs/learning/`의 학습 노트 원본
- `site-notes` 브랜치: 사이트 소스와 마지막으로 반영한 학습 노트 사본
- [렌더링 노트 사이트](https://rendering-lab-notes.lovablehummingbird3.chatgpt.site): 개인 노트와 Git 관리 학습 노트를 함께 표시

사이트의 기존 D1 개인 노트는 그대로 유지한다. Git 관리 노트는 읽기용이며 사이트에서 **내 메모로 복사**하면 편집 가능한 개인 노트가 별도로 생성된다. 사이트에서 원본 Markdown, 해당 시점 코드, 반영 커밋으로 이동할 수 있다.

GitHub raw 파일을 브라우저에서 익명으로 읽는 방식은 사용하지 않는다. 개인 GitHub 자격 증명을 사이트 JavaScript에 넣지도 않는다. 현재 사이트는 소유자 전용 공개 범위를 유지한다.

## 내용 갱신

1. `docs/learning/*.md`를 수정한다. 노트를 추가할 때는 `manifest.json`에 항목을 추가한다.
2. main 브랜치에 변경을 커밋하고 GitHub에 push한다.
3. Sites 스킬의 기존 사이트 소스 열기로 해당 체크아웃을 연다.
4. 프로젝트 루트에서 다음을 실행한다.

```powershell
node .\tools\sync-study-site.mjs --site-path ".\.sites-work\rendering-lab-notes\.sites-checkout"
```

5. 사이트 체크아웃에서 Node.js 24 이상으로 테스트하고 빌드한다.

```powershell
node --test scripts/notes.test.mjs scripts/repository.test.mjs
node scripts/build.mjs
```

6. Sites 스킬의 소스 동기화·패키징·저장·배포 절차로 게시한다.
7. 동일한 사이트 소스 커밋을 GitHub `site-notes` 브랜치에 push한다. 이미 그 브랜치가 있다면 기존 이력 위에 추가하며 force push하지 않는다.

`sync-study-site.mjs`는 문서 변경이 커밋되지 않았거나 다른 사이트 체크아웃이면 중단한다. 사이트가 표시하는 source commit과 실제 원본이 어긋나지 않게 하기 위한 검사다. 이 스크립트 자체가 배포를 수행하거나 GitHub push를 자동 감지하는 것은 아니다.

## 실습 완료 시 작업 순서

사용자 요청에 따라 앞으로 실습을 완성하면 코드·설명·검증 결과를 Git에 반영하고 렌더링 노트도 함께 갱신한다. 코드 구현·관련 검증 → docs/learning 정리 → main 커밋·push → 노트 동기화 → 사이트 검증·배포 → site-notes 백업 순서로 진행한다. 게시까지 성공한 뒤 완료를 알린다. Git push만으로 사이트가 자동 갱신되는 것은 아니다.

## 현재 정리 범위

2026년 11월 23일 기준 21개 노트에 메시·C++ 기초·Win32·보조 함수 A~E·DX11 3~9단계·종료 확인·엔진 구조·실습 02의 키보드 이동과 상수 버퍼·실습 03의 변환 행렬을 정리했다. 실습 03은 Debug 전체 테스트 7개, Release 실습 테스트 2개, 하드웨어 GPU의 120프레임 이미지 검증을 통과했다. 구현 완료를 학습 이해 완료로 간주하지 않으므로 노트의 학습 상태는 일괄 완료로 바꾸지 않는다.
