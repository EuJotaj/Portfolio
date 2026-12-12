import type { Translations as TraducoesV1, ProjectTranslation, ExperienceTranslation } from './v1/types';

export type Locale = 'pt' | 'en';
export type { ProjectTranslation, ExperienceTranslation };

export type IdSecao = 'home' | 'about' | 'trajectory' | 'projects' | 'tech' | 'contact';
export type IdCategoria = 'profissionais' | 'freelance' | 'portfolio' | 'estudos';

export interface ProjetoDestaque {
  rows: [string, string][];
  summary: string[];
  /** Legendas próprias dos três prints (senão usa as genéricas). */
  captions?: string[];
  /** Apresentação comum a todas as versões do projeto. */
  overview?: { title: string; text: string };
}

export interface Translations {
  meta: TraducoesV1['meta'];
  preloader: {
    loading: string;
    modules: string[];
  };
  header: {
    menu: string;
    close: string;
    language: string;
    available: string;
    nav: Record<IdSecao, string>;
  };
  hero: {
    eyebrow: string;
    lines: string[];
    viewProjects: string;
    contactMe: string;
    scroll: string;
    location: string;
  };
  about: {
    label: string;
    statement: {
      code: string;
      notOnly: string;
      syntax: string;
      itIs: string;
      bridge: string;
      ideas: string;
      people: string;
      real: string;
    };
    fromLabel: string;
    fromPlace: string;
    toLabel: string;
    toPlace: string;
    toCoords: string;
    whoLabel: string;
    bio: string;
    facts: { label: string; value: string }[];
  };
  trajectory: {
    title: string;
    label: string;
    intro: string[];
    scrollHint: string;
    current: string;
    ongoing: string;
    completed: string;
    cards: Record<string, string>;
  };
  projectsSection: {
    title: string;
    label: string;
    intro: string[];
    number: string;
    project: string;
    aboutProject: string;
    viewProject: string;
    github: string;
    privateRepo: string;
    web: string;
    play: string;
    more: string;
    open: string;
    close: string;
    columns: { project: string; category: string; stack: string; year: string };
    captions: string[];
    marqueeView: string;
    marqueeTalk: string;
    inProduction: string;
    preRelease: string;
    version: string;
    categories: Record<IdCategoria, string>;
    featured: Record<string, ProjetoDestaque>;
  };
  tech: {
    title: string;
    label: string;
    intro: string[];
    core: string;
    count: string;
    active: string;
    learning: string;
    modules: { title: string; id: string; lines: string[] }[];
    footnote: string;
    range: string;
  };
  contact: {
    title: string;
    label: string;
    line1: string;
    line2: string;
    script: string;
    sendEmail: string;
    downloadCv: string;
    email: string;
    base: string;
    marquee: string;
  };
  footer: {
    script: string;
    thanks: string;
    sub: string;
    nav: string;
    contact: string;
    social: string;
    status: string;
    available: string;
    role: string;
    org: string;
    studying: string;
    downloadCv: string;
    marquee: string;
    copyright: string;
    credit: string;
    backToTop: string;
  };
  modal: TraducoesV1['modal'];
  cvModal: TraducoesV1['cvModal'];
  categoryTags: Record<IdCategoria, string>;
  projects: Record<string, ProjectTranslation>;
  experience: Record<string, ExperienceTranslation>;
}
