import type { IdSecao } from '@/i18n';

export interface NavItem {
  id: IdSecao;
  href: string;
}

export interface SocialLink {
  id: string;
  label: string;
  href: string;
  handle: string;
}

export type ProjectCategory = 'profissionais' | 'freelance' | 'portfolio' | 'estudos';

export interface GalleryItem {
  id: string;
  title: string;
  category: ProjectCategory;
  images: string[];
  video?: string;
  image: string;
  hoverImage: string;
  year: string;
  description: string;
  shortDescription: string;
  aviso?: string;
  tags: string[];
  github?: string;
  web?: string;
  githubPrivate?: boolean;
  playableUrl?: string;
  maskShape?: 'ellipse' | 'hexagon' | 'diamond' | 'blob';
  /** Projeto ainda em desenvolvimento/validação: exibe o selo "Em produção". */
  emProducao?: boolean;
}

export interface TecnologiaOrbita {
  id: string;
  nome: string;
  /** Raio relativo ao tamanho da órbita (0–0,5). */
  raio: number;
  /** Ângulo inicial, em graus. */
  angulo: number;
  ativa: boolean;
  grupo: 0 | 1 | 2 | 3;
}
