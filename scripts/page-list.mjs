// 검색에 보여 줄 정적 페이지 표. 주소와 제목은 여기 한 곳에만 둔다.
// 자료마다 한 쪽씩 만들지 않는다. 내용이 짧고 비슷한 쪽이 많으면 사이트 전체의 평가가 떨어진다.
// title의 {year}는 그 페이지에 실린 일정 중 가장 많은 해로 바뀐다. 일정이 없으면 뺀다.
export const SITE = 'https://devbenefit.kr/';
export const SITE_NAME = '개발자 혜택서랍';

export const pages = [
	{
		path: 'benefits/', tab: 'benefits', name: '복지 지원',
		heading: '개발자 지원금과 국비지원',
		title: '개발자 지원금과 국비지원 교육 모음',
		about: '개발자와 개발자 준비생이 받을 수 있는 정부 지원금과 국비지원 교육을 공식 페이지에서 확인해 모았습니다.'
	},
	{
		path: 'benefits/employed/', tab: 'benefits', sub: '국비 재직자', name: '재직자 국비지원',
		heading: '재직자가 받을 수 있는 개발 국비지원',
		title: '재직자 국비지원 개발 교육과 신청 조건',
		about: '회사에 다니면서 들을 수 있는 개발 분야 국비지원 교육을 지원 대상, 본인 부담, 유의할 점과 함께 정리했습니다.'
	},
	{
		path: 'benefits/job-seekers/', tab: 'benefits', sub: '국비 구직자', name: '구직자 국비지원',
		heading: '구직자를 위한 개발 국비지원 과정',
		title: '구직자 국비지원 개발 과정과 부트캠프 모집 일정',
		about: '취업을 준비하는 사람이 들을 수 있는 국비지원 개발 과정과 부트캠프를 지원 대상, 비용, 모집 기간과 함께 정리했습니다.'
	},
	{
		path: 'benefits/dev-tools/', tab: 'benefits', sub: '무료 개발 도구', name: '무료 개발 도구',
		heading: '개발자가 무료로 쓸 수 있는 개발 도구',
		title: '무료 개발 도구 모음과 사용 조건',
		about: '개발 환경, IDE, 클라우드 서비스, AI 도구의 무료 이용 조건과 사용 한도를 정리했습니다.'
	},
	{
		path: 'benefits/open-source/', tab: 'benefits', sub: '오픈소스 참여', name: '오픈소스 참여',
		heading: '멘토와 함께하는 오픈소스 참여 프로그램',
		title: '오픈소스 멘토링 프로그램과 참여 조건',
		about: '멘토의 도움을 받아 오픈소스에 기여하는 프로그램을 모았습니다. 참여 자격과 확인된 모집 일정을 정리했습니다.'
	},
	{
		path: 'benefits/contracts/', tab: 'benefits', sub: '계약과 임금', name: '계약과 임금',
		heading: '개발자를 위한 계약서와 임금 자료',
		title: 'SW 표준계약서, 기술자 평균임금, 프리랜서 상담',
		about: 'SW 표준계약서와 표준 근로계약서를 찾아볼 수 있습니다. SW 사업의 인건비 산정에 쓰는 평균임금 자료와 서울시 프리랜서 상담도 담았습니다.'
	},
	{
		path: 'events/', tab: 'events', name: '행사와 대회',
		heading: '개발자 행사와 대회 일정',
		title: '{year} 개발자 행사 일정: 컨퍼런스, 해커톤, 공모전',
		about: '개발자가 참가할 수 있는 컨퍼런스와 해커톤, 공모전 일정을 모았습니다. 끝난 행사는 날짜를 보고 자동으로 뺍니다.'
	},
	{
		path: 'events/conferences/', tab: 'events', sub: '컨퍼런스', name: '컨퍼런스',
		heading: '개발자 컨퍼런스 일정',
		title: '{year} 개발자 컨퍼런스 일정 모음',
		about: '국내외 개발자 컨퍼런스의 날짜와 장소, 참가 비용을 공식 페이지에서 확인해 날짜 순서로 모았습니다.'
	},
	{
		path: 'events/hackathons/', tab: 'events', sub: '해커톤', name: '해커톤',
		heading: '해커톤 일정 모음',
		title: '{year} 해커톤 일정 모음과 신청 마감일',
		about: '개발자가 참가할 수 있는 해커톤을 신청 마감이 가까운 순서로 모았습니다. 신청이 끝난 대회는 다음 날 뺍니다.'
	},
	{
		path: 'events/contests/', tab: 'events', sub: '공모전', name: '공모전',
		heading: '개발자 공모전 모음',
		title: '{year} 개발자 공모전 모음과 접수 마감일',
		about: '개발자가 참가할 수 있는 공모전을 접수 마감이 가까운 순서로 모았습니다. 접수가 끝난 공모전은 다음 날 뺍니다.'
	},
	{
		path: 'learning/', tab: 'learning', name: '무료 학습',
		heading: '개발자 무료 강의와 책',
		title: '개발자 무료 강의, 학습 사이트, 체험형 학습, 무료 책 모음',
		about: '무료로 공개됐거나 일부를 무료로 볼 수 있는 대학 강의와 학습 사이트, 체험형 학습 사이트, 책을 분야와 난이도, 언어와 함께 모았습니다.'
	},
	{
		path: 'learning/university/', tab: 'learning', sub: '대학 강의', name: '대학 강의',
		heading: '무료로 듣는 대학 컴퓨터공학 강의',
		title: '무료 대학 컴퓨터공학 강의 모음',
		about: '대학이 무료로 공개한 컴퓨터공학과 프로그래밍 강의를 분야와 난이도, 강의 언어와 함께 모았습니다.'
	},
	{
		path: 'learning/sites/', tab: 'learning', sub: '학습 사이트', name: '학습 사이트',
		heading: '무료 코딩 강의 사이트',
		title: '무료 코딩 강의 사이트 모음',
		about: '코딩을 무료로 배우거나 일부를 무료로 볼 수 있는 강의 사이트와 실습 사이트를 분야와 난이도, 언어와 함께 모았습니다.'
	},
	{
		path: 'learning/interactive/', tab: 'learning', sub: '체험형 학습', name: '체험형 학습',
		heading: '눈으로 보고 움직이며 배우는 개발 학습 사이트',
		title: '알고리즘, 네트워크, Git을 움직이며 배우는 체험형 학습 사이트',
		about: '화면을 움직이거나 조작하며 개발 지식의 원리를 이해하는 무료 사이트를 분야와 난이도, 언어와 함께 모았습니다.'
	},
	{
		path: 'learning/books/', tab: 'learning', sub: 'PDF와 전자책', name: '무료 책과 PDF',
		heading: '무료 프로그래밍 책과 PDF',
		title: '무료 프로그래밍 책과 PDF 모음',
		about: '저자나 출판사가 무료로 공개한 프로그래밍 책과 PDF를 분야와 난이도, 언어와 함께 모았습니다.'
	},
	{
		path: 'certificates/', tab: 'certificates', name: '자격증',
		heading: '개발자 자격증 시험 일정',
		title: '{year} 개발자 IT 자격증 시험 일정과 응시료',
		about: '개발자가 많이 준비하는 IT 자격증의 접수 기간과 시험일, 응시료를 시행 기관 공고에서 확인해 모았습니다.'
	},
	{
		path: 'certificates/national/', tab: 'certificates', sub: '국가기술', name: '국가기술자격',
		heading: '정보처리기사 등 국가기술자격 일정',
		title: '{year} 정보처리기사, 정보보안기사 등 국가기술자격 일정',
		about: '정보처리기사와 정보보안기사, 빅데이터분석기사 등 IT 국가기술자격의 회차별 접수 기간과 시험일, 응시료를 정리했습니다.'
	},
	{
		path: 'certificates/accredited/', tab: 'certificates', sub: '국가공인', name: '국가공인 자격증',
		heading: 'SQLD, ADsP 등 국가공인 IT 자격증',
		title: 'SQLD, ADsP, 리눅스마스터 등 국가공인 자격증 응시료와 일정',
		about: 'SQLD와 ADsP, 리눅스마스터 등 국가공인 IT 자격증의 응시 조건과 응시료, 발표된 접수 일정을 정리했습니다.'
	},
	{
		path: 'certificates/global/', tab: 'certificates', sub: '해외', name: '해외 자격증',
		heading: 'AWS, 쿠버네티스 등 해외 IT 자격증',
		title: 'AWS, Azure, 쿠버네티스 자격증 응시료와 유효기간',
		about: 'AWS와 Azure, Google Cloud, 쿠버네티스 자격증의 응시료와 유효기간, 응시 조건을 정리했습니다.'
	}
];

// 날짜별 뉴스(news/YYYY-MM-DD/)와 겹치지 않는 주소를 쓴다.
export const supportPage = {
	path: 'news/end-of-support/', name: '지원 종료 일정',
	heading: '언어, 프레임워크, DB 지원 종료 일정',
	title: '언어, 프레임워크, DB 지원 종료 일정 (EOL)',
	about: '제품 이름을 누르면 버전별 표를 볼 수 있습니다. 종료일이 없는 제품은 목록에 지원 기준과 공식 링크를 적었습니다.'
};

export function supportProductPage({ slug, name, checkedAt }) {
	if (!slug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) throw new Error('지원 종료 일정의 제품 주소가 올바르지 않습니다.');
	const heading = `${name} 버전별 지원 종료 일정`;
	return { path: `${supportPage.path}${slug}/`, name, heading, title: `${heading} (EOL)`, modified: checkedAt };
}

export const newsPage = {
	path: 'news/', name: '개발자 뉴스',
	heading: '개발자 뉴스',
	title: '개발자 뉴스: 보안 업데이트와 도구 소식 날짜별 정리',
	about: '개발자가 확인할 보안 업데이트와 도구 소식, 기술 블로그 글을 날짜별로 정리했습니다. 소식마다 해당하는 경우와 할 일, 원문 링크를 붙였습니다.'
};
