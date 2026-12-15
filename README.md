# 밀림의 심장 · Heart of the Jungle

브라우저에서 바로 실행되는 3D 구출 액션 게임입니다 (30 스테이지, three.js).

## 실행

정적 파일뿐이라 빌드가 필요 없습니다. 모듈 스크립트를 쓰므로 `file://` 대신 로컬 서버로 여세요.

```
python3 -m http.server 8000
```

그다음 http://localhost:8000 을 엽니다.

## 파일

- `index.html` — 화면 구성과 스타일
- `game.js` — 게임 로직 전체
- `three.js` — three.js r170 (MIT)
- `cover.webp`, `title.ttf` — 표지 이미지와 제목 글꼴
- `cover-share.jpg` — 링크 공유 미리보기 이미지

`game.js` 를 고치면 `index.html` 의 `game.js?v=...` 값을 바꿔 캐시를 갱신하세요.
