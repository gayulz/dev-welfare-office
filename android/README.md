# 개발자 혜택서랍 안드로이드 앱

사이트를 Trusted Web Activity로 여는 Bubblewrap 프로젝트다. 사이트 연결 검증이 끝나기 전에는 브라우저 주소창이 표시될 수 있다.

JDK 17과 Android SDK를 준비하고 `JAVA_HOME`, `ANDROID_HOME`, `GRADLE_USER_HOME`을 환경에 설정한 뒤 이 폴더에서 실행한다.

```sh
./gradlew assembleRelease bundleRelease
./gradlew --stop
```

release 결과물은 서명되지 않는다. 배포용 키와 비밀번호는 별도로 관리한다.

Bubblewrap 1.28.1로 생성했다. 다시 생성하면 아래 수정이 사라진다.

- 문을 닫은 저장소 `jcenter()`를 `mavenCentral()`로 바꿨다.
- 쓰지 않는 바로 가기 생성과 알림 위임 서비스를 뺐다.
- 시작 화면의 상태 막대 글자색을 정하는 `res/values/styles.xml`을 더하고, 끝 빗금이 없는 `/dev-welfare-office` 주소도 앱으로 열게 했다.
- `enableSiteSettingsShortcut`은 끄지 않는다. 끄면 androidbrowserhelper 2.8.0이 없는 화면을 켜려다 앱이 시작하자마자 멈춘다.
- `twa-manifest.json`의 `fullScopeUrl`이 앱으로 여는 링크 범위를 정한다. 같은 도메인의 다른 페이지까지 가져가지 않게 `/dev-welfare-office/`로 둔다.

주소창 없이 열리려면 `https://gayulz.github.io/.well-known/assetlinks.json`에 앱 서명 인증서의 SHA-256 지문이 있어야 한다. 이 파일은 `gayulz/gayulz.github.io` 저장소에 있다.
