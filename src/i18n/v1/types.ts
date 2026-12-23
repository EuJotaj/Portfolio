export type Locale = 'pt' | 'en';

export interface ProjectTranslation {
  title: string;
  description: string;
  shortDescription: string;
  aviso?: string;
  /** Substitui o rótulo padrão ("Aviso de segurança:"). */
  avisoRotulo?: string;
  /** Observação discreta no fim do painel. */
  nota?: string;
  /** Nome curto da versão no seletor. */
  versao?: string;
  videos?: { rotulo: string; legenda: string }[];
}

export interface ExperienceTranslation {
  shortCompany: string;
  periodShort: string;
  highlights: string[];
  skills: string[];
  period: string;
  company: string;
  role: string;
  description: string;
}

export interface CategoryExplanation {
  title: string;
  tag: string;
  badge: string;
  description: string;
  scope: string[];
}

export interface Translations {
  meta: {
    title: string;
    description: string;
  };
  nav: {
    experience: string;
    projects: string;
    stack: string;
    contact: string;
  };
  preloader: {
    loading: string;
  };
  hero: {
    role: string;
    viewProjects: string;
    contactMe: string;
    viewCv: string;
    hoverHint: string;
    scroll: string;
    marquee: string;
  };
  about: {
    titleLine1: string;
    titleLine2: string;
    description: string;
    quote: string;
    tags: string[];
    stats: {
      projects: string;
      experience: string;
      stack: string;
      degree: string;
    };
  };
  gallery: {
    marquee: string;
    titleLine1: string;
    titleLine2: string;
    description: string;
    allProjectsTitle: string;
    allProjectsSubtitle: string;
    tooltipAriaLabel: string;
    whatIsIncluded: string;
    projectCountSingular: string;
    projectCountPlural: string;
    categories: {
      profissionais: CategoryExplanation;
      freelance: CategoryExplanation;
      portfolio: CategoryExplanation;
      estudos: CategoryExplanation;
    };
    filters: {
      all: string;
      profissionais: string;
      freelance: string;
      portfolio: string;
      estudos: string;
    };
    clickToExplore: string;
  };
  showcase: {
    titleLine1: string;
    titleLine2: string;
    description: string;
  };
  skills: {
    titleLine1: string;
    titleLine2: string;
    categories: {
      frontend: string;
      backend: string;
      tools: string;
    };
    tags: {
      javascript: string[];
      react: string[];
      angular: string[];
      typescript: string[];
      htmlCss: string[];
      python: string[];
      tailwind: string[];
      git: string[];
    };
  };
  contact: {
    eyebrow: string;
    titleLine1: string;
    titleLine2: string;
    titleLine3: string;
    description: string;
    cta: string;
    viewProjects: string;
    downloadCv: string;
    socialTitle: string;
    active: string;
    directEmail?: string;
  };
  footer: {
    tagline: string;
    copyright: string;
  };
  modal: {
    close: string;
    viewGithub: string;
    privateRepo: string;
    viewWeb: string;
    playProject: string;
    openNewTab: string;
    carouselPrev: string;
    carouselNext: string;
    slideOf: string;
    viewVideo: string;
    viewImages: string;
    videoLabel: string;
    securityNote: string;
    details: string;
    repository: string;
    publicRepo: string;
    dragToClose: string;
  };
  cvModal: {
    title: string;
    description: string;
    profile: string;
    language: string;
    profiles: { frontend: string; fullstack: string };
    languages: { pt: string; en: string };
    download: string;
    close: string;
    openInNewTab: string;
  };
  projects: Record<string, ProjectTranslation>;
  experience: Record<string, ExperienceTranslation>;
  trajectory: {
    details: string;
    hideDetails: string;
    title: string;
    description: string;
    work: string;
    learning: string;
    current: string;
    ongoing: string;
    completed: string;
    previous: string;
    next: string;
    stages: string;
    skills: string;
  };
}
