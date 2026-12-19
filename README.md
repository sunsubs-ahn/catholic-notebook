# 나의 가톨릭 수첩 (웹앱 · PWA)

`catholic-notebook-apk/www/`의 '나의 가톨릭 수첩' 소스를 바탕으로 만든 GitHub Pages용 PWA입니다.

## 수정 사항 (APK 원본 대비)

1. **매일미사 날짜 선택** — 상단에 `◀` / 날짜 선택(`input[type="date"]`) / `▶` / `오늘` 버튼을 추가해 어느 날짜의 매일미사(성서·독서·복음)든 볼 수 있습니다.
   - 굿뉴스(`maria.catholic.or.kr`)는 CORS 헤더를 주지 않아 일반 브라우저에서는 직접 `fetch`가 막힙니다.
   - 그래서 `fetchGoodnewsHtml()`이 ① CapacitorHttp(앱) → ② 직접 fetch → ③ 공개 CORS 중계(Jina Reader `https://r.jina.ai/`, 예비로 AllOrigins·CodeTabs) 순으로 시도합니다.
   - 받아온 결과는 날짜별로 `localStorage`(`missa_cache_YYYY-MM-DD`)에 저장해 오프라인에서도 마지막으로 본 날짜의 말씀을 볼 수 있습니다.
2. **전체 글꼴** — MoodFlow와 동일하게 `Gaegu` + `Pretendard`를 불러오고 앱 전체 `font-family`를 `"Gaegu", Pretendard, sans-serif`로 통일했습니다.
3. **말씀 글자 크기 축소** — `.reading-body` 기본 크기를 17px(기존 '크게') → 15px로 줄였습니다.
4. **'말씀 글자 크기' 조절 UI 삭제** — 크기 선택 버튼과 `setFontSize()`를 제거했습니다.

## 구성

- `index.html` — 앱 본체
- `missa-parser.js` — 굿뉴스 매일미사 조회·파싱 (원본 그대로)
- `manifest.webmanifest`, `sw.js`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` — PWA 구성

## 배포

GitHub Pages (`main` 브랜치 루트) → `https://sunsubs-ahn.github.io/catholic-notebook/`
