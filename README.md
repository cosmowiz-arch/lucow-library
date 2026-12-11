# Lucow 자료실

Lucow가 매일 발행한 시장 메모를 **검색되는 카드 아카이브**로 모아 둔 공개 사이트입니다.
유튜브 본문에는 URL을 넣을 수 없기 때문에, 프로필 링크 한 곳에서 모든 카드·원고·출처에 닿게 하는 것이 목적입니다.

- 사이트: https://cosmowiz-arch.github.io/lucow-library/
- 채널: https://www.youtube.com/@Lucow

## 구성

| 경로 | 내용 |
| --- | --- |
| `index.html` | 홈 · 상세(해시 라우트 `#/g/<slug>/`) · 검색(`#/q/<검색어>`) |
| `styles.css` | 스타일 (외부 폰트·CDN·트래커 없음) |
| `app.js` | 렌더·검색·복사 로직 |
| `data/library.json` | 자료 원본 데이터 |
| `data/library.js` | 위 데이터를 `window.LUCOW_LIBRARY`로 감싼 사본 (`file://` 열기용) |
| `assets/cards/` | 카드 이미지 5장 × 회차 (720px JPG) |
| `assets/evidence/` | 근거 캡처(공식 1차 출처 화면) |

## 화면

- **최근 30일** 카드 그리드 — 날짜 · 카테고리 · 제목 · 2문장 요약 · 태그
- **지난 자료 보관함** — 카테고리별 접이식 목록
- **상세** — 요약 / 이 자료로 바뀌는 것(전·후) / 오늘 바로 해 볼 한 가지(복사) / 근거 캡처 / 카드 5장 / 원본 수치·출처 링크 / 다음에 볼 숫자 / FAQ
- 검색은 제목·요약·태그·카드 캡션·FAQ·체크 목록을 훑습니다. `Esc`로 지우고 `/`로 검색창에 이동합니다.

## 발행 방식

사람이 문장을 고치지 않습니다. 대신 숫자와 출처는 매번 검증합니다.
카드 5장과 원고를 하루 한 건씩 쌓고, 발행 1건이 자료 1건이 됩니다.

## 기술

의존성 0 · 빌드 도구 0. 정적 파일만으로 동작하며 GitHub Pages에서 그대로 서빙됩니다.

## 배포

- GitHub Pages, 게시 브랜치 `gh-pages` (root) · `build_type: legacy` · HTTPS 적용
- `main`에는 같은 내용이 들어 있습니다. Pages API 설정 변경 권한이 없어 **`gh-pages` 브랜치 push로 갱신**합니다.
- 갱신 순서: 원본 `repos/lucow-hub`에서 `python3 library/build.py` → `check.py` · `test_js.py` 실패 0 확인 → 산출물(`index.html`·`styles.css`·`app.js`·`data/`·`assets/`)을 이 저장소에 복사 → `main`·`gh-pages` 두 브랜치에 push.
- 올리지 않는 것: `drafts/`(초안) · `ready/`·`work/` 내부 경로 · 개인정보.
