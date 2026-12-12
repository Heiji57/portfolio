export const profile = {
  name: 'Gim Minsu',
  nameKo: '김민수',
  title: 'Developer',
  availability: 'Open to CONTACT',
  /** Rotating hero roles; `initialRole` is highlighted first. */
  roles: ['AX', 'Full-stack', 'Developer'],
  initialRole: 1,
  roleIntervalMs: 2400,
} as const;

export const navItems = [
  { href: '#about', label: 'Index' },
  { href: '#stack', label: 'Stack' },
  { href: '#me', label: 'About' },
  { href: '#projects', label: 'Projects' },
  { href: '#records', label: 'Records' },
  { href: '#contact', label: 'Contact' },
] as const;

export const stack = {
  description: '문제에 맞는 도구를 고릅니다. 지금 가장 자주 쓰는 것들입니다.',
  groups: [
    { category: 'Frontend', items: ['React', 'JavaScript', 'TypeScript', 'Tailwind'] },
    { category: 'Backend', items: ['Spring boot', 'Java', 'Kotlin', 'FastAPI', 'Python', 'Go', 'Node.js'] },
    { category: 'Database', items: ['PostgreSQL', 'MySQL', 'Redis', 'SQLite', 'SQL'] },
    { category: 'DevOps', items: ['Docker', 'AWS', 'Grafana', 'Cloudflare', 'GitHub Actions', 'Nginx'] },
    { category: 'Tools', items: ['GitHub', 'Git', 'JetBrains', 'VS Code', 'Orca', 'Claude Code'] },
  ],
} as const;

export const about =
  '불편함을 해결하기 위해 "왜?"를 묻는 개발자 김민수입니다. 문제의 근본 원인을 끝까지 파고들고, 오래 써도 흔들리지 않는 구조를 고민합니다.';

/**
 * Awards and certifications, newest first. DRAFT: placeholder entries, replace with real ones.
 * Adding an entry needs no layout change; `project` is an index into `projects`.
 */
export interface RecordItem {
  type: 'award' | 'cert';
  date: string;
  title: string;
  rank?: string;
  issuer: string;
  /** Index into `projects`, shown as a link to that case study. */
  project?: number;
}

export const records: { description: string; items: RecordItem[] } = {
  description: '대회와 자격 시험을 통해 검증받은 경험들입니다.',
  items: [
    { type: 'cert', date: '2026.12', title: 'SQLD', issuer: '한국데이터산업진흥원' },
    { type: 'award', date: '2026.11', title: '산업혁신 AX 아이디어 해커톤', rank: '대상', issuer: 'KAIST' },
    { type: 'cert', date: '2025.07', title: '프로그래밍 기능사', issuer: '한국산업인력공단' },
  ],
};

export const faqs = [
  {
    question: '어떤 개발자인가요?',
    answer: '하나의 전공 분야에 얽매이지 않고, 다양한 분야에서 경험을 쌓는 것을 좋아하는 개발자입니다.',
  },
  {
    question: '일할 때 가장 중요하게 생각하는 건?',
    answer: '조직이 원하는 것을 찾고, 그에 맞는 해결책을 제시하는 것 입니다.',
  },
  {
    question: '요즘 관심 있는 것은?',
    answer: '기존 작업을 자동화하여 생산성을 높이는 것에 관심이 있습니다.',
  },
] as const;

export const contactLinks = [
  { label: 'Email', value: 'heiji040804@gmail.com →', href: 'mailto:heiji040804@gmail.com' },
  { label: 'GitHub', value: 'Heiji ↗', href: 'https://github.com/Heiji57' },
  { label: 'LinkedIn', value: 'minsu ↗', href: 'https://www.linkedin.com/in/minsu-gim-501883392/' },
  { label: 'Resume', value: 'minsu.pdf ↓', href: 'minsu.pdf' },
] as const;

/** Search and AI-crawler metadata; keep `index.html`'s meta tags in sync with these. */
export const site = {
  url: 'https://portfolio.heijionline.com/',
  title: '김민수 (Gim Minsu) — Developer Portfolio',
  description:
    '개발자 김민수(Gim Minsu)의 포트폴리오. Spring Boot · Kotlin · FastAPI 기반 서버 아키텍처 설계와 비용 최적화 경험, 어디갈래 · 책마루 · ARCHIVE 프로젝트를 소개합니다.',
  language: 'ko-KR',
} as const;
