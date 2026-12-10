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
}

/**
 * One row of the architecture diagram: entry → (logic) → storage.
 * `edge` labels the first arrow, `edge2` the arrow into storage. Rows without `logic` draw one long arrow.
 */
export interface ArchFlow {
  name: string;
  entry: ArchNode;
  edge: string;
  logic?: ArchNode;
  edge2?: string;
  stores: ArchNode[];
  /** Draws the arrows dashed, for real-time (SSE) events. */
  realtime?: boolean;
}

export interface ArchitectureEntry {
  /** One line above the diagram. */
  description: string;
  /** Flow diagram drawn as rows. */
  client?: { title: string; note: string; io: string };
  flows?: ArchFlow[];
  /** Or an image from `src/assets/projects/<slug>/body/`, by file name without extension. */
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
  period: string;
  periodNote?: string;
  role: string;
  roleNote?: string;
  team: string;
  teamNote?: string;
  teamParts?: TeamPart[];
  stack: string[];
  /** 01 프로젝트 소개: a paragraph (emphasis) and up to three key facts. */
  intro: { body: string; facts?: { value: string; label: string }[] };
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
  gallery: GallerySlide[];
  architecture?: Architecture;
}

/** One slide per media file, with the text registered for its file name; the architecture image resolved to a URL. */
function withImages({ gallery: texts = {}, architecture, ...entry }: ProjectEntry): Project {
  const { cover, gallery } = mediaFor(entry.slug);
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
    gallery: gallery.map((media) => ({ ...media, ...texts[media.name] })),
    architecture: arch,
  };
}

const entries: ProjectEntry[] = [
  {
    slug: 'collabops',
    gallery: {
      '01': { caption: '서비스 아이콘' },
      '02': { caption: '문서 서비스 화면' },
    },
    title: 'Collabops',
    category: 'Industry Collaboration',
    year: '2026',
    summary: 'Collabops 기업과의 산학협력으로 문서 도메인의 실시간 편집 기능을 zero to one으로 개발하고 런칭한 프로젝트.',
    period: '2026.03 — Present',
    role: 'PM · BE',
    roleNote: '팀장 · 구성원 5명 리드',
    team: '5명',
    teamNote: '산학협력 팀',
    stack: ['ReBAC / RBAC', 'CI/CD', 'FastAPI', 'PostgreSQL'],
    intro: {
      body: 'Collabops 기업과 진행한 산학협력 프로젝트입니다. **팀장**으로서 구성원 5명을 이끌고 매주 1회 CTO와 미팅을 진행하며, 기획서에 맞춰 문서 도메인의 **실시간 편집 기능을 처음부터 개발**해 실제 서비스에 런칭했습니다.',
      facts: [
        { value: 'Zero to One', label: '실시간 편집 기능 개발 · 런칭' },
        { value: '주 1회', label: 'CTO 미팅으로 우선순위 정렬' },
        { value: '보안 · 성능', label: '기업 테스트 기준 통과' },
      ],
    },
    features: [
      { group: '실시간 편집', items: ['여러 사용자가 같은 문서를 동시에 편집', '변경 사항 실시간 반영'] },
      { group: '접근 권한', items: ['ReBAC/RBAC 기반 문서 접근 권한 관리', '사용자별 편집 권한 부여'] },
    ],
    issues: [
      {
        title: '기존 아키텍처와의 정합성',
        badge: '보안 · 성능 테스트 통과',
        situation: [
          '기존 문서 도메인에는 여러 사용자가 같은 문서를 **동시에 편집할 수 있는 기능이 없었습니다.**',
          '새 기능은 OnPrem과 SaaS 두 형태로 제공되는 기존 **k8s 아키텍처**와 **ReBAC/RBAC 권한 체계** 위에서 문제없이 동작해야 했습니다.',
        ],
        action: [
          'OnPrem/SaaS 환경의 k8s pod 구조와 ReBAC/RBAC 권한 방식에 맞춰 **아키텍처를 먼저 설계**했습니다.',
          '설계한 구조 위에 실시간 편집 기능을 얹었습니다.',
        ],
        reason: [
          '이미 운영 중인 시스템 위에서는 새 기능보다 **기존 아키텍처 · 권한 · 배포 흐름과 맞물리게 하는 일**이 더 중요했습니다.',
        ],
        result: ['**보안 테스트와 성능 테스트를 모두 통과**했습니다.', '실시간 편집 기능을 **런칭까지 완료**했습니다.'],
      },
      {
        title: '기업과 학생 팀 사이의 요구사항 정렬',
        badge: '일정 내 런칭',
        situation: ['학생 팀이지만 기업의 **CI/CD 파이프라인과 보안 · 성능 기준**을 그대로 통과하는 수준의 결과물이 필요했습니다.'],
        action: ['주 1회 **CTO 미팅**에서 기획서 기준으로 우선순위를 맞췄습니다.', '팀장으로서 5명의 작업을 분배했습니다.'],
        reason: ['요구사항을 문서로 정리하고 팀에 전달하는 일이 **결과물의 품질을 좌우**했습니다.'],
        result: ['**일정 안에 런칭**했습니다.', '기업의 배포 파이프라인 기준을 통과했습니다.'],
      },
      {
        title: '작은 개선의 반복',
        badge: '매일 화면 개선',
        action: [
          '큰 기능 개발과 별개로 팀 내부에서 **작은 기획(PRD)**을 직접 만들었습니다.',
          'PRD에서 배포까지 이어지는 흐름을 만들었습니다.',
        ],
        result: ['**매일 실제 사용자 화면을 개선**했습니다.'],
      },
    ],
    retro: [
      '실시간 편집 기능을 런칭까지 완료했고, 기업의 배포 파이프라인과 **보안 · 성능 테스트 기준을 통과**했습니다.',
      '학교 프로젝트와 달리 이미 운영 중인 시스템 위에서 개발하면서, 새 기능을 만드는 것보다 **기존 아키텍처 · 권한 · 배포 흐름과 맞물리게 하는 일**이 더 중요하다는 것을 배웠습니다.',
      '팀장으로서 기능을 직접 만드는 것만큼 **요구사항을 문서로 정리하고 팀에 전달하는 일**이 결과물의 품질을 좌우한다는 것을 체감했습니다.',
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
    period: '2026.01 — 2026.05',
    periodNote: '5개월',
    role: 'PM · Backend',
    roleNote: '기획 · 유일한 백엔드 개발자',
    team: '6명',
    teamParts: [
      { label: 'FE', count: 2 },
      { label: 'BE', count: 1, mine: true },
      { label: 'AI', count: 1 },
      { label: 'DE', count: 2 },
    ],
    stack: ['Spring Boot', 'Kotlin', 'PostgreSQL', 'Redis', 'OAuth2', 'QueryDSL', 'SSE'],
    intro: {
      body: '교내 도서관의 책 대여 · 예약 · 반납과 도서 검색, 추천을 제공하는 도서 관리 서비스입니다. PM이자 **유일한 백엔드 개발자**로 참여해 Spring Boot · Kotlin 서버를 구축하고 **REST API 약 50개**를 설계했습니다. 2025년에 Java로 만든 첫 번째 버전을 전면 개편하면서 **서버를 Kotlin으로 재구축**했습니다.',
      facts: [
        { value: '약 50개', label: 'REST API 설계' },
        { value: 'Java → Kotlin', label: 'V1 → V2 전면 개편' },
        { value: '11팀 중 2위', label: 'AI Expo 선발 · 전시' },
      ],
    },
    architecture: {
      description: '요청이 들어와 저장소까지 가는 길을 흐름별로 나눴습니다. 흐름을 고르면 그 경로만 강조됩니다.',
      client: { title: 'Web · App', note: 'React · React Native', io: '↓ HTTP 요청 · 구독　　↑ SSE · FCM 이벤트' },
      flows: [
        {
          name: '페이지 캐시',
          entry: { title: '캐시 스케줄러', note: '인기 30분 · 랭킹 1시간 · 최신 매일 12시' },
          edge: '주기 갱신',
          logic: { title: '메인 · 랭킹 · 상세 · 마이', note: '캐시 우선 조회 · 앱 시작 시 워밍업' },
          edge2: '적재 · 조회',
          stores: [
            { title: 'Redis', note: '페이지 캐시', kind: 'store' },
            { title: 'PostgreSQL', note: '주기 집계', kind: 'store' },
          ],
        },
        {
          name: '인증',
          entry: { title: 'Spring Security', note: 'JWT 필터 · OAuth2 소셜 로그인' },
          edge: '토큰 · state 저장',
          stores: [{ title: 'Redis', note: 'Refresh Token · OAuth state', kind: 'store' }],
        },
        {
          name: '도서 검색',
          entry: { title: 'REST Controller', note: '약 50개 API' },
          edge: '요청',
          logic: { title: '도서 검색', note: '소속 도서관 필터 · 관련도 정렬' },
          edge2: 'ts_rank',
          stores: [{ title: 'PostgreSQL', note: 'tsvector 전문 검색', kind: 'store' }],
        },
        {
          name: '대여',
          entry: { title: 'REST Controller', note: '약 50개 API' },
          edge: '요청',
          logic: { title: '대여 · 예약 · 반납 · 승인', note: '낙관적 락 · 충돌 시 백오프 재시도' },
          edge2: '조건부 update',
          stores: [{ title: 'PostgreSQL', note: 'JPA · QueryDSL', kind: 'store' }],
        },
        {
          name: '알림',
          entry: { title: '연체 스케줄러', note: '매일 00:05 KST · 대여 승인 이벤트' },
          edge: '연체 · 승인 알림',
          logic: { title: 'NotificationPublishService', note: 'DB 저장 → 코루틴 비동기 발송' },
          edge2: '발송',
          stores: [
            { title: 'Firebase FCM', note: '모바일 푸시', kind: 'external' },
            { title: 'SSE Emitter', note: '사용자 알림' },
          ],
        },
        {
          name: '실시간 구독',
          entry: { title: 'SSE 구독 엔드포인트', note: '알림 · 사서 대여 요청 목록' },
          edge: 'emitter 등록 → 클라이언트로 이벤트',
          realtime: true,
          stores: [{ title: 'SSE Emitter', note: '사서 대여 요청 실시간 갱신' }],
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
      '01': { caption: '월간 캘린더 화면' },
      '02': { caption: '회고 화면' },
      '03': { caption: '주간 요약 화면' },
      '04': { caption: '회고 본문 화면' },
    },
    title: 'ARCHIVE',
    category: 'AI Productivity',
    year: '2026',
    summary: '할 일과 회고를 기록하면 AI가 기간별 회고를 요약하고, 관심 주제별로 기록을 모아 정리해 주는 개인 회고 아카이브.',
    period: '2026.05 — Present',
    role: 'Full-stack · AI',
    roleNote: '기획부터 FE · BE · AI까지',
    team: 'Solo',
    teamNote: '1인 개발',
    stack: ['FastAPI', 'PostgreSQL(pgvector)', 'Redis', 'Celery', 'Gemini', 'React', 'TypeScript'],
    intro: {
      body: '할 일과 하루 회고를 기록하면 GitHub 커밋, Google Calendar 일정과 연결해 **주간 · 월간 · 연간 회고를 AI가 자동으로 요약**하고, 사용자가 정한 주제에 맞는 기록을 **임베딩 검색으로 모아 정리**해 주는 서비스입니다. 기획부터 FE · BE · AI까지 혼자 개발했고, 서버는 FastAPI와 Clean Architecture로 구성했습니다.',
      facts: [
        { value: '약 290개', label: '테스트로 주요 흐름 검증' },
        { value: '9~69%', label: '주제 정리 입력 토큰 (전체 대비)' },
        { value: 'Solo', label: '기획 · FE · BE · AI' },
      ],
    },
    architecture: {
      description: 'FastAPI 요청이 Redis 큐를 거쳐 역할별 Celery 워커로 분리되고, 결과는 pub/sub · SSE로 전달됩니다.',
      image: { file: 'pipeline', caption: '서비스 파이프라인' },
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
