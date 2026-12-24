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

`data/support.js`는 언어와 DB의 지원 종료 일정입니다. 제품마다 `name`, `provider`, 공식 주소 `url`, 끝나는 날의 기준 설명 `basis`, 버전 목록 `versions`를 적습니다. 버전의 `end`는 `precision`이 `day`면 `YYYY-MM-DD`, `month`면 `YYYY-MM`으로 적습니다. 공식 페이지에 달까지만 나오면 `month`를 쓰고 날을 지어내지 않습니다. 최소 보장 시점만 공개한 버전에는 `atLeast: true`를 붙입니다. 공식 페이지와 다시 대조했으면 `checkedAt`을 그 날로 고치고 `node --test`를 실행합니다. 지원 중, 곧 종료(90일 이내), 지원 종료 상태는 보는 날짜로 계산하므로 적지 않습니다.

## 검색용 정적 페이지

배포할 때 `data/resources.js`와 `data/news.json`을 읽어 분류별 목록과 날짜별 뉴스 페이지, 사이트맵, `llms.txt`, RSS를 만듭니다. 로컬에서 확인할 때는 저장소 루트에서 다음 명령을 실행합니다.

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
