import type { SocialLink, TecnologiaOrbita } from '@/tipos';
import { LINKS } from './recursos';

export const SOCIAL_LINKS: SocialLink[] = [
  { id: 'github', label: 'GitHub', href: LINKS.github, handle: '@EuJotaj' },
  { id: 'linkedin', label: 'LinkedIn', href: LINKS.linkedin, handle: 'Janildo Júnior' },
];

/** Projetos em destaque (com apresentação completa) — o resto vai para o collapse. */
export const PROJETOS_DESTAQUE = ['zjtechpdv', 'motionstudio', 'fincontrol', 'omsys'] as const;
export const PROJETOS_EXTRAS = ['seakalm', 'sonorus', 'mario', 'imip'] as const;

export const CORES_FAIXA_PROJETO = ['#4ADE2E', '#FF2E7E', '#FFD60A'] as const;

/** Ordem cronológica dos cards da trajetória (ids de i18n.experience). */
export const ORDEM_TRAJETORIA = [
  { id: 'exp2', ano: '2024', status: 'completed' },
  { id: 'exp1', ano: '2025', status: 'completed' },
  { id: 'exp0', ano: '2026', status: 'current' },
  { id: 'exp4', ano: '2026', status: 'ongoing' },
  { id: 'exp3', ano: '2028', status: 'ongoing' },
] as const;

/** Posições dos cards sobre o canvas da trajetória (design 1728 × 1700). */
export const POSICOES_TRAJETORIA = [
  { x: 120 / 1728, y: 60 / 1700 },
  { x: 1160 / 1728, y: 280 / 1700 },
  { x: 240 / 1728, y: 640 / 1700 },
  { x: 1100 / 1728, y: 1020 / 1700 },
  { x: 380 / 1728, y: 1300 / 1700 },
] as const;

export const TECNOLOGIAS: TecnologiaOrbita[] = [
  { id: 'react', nome: 'React', raio: 0.268, angulo: -90, ativa: true, grupo: 0 },
  { id: 'typescript', nome: 'TypeScript', raio: 0.268, angulo: 30, ativa: true, grupo: 0 },
  { id: 'javascript', nome: 'JavaScript', raio: 0.268, angulo: 150, ativa: true, grupo: 0 },
  { id: 'angular', nome: 'Angular', raio: 0.393, angulo: -35, ativa: true, grupo: 0 },
  { id: 'html', nome: 'HTML5 · CSS3', raio: 0.393, angulo: -145, ativa: true, grupo: 0 },
  { id: 'tailwind', nome: 'Tailwind CSS', raio: 0.393, angulo: 15, ativa: true, grupo: 0 },
  { id: 'java', nome: 'Java', raio: 0.393, angulo: 165, ativa: true, grupo: 1 },
  { id: 'python', nome: 'Python', raio: 0.393, angulo: 90, ativa: true, grupo: 1 },
  { id: 'spring', nome: 'Spring Boot', raio: 0.5, angulo: -60, ativa: true, grupo: 1 },
  { id: 'git', nome: 'Git · GitHub', raio: 0.5, angulo: -120, ativa: true, grupo: 2 },
  { id: 'aws', nome: 'AWS', raio: 0.5, angulo: 60, ativa: false, grupo: 3 },
];
