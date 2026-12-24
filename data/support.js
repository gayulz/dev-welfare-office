// 언어와 DB의 지원 종료 일정. 공식 페이지에서 확인한 값만 싣는다. 고치는 법은 README에 있다.
export const SUPPORT = {
	"checkedAt": "2026-12-24",
	"products": [
		{
			"name": "Java (Eclipse Temurin)",
			"provider": "Eclipse Adoptium",
			"url": "https://adoptium.net/support",
			"basis": "Eclipse Temurin 배포판의 LTS 버전 제공 기간이며, 날짜는 최소 보장 시점입니다.",
			"versions": [
				{
					"name": "8",
					"end": "2032-12",
					"precision": "month",
					"atLeast": true
				},
				{
					"name": "11",
					"end": "2032-01",
					"precision": "month",
					"atLeast": true
				},
				{
					"name": "17",
					"end": "2029-01",
					"precision": "month",
					"atLeast": true
				},
				{
					"name": "21",
					"end": "2031-09",
					"precision": "month",
					"atLeast": true
				},
				{
					"name": "25",
					"end": "2033-09",
					"precision": "month",
					"atLeast": true
				}
			]
		},
		{
			"name": "Spring Boot",
			"provider": "Spring",
			"url": "https://spring.io/projects/spring-boot#support",
			"basis": "상용 지원을 뺀 무상(OSS) 지원 종료일입니다.",
			"versions": [
				{
					"name": "3.4.x",
					"end": "2025-12-31",
					"precision": "day"
				},
				{
					"name": "3.5.x",
					"end": "2026-06-30",
					"precision": "day"
				},
				{
					"name": "4.0.x",
					"end": "2026-12-31",
					"precision": "day"
				},
				{
					"name": "4.1.x",
					"end": "2027-07-31",
					"precision": "day"
				},
				{
					"name": "4.2.x",
					"end": "2027-12-31",
					"precision": "day"
				}
			]
		},
		{
			"name": "Node.js",
			"provider": "Node.js",
			"url": "https://github.com/nodejs/Release",
			"basis": "Node.js Release 작업 그룹 일정의 LTS 버전 지원 종료일(End-of-life)입니다.",
			"versions": [
				{
					"name": "20",
					"end": "2026-04-30",
					"precision": "day"
				},
				{
					"name": "22",
					"end": "2027-04-30",
					"precision": "day"
				},
				{
					"name": "24",
					"end": "2028-04-30",
					"precision": "day"
				},
				{
					"name": "26",
					"end": "2029-04-30",
					"precision": "day"
				}
			]
		},
		{
			"name": "Python",
			"provider": "Python Software Foundation",
			"url": "https://devguide.python.org/versions/",
			"basis": "CPython의 보안 수정까지 끝나는 지원 종료 시점입니다.",
			"versions": [
				{
					"name": "3.10",
					"end": "2026-10-01",
					"precision": "day"
				},
				{
					"name": "3.11",
					"end": "2027-10",
					"precision": "month"
				},
				{
					"name": "3.12",
					"end": "2028-10",
					"precision": "month"
				},
				{
					"name": "3.13",
					"end": "2029-10",
					"precision": "month"
				},
				{
					"name": "3.14",
					"end": "2030-10",
					"precision": "month"
				},
				{
					"name": "3.15",
					"end": "2031-10",
					"precision": "month"
				}
			]
		},
		{
			"name": "PostgreSQL",
			"provider": "PostgreSQL Global Development Group",
			"url": "https://www.postgresql.org/support/versioning/",
			"basis": "주 버전별 최종 릴리스 예정일(지원 종료일)입니다.",
			"versions": [
				{
					"name": "14",
					"end": "2026-11-12",
					"precision": "day"
				},
				{
					"name": "15",
					"end": "2027-11-11",
					"precision": "day"
				},
				{
					"name": "16",
					"end": "2028-11-09",
					"precision": "day"
				},
				{
					"name": "17",
					"end": "2029-11-08",
					"precision": "day"
				},
				{
					"name": "18",
					"end": "2030-11-14",
					"precision": "day"
				},
				{
					"name": "19",
					"end": "2031-11-19",
					"precision": "day"
				}
			]
		}
	]
};
