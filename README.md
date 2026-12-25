# 개발자 혜택서랍

개발자를 위한 지원 혜택과 무료 행사, 학습 자료, 자격증과 뉴스를 모은 개인 운영 자료실입니다. 정부 기관과 관계가 없습니다. 신청하기 전에 공식 페이지에서 내용을 확인해 주세요.

공개 주소는 `https://devbenefit.kr/`입니다.

## 로컬에서 확인

별도 패키지 설치나 빌드 없이 저장소 루트에서 `python3 -m http.server 8000`을 실행하고 브라우저에서 로컬 서버를 엽니다. 확인을 마치면 서버를 종료합니다. 시험은 `node --test`로 실행합니다.

## 자료 관리

`data/resources.js`의 각 분류에 공식 링크와 확인일을 포함해 자료를 추가합니다. 자료마다 `subs`에 작은 분류를 하나 이상 적습니다(예: `["해커톤"]`). 쓸 수 있는 값은 `assets/catalog.js`의 작은 분류 표에 있는 것뿐입니다. 같은 `url`은 두 번 넣지 않습니다.

행사 날짜는 `YYYY-MM-DD`로 적으며 모르는 날짜는 `null`로 둡니다. 행사의 접수 마감은 `applyBy`에 적습니다. 첫 작은 분류가 해커톤이나 공모전인 행사는 접수 마감 다음 날부터 숨깁니다. 복지 지원은 모집 기간을 확인한 경우에만 `applyStart`(시작일)와 `applyBy`(마감일)를 적으며 둘 다 생략할 수 있습니다.

자격증은 `certificates` 배열에 추가하고 `rounds`에 회차별 `name`, `applyStart`, `applyEnd`, `examDate`, `examEnd`를 적습니다. 정해지지 않은 날짜는 `null`, 회차가 없으면 빈 배열로 둡니다.

`data/news.json`에는 날짜와 제목, 소개, 소식 배열을 담습니다. 각 소식에는 제목과 본문, 공식 출처 이름과 HTTPS 주소를 넣습니다. 선택 항목인 `kind`, `who`, `action`에는 각각 분류, 해당하는 경우, 할 일을 비어 있지 않은 문자열로 적습니다. 분류는 보안, 도구와 서비스, 기술 블로그를 표시하며 그 밖의 값이나 없는 경우는 일반 소식으로 표시합니다. 변경 뒤에는 `node --test`로 자료와 동작을 확인합니다.

`data/support.js`의 `SUPPORT.products`에 제품별 지원 종료 일정을 적습니다.

- `slug`는 영문 소문자, 숫자, 붙임표로 만든 고유한 주소입니다. `kind`는 언어, 프레임워크, DB, 도구, 운영체제 중 하나입니다.
- 제품 이름 `name`과 만든 곳 `provider`, 검색에 쓰는 별칭 `aliases` 2~6개를 적습니다. 공식 주소 `url`과 지원 기준 `basis`, 공식 페이지와 대조한 날짜 `checkedAt`도 제품마다 적습니다.
- `versions`는 새 버전부터 적습니다. 각 버전에 `name`과 `end`를 넣습니다. 일까지 공개됐으면 `precision: 'day'`와 `YYYY-MM-DD`를, 월까지만 공개됐으면 `precision: 'month'`와 `YYYY-MM`을 씁니다. 최소 보장 시점에는 `atLeast: true`를 붙입니다.
- 종료일이 없으면 `end: null`로 적고 `precision`은 생략합니다. 이미 지원이 끝난 경우에만 `ended: true`를 붙입니다.
- 짧은 주기로 새 버전이 나오는 제품에 `rolling: true`를 붙이면 소식의 다음 종료 안내에서만 빠집니다. 자료를 고친 뒤 `node --test`를 실행합니다.

## 광고

첫 화면의 자료 목록에만 카카오 애드핏과 쿠팡 파트너스 광고를 넣습니다. 자리, 크기, 불러오기는 `assets/ads.js`가 맡습니다.

- 화면에 나온 자료가 8건 이상일 때 나옵니다. 4, 8, 14, 22, 34, 50, 70, 94, 122, 154번째 자료 뒤(뒤에 두 건 이상 남을 때)와 목록 끝(직전 광고와 네 건 이상 떨어질 때)입니다.
- 실제 광고는 `devbenefit.kr`에서만 부릅니다. `localhost` 같은 다른 주소에서는 크기만 같은 빈 칸이 보입니다.
- 검색어를 치는 동안 요청이 쌓이지 않게, 0.5초 동안 자리를 지킨 광고만 부릅니다.
- 애드핏은 자리가 화면 위아래 600px 안에 들어오면 부르고, 광고를 받지 못한 자리는 없앱니다. 크기는 목록 폭이 728px 이상이면 728x90, 320px 이상이면 320x100이고, 그보다 좁으면 화면 폭 410px 이하에서 양옆 여백을 빌려 300px이 될 때만 300x250입니다.
- 쿠팡은 `g.js`를 받지 못하면(오프라인, 광고 차단) 그 방문에서는 넣지 않습니다.

| 애드핏 자리 | 320x100 | 300x250 | 728x90 |
|---|---|---|---|
| 1 | DAN-0ApKpHbzsCGqGzu3 | DAN-GCpenH5sptIg2S11 | DAN-zJI1cTeAew9J4XUo |
| 2 | DAN-yAbrmUSlj9IHW0zT | DAN-fkjTP8LrfM64WgSa | DAN-aDZS3u8Kt4hmA3kH |
| 3 | DAN-qromxJXLmIxhJBM3 | DAN-tj0Rz1qQmcM7Hc4m | DAN-iUvQlbh2Kqiu9qDE |
| 4 | DAN-PpbAbAsd99VQWd5d | DAN-g4Kx76oEybT9wpeX | DAN-uw8LezwzrEEdEWXV |

## 검색용 정적 페이지

배포할 때 `data/resources.js`, `data/news.json`, `data/support.js`를 읽어 분류별 목록과 날짜별 뉴스, 지원 종료 일정, 사이트맵, `llms.txt`, RSS를 만듭니다. `news/end-of-support/`에는 모든 제품을 분류별로 싣습니다. 날짜가 있는 버전이 하나라도 있으면 `news/end-of-support/<slug>/`에 제품별 페이지도 만듭니다.

로컬에서 확인할 때는 저장소 루트에서 다음 명령을 실행합니다.

```sh
mkdir -p dist
cp index.html privacy.html about.html 404.html manifest.webmanifest sw.js dist/
cp -R assets data dist/
node scripts/build-pages.mjs dist
python3 -m http.server 8000 --directory dist
```

첫 화면의 분류별 링크나 `http://localhost:8000/events/hackathons/` 등에서 정적 페이지를 확인합니다. 확인을 마치면 서버를 종료합니다. 분류 페이지를 추가할 때는 `scripts/page-list.mjs`에 주소, 분류, 제목과 소개를 적고 `index.html`의 `drawers`에 링크를 추가합니다.

main에 반영하면 시험 통과 후 GitHub Pages 작업이 공개 파일만 배포합니다. 저장소의 Pages 배포 방식은 GitHub Actions로 설정해야 합니다.

마감이 30일 안에 남은 자료만 보기, 지난 방문 뒤 새 자료 표시, 무료 학습의 언어와 난이도 거르기를 지원합니다. 일정은 구글 캘린더나 캘린더 파일(`.ics`)로 넣고, 관심 목록은 링크로 다른 기기에 옮깁니다. 상세의 `정보가 달라요`는 GitHub 이슈 작성 화면을 엽니다.

홈 화면 설치와 공유를 지원합니다. 공유 창에는 카카오톡, 문자 메시지, 링크 복사가 있습니다. 카카오톡은 카카오 SDK로 바로 열며, 키(`assets/share.js`의 `KAKAO_KEY`)는 카카오 개발자 콘솔에 등록한 `https://devbenefit.kr`에서만 동작합니다. SDK를 불러오지 못하면 기기의 공유 화면으로 넘어갑니다. 오프라인에서는 이전에 방문해 저장된 화면과 자료를 보여 줍니다. 배포 시 파일 주소에 커밋 식별자를 넣어 브라우저에 서로 다른 판의 파일이 섞이지 않도록 합니다.
