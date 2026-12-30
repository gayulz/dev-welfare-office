export const SUPPORT = {
	"products": [
		{
			"slug": "amazon-corretto",
			"kind": "언어",
			"name": "Amazon Corretto",
			"provider": "Amazon Web Services",
			"aliases": ["아마존 코레토", "코레토", "코레또", "Corretto", "자바"],
			"url": "https://aws.amazon.com/corretto/faqs/",
			"basis": "AWS가 비용 없이 보안 업데이트를 제공하는 마지막 시점(End of Life)입니다. LTS 버전의 날짜는 최소 보장 시점입니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "27", "end": "2027-04", "precision": "month" },
				{ "name": "26", "end": "2026-10", "precision": "month" },
				{ "name": "25", "end": "2032-10", "precision": "month", "atLeast": true },
				{ "name": "24", "end": "2025-10", "precision": "month" },
				{ "name": "23", "end": "2025-04", "precision": "month" },
				{ "name": "22", "end": "2024-10-15", "precision": "day" },
				{ "name": "21", "end": "2030-10", "precision": "month", "atLeast": true },
				{ "name": "20", "end": "2023-10-17", "precision": "day" },
				{ "name": "19", "end": "2023-04-19", "precision": "day" },
				{ "name": "17", "end": "2029-10", "precision": "month", "atLeast": true },
				{ "name": "11", "end": "2032-01", "precision": "month", "atLeast": true },
				{ "name": "8", "end": "2030-12", "precision": "month", "atLeast": true }
			]
		},
		{
			"slug": "go",
			"kind": "언어",
			"name": "Go",
			"provider": "The Go Team",
			"aliases": ["고랭", "고 언어", "golang", "Go 언어"],
			"url": "https://go.dev/doc/devel/release#policy",
			"basis": "더 새로운 메이저 릴리스가 두 번 나오면 지원이 끝나므로 최신 두 버전만 지원합니다. 종료일은 날짜로 발표하지 않습니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "1.27", "end": null },
				{ "name": "1.26", "end": null },
				{ "name": "1.25", "end": null, "ended": true },
				{ "name": "1.24", "end": null, "ended": true },
				{ "name": "1.23", "end": null, "ended": true },
				{ "name": "1.22", "end": null, "ended": true },
				{ "name": "1.21", "end": null, "ended": true },
				{ "name": "1.20", "end": null, "ended": true },
				{ "name": "1.19", "end": null, "ended": true },
				{ "name": "1.18", "end": null, "ended": true }
			]
		},
		{
			"slug": "eclipse-temurin",
			"kind": "언어",
			"name": "Java (Eclipse Temurin)",
			"provider": "Eclipse Adoptium",
			"aliases": ["테무린", "이클립스 테무린", "Temurin", "Adoptium", "OpenJDK", "자바"],
			"url": "https://adoptium.net/support",
			"basis": "Eclipse Temurin 바이너리 제공이 끝나는 달(End of Availability)입니다. LTS 버전의 날짜는 최소 보장 시점입니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "27", "end": "2027-03", "precision": "month" },
				{ "name": "26", "end": "2026-09", "precision": "month" },
				{ "name": "25", "end": "2033-09", "precision": "month", "atLeast": true },
				{ "name": "24", "end": "2025-09", "precision": "month" },
				{ "name": "23", "end": "2025-03", "precision": "month" },
				{ "name": "22", "end": "2024-09", "precision": "month" },
				{ "name": "21", "end": "2031-09", "precision": "month", "atLeast": true },
				{ "name": "20", "end": "2023-09", "precision": "month" },
				{ "name": "19", "end": "2023-03", "precision": "month" },
				{ "name": "17", "end": "2029-01", "precision": "month", "atLeast": true },
				{ "name": "11", "end": "2032-01", "precision": "month", "atLeast": true },
				{ "name": "8", "end": "2032-12", "precision": "month", "atLeast": true }
			]
		},
		{
			"slug": "kotlin",
			"kind": "언어",
			"name": "Kotlin",
			"provider": "JetBrains",
			"aliases": ["코틀린", "코틀린 표준 라이브러리", "kotlin-stdlib"],
			"url": "https://kotlinlang.org/docs/releases.html#standard-library-security-support",
			"basis": "날짜는 JVM용 표준 라이브러리의 18개월 보안 지원이 끝나는 날이며 2.4.0부터 적용합니다. 컴파일러 보안 수정은 최신 릴리스에만 적용해 2.3 이하는 지원이 끝났습니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "2.5", "end": "2028-06-02", "precision": "day" },
				{ "name": "2.4", "end": "2027-12-03", "precision": "day" },
				{ "name": "2.3", "end": null, "ended": true },
				{ "name": "2.2", "end": null, "ended": true },
				{ "name": "2.1", "end": null, "ended": true },
				{ "name": "2.0", "end": null, "ended": true },
				{ "name": "1.9", "end": null, "ended": true },
				{ "name": "1.8", "end": null, "ended": true }
			]
		},
		{
			"slug": "dotnet",
			"kind": "언어",
			"name": "Microsoft .NET",
			"provider": "Microsoft",
			"aliases": ["닷넷", "닷넷 코어", ".NET Core", "dotnet", "ASP.NET Core"],
			"url": "https://dotnet.microsoft.com/platform/support/policy/dotnet-core",
			"basis": "Microsoft가 해당 버전의 무료 지원과 패치를 끝내는 날(End of support)입니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "11", "end": "2028-11-14", "precision": "day" },
				{ "name": "10", "end": "2028-11-14", "precision": "day" },
				{ "name": "9", "end": "2026-11-10", "precision": "day" },
				{ "name": "8", "end": "2026-11-10", "precision": "day" },
				{ "name": "7", "end": "2024-05-14", "precision": "day" },
				{ "name": "6", "end": "2024-11-12", "precision": "day" }
			]
		},
		{
			"slug": "nodejs",
			"kind": "언어",
			"name": "Node.js",
			"provider": "Node.js",
			"aliases": ["노드", "노드JS", "nodejs", "node"],
			"url": "https://github.com/nodejs/Release",
			"basis": "Node.js Release 작업 그룹 일정의 지원 종료일(End-of-life)입니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "26", "end": "2029-04-30", "precision": "day" },
				{ "name": "25", "end": "2026-06-01", "precision": "day" },
				{ "name": "24", "end": "2028-04-30", "precision": "day" },
				{ "name": "23", "end": "2025-06-01", "precision": "day" },
				{ "name": "22", "end": "2027-04-30", "precision": "day" },
				{ "name": "21", "end": "2024-06-01", "precision": "day" },
				{ "name": "20", "end": "2026-04-30", "precision": "day" },
				{ "name": "19", "end": "2023-06-01", "precision": "day" },
				{ "name": "18", "end": "2025-04-30", "precision": "day" },
				{ "name": "16", "end": "2023-09-11", "precision": "day" },
				{ "name": "14", "end": "2023-04-30", "precision": "day" }
			]
		},
		{
			"slug": "oracle-jdk",
			"kind": "언어",
			"name": "Oracle JDK",
			"provider": "Oracle",
			"aliases": ["오라클 JDK", "오라클 자바", "Oracle Java", "자바", "oraclejdk"],
			"url": "https://www.oracle.com/java/technologies/javase/jdk-faqs.html",
			"basis": "누구나 상용 환경까지 무료로 쓸 수 있는 업데이트가 끝나는 달이며 유료 구독 지원은 뺐습니다. 비LTS는 다음 버전이 나오면 지원이 끝나고, 8, 11, 17, 21의 OTN 업데이트는 개인 및 개발 용도에만 무료입니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "27", "end": "2027-03", "precision": "month" },
				{ "name": "26", "end": "2026-09", "precision": "month" },
				{ "name": "25", "end": "2028-09", "precision": "month" },
				{ "name": "24", "end": "2025-09", "precision": "month" },
				{ "name": "23", "end": null, "ended": true },
				{ "name": "22", "end": "2024-09", "precision": "month" },
				{ "name": "21", "end": "2026-09", "precision": "month" },
				{ "name": "20", "end": "2023-09", "precision": "month" },
				{ "name": "19", "end": null, "ended": true },
				{ "name": "17", "end": "2024-09", "precision": "month" },
				{ "name": "11", "end": null, "ended": true },
				{ "name": "8", "end": "2019-04", "precision": "month" }
			]
		},
		{
			"slug": "php",
			"kind": "언어",
			"name": "PHP",
			"provider": "The PHP Group",
			"aliases": ["피에이치피", "php", "PHP 언어"],
			"url": "https://www.php.net/supported-versions.php",
			"basis": "보안 수정 지원(Security Support)이 끝나는 날입니다. 이 날까지 치명적인 보안 문제의 수정을 비용 없이 받습니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "8.6", "end": "2030-12-31", "precision": "day" },
				{ "name": "8.5", "end": "2029-12-31", "precision": "day" },
				{ "name": "8.4", "end": "2028-12-31", "precision": "day" },
				{ "name": "8.3", "end": "2027-12-31", "precision": "day" },
				{ "name": "8.2", "end": "2026-12-31", "precision": "day" },
				{ "name": "8.1", "end": "2025-12-31", "precision": "day" },
				{ "name": "8.0", "end": "2023-11-26", "precision": "day" },
				{ "name": "7.4", "end": "2022-11-28", "precision": "day" }
			]
		},
		{
			"slug": "python",
			"kind": "언어",
			"name": "Python",
			"provider": "Python Software Foundation",
			"aliases": ["파이썬", "파이선", "CPython", "python3"],
			"url": "https://devguide.python.org/versions/",
			"basis": "CPython의 보안 수정까지 끝나는 지원 종료 시점입니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "3.15", "end": "2031-10", "precision": "month" },
				{ "name": "3.14", "end": "2030-10", "precision": "month" },
				{ "name": "3.13", "end": "2029-10", "precision": "month" },
				{ "name": "3.12", "end": "2028-10", "precision": "month" },
				{ "name": "3.11", "end": "2027-10", "precision": "month" },
				{ "name": "3.10", "end": "2026-10-01", "precision": "day" },
				{ "name": "3.9", "end": "2025-10-31", "precision": "day" },
				{ "name": "3.8", "end": "2024-10-07", "precision": "day" },
				{ "name": "3.7", "end": "2023-06-27", "precision": "day" }
			]
		},
		{
			"slug": "ruby",
			"kind": "언어",
			"name": "Ruby",
			"provider": "Ruby Core Team",
			"aliases": ["루비", "ruby", "루비 언어"],
			"url": "https://www.ruby-lang.org/en/downloads/branches/",
			"basis": "일반 유지보수 뒤 보안 수정 위주의 유지보수를 거쳐 EOL에 이르며, 그때까지 비용 없이 보안 수정을 받습니다. 4.0과 3.4의 EOL은 아직 정해지지 않았고(TBD) 3.3의 날짜는 예정일입니다.",
			"checkedAt": "2026-12-30",
			"versions": [
				{ "name": "4.1", "end": null },
				{ "name": "4.0", "end": null },
				{ "name": "3.4", "end": null },
				{ "name": "3.3", "end": "2027-03-31", "precision": "day" },
				{ "name": "3.2", "end": "2026-04-01", "precision": "day" },
				{ "name": "3.1", "end": "2025-03-26", "precision": "day" },
				{ "name": "3.0", "end": "2024-04-23", "precision": "day" },
				{ "name": "2.7", "end": "2023-03-31", "precision": "day" }
			]
		},
		{
			"slug": "angular",
			"kind": "프레임워크",
			"name": "Angular",
			"provider": "Google",
			"aliases": ["앵귤러", "angular", "앵귤러 프레임워크"],
			"url": "https://angular.dev/reference/releases",
			"basis": "장기 지원(LTS)이 끝나는 날입니다. 이때까지 중요한 수정과 보안 패치를 비용 없이 받으며, 22와 21은 달까지만 안내되어 있습니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "22", "end": "2028-06", "precision": "month" },
				{ "name": "21", "end": "2027-06", "precision": "month" },
				{ "name": "20", "end": "2026-11-28", "precision": "day" },
				{ "name": "19", "end": "2026-05-19", "precision": "day" },
				{ "name": "18", "end": "2025-11-21", "precision": "day" },
				{ "name": "17", "end": "2025-05-15", "precision": "day" },
				{ "name": "16", "end": "2024-11-08", "precision": "day" },
				{ "name": "15", "end": "2024-05-18", "precision": "day" },
				{ "name": "14", "end": "2023-11-18", "precision": "day" },
				{ "name": "13", "end": "2023-05-04", "precision": "day" }
			]
		},
		{
			"slug": "django",
			"kind": "프레임워크",
			"name": "Django",
			"provider": "Django Software Foundation",
			"aliases": ["장고", "django", "파이썬 장고"],
			"url": "https://www.djangoproject.com/download/#supported-versions",
			"basis": "보안 수정과 데이터 손실 버그 수정이 제공되는 연장 지원(extended support)이 끝나는 시점입니다. 별도 비용 없이 받는 지원이며, 지원 중인 버전은 공식 표에 달까지만 안내되어 있습니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "6.1", "end": "2027-12", "precision": "month" },
				{ "name": "6.0", "end": "2027-04", "precision": "month" },
				{ "name": "5.2", "end": "2028-04", "precision": "month" },
				{ "name": "5.1", "end": "2025-12-03", "precision": "day" },
				{ "name": "5.0", "end": "2025-04-02", "precision": "day" },
				{ "name": "4.2", "end": "2026-04-07", "precision": "day" },
				{ "name": "4.1", "end": "2023-12-01", "precision": "day" },
				{ "name": "4.0", "end": "2023-04-01", "precision": "day" },
				{ "name": "3.2", "end": "2024-04-01", "precision": "day" }
			]
		},
		{
			"slug": "electron",
			"kind": "프레임워크",
			"name": "Electron",
			"provider": "OpenJS Foundation",
			"aliases": ["일렉트론", "일렉트론js", "electron", "Electron.js"],
			"url": "https://releases.electronjs.org/schedule",
			"basis": "최신 안정 메이저 버전 3개를 비용 없이 지원하며, 새 버전이 나오면 가장 오래된 버전의 지원이 끝납니다. 45, 44, 43의 종료일은 바뀔 수 있는 예정일입니다.",
			"checkedAt": "2026-12-25",
			"rolling": true,
			"versions": [
				{ "name": "45", "end": "2027-04-27", "precision": "day" },
				{ "name": "44", "end": "2027-03-02", "precision": "day" },
				{ "name": "43", "end": "2027-01-05", "precision": "day" },
				{ "name": "42", "end": "2026-10-20", "precision": "day" },
				{ "name": "41", "end": "2026-08-24", "precision": "day" },
				{ "name": "40", "end": "2026-07-01", "precision": "day" }
			]
		},
		{
			"slug": "laravel",
			"kind": "프레임워크",
			"name": "Laravel",
			"provider": "Laravel",
			"aliases": ["라라벨", "laravel", "PHP 라라벨"],
			"url": "https://laravel.com/php/docs/releases#support-policy",
			"basis": "공식 지원 정책 표의 보안 수정 종료일(Security Fixes Until)입니다. 주요 버전마다 보안 수정을 2년 동안 비용 없이 제공합니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "13", "end": "2028-03-17", "precision": "day" },
				{ "name": "12", "end": "2027-02-24", "precision": "day" },
				{ "name": "11", "end": "2026-03-12", "precision": "day" },
				{ "name": "10", "end": "2025-02-04", "precision": "day" },
				{ "name": "9", "end": "2024-02-06", "precision": "day" },
				{ "name": "8", "end": "2023-01-24", "precision": "day" }
			]
		},
		{
			"slug": "nextjs",
			"kind": "프레임워크",
			"name": "Next.js",
			"provider": "Vercel",
			"aliases": ["넥스트", "넥스트js", "nextjs", "Next.js"],
			"url": "https://nextjs.org/support-policy",
			"basis": "새 메이저가 나오면 이전 메이저는 Maintenance LTS로 바뀌고, 각 메이저는 첫 출시 후 2년 동안 Maintenance LTS에 머뭅니다. 15는 보안 릴리스가 2027년 1월 31일까지 연장됐고, 16의 종료일은 날짜로 발표되지 않았습니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "16", "end": null },
				{ "name": "15", "end": "2027-01-31", "precision": "day" },
				{ "name": "14", "end": null, "ended": true },
				{ "name": "13", "end": null, "ended": true }
			]
		},
		{
			"slug": "nuxt",
			"kind": "프레임워크",
			"name": "Nuxt",
			"provider": "Nuxt",
			"aliases": ["넉스트", "넉스트js", "nuxt", "Nuxt.js"],
			"url": "https://nuxt.com/docs/community/roadmap",
			"basis": "각 메이저는 다음 메이저가 나온 뒤 최소 6개월 동안 지원하며, 4의 종료일은 5.x 출시 6개월 뒤로만 안내되어 날짜가 없습니다. 날짜는 버그 수정과 보안 패치가 끝나는 날이고 Nuxt 2의 유료 연장 지원(HeroDevs Never-Ending Support)은 넣지 않았습니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "4", "end": null },
				{ "name": "3", "end": "2026-07-31", "precision": "day" },
				{ "name": "2", "end": "2024-06-30", "precision": "day" }
			]
		},
		{
			"slug": "react",
			"kind": "프레임워크",
			"name": "React",
			"provider": "React Team",
			"aliases": ["리액트", "react", "React.js", "리액트js"],
			"url": "https://react.dev/community/versioning-policy",
			"basis": "보안 취약점이 나오면 영향받는 모든 메이저 버전에 수정을 백포트합니다. 버전별 지원 종료일은 발표하지 않습니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "19", "end": null },
				{ "name": "18", "end": null },
				{ "name": "17", "end": null },
				{ "name": "16", "end": null },
				{ "name": "15", "end": null }
			]
		},
		{
			"slug": "rails",
			"kind": "프레임워크",
			"name": "Ruby on Rails",
			"provider": "Rails Core Team",
			"aliases": ["루비 온 레일즈", "레일즈", "rails", "Ruby on Rails", "RoR"],
			"url": "https://rubyonrails.org/maintenance",
			"basis": "마이너 버전은 원칙적으로 첫 출시 후 2년 동안 비용 없이 보안 수정을 받으며, 날짜는 그 지원이 끝나는 날입니다. 6.0은 지원이 끝났다고만 공지되어 날짜가 없습니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "8.1", "end": "2027-10-10", "precision": "day" },
				{ "name": "8.0", "end": "2027-01-31", "precision": "day" },
				{ "name": "7.2", "end": "2026-08-09", "precision": "day" },
				{ "name": "7.1", "end": "2025-10-01", "precision": "day" },
				{ "name": "7.0", "end": "2025-04-01", "precision": "day" },
				{ "name": "6.1", "end": "2024-10-01", "precision": "day" },
				{ "name": "6.0", "end": null, "ended": true }
			]
		},
		{
			"slug": "spring-boot",
			"kind": "프레임워크",
			"name": "Spring Boot",
			"provider": "Spring",
			"aliases": ["스프링 부트", "스프링부트", "springboot"],
			"url": "https://spring.io/projects/spring-boot#support",
			"basis": "상용 지원을 뺀 무상(OSS) 지원 종료일입니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "4.2.x", "end": "2027-12-31", "precision": "day" },
				{ "name": "4.1.x", "end": "2027-07-31", "precision": "day" },
				{ "name": "4.0.x", "end": "2026-12-31", "precision": "day" },
				{ "name": "3.5.x", "end": "2026-06-30", "precision": "day" },
				{ "name": "3.4.x", "end": "2025-12-31", "precision": "day" },
				{ "name": "3.3.x", "end": "2025-06-30", "precision": "day" },
				{ "name": "3.2.x", "end": "2024-12-31", "precision": "day" },
				{ "name": "3.1.x", "end": "2024-06-30", "precision": "day" },
				{ "name": "3.0.x", "end": "2023-12-31", "precision": "day" },
				{ "name": "2.7.x", "end": "2023-06-30", "precision": "day" }
			]
		},
		{
			"slug": "spring-cloud",
			"kind": "프레임워크",
			"name": "Spring Cloud",
			"provider": "VMware Tanzu",
			"aliases": ["스프링 클라우드", "스프링클라우드", "springcloud"],
			"url": "https://spring.io/projects/spring-cloud#support",
			"basis": "무상(OSS) 지원이 끝나는 날입니다. 유료 상용 지원 기간은 뺐습니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "2026.0.x", "end": "2027-12-31", "precision": "day" },
				{ "name": "2025.1.x", "end": "2027-07-31", "precision": "day" },
				{ "name": "2025.0.x", "end": "2026-06-30", "precision": "day" },
				{ "name": "2024.0.x", "end": "2025-12-31", "precision": "day" },
				{ "name": "2023.0.x", "end": "2025-06-30", "precision": "day" },
				{ "name": "2022.0.x", "end": "2024-06-30", "precision": "day" },
				{ "name": "2021.0.x", "end": "2023-06-30", "precision": "day" }
			]
		},
		{
			"slug": "spring-framework",
			"kind": "프레임워크",
			"name": "Spring Framework",
			"provider": "VMware Tanzu",
			"aliases": ["스프링 프레임워크", "스프링프레임워크", "스프링", "springframework"],
			"url": "https://spring.io/projects/spring-framework#support",
			"basis": "무상(OSS) 지원이 끝나는 날입니다. 유료 상용 지원 기간은 뺐습니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "7.1.x", "end": "2027-12-31", "precision": "day" },
				{ "name": "7.0.x", "end": "2027-07-31", "precision": "day" },
				{ "name": "6.2.x", "end": "2026-06-30", "precision": "day" },
				{ "name": "6.1.x", "end": "2025-06-30", "precision": "day" },
				{ "name": "6.0.x", "end": "2024-06-30", "precision": "day" },
				{ "name": "5.3.x", "end": "2024-08-31", "precision": "day" }
			]
		},
		{
			"slug": "spring-security",
			"kind": "프레임워크",
			"name": "Spring Security",
			"provider": "VMware Tanzu",
			"aliases": ["스프링 시큐리티", "스프링시큐리티", "springsecurity"],
			"url": "https://spring.io/projects/spring-security#support",
			"basis": "무상(OSS) 지원이 끝나는 날입니다. 유료 상용 지원 기간은 뺐습니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "7.2.x", "end": "2027-12-31", "precision": "day" },
				{ "name": "7.1.x", "end": "2027-07-31", "precision": "day" },
				{ "name": "7.0.x", "end": "2026-12-31", "precision": "day" },
				{ "name": "6.5.x", "end": "2026-06-30", "precision": "day" },
				{ "name": "6.4.x", "end": "2025-12-31", "precision": "day" },
				{ "name": "6.3.x", "end": "2025-06-30", "precision": "day" },
				{ "name": "6.2.x", "end": "2024-12-31", "precision": "day" },
				{ "name": "6.1.x", "end": "2024-06-30", "precision": "day" },
				{ "name": "6.0.x", "end": "2023-12-31", "precision": "day" },
				{ "name": "5.8.x", "end": "2023-12-31", "precision": "day" },
				{ "name": "5.7.x", "end": "2023-06-30", "precision": "day" }
			]
		},
		{
			"slug": "vue",
			"kind": "프레임워크",
			"name": "Vue",
			"provider": "Vue.js Team",
			"aliases": ["뷰", "뷰js", "vue", "Vue.js"],
			"url": "https://vuejs.org/about/releases.html",
			"basis": "Vue 3은 지금의 최신 메이저 버전이며 종료일을 발표하지 않습니다. Vue 2.7은 2023년 12월 31일에 지원이 끝났고 유료 연장 지원은 넣지 않았습니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "3.5", "end": null },
				{ "name": "2.7", "end": "2023-12-31", "precision": "day" }
			]
		},
		{
			"slug": "elasticsearch",
			"kind": "DB",
			"name": "Elasticsearch",
			"provider": "Elastic",
			"aliases": ["엘라스틱서치", "엘라스틱 서치", "엘라스틱검색", "Elastic Search", "Elastic Stack"],
			"url": "https://www.elastic.co/support/eol",
			"basis": "유료 기술 지원을 제외한 보안 수정은 현재 메이저 버전의 최신 두 마이너 버전과 직전 메이저 버전의 마지막 마이너 버전에 제공됩니다. 9.x는 계열 전체의 최소 보장일이며 8.19는 8.x의 유지보수 종료일을 적용합니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "9.x", "end": "2027-10-15", "precision": "day", "atLeast": true },
				{ "name": "9.6", "end": null },
				{ "name": "9.5", "end": null },
				{ "name": "9.4", "end": null, "ended": true },
				{ "name": "9.3", "end": null, "ended": true },
				{ "name": "9.2", "end": null, "ended": true },
				{ "name": "9.1", "end": null, "ended": true },
				{ "name": "9.0", "end": null, "ended": true },
				{ "name": "8.19", "end": "2027-01-15", "precision": "day" },
				{ "name": "8.18", "end": null, "ended": true },
				{ "name": "8.17", "end": null, "ended": true },
				{ "name": "7.17", "end": "2025-04-15", "precision": "day" }
			]
		},
		{
			"slug": "mariadb",
			"kind": "DB",
			"name": "MariaDB",
			"provider": "MariaDB Foundation",
			"aliases": ["마리아DB", "마리아디비", "mariadb"],
			"url": "https://mariadb.org/about/#maintenance-policy",
			"basis": "MariaDB Server LTS의 무료 바이너리 제공 종료일이며 11.8과 12.3은 이후 2년간 소스 코드로 보안 수정을 제공합니다. 롤링 릴리스는 다음 버전이 나오면 패치를 내지 않으며 현재 버전의 종료 시점은 분기로만 안내합니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "13.1", "end": null },
				{ "name": "13.0", "end": null, "ended": true },
				{ "name": "12.3", "end": "2029-06-12", "precision": "day" },
				{ "name": "12.2", "end": null, "ended": true },
				{ "name": "12.1", "end": null, "ended": true },
				{ "name": "12.0", "end": null, "ended": true },
				{ "name": "11.8", "end": "2028-06-04", "precision": "day" },
				{ "name": "11.7", "end": null, "ended": true },
				{ "name": "11.6", "end": null, "ended": true },
				{ "name": "11.4", "end": "2029-05-29", "precision": "day" },
				{ "name": "10.11", "end": "2028-02-16", "precision": "day" },
				{ "name": "10.6", "end": "2026-07-06", "precision": "day" }
			]
		},
		{
			"slug": "mongodb",
			"kind": "DB",
			"name": "MongoDB",
			"provider": "MongoDB",
			"aliases": ["몽고DB", "몽고디비", "mongodb", "mongo"],
			"url": "https://www.mongodb.com/legal/support-policy/lifecycles#enterprise-advanced",
			"basis": "직접 운영하는 MongoDB Server의 기본 지원 종료일입니다. 유료 구독인 Enterprise Advanced의 지원 정책 표가 기준이며 유료 연장 지원은 제외했습니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "9.0", "end": "2031-10-31", "precision": "day" },
				{ "name": "8.3", "end": "2029-10-31", "precision": "day" },
				{ "name": "8.2", "end": "2026-07-31", "precision": "day" },
				{ "name": "8.0", "end": "2029-10-31", "precision": "day" },
				{ "name": "7.0", "end": "2027-08-31", "precision": "day" },
				{ "name": "6.0", "end": "2025-07-31", "precision": "day" },
				{ "name": "5.0", "end": "2024-10-31", "precision": "day" },
				{ "name": "4.4", "end": "2024-02-29", "precision": "day" },
				{ "name": "4.2", "end": "2023-04-30", "precision": "day" }
			]
		},
		{
			"slug": "mysql",
			"kind": "DB",
			"name": "MySQL",
			"provider": "Oracle",
			"aliases": ["마이SQL", "마이에스큐엘", "mysql"],
			"url": "https://docs.oracle.com/cd/E17952_01/mysql-9.7-en/mysql-releases.html",
			"basis": "MySQL Community Server의 보안 수정이 끝나는 시점이며 Innovation 버전은 다음 Innovation 버전이 나오면 지원이 끝납니다. 8.4와 9.7 LTS는 무상판 종료일이 안내되지 않았고, 5.7은 Oracle 수명 지원 정책의 Extended Support 종료월을 적습니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "26.10", "end": null },
				{ "name": "26.7", "end": null, "ended": true },
				{ "name": "9.7", "end": null },
				{ "name": "9.6", "end": null, "ended": true },
				{ "name": "9.5", "end": null, "ended": true },
				{ "name": "9.4", "end": null, "ended": true },
				{ "name": "9.3", "end": null, "ended": true },
				{ "name": "9.2", "end": null, "ended": true },
				{ "name": "9.1", "end": null, "ended": true },
				{ "name": "8.4", "end": null },
				{ "name": "8.0", "end": "2026-04", "precision": "month" },
				{ "name": "5.7", "end": "2023-10", "precision": "month" }
			]
		},
		{
			"slug": "oracle-database",
			"kind": "DB",
			"name": "Oracle Database",
			"provider": "Oracle",
			"aliases": ["오라클", "오라클 DB", "오라클 데이터베이스", "Oracle DB", "23ai"],
			"url": "https://www.oracle.com/us/assets/lifetime-support-technology-069183.pdf",
			"basis": "추가 비용 없이 받는 기본 지원인 Premier Support가 끝나는 때이며 유료 Extended Support는 뺐습니다. 12.2는 보안 수정을 제공하는 제한적 오류 수정 기간의 마지막 날입니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "26ai", "end": "2031-12", "precision": "month" },
				{ "name": "21c", "end": "2027-07", "precision": "month" },
				{ "name": "19c", "end": "2029-12", "precision": "month" },
				{ "name": "12.2", "end": "2022-03-31", "precision": "day" }
			]
		},
		{
			"slug": "postgresql",
			"kind": "DB",
			"name": "PostgreSQL",
			"provider": "PostgreSQL Global Development Group",
			"aliases": ["포스트그레스", "포스트그레SQL", "postgres", "postgresql", "pg"],
			"url": "https://www.postgresql.org/support/versioning/",
			"basis": "주 버전별 최종 릴리스 예정일(지원 종료일)입니다. 첫 출시 뒤 5년간 지원합니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "19", "end": "2031-11-19", "precision": "day" },
				{ "name": "18", "end": "2030-11-14", "precision": "day" },
				{ "name": "17", "end": "2029-11-08", "precision": "day" },
				{ "name": "16", "end": "2028-11-09", "precision": "day" },
				{ "name": "15", "end": "2027-11-11", "precision": "day" },
				{ "name": "14", "end": "2026-11-12", "precision": "day" },
				{ "name": "13", "end": "2025-11-13", "precision": "day" },
				{ "name": "12", "end": "2024-11-21", "precision": "day" },
				{ "name": "11", "end": "2023-11-09", "precision": "day" }
			]
		},
		{
			"slug": "redis",
			"kind": "DB",
			"name": "Redis",
			"provider": "Redis",
			"aliases": ["레디스", "redis", "Redis OSS"],
			"url": "https://redis.io/docs/latest/operate/oss_and_stack/install/version-mgmt/",
			"basis": "Redis Open Source의 보안 업데이트와 주요 오류 수정이 끝나는 날입니다. 8.10과 8.12는 지원 중이며 종료일이 아직 정해지지 않았습니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "8.12", "end": null },
				{ "name": "8.10", "end": null },
				{ "name": "8.8", "end": "2027-01-29", "precision": "day" },
				{ "name": "8.6", "end": "2026-11-25", "precision": "day" },
				{ "name": "8.4", "end": "2026-08-10", "precision": "day" },
				{ "name": "8.2", "end": "2030-09-01", "precision": "day" },
				{ "name": "8.0", "end": "2026-12-01", "precision": "day" },
				{ "name": "7.4", "end": "2029-12-01", "precision": "day" },
				{ "name": "7.2", "end": "2029-12-01", "precision": "day" },
				{ "name": "7.0", "end": null, "ended": true },
				{ "name": "6.2", "end": "2027-04-01", "precision": "day" },
				{ "name": "6.0", "end": null, "ended": true }
			]
		},
		{
			"slug": "mssqlserver",
			"kind": "DB",
			"name": "SQL Server",
			"provider": "Microsoft",
			"aliases": ["SQL 서버", "엠에스에스큐엘", "MSSQL", "MS SQL Server", "Microsoft SQL Server"],
			"url": "https://learn.microsoft.com/lifecycle/products/?terms=SQL%20Server",
			"basis": "SQL Server의 연장 지원(Extended Support) 종료일입니다. 2016과 2014는 SP3 기준이며 별도 연장 보안 업데이트(ESU)는 제외합니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "2025", "end": "2036-01-06", "precision": "day" },
				{ "name": "2022", "end": "2033-01-11", "precision": "day" },
				{ "name": "2019", "end": "2030-01-08", "precision": "day" },
				{ "name": "2017", "end": "2027-10-12", "precision": "day" },
				{ "name": "2016", "end": "2026-07-14", "precision": "day" },
				{ "name": "2014", "end": "2024-07-09", "precision": "day" }
			]
		},
		{
			"slug": "valkey",
			"kind": "DB",
			"name": "Valkey",
			"provider": "Valkey 프로젝트",
			"aliases": ["발키", "밸키", "Valkey DB", "Valkey Server"],
			"url": "https://valkey.io/topics/releases/#list-of-supported-versions",
			"basis": "Valkey 커뮤니티가 보안 수정을 제공하는 마지막 날입니다. 일반 유지보수가 끝난 뒤에는 실제 악용 가능성이 있다고 판단한 보안 문제만 수정합니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "9.2", "end": "2031-11-19", "precision": "day" },
				{ "name": "9.1", "end": "2031-05-19", "precision": "day" },
				{ "name": "9.0", "end": "2028-10-21", "precision": "day" },
				{ "name": "8.1", "end": "2030-03-31", "precision": "day" },
				{ "name": "8.0", "end": "2027-09-15", "precision": "day" },
				{ "name": "7.2", "end": "2029-04-16", "precision": "day" }
			]
		},
		{
			"slug": "amazon-eks",
			"kind": "도구",
			"name": "Amazon EKS",
			"provider": "Amazon Web Services",
			"aliases": ["EKS", "AWS EKS", "아마존 EKS", "Amazon Elastic Kubernetes Service", "EKS 쿠버네티스"],
			"url": "https://docs.aws.amazon.com/eks/latest/userguide/kubernetes-versions.html",
			"basis": "Kubernetes 버전별 Amazon EKS 표준 지원(standard support)이 끝나는 날입니다. 클러스터 요금이 더 붙는 확장 지원(extended support)은 뺐습니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "1.37", "end": "2027-12-01", "precision": "day" },
				{ "name": "1.36", "end": "2027-08-02", "precision": "day" },
				{ "name": "1.35", "end": "2027-03-27", "precision": "day" },
				{ "name": "1.34", "end": "2026-12-02", "precision": "day" },
				{ "name": "1.33", "end": "2026-07-29", "precision": "day" },
				{ "name": "1.32", "end": "2026-03-23", "precision": "day" }
			]
		},
		{
			"slug": "ansible-core",
			"kind": "도구",
			"name": "ansible-core",
			"provider": "Ansible 프로젝트",
			"aliases": ["앤서블 코어", "앤서블코어", "안시블 코어", "Ansible Core", "Ansible"],
			"url": "https://docs.ansible.com/projects/ansible-core/devel/reference_appendices/release_and_maintenance.html#ansible-core-support-matrix",
			"basis": "ansible-core의 보안 수정 기간까지 포함한 유지보수 종료일입니다. Ansible 커뮤니티 패키지와는 지원 일정이 다릅니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "2.22", "end": "2028-05", "precision": "month" },
				{ "name": "2.21", "end": "2027-11", "precision": "month" },
				{ "name": "2.20", "end": "2027-05", "precision": "month" },
				{ "name": "2.19", "end": "2026-11", "precision": "month" },
				{ "name": "2.18", "end": "2026-05", "precision": "month" },
				{ "name": "2.17", "end": "2025-11", "precision": "month" },
				{ "name": "2.16", "end": "2025-07", "precision": "month" },
				{ "name": "2.15", "end": "2024-11", "precision": "month" },
				{ "name": "2.14", "end": "2024-05-20", "precision": "day" },
				{ "name": "2.13", "end": "2023-11-06", "precision": "day" },
				{ "name": "2.12", "end": "2023-05-22", "precision": "day" }
			]
		},
		{
			"slug": "apache-kafka",
			"kind": "도구",
			"name": "Apache Kafka",
			"provider": "Apache Software Foundation",
			"aliases": ["카프카", "아파치 카프카", "kafka", "Apache Kafka"],
			"url": "https://kafka.apache.org/community/downloads/",
			"basis": "최근 3개 릴리스에만 필요에 따라 버그 수정 릴리스를 냅니다. 새 릴리스가 나오면 가장 오래된 것의 지원이 끝나며, 종료일은 날짜로 발표하지 않습니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "4.4", "end": null },
				{ "name": "4.3", "end": null },
				{ "name": "4.2", "end": null },
				{ "name": "4.1", "end": null, "ended": true },
				{ "name": "4.0", "end": null, "ended": true },
				{ "name": "3.9", "end": null, "ended": true },
				{ "name": "3.8", "end": null, "ended": true },
				{ "name": "3.7", "end": null, "ended": true },
				{ "name": "3.6", "end": null, "ended": true },
				{ "name": "3.5", "end": null, "ended": true },
				{ "name": "3.4", "end": null, "ended": true },
				{ "name": "3.3", "end": null, "ended": true }
			]
		},
		{
			"slug": "tomcat",
			"kind": "도구",
			"name": "Apache Tomcat",
			"provider": "Apache Software Foundation",
			"aliases": ["톰캣", "아파치 톰캣", "Tomcat", "apache-tomcat"],
			"url": "https://tomcat.apache.org/whichversion.html",
			"basis": "Apache Tomcat 프로젝트가 해당 버전의 지원을 끝내는 날(EOS, EOL)입니다. 11.0과 10.1은 지원 중이며 종료일을 아직 발표하지 않았습니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "11.0", "end": null },
				{ "name": "10.1", "end": null },
				{ "name": "9.0", "end": "2027-03-31", "precision": "day" },
				{ "name": "8.5", "end": "2024-03-31", "precision": "day" }
			]
		},
		{
			"slug": "docker-engine",
			"kind": "도구",
			"name": "Docker Engine",
			"provider": "Moby Project",
			"aliases": ["도커", "도커 엔진", "docker", "Docker Engine"],
			"url": "https://github.com/moby/moby/blob/master/project/BRANCHES-AND-TAGS.md",
			"basis": "공식 브랜치 표에서 Maintained인 브랜치만 보안 권고 대상이며, 날짜는 표에 적힌 유지보수 종료 예정일입니다. 25.0은 Docker, Inc.가 아니라 Amazon과 Mirantis가 배포합니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "29", "end": null },
				{ "name": "28", "end": null, "ended": true },
				{ "name": "27", "end": null, "ended": true },
				{ "name": "26.1", "end": null, "ended": true },
				{ "name": "26.0", "end": null, "ended": true },
				{ "name": "25.0", "end": "2027-03-24", "precision": "day" },
				{ "name": "24.0", "end": null, "ended": true },
				{ "name": "23.0", "end": "2025-05-19", "precision": "day" },
				{ "name": "20.10", "end": null, "ended": true }
			]
		},
		{
			"slug": "gitlab",
			"kind": "도구",
			"name": "GitLab",
			"provider": "GitLab",
			"aliases": ["깃랩", "깃 랩", "GitLab CE", "GitLab Community Edition"],
			"url": "https://docs.gitlab.com/policy/maintenance/#maintained-versions",
			"basis": "자체 설치형 GitLab은 현재 안정 버전과 직전 두 월간 릴리스에 보안 수정을 제공합니다. 버전별 종료일은 공지하지 않으며 예외적으로 더 오래된 버전도 수정할 수 있습니다.",
			"checkedAt": "2026-12-25",
			"rolling": true,
			"versions": [
				{ "name": "19.7", "end": null },
				{ "name": "19.6", "end": null },
				{ "name": "19.5", "end": null },
				{ "name": "19.4", "end": null, "ended": true },
				{ "name": "19.3", "end": null, "ended": true },
				{ "name": "19.2", "end": null, "ended": true }
			]
		},
		{
			"slug": "gradle",
			"kind": "도구",
			"name": "Gradle",
			"provider": "Gradle",
			"aliases": ["그래들", "gradle", "Gradle 빌드"],
			"url": "https://gradle.org/releases/",
			"basis": "현재 메이저의 최신 마이너와 바로 이전 메이저의 최신 마이너만 수정이 나오며, 이전 메이저는 중요 버그와 보안 수정만 받습니다. 종료일은 날짜로 발표하지 않고 유료 보안 구독은 넣지 않았습니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "9", "end": null },
				{ "name": "8", "end": null },
				{ "name": "7", "end": null, "ended": true },
				{ "name": "6", "end": null, "ended": true }
			]
		},
		{
			"slug": "grafana",
			"kind": "도구",
			"name": "Grafana",
			"provider": "Grafana Labs",
			"aliases": ["그라파나", "그라파나 OSS", "Grafana OSS", "Grafana Server"],
			"url": "https://grafana.com/docs/grafana/latest/upgrade-guide/when-to-upgrade/#what-to-know-about-version-support",
			"basis": "자체 설치형 Grafana OSS는 각 마이너 버전에 9개월간 보안 패치를 제공합니다. 메이저 버전의 마지막 마이너 버전은 15개월간 지원합니다.",
			"checkedAt": "2026-12-25",
			"rolling": true,
			"versions": [
				{ "name": "13.4", "end": null },
				{ "name": "13.3", "end": "2027-07-20", "precision": "day" },
				{ "name": "13.2", "end": "2027-05-18", "precision": "day" },
				{ "name": "13.1", "end": "2027-03-20", "precision": "day" },
				{ "name": "13.0", "end": "2027-01-09", "precision": "day" },
				{ "name": "12.4", "end": "2027-05-24", "precision": "day" },
				{ "name": "12.3", "end": "2026-08-19", "precision": "day" },
				{ "name": "12.2", "end": "2026-06-23", "precision": "day" },
				{ "name": "11.6", "end": "2026-06-25", "precision": "day" }
			]
		},
		{
			"slug": "istio",
			"kind": "도구",
			"name": "Istio",
			"provider": "Istio 프로젝트",
			"aliases": ["이스티오", "이스티오 서비스 메시", "Istio Service Mesh", "Istio Mesh"],
			"url": "https://istio.io/latest/docs/releases/supported-releases/#support-status-of-istio-releases",
			"basis": "Istio 커뮤니티가 보안 패치와 버그 수정을 제공하는 마지막 날입니다. 1.32와 1.31은 예상 종료 월이며 외부 업체의 연장 지원은 제외합니다.",
			"checkedAt": "2026-12-25",
			"rolling": true,
			"versions": [
				{ "name": "1.32", "end": "2027-06", "precision": "month" },
				{ "name": "1.31", "end": "2027-03", "precision": "month" },
				{ "name": "1.30", "end": "2026-12-17", "precision": "day" },
				{ "name": "1.29", "end": "2026-10-15", "precision": "day" },
				{ "name": "1.28", "end": "2026-07-01", "precision": "day" }
			]
		},
		{
			"slug": "jenkins",
			"kind": "도구",
			"name": "Jenkins",
			"provider": "Jenkins Project",
			"aliases": ["젠킨스", "젠킨스 LTS", "jenkins", "Jenkins LTS"],
			"url": "https://www.jenkins.io/download/lts/",
			"basis": "12주마다 새 LTS 기준선을 정하며, 새 라인이 시작되면 이전 라인의 패치 릴리스 주기는 끝납니다. 종료일은 날짜로 발표하지 않고 주간 릴리스는 표에 넣지 않았습니다.",
			"checkedAt": "2026-12-25",
			"rolling": true,
			"versions": [
				{ "name": "2.580", "end": null },
				{ "name": "2.568", "end": null, "ended": true },
				{ "name": "2.555", "end": null, "ended": true },
				{ "name": "2.541", "end": null, "ended": true }
			]
		},
		{
			"slug": "kubernetes",
			"kind": "도구",
			"name": "Kubernetes",
			"provider": "Kubernetes",
			"aliases": ["쿠버네티스", "k8s", "kubernetes"],
			"url": "https://kubernetes.io/releases/patch-releases/",
			"basis": "Kubernetes 프로젝트가 각 버전의 보안 패치와 오류 수정을 끝내는 날입니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "1.38", "end": "2028-02-28", "precision": "day" },
				{ "name": "1.37", "end": "2027-10-28", "precision": "day" },
				{ "name": "1.36", "end": "2027-06-28", "precision": "day" },
				{ "name": "1.35", "end": "2027-02-28", "precision": "day" },
				{ "name": "1.34", "end": "2026-10-27", "precision": "day" },
				{ "name": "1.33", "end": "2026-06-28", "precision": "day" },
				{ "name": "1.32", "end": "2026-02-28", "precision": "day" },
				{ "name": "1.31", "end": "2025-11-11", "precision": "day" },
				{ "name": "1.30", "end": "2025-07-15", "precision": "day" },
				{ "name": "1.29", "end": "2025-02-28", "precision": "day" },
				{ "name": "1.28", "end": "2024-10-22", "precision": "day" },
				{ "name": "1.27", "end": "2024-07-16", "precision": "day" }
			]
		},
		{
			"slug": "nginx",
			"kind": "도구",
			"name": "nginx",
			"provider": "F5",
			"aliases": ["엔진엑스", "엔진x", "nginx"],
			"url": "https://nginx.org/en/download.html",
			"basis": "매년 4월쯤 mainline이 새 stable이 되고 이전 stable은 종료되며, mainline은 다음 홀수 버전으로 넘어갑니다. 종료일은 날짜로 발표하지 않습니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "1.31", "end": null },
				{ "name": "1.30", "end": null },
				{ "name": "1.29", "end": null, "ended": true },
				{ "name": "1.28", "end": null, "ended": true },
				{ "name": "1.27", "end": null, "ended": true },
				{ "name": "1.26", "end": null, "ended": true },
				{ "name": "1.25", "end": null, "ended": true },
				{ "name": "1.24", "end": null, "ended": true },
				{ "name": "1.23", "end": null, "ended": true },
				{ "name": "1.22", "end": null, "ended": true }
			]
		},
		{
			"slug": "openssl",
			"kind": "도구",
			"name": "OpenSSL",
			"provider": "OpenSSL 프로젝트",
			"aliases": ["오픈SSL", "오픈 에스에스엘", "오픈에스에스엘", "Open SSL", "OpenSSL Library"],
			"url": "https://openssl-library.org/roadmap/#release-plan",
			"basis": "OpenSSL 프로젝트가 공개 보안 수정을 제공하는 마지막 날입니다. 유료 연장 지원(Extended LTS)은 제외합니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "4.1", "end": "2027-11-23", "precision": "day" },
				{ "name": "4.0", "end": "2027-05-14", "precision": "day" },
				{ "name": "3.6", "end": "2026-11-01", "precision": "day" },
				{ "name": "3.5", "end": "2030-04-08", "precision": "day" },
				{ "name": "3.4", "end": "2026-10-22", "precision": "day" },
				{ "name": "3.3", "end": "2026-04-09", "precision": "day" },
				{ "name": "3.2", "end": "2025-11-23", "precision": "day" },
				{ "name": "3.1", "end": "2025-03-14", "precision": "day" },
				{ "name": "3.0", "end": "2026-09-07", "precision": "day" },
				{ "name": "1.1.1", "end": "2023-09-11", "precision": "day" }
			]
		},
		{
			"slug": "rabbitmq",
			"kind": "도구",
			"name": "RabbitMQ",
			"provider": "RabbitMQ 프로젝트",
			"aliases": ["래빗엠큐", "래빗 MQ", "레빗엠큐", "Rabbit MQ", "RabbitMQ Server"],
			"url": "https://www.rabbitmq.com/release-information",
			"basis": "RabbitMQ 커뮤니티가 무료로 보안 수정과 버그 수정을 제공하는 마지막 날입니다. 유료 상용 지원 기간은 제외합니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "4.4", "end": "2027-07-31", "precision": "day" },
				{ "name": "4.3", "end": "2027-01-31", "precision": "day" },
				{ "name": "4.2", "end": "2026-07-31", "precision": "day" },
				{ "name": "4.1", "end": "2026-01-31", "precision": "day" },
				{ "name": "4.0", "end": "2025-04-30", "precision": "day" },
				{ "name": "3.13", "end": "2024-09-30", "precision": "day" },
				{ "name": "3.12", "end": "2024-02-29", "precision": "day" },
				{ "name": "3.11", "end": "2023-12-31", "precision": "day" },
				{ "name": "3.10", "end": "2023-07-31", "precision": "day" },
				{ "name": "3.9", "end": "2023-01-31", "precision": "day" }
			]
		},
		{
			"slug": "almalinux",
			"kind": "운영체제",
			"name": "AlmaLinux OS",
			"provider": "AlmaLinux OS Foundation",
			"aliases": ["알마 리눅스", "알마리눅스", "almalinux", "alma linux"],
			"url": "https://wiki.almalinux.org/release-notes/",
			"basis": "보안 지원(security support)이 끝나는 날입니다. 마이너 버전은 다음 버전이 나오면 지원이 끝나므로 최신 마이너 버전을 써야 합니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "10", "end": "2035-05-31", "precision": "day" },
				{ "name": "9", "end": "2032-05-31", "precision": "day" },
				{ "name": "8", "end": "2029-05-31", "precision": "day" }
			]
		},
		{
			"slug": "alpine-linux",
			"kind": "운영체제",
			"name": "Alpine Linux",
			"provider": "Alpine Linux 프로젝트",
			"aliases": ["알파인 리눅스", "알파인리눅스", "알파인", "Alpine", "AlpineLinux"],
			"url": "https://alpinelinux.org/releases/",
			"basis": "Alpine Linux의 기본 저장소(main)에서 정기 보안 수정을 제공하는 마지막 날입니다. 이후에도 패치가 있으면 요청에 따라 보안 수정을 제공할 수 있습니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "3.25", "end": "2028-11-01", "precision": "day" },
				{ "name": "3.24", "end": "2028-06-01", "precision": "day" },
				{ "name": "3.23", "end": "2027-11-01", "precision": "day" },
				{ "name": "3.22", "end": "2027-05-01", "precision": "day" },
				{ "name": "3.21", "end": "2026-11-01", "precision": "day" },
				{ "name": "3.20", "end": "2026-04-01", "precision": "day" },
				{ "name": "3.19", "end": "2025-11-01", "precision": "day" },
				{ "name": "3.18", "end": "2025-05-09", "precision": "day" },
				{ "name": "3.17", "end": "2024-11-22", "precision": "day" },
				{ "name": "3.16", "end": "2024-05-23", "precision": "day" },
				{ "name": "3.15", "end": "2023-11-01", "precision": "day" },
				{ "name": "3.14", "end": "2023-05-01", "precision": "day" }
			]
		},
		{
			"slug": "amazon-linux",
			"kind": "운영체제",
			"name": "Amazon Linux",
			"provider": "Amazon Web Services",
			"aliases": ["아마존 리눅스", "아마존리눅스", "amazon linux", "AL2023", "AL2"],
			"url": "https://docs.aws.amazon.com/linux/al2023/ug/release-cadence.html",
			"basis": "AWS가 공지한 지원 종료일입니다. AL2023은 표준 지원이 2027년 6월 30일에 끝난 뒤 유지보수 단계에서 2029년 6월 30일까지 보안 수정을 받고, 2018.03 이하는 Amazon Linux AMI(Amazon Linux 1) 버전이라 2023년 12월 31일에 함께 끝났습니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "2023", "end": "2029-06-30", "precision": "day" },
				{ "name": "2", "end": "2026-06-30", "precision": "day" },
				{ "name": "2018.03", "end": "2023-12-31", "precision": "day" },
				{ "name": "2017.09", "end": "2023-12-31", "precision": "day" },
				{ "name": "2017.03", "end": "2023-12-31", "precision": "day" },
				{ "name": "2016.09", "end": "2023-12-31", "precision": "day" },
				{ "name": "2016.03", "end": "2023-12-31", "precision": "day" },
				{ "name": "2015.09", "end": "2023-12-31", "precision": "day" },
				{ "name": "2015.03", "end": "2023-12-31", "precision": "day" },
				{ "name": "2014.09", "end": "2023-12-31", "precision": "day" },
				{ "name": "2014.03", "end": "2023-12-31", "precision": "day" },
				{ "name": "2013.09", "end": "2023-12-31", "precision": "day" }
			]
		},
		{
			"slug": "centos",
			"kind": "운영체제",
			"name": "CentOS Linux",
			"provider": "CentOS Project",
			"aliases": ["센토스", "centos", "CentOS Linux", "센트OS", "센토스 리눅스"],
			"url": "https://www.centos.org/cl-vs-cs/",
			"basis": "CentOS Linux의 지원이 끝난(EOL) 날입니다. 이날 뒤로는 보안 수정이 나오지 않습니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "8", "end": "2021-12-31", "precision": "day" },
				{ "name": "7", "end": "2024-06-30", "precision": "day" }
			]
		},
		{
			"slug": "centos-stream",
			"kind": "운영체제",
			"name": "CentOS Stream",
			"provider": "CentOS Project",
			"aliases": ["센토스 스트림", "centos stream", "센트OS 스트림", "CentOS-Stream"],
			"url": "https://www.centos.org/cl-vs-cs/",
			"basis": "CentOS Stream의 지원이 끝나는 날입니다. 같은 번호 RHEL의 전체 지원(Full Support) 단계가 끝나는 때에 맞춥니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "10", "end": "2030-05-31", "precision": "day" },
				{ "name": "9", "end": "2027-05-31", "precision": "day" },
				{ "name": "8", "end": "2024-05-31", "precision": "day" }
			]
		},
		{
			"slug": "debian",
			"kind": "운영체제",
			"name": "Debian",
			"provider": "Debian Project",
			"aliases": ["데비안", "debian", "데비안 리눅스", "Debian Linux"],
			"url": "https://www.debian.org/releases/",
			"basis": "누구나 무료로 받는 LTS(장기 지원)가 끝나는 날입니다. 그 뒤의 ELTS는 제3자의 유료 연장 지원이라 뺐습니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "13", "end": "2030-06-30", "precision": "day" },
				{ "name": "12", "end": "2028-06-30", "precision": "day" },
				{ "name": "11", "end": "2026-08-31", "precision": "day" },
				{ "name": "10", "end": "2024-06-30", "precision": "day" }
			]
		},
		{
			"slug": "rhel",
			"kind": "운영체제",
			"name": "Red Hat Enterprise Linux",
			"provider": "Red Hat",
			"aliases": ["RHEL", "레드햇", "레드햇 리눅스", "레드햇 엔터프라이즈 리눅스", "Red Hat Linux"],
			"url": "https://access.redhat.com/product-life-cycles?product=Red%20Hat%20Enterprise%20Linux",
			"basis": "구독에 포함된 기본 지원인 Maintenance Support(RHEL 7은 Maintenance Support 2)가 끝나는 날입니다. 추가 비용이 드는 연장 지원(ELS, ELCP)은 뺐습니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "10", "end": "2035-05-31", "precision": "day" },
				{ "name": "9", "end": "2032-05-31", "precision": "day" },
				{ "name": "8", "end": "2029-05-31", "precision": "day" },
				{ "name": "7", "end": "2024-06-30", "precision": "day" }
			]
		},
		{
			"slug": "rocky-linux",
			"kind": "운영체제",
			"name": "Rocky Linux",
			"provider": "Rocky Enterprise Software Foundation",
			"aliases": ["록키 리눅스", "록키리눅스", "로키 리눅스", "rocky linux", "rockylinux"],
			"url": "https://docs.rockylinux.org/releases/",
			"basis": "보안 지원까지 모두 끝나는 End of Life 날입니다. 최신 마이너 버전으로 올려야 수정을 받을 수 있습니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "10", "end": "2035-05-31", "precision": "day" },
				{ "name": "9", "end": "2032-05-31", "precision": "day" },
				{ "name": "8", "end": "2029-05-31", "precision": "day" }
			]
		},
		{
			"slug": "ubuntu",
			"kind": "운영체제",
			"name": "Ubuntu",
			"provider": "Canonical",
			"aliases": ["우분투", "ubuntu", "우분투 LTS", "Ubuntu LTS"],
			"url": "https://ubuntu.com/about/release-cycle",
			"basis": "Ubuntu의 표준 보안 유지보수가 끝나는 시점입니다. Ubuntu Pro 구독의 확장 보안 유지보수(ESM)는 연장 지원이라 뺐으며, 개인은 Ubuntu Pro를 컴퓨터 5대까지 무료로 쓸 수 있습니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "26.10", "end": "2027-07", "precision": "month" },
				{ "name": "26.04", "end": "2031-05", "precision": "month" },
				{ "name": "25.10", "end": "2026-07-09", "precision": "day" },
				{ "name": "25.04", "end": "2026-01-15", "precision": "day" },
				{ "name": "24.10", "end": "2025-07-10", "precision": "day" },
				{ "name": "24.04", "end": "2029-05-31", "precision": "day" },
				{ "name": "23.10", "end": "2024-07-11", "precision": "day" },
				{ "name": "23.04", "end": "2024-01-25", "precision": "day" },
				{ "name": "22.10", "end": "2023-07-20", "precision": "day" },
				{ "name": "22.04", "end": "2027-05", "precision": "month" },
				{ "name": "20.04", "end": "2025-05-29", "precision": "day" },
				{ "name": "18.04", "end": "2023-05-31", "precision": "day" }
			]
		},
		{
			"slug": "windows-server",
			"kind": "운영체제",
			"name": "Windows Server",
			"provider": "Microsoft",
			"aliases": ["윈도우 서버", "윈도 서버", "윈도우서버", "Windows Server", "MS Windows Server"],
			"url": "https://learn.microsoft.com/en-us/windows/release-health/windows-server-release-info",
			"basis": "Windows Server의 연장 지원(Extended Support) 종료일이며, 23H2는 연간 채널(AC)의 보안 업데이트 종료일입니다. 별도 연장 보안 업데이트(ESU)는 제외합니다.",
			"checkedAt": "2026-12-25",
			"versions": [
				{ "name": "2025", "end": "2034-11-14", "precision": "day" },
				{ "name": "23H2 (AC)", "end": "2026-05-12", "precision": "day" },
				{ "name": "2022", "end": "2031-10-14", "precision": "day" },
				{ "name": "2019", "end": "2029-01-09", "precision": "day" },
				{ "name": "2016", "end": "2027-01-12", "precision": "day" },
				{ "name": "2012 R2", "end": "2023-10-10", "precision": "day" },
				{ "name": "2012", "end": "2023-10-10", "precision": "day" }
			]
		}
	]
};
