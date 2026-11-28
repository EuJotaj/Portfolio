/**
 * Rolagem suave no estilo Lenis (usado no site de referência), sem dependência
 * extra: a roda do mouse define um alvo e um loop com interpolação aproxima a
 * posição real. Teclado, toque e a barra customizada continuam nativos.
 */

type Ouvinte = (estado: { y: number; max: number; velocidade: number }) => void;

const LERP = 0.1;
const ouvintes = new Set<Ouvinte>();

let ativo = false;
let alvo = 0;
let atual = 0;
let animando = false;
let rafId = 0;
let ultimaY = 0;

function maxScroll() {
  return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
}

function limitar(valor: number) {
  return Math.min(Math.max(valor, 0), maxScroll());
}

function notificar() {
  const y = window.scrollY;
  const velocidade = y - ultimaY;
  ultimaY = y;
  ouvintes.forEach(fn => fn({ y, max: maxScroll(), velocidade }));
}

function quadro() {
  atual += (alvo - atual) * LERP;
  if (Math.abs(alvo - atual) < 0.4) {
    atual = alvo;
    animando = false;
  }
  window.scrollTo(0, atual);
  if (animando) rafId = requestAnimationFrame(quadro);
}

function iniciarLoop() {
  if (animando) return;
  animando = true;
  rafId = requestAnimationFrame(quadro);
}

function rolagemBloqueada() {
  return document.body.style.overflow === 'hidden';
}

function aoRodar(evento: WheelEvent) {
  if (evento.ctrlKey || rolagemBloqueada()) return;
  const origem = evento.target as Element | null;
  if (origem?.closest('[data-rolagem-nativa]')) return;
  evento.preventDefault();
  const fator = evento.deltaMode === 1 ? 40 : evento.deltaMode === 2 ? window.innerHeight : 1;
  if (!animando) atual = window.scrollY;
  alvo = limitar(alvo + evento.deltaY * fator);
  iniciarLoop();
}

function aoRolarNativo() {
  // Teclado, barra arrastada ou âncoras: sincroniza o alvo com a posição real.
  if (!animando) {
    alvo = window.scrollY;
    atual = window.scrollY;
  }
  notificar();
}

export function iniciarRolagemSuave() {
  const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const toque = window.matchMedia('(pointer: coarse)').matches;
  window.addEventListener('scroll', aoRolarNativo, { passive: true });
  if (reduzir || toque) {
    return () => window.removeEventListener('scroll', aoRolarNativo);
  }
  ativo = true;
  alvo = atual = ultimaY = window.scrollY;
  document.documentElement.classList.add('rolagem-suave');
  window.addEventListener('wheel', aoRodar, { passive: false });
  return () => {
    ativo = false;
    cancelAnimationFrame(rafId);
    animando = false;
    document.documentElement.classList.remove('rolagem-suave');
    window.removeEventListener('wheel', aoRodar);
    window.removeEventListener('scroll', aoRolarNativo);
  };
}

/** Rola até uma posição. `imediato` pula a interpolação (usado ao arrastar a barra). */
export function rolarPara(y: number, imediato = false) {
  const destino = limitar(y);
  if (!ativo || imediato) {
    cancelAnimationFrame(rafId);
    animando = false;
    alvo = atual = destino;
    window.scrollTo({ top: destino, behavior: ativo || imediato ? 'auto' : 'smooth' });
    return;
  }
  alvo = destino;
  atual = window.scrollY;
  iniciarLoop();
}

export function ouvirRolagem(fn: Ouvinte) {
  ouvintes.add(fn);
  return () => {
    ouvintes.delete(fn);
  };
}

export function alturaMaxima() {
  return maxScroll();
}
