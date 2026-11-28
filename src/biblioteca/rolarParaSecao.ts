import { rolarPara } from './rolagem';

export function rolarParaSecao(href: string) {
  if (!href.startsWith('#')) return;

  const id = href.slice(1);
  const alvo = id ? document.getElementById(id) : null;

  if (!alvo || id === 'home') {
    rolarPara(0);
    if (id) window.history.pushState(null, '', href);
    return;
  }

  const top = alvo.getBoundingClientRect().top + window.scrollY;
  rolarPara(top);
  window.history.pushState(null, '', href);
}
