export const ASSETS = {
  logo: '/assets/img/jota-logo.png',
  heroVideo: {
    mp4: '/assets/video/hero-stack.mp4',
    webm: '/assets/video/hero-stack.webm',
    poster: '/assets/video/hero-stack-poster.jpg',
  },
  /** Faixa do design em duas partes; o cargo entre elas vem do texto do hero. */
  faixa: {
    logo: '/assets/design/faixa-logo.svg',
    script: '/assets/design/faixa-trajetory-script.svg',
  },
  linhaTrajetoria: '/assets/design/trajetoria-linha.svg',
  anjoEsquerda: '/assets/design/anjo-esquerda.webp',
  anjoDireita: '/assets/design/anjo-direita.webp',
  cv: {
    frontend: { pt: '/CVJota.pdf?v=20261013', en: '/CVJota-en.pdf?v=54c6bfd59074' },
    fullstack: { pt: '/CVJota-fullstack.pdf?v=20261013', en: '/CVJota-fullstack-en.pdf?v=4a9821b87468' },
  },
} as const;

export const JOGOS = {
  marioJump: '/jogos/mario-jump/mario.html',
} as const;

export const LINKS = {
  github: 'https://github.com/EuJotaj',
  linkedin: 'https://www.linkedin.com/in/janildocfariasjunior/',
  email: 'jjcalluete@gmail.com',
  portfolio: 'https://portfoliojotaj.vercel.app/',
} as const;

export const COORDENADAS = '(-7,940800, -34,873100)';

export const MAILTO =
  'mailto:jjcalluete@gmail.com?subject=Contato%20Profissional%20-%20[Seu%20Nome/Empresa]&body=Ol%C3%A1,%20Janildo!%0D%0A%0D%0AEstive%20visitando%20seu%20portf%C3%B3lio%20e%20fiquei%20interessado%20em%20conversar%20sobre%20sua%20experi%C3%AAncia%20com%20desenvolvimento%20Front-End.%0D%0A%0D%0AGostaria%20de%20falar%20sobre:%20[Descreva%20brevemente%20o%20projeto%20ou%20oportunidade]%0D%0A%0D%0AAguardamos%20seu%20retorno!';
