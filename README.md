# 렌더링 노트

그래픽스와 게임 엔진을 위한 소유자 전용 학습 위키. Cloudflare D1에 ChatGPT 사용자 ID별로 노트를 저장한다.

- `npm run dev` — 로컬 SQLite를 사용하는 브라우저 미리보기
- `npm test` — 저장, 수정, 재연결, 삭제, 사용자 분리, 가져오기 검증
- `npm run build` — Sites용 Worker 빌드

Node.js 24 이상이 필요하다. 운영에서 Sites가 인증된 사용자 ID를 제공하며, 로컬 미리보기의 고정 사용자 및 SQLite 파일은 운영 빌드에 포함되지 않는다.

## GitHub 학습 노트

엔진 원본은 https://github.com/YooGillJong/- 의 main 브랜치이며, 학습 노트 원본은 docs/learning에 있다. 그 저장소의 tools/sync-study-site.mjs가 커밋된 Markdown과 메타데이터를 이 사이트의 data/repository-notes.js로 내보낸다. 소스 커밋은 화면에서 확인할 수 있으며, 코드·Markdown 링크도 그 커밋에 고정된다.

Git 관리 노트는 읽기 전용이다. 내 메모로 복사 후 저장하면 기존 개인 D1 노트가 별도로 생성된다. 원본을 갱신해도 기존 개인 노트는 수정하지 않는다. 서버의 /api/repository는 GET/HEAD만 허용하고 데이터베이스를 사용하지 않는다. 공개 범위는 기존 Sites 소유자 전용 정책을 유지한다.

GitHub push만으로 자동 배포되지는 않는다. 노트 내보내기 → 테스트/빌드 → Sites 소스 동기화/패키징 → 배포를 수행한다. 사이트 소스는 같은 GitHub 저장소의 site-notes 브랜치에도 보관한다. 비밀값·연결 토큰·운영 데이터베이스는 Git에 넣지 않는다.
