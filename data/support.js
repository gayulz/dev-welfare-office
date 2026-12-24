// 언어와 실행 환경, 프레임워크, DB, 운영 도구의 지원 종료 일정. 공식 페이지에서 확인한 값만 싣는다. 고치는 법은 README에 있다.
export const SUPPORT = {
	"checkedAt": "2026-12-25",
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
		},
		{
			"name": "MySQL",
			"provider": "Oracle",
			"url": "https://dev.mysql.com/doc/relnotes/mysql/8.0/en/",
			"basis": "MySQL Community Server의 보안 수정 종료 시점입니다. 유료 연장 지원은 제외했습니다. 8.4와 9.7 LTS는 무상판의 종료일이 공지되지 않아 싣지 않았습니다.",
			"versions": [
				{
					"name": "8.0",
					"end": "2026-04",
					"precision": "month"
				}
			]
		},
		{
			"name": "MariaDB",
			"provider": "MariaDB Foundation",
			"url": "https://mariadb.org/about/#maintenance-policy",
			"basis": "MariaDB Server LTS의 무료 바이너리 제공 종료일입니다. 11.8과 12.3은 이후 2년간 소스 코드로 보안 수정을 제공합니다.",
			"versions": [
				{
					"name": "10.6",
					"end": "2026-07-06",
					"precision": "day"
				},
				{
					"name": "10.11",
					"end": "2028-02-16",
					"precision": "day"
				},
				{
					"name": "11.4",
					"end": "2029-05-29",
					"precision": "day"
				},
				{
					"name": "11.8",
					"end": "2028-06-04",
					"precision": "day"
				},
				{
					"name": "12.3",
					"end": "2029-06-12",
					"precision": "day"
				}
			]
		},
		{
			"name": "MongoDB",
			"provider": "MongoDB",
			"url": "https://www.mongodb.com/legal/support-policy/lifecycles#enterprise-advanced",
			"basis": "직접 운영하는 MongoDB Server의 기본 지원 종료일입니다. 유료 구독인 Enterprise Advanced의 지원 정책 표가 기준이며 유료 연장 지원은 제외했습니다.",
			"versions": [
				{
					"name": "7.0",
					"end": "2027-08-31",
					"precision": "day"
				},
				{
					"name": "8.0",
					"end": "2029-10-31",
					"precision": "day"
				},
				{
					"name": "8.2",
					"end": "2026-07-31",
					"precision": "day"
				},
				{
					"name": "8.3",
					"end": "2029-10-31",
					"precision": "day"
				},
				{
					"name": "9.0",
					"end": "2031-10-31",
					"precision": "day"
				}
			]
		},
		{
			"name": "Redis",
			"provider": "Redis",
			"url": "https://redis.io/docs/latest/operate/oss_and_stack/install/version-mgmt/",
			"basis": "Redis Open Source의 보안 업데이트와 주요 오류 수정이 끝나는 날입니다.",
			"versions": [
				{
					"name": "6.2",
					"end": "2027-04-01",
					"precision": "day"
				},
				{
					"name": "7.2",
					"end": "2029-12-01",
					"precision": "day"
				},
				{
					"name": "7.4",
					"end": "2029-12-01",
					"precision": "day"
				},
				{
					"name": "8.0",
					"end": "2026-12-01",
					"precision": "day"
				},
				{
					"name": "8.2",
					"end": "2030-09-01",
					"precision": "day"
				},
				{
					"name": "8.8",
					"end": "2027-01-29",
					"precision": "day"
				}
			]
		},
		{
			"name": "Kubernetes",
			"provider": "Kubernetes",
			"url": "https://kubernetes.io/releases/",
			"basis": "Kubernetes 프로젝트가 각 버전의 보안 패치와 오류 수정을 끝내는 날입니다.",
			"versions": [
				{
					"name": "1.34",
					"end": "2026-10-27",
					"precision": "day"
				},
				{
					"name": "1.35",
					"end": "2027-02-28",
					"precision": "day"
				},
				{
					"name": "1.36",
					"end": "2027-06-28",
					"precision": "day"
				},
				{
					"name": "1.37",
					"end": "2027-10-28",
					"precision": "day"
				},
				{
					"name": "1.38",
					"end": "2028-02-28",
					"precision": "day"
				}
			]
		}
	]
};
