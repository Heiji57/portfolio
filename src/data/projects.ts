import { bodyImage, mediaFor, type GalleryMedia, type Media } from './projectMedia';

/*
 * Text fields marked "emphasis" accept `**…**` to highlight a key phrase,
 * e.g. '응답 시간을 **340ms → 18ms**로 줄였습니다.'
 */

/** Text shown under a gallery slide: a short caption on the counter line, plus an optional paragraph. */
export interface SlideText {
  caption?: string;
  description?: string;
}

export interface GallerySlide extends GalleryMedia, SlideText {}

/** One part of the team, shown as a chip. `mine` marks the part I was in. */
export interface TeamPart {
  label: string;
  count: number;
  mine?: boolean;
}

/** A box in the architecture diagram. `store` is a database or cache, `external` a third-party service. */
export interface ArchNode {
  title: string;
  note?: string;
  kind?: 'service' | 'store' | 'external';
  /** Ids of the flows that pass through this box. */
  flows: string[];
}

/** One horizontal band of the diagram, drawn top to bottom. `link` labels the connector to the next band. */
export interface ArchLayer {
  code: string;
  name: string;
  link?: string;
  nodes: ArchNode[];
}

/** A request path; picking it highlights its boxes and shows `path` and `desc` under the diagram. */
export interface ArchFlow {
  id: string;
  name: string;
  path: string;
  desc: string;
}

export interface ArchitectureEntry {
  /** Layered diagram with selectable flows… */
  layers?: ArchLayer[];
  flows?: ArchFlow[];
  /** …or an image from `src/assets/projects/<slug>/body/`, by file name without extension. */
  image?: { file: string; caption: string };
}

export interface Architecture extends Omit<ArchitectureEntry, 'image'> {
  image?: { src: string; caption: string };
}

export interface FeatureGroup {
  group: string;
  items: string[];
}

/** A problem I solved. Every list is optional; bullets support emphasis. */
export interface Issue {
  title: string;
  /** Short outcome shown as a badge under the title. */
  badge?: string;
  situation?: string[];
  action?: string[];
  reason?: string[];
  result?: string[];
}

interface ProjectEntry {
  /**
   * Folder under `src/assets/projects/` holding this project's images and videos:
   * `cover.*` is the card media in the Projects list, `01.*`, `02.*`… are the detail gallery slides.
   */
  slug: string;
  title: string;
  category: string;
  year: string;
  summary: string;
  /** e.g. '2026.01 ~ 05' */
  period: string;
  role: string;
  /** e.g. '팀 6명' */
  team: string;
  /** Shown after the team size when there are no `teamParts`. */
  teamNote?: string;
  teamParts?: TeamPart[];
  stack: string[];
  /** 01 프로젝트 소개 (emphasis) */
  intro: string;
  architecture?: ArchitectureEntry;
  /** 02 주요 기능 */
  features: FeatureGroup[];
  /** 03 이슈 */
  issues: Issue[];
  /** 04 회고 (emphasis) */
  retro: string[];
  /**
   * Text for the gallery slides, keyed by file name without extension. Slides without an entry show no text.
   * @example gallery: { '01': { caption: '메인 화면', description: '문서 목록과 실시간 편집 화면.' } }
   */
  gallery?: Record<string, SlideText>;
}

export interface Project extends Omit<ProjectEntry, 'gallery' | 'architecture'> {
  cover?: Media;
  /** `logo.*` in the project's asset folder. */
  logo?: string;
  gallery: GallerySlide[];
  architecture?: Architecture;
}

/** One slide per media file, with the text registered for its file name; the architecture image resolved to a URL. */
function withImages({ gallery: texts = {}, architecture, ...entry }: ProjectEntry): Project {
  const { cover, logo, gallery } = mediaFor(entry.slug);
  let arch: Architecture | undefined;
  if (architecture) {
    const { image, ...rest } = architecture;
    const src = image && bodyImage(entry.slug, image.file);
    if (image && !src) console.warn(`[projects] missing body image: ${entry.slug}/body/${image.file}`);
    arch = { ...rest, image: image && src ? { src, caption: image.caption } : undefined };
  }
  return {
    ...entry,
    cover,
    logo,
    gallery: gallery.map((media) => ({ ...media, ...texts[media.name] })),
    architecture: arch,
  };
}

const entries: ProjectEntry[] = [
  {
    slug: 'eodigallae',
    gallery: {
      '01': { caption: '탐색 화면', description: '관광지와 축제를 표와 지도로 함께 보고, 오늘 운영 여부와 휴무일을 바로 확인합니다.' },
      '02': { caption: 'AI 추천 코스', description: '코스 3개를 일차별 시간표 · 이동 수단 · 추천 이유와 함께 비교합니다.' },
      '03': { caption: '여행 상세', description: '여행 하나에 일정안을 여러 개 두고, 그중 하나를 확정합니다.' },
      '04': { caption: '내 여행', description: '다가오는 여행과 확정한 일정안, 구글 캘린더 업로드 상태를 한눈에 봅니다.' },
    },
    title: '어디갈래',
    category: 'AI Travel Planner',
    year: '2026',
    summary: '관광지와 축제를 둘러보고 조건만 고르면, AI가 성격이 다른 국내 여행 코스 3개를 일차별로 짜 주는 서비스.',
    period: '2026.10 ~ 12.10',
    role: 'AI Server · Frontend',
    team: '팀 2명',
    teamNote: '백엔드 1명과 협업',
    stack: ['FastAPI', 'asyncio', 'Claude Sonnet 5.5', 'SQLAlchemy', 'MySQL', 'React', 'TypeScript'],
    intro: '가고 싶은 곳이 여러 개여도, 동선 · 운영 시간 · 휴무일까지 따져 일정으로 엮는 데는 시간이 오래 걸립니다. 어디갈래는 관광지와 축제를 지도와 표로 둘러보고 마음에 드는 곳을 모은 뒤, 기간 · 동행 · 여행 속도만 고르면 **AI가 성격이 다른 여행 코스 3개를 일차별로 짜 주는 서비스**입니다. 고른 코스는 여행으로 저장해 일정안 여러 개 중 하나를 확정하고, **구글 캘린더에 한 번에 올릴 수 있습니다.** 저는 코스를 짜는 **AI 서버와 웹 프론트엔드**를 맡았습니다.',
    architecture: {
      flows: [
        {
          id: 'course',
          name: '코스 생성',
          path: 'Web → Spring 추천 API → POST /v1/courses → 코스 구성 (Claude × 3) → 점검 · 보정 → Spring 검증 → Web',
          desc: '18초 안에 코스 3개를 돌려주고, 만들지 못하면 503을 보내 Spring이 기본 코스를 쓰게 합니다.',
        },
        {
          id: 'profile',
          name: '장소 보강 배치',
          path: '장소 보강 배치 → MySQL 콘텐츠 → Claude Message Batches → MySQL ai 스키마',
          desc: '원문이 바뀐 장소만 골라 설명 · 태그 · 체류 시간을 다시 만들고, 코스 구성 때 함께 넣습니다.',
        },
      ],
      layers: [
        {
          code: 'CLIENT',
          name: '클라이언트',
          link: 'HTTP 요청',
          nodes: [{ title: 'Web', note: 'React · TypeScript', flows: ['course'] }],
        },
        {
          code: 'API SERVER',
          name: '백엔드 (Spring)',
          link: 'POST /v1/courses',
          nodes: [{ title: 'Spring 추천 API', note: '후보 40곳 선정 · 검증 · 재요청', flows: ['course'] }],
        },
        {
          code: 'AI SERVER',
          name: 'AI 서버 (FastAPI)',
          link: '호출 · 읽기 · 쓰기',
          nodes: [
            { title: 'POST /v1/courses', note: 'Bearer 인증 · 18초 마감', flows: ['course'] },
            { title: '코스 구성', note: 'Claude 3개 동시 호출 · 실패한 코스만 재생성', flows: ['course'] },
            { title: '점검 · 보정', note: '규칙 10가지 · 겹침 50% · 추천 이유 검사', flows: ['course'] },
            { title: '장소 보강 배치', note: '설명 · 태그 · 체류 시간', flows: ['profile'] },
          ],
        },
        {
          code: 'STORAGE · EXTERNAL',
          name: '저장소 · 외부 서비스',
          nodes: [
            { title: 'Claude API', note: 'Sonnet 5.5 · Message Batches', kind: 'external', flows: ['course', 'profile'] },
            { title: 'MySQL ai 스키마', note: '장소 보강 정보 · 코스 기록', kind: 'store', flows: ['course', 'profile'] },
            { title: 'MySQL 콘텐츠', note: 'TourAPI 관광지 · 축제', kind: 'store', flows: ['profile'] },
          ],
        },
      ],
    },
    features: [
      { group: '탐색', items: ['관광지 · 축제를 표와 지도로 보기', '찜 · 비교 목록에 담기'] },
      { group: 'AI 코스 추천', items: ['지역 · 기간 · 출발지 · 동행 · 꼭 갈 곳으로 요청', '인기 · 여유 · 숨은 곳 코스 3개와 추천 이유'] },
      { group: '일정 관리', items: ['여행 하나에 일정안 여러 개, 하나를 확정', '확정한 일정안을 구글 캘린더에 올리기'] },
    ],
    issues: [
      {
        title: 'LLM이 만든 코스가 백엔드 검증 규칙을 어김',
        badge: '첫 검증 통과율 6.2% → 92.9%',
        situation: [
          'Spring은 휴무일 · 영업시간 · 하루 장소 수 · 아이 동반 20시 등 **규칙 10가지**로 코스를 검증하고, 어긴 코스는 다시 요청합니다.',
          'LLM이 만든 코스는 이 규칙을 자주 어겨, 재요청 때문에 응답이 늦어지거나 기본 코스로 넘어갔습니다.',
        ],
        action: [
          'Spring CourseValidator를 Python으로 옮겨, AI 서버가 응답 전에 **같은 기준으로 스스로 검사**하게 했습니다.',
          '위반 종류별로 다른 날로 이동 → 비슷한 장소로 교체 → 체류 시간 단축 순의 **8단계 보정**을 만들었습니다.',
          '하루 검사 결과를 기억해 두고 **바뀐 날만 다시 계산**하게 했습니다.',
        ],
        reason: [
          '검사 기준이 Spring과 다르면 보정해도 다시 거절되기 때문에, 무작위 4만 건을 Spring 원본과 비교해 **판정 불일치 0건**을 확인했습니다.',
          '보정이 결과를 나쁘게 만들지 않도록, 각 단계는 위반이 줄 때만 채택하고 꼭 포함할 장소는 지우지 않게 했습니다.',
          '프로파일링해 보니 시간 대부분이 같은 날을 반복해서 다시 검사하는 데 쓰이고 있었습니다.',
        ],
        result: [
          '첫 검증 통과율이 코스 기준 **6.2% → 92.9%**, 응답 기준 **0.2% → 83.5%**로 올랐습니다.',
          '보정 전체 시간이 **24.5초 → 2.6초**로 줄었고, 코스 하나 보정은 p95 15.6ms입니다.',
        ],
      },
      {
        title: '백엔드 대기 한도 20초 안에 코스 3개 응답',
        badge: '실제 호출 12/12 성공',
        situation: [
          'Spring은 AI 서버 응답을 **20초**까지만 기다립니다.',
          '기본값인 thinking adaptive에서는 3~4일 코스가 12초를 넘겨 **4건 중 2건이 실패**했고, effort를 low로 낮춰도 같았습니다.',
        ],
        action: [
          'thinking을 사실상 끄고(between_tools) effort를 medium으로 정했습니다.',
          '코스 3개를 **18초 마감 안에 동시에 호출**하고, 실패한 코스만 남은 시간 안에서 다시 만들게 했습니다.',
          'SDK 자동 재시도를 끄고(max_retries=0), 동시 호출 수는 Spring 실행기 수에 맞춰 24로 제한했습니다.',
        ],
        reason: [
          '설정 조합 3가지를 같은 요청으로 실제 호출해 비교했고, between_tools + medium만 **8건 모두 성공**(최대 7.2초)했습니다.',
          'SDK가 알아서 재시도하면 마감을 넘길 수 있어서, 재시도 여부는 **남은 시간을 아는 파이프라인**이 정하게 했습니다.',
        ],
        result: [
          '6개 지역 실제 호출 **12건이 모두 성공**했고, 중앙값 3.9초 · 최대 5.7초였습니다.',
          '배포 서버에 8건을 동시에 보냈을 때도 **모두 성공**했습니다(2.9~6.2초).',
        ],
      },
      {
        title: '근거 없는 추천 이유 (환각)',
        badge: '47% → 6%',
        situation: [
          '추천 이유에 입력에 없는 사실이 섞였습니다.',
          '제주에서 13km 떨어진 곳을 "가까운 거리"라고 쓰는 등, LLM이 **날짜와 거리를 직접 계산하다 틀리는** 경우가 많았습니다.',
        ],
        action: [
          '휴무일과 축제 기간은 **방문 가능 일차**로, 좌표는 **출발지에서 가까운 순위 + 2km 묶음**으로 미리 계산해 넣었습니다.',
          '장소 설명을 함께 넣고, 가격 · 영업시간 · 최상급 표현을 거르는 **금지 표현 검사**를 더했습니다.',
        ],
        reason: [
          '계산으로 답이 정해지는 일은 코드가 하고, LLM은 **계산된 값을 보고 고르기만** 하면 틀릴 여지가 줄어듭니다.',
          '좌표 대신 순위를 넣으니 **출발지 좌표를 외부 LLM에 보내지 않아도** 됐습니다.',
        ],
        result: ['근거 없는 추천 이유가 **126/268 → 16/273**으로 줄었습니다(Claude 채점).'],
      },
      {
        title: '백엔드 호출이 모두 422로 실패',
        badge: '설정 한 줄로 해결',
        situation: ['로컬 테스트는 통과하는데, Spring에서 부르면 **모든 요청이 422 body missing**으로 실패했습니다.'],
        action: ['uvicorn을 --http h11로 실행하도록 Docker 이미지를 바꿨습니다.'],
        reason: [
          'Java HttpClient는 기본 설정으로 **HTTP/2 전환(h2c)**을 요청하는데, uvicorn의 기본 처리기(httptools)는 이 요청에서 본문을 잃었습니다.',
          '같은 Java 클라이언트로 HTTP/1.1과 HTTP/2 요청을 나눠 보내, **HTTP/2에서만 실패하는 것을 재현**해 원인을 확인했습니다.',
        ],
        result: ['**Spring 코드를 바꾸지 않고** 모든 호출이 성공했습니다(수정 전 422 → 수정 후 200).'],
      },
    ],
    retro: [
      'LLM 출력은 그대로 믿지 않고 **검증과 보정 단계로 감싸야** 서비스에 쓸 수 있었습니다. 날짜와 거리처럼 계산으로 답이 정해지는 일은 LLM에 맡기지 않는 것이 품질을 가장 크게 올렸습니다.',
      '백엔드 팀원이 만든 검증 규칙을 그대로 옮겨 **"올바른 코스"의 기준을 하나로 맞추니**, AI 서버와 백엔드가 서로의 결과를 의심하지 않고 일할 수 있었습니다.',
      '프롬프트를 버전별 파일로 관리하고, 바꿀 때마다 같은 요청 묶음으로 통과율 · 응답 시간 · 근거 없는 이유 비율을 다시 재면서 **프롬프트 수정을 감이 아니라 비교할 수 있는 실험**으로 다룰 수 있었습니다.',
    ],
  },
  {
    slug: 'chaekmaru',
    gallery: {
      '01': { caption: '서비스 소개 커버' },
    },
    title: '책마루',
    category: 'App Service',
    year: '2026',
    summary: '도서관 책 대여를 할 수 있고, 책 검색 및 추천을 받을 수 있는 교내 도서 관리 서비스.',
    period: '2026.01 ~ 05',
    role: 'PM · Backend',
    team: '팀 6명',
    teamParts: [
      { label: 'FE', count: 2 },
      { label: 'BE', count: 1, mine: true },
      { label: 'AI', count: 1 },
      { label: 'DE', count: 2 },
    ],
    stack: ['Spring Boot', 'Kotlin', 'PostgreSQL', 'Redis', 'OAuth2', 'QueryDSL', 'SSE'],
    intro: '교내 도서관의 책 대여 · 예약 · 반납과 도서 검색, 추천을 제공하는 도서 관리 서비스입니다. PM이자 **유일한 백엔드 개발자**로 참여해 Spring Boot · Kotlin 서버를 구축하고 **REST API 약 50개**를 설계했습니다. 2025년에 Java로 만든 첫 번째 버전을 전면 개편하면서 **서버를 Kotlin으로 재구축**했습니다.',
    architecture: {
      flows: [
        {
          id: 'cache',
          name: '페이지 캐시',
          path: '캐시 스케줄러 → PostgreSQL 집계 → Redis 적재 → 메인 · 랭킹 캐시 우선 조회 → Web · App',
          desc: '인기 30분 · 랭킹 1시간 · 최신 매일 12시 주기로 미리 집계해 둡니다.',
        },
        { id: 'auth', name: '인증', path: 'Web · App → Spring Security (JWT · OAuth2) → Redis', desc: 'Refresh Token과 OAuth state를 Redis에 보관합니다.' },
        {
          id: 'search',
          name: '도서 검색',
          path: 'Web · App → Spring Security → REST Controller → 도서 검색 → PostgreSQL tsvector',
          desc: '소속 도서관으로 필터한 뒤 ts_rank로 관련도 정렬합니다.',
        },
        {
          id: 'rental',
          name: '대여',
          path: 'Web · App → REST Controller → 대여 · 예약 · 반납 · 승인 → PostgreSQL 조건부 update',
          desc: '낙관적 락으로 버전을 확인하고, 충돌하면 백오프 후 재시도합니다.',
        },
        {
          id: 'notify',
          name: '알림',
          path: '연체 스케줄러 · 대여 승인 → NotificationPublishService → Firebase FCM · SSE Emitter → Web · App',
          desc: 'DB에 저장한 뒤 코루틴으로 비동기 발송합니다.',
        },
        {
          id: 'sse',
          name: '실시간 구독',
          path: 'Web · App → SSE 구독 엔드포인트 → SSE Emitter → Web · App',
          desc: '알림과 사서 대여 요청 목록을 실시간으로 갱신합니다.',
        },
      ],
      layers: [
        {
          code: 'CLIENT',
          name: '클라이언트',
          link: 'HTTP 요청 · SSE 구독',
          nodes: [{ title: 'Web · App', note: 'React · React Native', flows: ['cache', 'auth', 'search', 'rental', 'notify', 'sse'] }],
        },
        {
          code: 'REQUEST ENTRY',
          name: '요청 진입',
          link: '호출',
          nodes: [
            { title: '캐시 스케줄러', note: '인기 30분 · 랭킹 1시간 · 최신 12시', flows: ['cache'] },
            { title: 'Spring Security', note: 'JWT 필터 · OAuth2', flows: ['auth', 'search', 'rental'] },
            { title: 'REST Controller', note: '약 50개 API', flows: ['search', 'rental'] },
            { title: '연체 스케줄러', note: '매일 00:05 KST', flows: ['notify'] },
            { title: 'SSE 구독 엔드포인트', note: '알림 · 대여 요청 목록', flows: ['sse'] },
          ],
        },
        {
          code: 'BUSINESS LOGIC',
          name: '비즈니스 로직',
          link: '읽기 · 쓰기 · 발송',
          nodes: [
            { title: '메인 · 랭킹 · 상세 · 마이', note: '캐시 우선 조회 · 워밍업', flows: ['cache'] },
            { title: '도서 검색', note: '소속 도서관 필터 · 관련도 정렬', flows: ['search'] },
            { title: '대여 · 예약 · 반납 · 승인', note: '낙관적 락 · 백오프 재시도', flows: ['rental', 'notify'] },
            { title: 'NotificationPublishService', note: 'DB 저장 → 코루틴 비동기 발송', flows: ['notify'] },
          ],
        },
        {
          code: 'STORAGE · EXTERNAL',
          name: '저장소 · 외부',
          nodes: [
            { title: 'Redis', note: '페이지 캐시 · Refresh Token', kind: 'store', flows: ['cache', 'auth'] },
            { title: 'PostgreSQL', note: 'JPA · QueryDSL · tsvector', kind: 'store', flows: ['cache', 'search', 'rental', 'notify'] },
            { title: 'Firebase FCM', note: '모바일 푸시', kind: 'external', flows: ['notify'] },
            { title: 'SSE Emitter', note: '사용자 알림 · 대여 요청 실시간', flows: ['notify', 'sse'] },
          ],
        },
      ],
    },
    features: [
      { group: '대여 관리', items: ['도서 대여 · 예약 · 반납', '연체 자동 처리 · 사서용 대여 승인'] },
      { group: '도서 검색', items: ['PostgreSQL Full-Text Search 기반 도서 검색', '소속 도서관별 필터 · 관련도 정렬'] },
      { group: '조회 화면', items: ['메인 · 랭킹 · 도서 상세 · 마이페이지', '캐시 우선 조회'] },
      { group: '커뮤니티', items: ['도서 좋아요', '댓글 · 댓글 좋아요'] },
      { group: '인증 · 알림', items: ['OAuth2 소셜 로그인 · JWT 인증', 'SSE 실시간 갱신 · FCM 모바일 푸시'] },
    ],
    issues: [
      {
        title: '검색 엔진 비용',
        badge: '검색 엔진 비용 −100%',
        situation: ['도서 검색을 위해 ElasticSearch를 별도로 운영했습니다.', '서비스 규모에 비해 큰 **AWS 추가 비용**이 발생했습니다.'],
        action: [
          'ElasticSearch를 걷어냈습니다.',
          '기존 PostgreSQL 컬럼의 **tsvector를 활용한 FTS 검색**으로 전환했습니다.',
          '소속 도서관 필터와 ts_rank 관련도 정렬을 적용했습니다.',
        ],
        reason: [
          '교내 도서관 규모의 데이터는 **PostgreSQL 내장 FTS로도 충분히** 검색할 수 있었습니다.',
          '이미 운영 중인 DB를 쓰면 별도 검색 인프라와 데이터 동기화가 필요 없습니다.',
        ],
        result: ['검색 엔진 추가 비용을 **100% 절감**했습니다.'],
      },
      {
        title: '메인 페이지 응답 지연',
        badge: '340ms → 18ms',
        situation: ['메인 페이지 조회마다 **반복적인 DB 정렬 쿼리**가 실행됐습니다.', '사용자가 늘수록 응답 시간과 DB 부하가 함께 늘어났습니다.'],
        action: [
          '**Batch Scheduling**으로 데이터를 미리 생성했습니다. (인기 30분 · 랭킹 1시간 · 최신 매일 12시)',
          '생성한 데이터를 **Redis에 캐싱**하고 캐시 우선으로 조회하도록 바꿨습니다.',
          '앱 시작 시 캐시를 워밍업했습니다.',
        ],
        reason: [
          '메인 · 랭킹 데이터는 **실시간일 필요가 없어** 주기적으로 갱신해도 충분합니다.',
          '가장 자주 조회되는 페이지라 요청마다 정렬하는 비용이 가장 컸습니다.',
        ],
        result: ['응답 지연 시간을 **340ms → 18ms로 약 94.5% 개선**했습니다.', '요청 수에 비례하던 **RDB 부하를 줄였습니다.**'],
      },
      {
        title: '대여 동시성',
        badge: '중복 대여 차단',
        situation: ['같은 책에 대여 요청이 동시에 들어올 수 있었습니다.', '남은 권수보다 많이 대여되는 **중복 대여**가 발생할 수 있었습니다.'],
        action: ['대여 처리에 **낙관적 락**을 적용해 버전 조건부 update를 걸었습니다.', '충돌이 나면 **백오프 후 재시도**하도록 했습니다.'],
        reason: ['같은 책에 대한 동시 대여 **충돌은 드물어**, 매번 락을 잡고 기다리는 비관적 락은 과했습니다.'],
        result: ['**락 대기 없이** 대부분의 요청을 바로 처리했습니다.', '중복 대여를 막아 **데이터 정합성**을 지켰습니다.'],
      },
    ],
    retro: [
      '교내에서 3팀만 선발되는 **AI Expo에서 11팀 중 2위**로 선발되어 전시를 진행했습니다.',
      '처음 Java로 만들 때는 기능을 빨리 붙이는 데 집중했다면, V2에서는 검색 비용과 DB 부하처럼 **실제 운영에서 드러난 문제**를 해결하는 데 집중했습니다.',
      '기술 선택도 많이 쓰는 도구보다 **우리 서비스 규모에 맞는 도구**를 고르는 것이 중요하다는 것을 배웠습니다.',
    ],
  },
  {
    slug: 'archive',
    gallery: {
      '01': { caption: '주간 캘린더', description: '일정과 할 일을 한 화면에 두고, 오른쪽에서 오늘 남은 일을 확인합니다.' },
      '02': { caption: '할 일 보드', description: '날짜별 열에 할 일을 쌓고, 시간과 진행 상태를 카드로 봅니다.' },
      '03': { caption: '회고 목록', description: '일간 · 주간 · 월간 회고를 카드로 모아 보고, 기간별로 요약을 만듭니다.' },
      '04': { caption: '회고 본문', description: '회고를 쓰면 그날 완료한 작업과 커밋이 아래에 함께 묶입니다.' },
    },
    title: 'ARCHIVE',
    category: 'AI Productivity',
    year: '2026',
    summary: '할 일과 회고를 기록하면 AI가 기간별 회고를 요약하고, 관심 주제별로 기록을 모아 정리해 주는 개인 회고 아카이브.',
    period: '2026.05 ~ Present',
    role: 'Full-stack · AI',
    team: '1인 개발',
    stack: ['FastAPI', 'PostgreSQL(pgvector)', 'Redis', 'Celery', 'Gemini', 'React', 'TypeScript'],
    intro: '할 일과 하루 회고를 기록하면 GitHub 커밋, Google Calendar 일정과 연결해 **주간 · 월간 · 연간 회고를 AI가 자동으로 요약**하고, 사용자가 정한 주제에 맞는 기록을 **임베딩 검색으로 모아 정리**해 주는 서비스입니다. 기획부터 FE · BE · AI까지 혼자 개발했고, 서버는 FastAPI와 Clean Architecture로 구성했습니다.',
    architecture: {
      flows: [
        {
          id: 'ai',
          name: 'AI 비서',
          path: 'Web → AI 비서 API → Celery ai_tasks → worker-ai (Gemini 도구 루프) → Redis pub/sub → SSE → Web',
          desc: '읽기 도구는 바로 실행하고, 할 일 · 회고를 바꾸는 일은 제안으로만 남겨 사용자가 적용해야 반영됩니다.',
        },
        {
          id: 'suggest',
          name: '오늘의 추천',
          path: 'Web → 오늘의 추천 → PostgreSQL (추천 · 행동 기록) → Web',
          desc: '빈 시간 · 지난 마감 · 커밋과 맞는 일을 규칙으로 찾고, 사용자 한 명의 반응으로 순서와 노출을 정합니다. LLM을 부르지 않습니다.',
        },
        {
          id: 'summary',
          name: '요약 · 임베딩',
          path: 'worker-beat → worker-ai → Gemini → PostgreSQL + pgvector → 알림 SSE',
          desc: '사용자 시간대 01시에 주간 · 월간 · 연간 요약을 만들고, 저장된 글은 5분마다 임베딩해 주제 정리에 씁니다.',
        },
        {
          id: 'sync',
          name: '캘린더 · GitHub 연동',
          path: 'Web → 회고 · 할 일 API → worker-calendar ↔ Google Calendar · GitHub',
          desc: 'Google 일정은 5분마다 가져와 할 일로 만들고, 고친 할 일은 다시 올립니다. 그날 커밋은 회고에 함께 묶입니다.',
        },
      ],
      layers: [
        {
          code: 'CLIENT',
          name: '클라이언트',
          link: 'REST · SSE',
          nodes: [{ title: 'Web', note: 'React 19 · Vite · Cloudflare Workers', flows: ['ai', 'suggest', 'summary', 'sync'] }],
        },
        {
          code: 'API SERVER',
          name: 'API 서버 (FastAPI)',
          link: 'Celery 작업 등록',
          nodes: [
            { title: 'AI 비서 API', note: '사용량 예약 · 202 응답 · SSE 스트림', flows: ['ai'] },
            { title: '오늘의 추천', note: '규칙 + 사용자별 행동 학습', flows: ['suggest'] },
            { title: '회고 · 할 일 API', note: '저장 시 임베딩 큐 적재', flows: ['summary', 'sync'] },
          ],
        },
        {
          code: 'WORKER',
          name: '비동기 작업 (Celery)',
          link: '호출 · 읽기 · 쓰기',
          nodes: [
            { title: 'worker-ai', note: 'AI 도구 루프 · 요약 · 주제 정리', flows: ['ai', 'summary'] },
            { title: 'worker-beat', note: '요약 dispatch · 임베딩 · 알림 · AI 예약', flows: ['summary'] },
            { title: 'worker-calendar', note: '5분 pull · 수정 후 push', flows: ['sync'] },
          ],
        },
        {
          code: 'STORAGE · EXTERNAL',
          name: '저장소 · 외부 서비스',
          nodes: [
            { title: 'PostgreSQL 17 + pgvector', note: '회고 · 할 일 · 제안 · 임베딩', kind: 'store', flows: ['ai', 'suggest', 'summary', 'sync'] },
            { title: 'Redis', note: 'Celery broker · SSE pub/sub', kind: 'store', flows: ['ai', 'summary'] },
            { title: 'Gemini', note: '2.5 Flash · gemini-embedding-001', kind: 'external', flows: ['ai', 'summary'] },
            { title: 'Google Calendar · GitHub', note: '일정 동기화 · 커밋 조회', kind: 'external', flows: ['sync'] },
          ],
        },
      ],
    },
    features: [
      { group: '할 일 관리', items: ['할 일 · 반복 할 일 관리', 'Google Calendar 동기화'] },
      { group: '회고록 작성', items: ['폴더 · 템플릿', 'GitHub 커밋 조회 · 회고 push'] },
      { group: 'AI 기간별 요약', items: ['자정 자동 요약 · 워커로 긴 작업 처리', 'SSE 스트리밍 생성 · 완료 알림'] },
      { group: '주제 정리', items: ['pgvector 임베딩으로 관련 회고 검색', '주제별 회고 생성'] },
    ],
    issues: [
      {
        title: '자정 요약 트래픽 집중',
        badge: '큐 · 워커 분리',
        action: [
          'Celery beat가 요약 요청을 큐에 적재하고 **Redis broker**를 통해 워커가 처리하도록 분리했습니다.',
          'AI 요약 · 스케줄러 · 캘린더 동기화를 **각각 다른 큐와 워커 컨테이너**로 나눴습니다.',
          '**SSE 스트리밍**으로 요약이 끝나면 바로 알림을 보내도록 했습니다.',
        ],
        reason: ['무거운 작업이 **서로를 막지 않게** 하기 위해서였습니다.'],
      },
      {
        title: '요약 작업 레이스 컨디션',
        badge: 'PENDING 멈춤 해결',
        situation: [
          '요청 트랜잭션이 커밋되기 전에 워커가 먼저 실행돼 요약이 **PENDING에 멈췄습니다.**',
          '비동기 task에서는 기존 자동 재시도가 동작하지 않았습니다.',
        ],
        action: ['큐 적재 시점을 **커밋 이후**로 옮겼습니다.', '워커에서 **직접 재시도**하도록 고쳤습니다.'],
        result: ['PENDING 멈춤과 비동기 task 재시도 문제를 **함께 해결**했습니다.'],
      },
      {
        title: '주제 정리의 맥락 유실과 비용',
        badge: '입력 토큰 9~69%',
        situation: ['500자 청크만 프롬프트에 실려 **앞뒤 맥락이 잘렸습니다.**', '매번 전체를 다시 생성했습니다.'],
        action: [
          '인접 청크를 함께 붙여 맥락을 보완했습니다.',
          '새 기록만 병합하는 **증분 생성**으로 바꿨습니다.',
          '5회마다 전체 재생성해 품질 저하를 막았습니다.',
        ],
        result: ['회고 20건 이상 주제에서 입력 토큰을 전체 대비 **9~69% 수준으로 줄였습니다.**'],
      },
      {
        title: 'AI 비용 가드레일',
        badge: '24시간 10회 제한',
        action: [
          '모든 LLM 호출의 **토큰 사용량을 사용자 · 기능별로 기록**했습니다.',
          '기록이 없는 기간은 AI 호출을 생략했습니다.',
          '주제 정리는 **사용자별 24시간 10회**로 제한했습니다.',
        ],
        reason: ['AI 기능은 동작 여부만큼 **얼마의 비용으로 동작하는가**를 설계 단계에서 함께 고민해야 했습니다.'],
      },
      {
        title: 'Google Calendar 동기화 불일치',
        badge: 'race 재현 테스트',
        situation: [
          '날짜 이동 시 시간이 따라가지 않았습니다.',
          '반복 일정의 한 회차 수정이 반영되지 않았습니다.',
          '커밋 전 동기화 작업이 먼저 실행되는 **race**가 있었습니다.',
        ],
        action: ['실제 Postgres **두 세션으로 재현한 테스트**로 확인하고 수정했습니다.'],
      },
    ],
    retro: [
      '정식 배포 전이지만 직접 매일 사용하면서 발견한 문제를 계속 개선하고 있고, **테스트 약 290개**로 주요 흐름을 검증하고 있습니다.',
      '혼자 FE부터 AI까지 만들면서, AI 기능은 "동작하는가"만큼 **"얼마의 비용으로 동작하는가"**를 설계 단계에서 함께 고민해야 한다는 것을 배웠습니다.',
      'AI 코딩 에이전트에 아키텍처 규칙과 검증 절차를 문서로 정해 두고 계획 → 구현 → 별도 세션 검증 순서로 개발하면서, AI를 빠르게 쓰는 것보다 **결과를 검증하는 구조**를 만드는 것이 더 중요하다는 것을 느꼈습니다.',
    ],
  },
];

export const projects: Project[] = entries.map(withImages);
