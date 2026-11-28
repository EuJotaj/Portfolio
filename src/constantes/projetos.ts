import type { GalleryItem } from '@/tipos';
import type { Translations } from '@/i18n';
import { JOGOS } from './recursos';
import { IMAGENS_PROJETOS } from './imagensProjetos';

export interface ProjectBase {
  id: string;
  category: GalleryItem['category'];
  images: string[];
  video?: string;
  year: string;
  tags: string[];
  github?: string;
  web?: string;
  githubPrivate?: boolean;
  playableUrl?: string;
  maskShape: 'ellipse' | 'hexagon' | 'diamond' | 'blob';
  stackIndex: number;
  /** Selo "Em produção" (projeto ainda em validação). */
  emProducao?: boolean;
  photoStack: {
    rotation: number;
    offsetX: number;
    offsetY: number;
    zIndex: number;
  };
}

export const PROJECTS: ProjectBase[] = [
  {
    id: 'zjtechpdv',
    category: 'freelance',
    emProducao: true,
    images: [...IMAGENS_PROJETOS.zjtechpdv],
    video: '/assets/projetos/zjtechpdv/demonstracao.webm',
    year: '2026',
    tags: [
      'TypeScript',
      'React',
      'Node.js',
      'Express',
      'SQLite',
      'Tailwind CSS',
      'Vite',
      'GitHub Actions',
      'Inno Setup',
      'NFC-e',
      'PDV',
    ],
    githubPrivate: true,
    maskShape: 'diamond',
    stackIndex: 7,
    photoStack: { rotation: 3, offsetX: 10, offsetY: 30, zIndex: 7 },
  },
  {
    id: 'motionstudio',
    category: 'portfolio',
    images: [...IMAGENS_PROJETOS.motionstudio],
    video: '/assets/projetos/motionstudio/demonstracao.mp4',
    year: '2026',
    tags: ['React', 'TypeScript', 'Vite', 'Web Animations API', 'React Bits'],
    // github: 'https://github.com/EuJotaj/MotionStudio',
    githubPrivate: true,
    web: 'https://motionstudiodesign.vercel.app/',
    maskShape: 'hexagon',
    stackIndex: 6,
    photoStack: { rotation: 0, offsetX: 0, offsetY: 0, zIndex: 6 },
  },
  {
    id: 'fincontrol',
    category: 'portfolio',
    images: [...IMAGENS_PROJETOS.fincontrol],
    year: '2026',
    tags: ['Angular', 'Java'],
    github: 'https://github.com/EuJotaj/FinControl',
    maskShape: 'ellipse',
    stackIndex: 0,
    photoStack: { rotation: -6, offsetX: 0, offsetY: 0, zIndex: 3 },
  },
  {
    id: 'seakalm',
    category: 'estudos',
    images: [...IMAGENS_PROJETOS.seakalm],
    year: '2025',
    tags: ['JavaScript (jQuery)', 'HTML5', 'CSS3'],
    github: 'https://github.com/EuJotaj/SeaKalm',
    maskShape: 'hexagon',
    stackIndex: 1,
    photoStack: { rotation: 4, offsetX: 60, offsetY: 40, zIndex: 2 },
  },
  {
    id: 'sonorus',
    category: 'portfolio',
    images: [...IMAGENS_PROJETOS.sonorus],
    year: '2026',
    tags: ['Python', 'JavaScript (jQuery)', 'HTML5', 'CSS3'],
    github: 'https://github.com/EuJotaj/Sonorus',
    maskShape: 'diamond',
    stackIndex: 2,
    photoStack: { rotation: -3, offsetX: -50, offsetY: 80, zIndex: 1 },
  },
  {
    id: 'mario',
    category: 'estudos',
    images: [...IMAGENS_PROJETOS.mario],
    year: '2026',
    tags: ['JavaScript (jQuery)', 'HTML5', 'CSS3'],
    github: 'https://github.com/EuJotaj/MarioJump',
    playableUrl: JOGOS.marioJump,
    maskShape: 'blob',
    stackIndex: 3,
    photoStack: { rotation: 7, offsetX: 30, offsetY: 120, zIndex: 4 },
  },
  {
    id: 'omsys',
    category: 'profissionais',
    images: [...IMAGENS_PROJETOS.omsys],
    year: '2026',
    tags: ['JavaScript (jQuery)', 'HTML5', 'CSS3'],
    githubPrivate: true,
    maskShape: 'ellipse',
    stackIndex: 4,
    photoStack: { rotation: -4, offsetX: -20, offsetY: 60, zIndex: 2 },
  },
  {
    id: 'imip',
    category: 'estudos',
    images: [...IMAGENS_PROJETOS.imip],
    year: '2026',
    tags: ['React', 'Flask', 'MySQL'],
    github: 'https://github.com/EuJotaj/Projeto_Imip',
    maskShape: 'blob',
    stackIndex: 5,
    photoStack: { rotation: 2, offsetX: 20, offsetY: 90, zIndex: 5 },
  },
];

export function getLocalizedProject(base: ProjectBase, t: Translations): GalleryItem {
  const copy = t.projects[base.id];
  const image = base.images[0];
  const hoverImage = base.images[1] ?? base.images[0];

  return {
    id: base.id,
    category: base.category,
    images: base.images,
    video: base.video,
    image,
    hoverImage,
    year: base.year,
    tags: base.tags,
    github: base.github,
    web: base.web,
    githubPrivate: base.githubPrivate,
    playableUrl: base.playableUrl,
    maskShape: base.maskShape,
    emProducao: base.emProducao,
    title: copy.title,
    description: copy.description,
    shortDescription: copy.shortDescription,
    aviso: copy.aviso,
  };
}

export function getProjectById(id: string, t: Translations): GalleryItem | undefined {
  const base = PROJECTS.find(p => p.id === id);
  return base ? getLocalizedProject(base, t) : undefined;
}

export const PHOTO_STACK_PROJECT_IDS = PROJECTS.filter(p => p.stackIndex < 4)
  .sort((a, b) => a.stackIndex - b.stackIndex)
  .map(p => p.id);
