import type { ReactNode } from 'react';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion';
import { useIdioma } from '@/aplicativo/provedores/ProvedorIdioma';
import { ASSETS } from '@/constantes/recursos';
import styles from './TelaCarregamento.module.css';

/** true quando a página já está visível (o preloader começou a sair ou nem apareceu). */
const ContextoPaginaRevelada = createContext(true);

/** Use para segurar animações de entrada até o preloader liberar a página. */
export function usePaginaRevelada() {
  return useContext(ContextoPaginaRevelada);
}

/**
 * O preloader aparece em todo carregamento (como na WebHub). Quem já visitou
 * tem os arquivos em cache, então ele roda numa versão mais curta.
 */
const CHAVE_VISITA = 'jota:ja-visitou';
/** Multiplicador das durações para quem já visitou (1 = ritmo da primeira visita). */
const RITMO_RETORNO = 0.55;
/** Equivalente ao power3.inOut do GSAP. */
const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const;
const EASE_OUT = [0.23, 1, 0.32, 1] as const;
/** Classe no <html> que esconde a logo do cabeçalho até a logo do preloader chegar nela. */
const CLASSE_CARREGANDO = 'preloader-ativo';

function jaVisitou() {
  try {
    return localStorage.getItem(CHAVE_VISITA) === '1';
  } catch {
    return false;
  }
}

interface TelaProps {
  /** Progresso real do carregamento (0–100). */
  progresso: number;
  /** Chamado quando a animação de saída termina. */
  aoTerminar: () => void;
  /** Chamado no início da saída: a página por baixo já pode aparecer. */
  aoComecarSaida: () => void;
  /** Visitante que volta: tudo mais curto. */
  rapido?: boolean;
}

/**
 * Preloader inspirado no da WebHub: a logo "enche" de baixo para cima conforme
 * o carregamento; no fim o fundo sobe e a logo voa até a logo do cabeçalho.
 */
export function TelaCarregamento({ progresso, aoTerminar, aoComecarSaida, rapido = false }: TelaProps) {
  const r = rapido ? RITMO_RETORNO : 1;
  const { t } = useIdioma();
  const reduzir = useReducedMotion();
  const fundoRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const porcentagemRef = useRef<HTMLParagraphElement>(null);
  const saindo = useRef(false);

  // O número exibido persegue o progresso real com suavidade e nunca volta.
  const exibido = useMotionValue(0);
  const recorte = useTransform(exibido, v => `inset(${100 - v}% 0 0 0)`);
  const texto = useTransform(exibido, v => `${Math.round(v)}%`);

  const sair = useCallback(async () => {
    if (saindo.current) return;
    saindo.current = true;
    const fundo = fundoRef.current;
    const logo = logoRef.current;
    const porcentagem = porcentagemRef.current;
    const destino = document.querySelector<HTMLElement>('[data-logo-cabecalho]');
    aoComecarSaida();

    if (!fundo || !logo || !porcentagem || !destino || reduzir) {
      document.documentElement.classList.remove(CLASSE_CARREGANDO);
      if (fundo?.parentElement) await animate(fundo.parentElement, { opacity: 0 }, { duration: 0.3 });
      aoTerminar();
      return;
    }

    // Quanto a logo precisa andar/encolher para cair exatamente na do cabeçalho.
    const de = logo.getBoundingClientRect();
    const para = destino.getBoundingClientRect();
    const dx = para.left + para.width / 2 - (de.left + de.width / 2);
    const dy = para.top + para.height / 2 - (de.top + de.height / 2);
    const escala = para.width / de.width;

    // Coreografia (~1,3s): % some → logo começa a voar → fundo sobe →
    // logo do cabeçalho aparece enquanto a que voou se dissolve.
    void animate(porcentagem, { opacity: 0, y: 10 }, { duration: 0.2 * r, ease: EASE_OUT });
    const voo = animate(
      logo,
      { x: dx, y: dy, scale: escala },
      { duration: 0.65 * r, ease: EASE_IN_OUT, delay: 0.09 * r }
    );
    const subida = animate(fundo, { y: '-100%' }, { duration: 0.65 * r, ease: EASE_IN_OUT, delay: 0.24 * r });
    window.setTimeout(() => {
      document.documentElement.classList.remove(CLASSE_CARREGANDO);
      void animate(logo, { opacity: 0 }, { duration: 0.35 * r, ease: EASE_OUT });
    }, 600 * r);
    await Promise.all([voo, subida]);
    await new Promise(fim => window.setTimeout(fim, 120 * r));
    aoTerminar();
  }, [aoComecarSaida, aoTerminar, reduzir, r]);

  useEffect(() => {
    const controle = animate(exibido, progresso, {
      duration: reduzir ? 0 : 0.45 * r,
      ease: EASE_OUT,
      onComplete: () => {
        if (progresso >= 100) void sair();
      },
    });
    return () => controle.stop();
  }, [progresso, exibido, reduzir, sair, r]);

  return (
    <div
      className={styles.carregamento}
      role="progressbar"
      aria-label={t.preloader.loading}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={progresso}
    >
      <div ref={fundoRef} className={styles.fundo} />
      <div ref={logoRef} className={styles.logo}>
        <img className={styles.logoVazia} src={ASSETS.logo} alt="" width={450} height={248} />
        <motion.img
          className={styles.logoCheia}
          src={ASSETS.logo}
          alt=""
          width={450}
          height={248}
          style={{ clipPath: recorte }}
        />
      </div>
      <p ref={porcentagemRef} className={styles.porcentagem} aria-hidden="true">
        <motion.span>{texto}</motion.span>
      </p>
    </div>
  );
}

export function EnvoltorioTelaCarregamento({ children }: { children: ReactNode }) {
  const [concluido, setConcluido] = useState(false);
  const [revelado, setRevelado] = useState(false);
  const [rapido] = useState(jaVisitou);
  const [progresso, setProgresso] = useState(0);
  const conteudoRef = useRef<HTMLDivElement>(null);

  // Esconde a logo do cabeçalho desde o primeiro quadro (antes do paint).
  if (!concluido && typeof document !== 'undefined') {
    document.documentElement.classList.add(CLASSE_CARREGANDO);
  }

  useEffect(() => {
    if (concluido) return;
    let cancelado = false;
    const limpezas: (() => void)[] = [];
    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.scrollTo(0, 0);

    const documentoPronto = new Promise<void>(resolve => {
      if (document.readyState === 'complete') return resolve();
      const aoCarregar = () => resolve();
      window.addEventListener('load', aoCarregar, { once: true });
      limpezas.push(() => window.removeEventListener('load', aoCarregar));
    });

    // Fontes e imagens não-lazy da primeira dobra; vídeos e PDFs não bloqueiam.
    const imagens = [...(conteudoRef.current?.querySelectorAll('img') ?? [])]
      .filter(imagem => imagem.loading !== 'lazy')
      .map(
        imagem =>
          new Promise<void>(resolve => {
            if (imagem.complete) return resolve();
            imagem.addEventListener('load', () => resolve(), { once: true });
            imagem.addEventListener('error', () => resolve(), { once: true });
          })
      );

    const recursos = [documentoPronto, document.fonts.ready, ...imagens];
    let feitos = 0;
    let terminou = false;
    const terminar = () => {
      if (cancelado || terminou) return;
      terminou = true;
      setProgresso(100);
    };
    // Rede ruim nunca deixa o visitante preso atrás do preloader.
    const trava = window.setTimeout(terminar, 7000);
    void Promise.allSettled(
      recursos.map(recurso =>
        Promise.resolve(recurso).finally(() => {
          feitos += 1;
          if (!cancelado && !terminou) setProgresso(Math.round((feitos / recursos.length) * 100));
        })
      )
    ).then(terminar);

    return () => {
      cancelado = true;
      window.clearTimeout(trava);
      limpezas.forEach(fn => fn());
      document.body.style.overflow = overflowAnterior;
    };
  }, [concluido]);

  const aoComecarSaida = useCallback(() => setRevelado(true), []);
  const aoTerminar = useCallback(() => {
    try {
      localStorage.setItem(CHAVE_VISITA, '1');
    } catch {
      // Sem armazenamento, a próxima visita só não fica na versão rápida.
    }
    document.documentElement.classList.remove(CLASSE_CARREGANDO);
    setConcluido(true);
  }, []);

  return (
    <ContextoPaginaRevelada.Provider value={revelado}>
      <div
        ref={conteudoRef}
        style={{ display: 'contents', visibility: revelado ? undefined : 'hidden' }}
        inert={!concluido}
        aria-hidden={!concluido ? true : undefined}
        aria-busy={!concluido}
      >
        {children}
      </div>
      {!concluido && (
        <TelaCarregamento
          progresso={progresso}
          aoTerminar={aoTerminar}
          aoComecarSaida={aoComecarSaida}
          rapido={rapido}
        />
      )}
    </ContextoPaginaRevelada.Provider>
  );
}
