# 렌더링 노트

그래픽스와 게임 엔진을 위한 소유자 전용 학습 위키. Cloudflare D1에 ChatGPT 사용자 ID별로 노트를 저장한다.

- `npm run dev` — 로컬 SQLite를 사용하는 브라우저 미리보기
- `npm test` — 저장, 수정, 재연결, 삭제, 사용자 분리, 가져오기 검증
- `npm run build` — Sites용 Worker 빌드

Node.js 24 이상이 필요하다. 운영에서 Sites가 인증된 사용자 ID를 제공하며, 로컬 미리보기의 고정 사용자 및 SQLite 파일은 운영 빌드에 포함되지 않는다.
