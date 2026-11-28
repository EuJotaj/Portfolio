import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useIdioma } from '@/aplicativo/provedores/ProvedorIdioma';
import { NAV_ITEMS } from '@/constantes/navegacao';
import { ASSETS, LINKS, MAILTO } from '@/constantes/recursos';
import { SOCIAL_LINKS } from '@/constantes/conteudo';
import { rolarParaSecao } from '@/biblioteca/rolarParaSecao';
import { ouvirRolagem } from '@/biblioteca/rolagem';
import { bloquearScrollCorpo, desbloquearScrollCorpo } from '@/biblioteca/bloqueioScrollCorpo';
import { cn } from '@/biblioteca/cn';
import styles from './Cabecalho.module.css';

const EASE_DRAWER = [0.32, 0.72, 0, 1] as const;
const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export function Cabecalho() {
  const { t, locale, definirIdioma } = useIdioma();
  const [menuAberto, setMenuAberto] = useState(false);
  const [oculto, setOculto] = useState(false);
  const reduzir = useReducedMotion();
  const botaoMenuRef = useRef<HTMLButtonElement>(null);

  // Some ao rolar para baixo e volta ao rolar para cima.
  useEffect(
    () =>
      ouvirRolagem(({ y, velocidade }) => {
        if (y < window.innerHeight * 0.6) setOculto(false);
        else if (velocidade > 4) setOculto(true);
        else if (velocidade < -4) setOculto(false);
      }),
    []
  );

  useEffect(() => {
    if (!menuAberto) return;
    bloquearScrollCorpo();
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuAberto(false);
    };
    window.addEventListener('keydown', aoTeclar);
    const botao = botaoMenuRef.current;
    return () => {
      desbloquearScrollCorpo();
      window.removeEventListener('keydown', aoTeclar);
      botao?.focus();
    };
  }, [menuAberto]);

  const navegar = (href: string) => {
    setMenuAberto(false);
    // Espera o menu começar a fechar para liberar o scroll.
    window.setTimeout(() => rolarParaSecao(href), 80);
  };

  return (
    <>
      <header className={cn(styles.cabecalho, oculto && !menuAberto && styles.oculto)}>
        <a
          href="#home"
          className={styles.logo}
          onClick={e => {
            e.preventDefault();
            navegar('#home');
          }}
          aria-label="Jota — início"
        >
          <img src={ASSETS.logo} alt="Jota" width={450} height={248} data-logo-cabecalho />
        </a>

        <div className={styles.controles}>
          <button
            type="button"
            className={styles.controle}
            onClick={() => definirIdioma(locale === 'pt' ? 'en' : 'pt')}
            aria-label={t.header.language}
          >
            <span className={styles.idioma}>{locale === 'pt' ? 'EN' : 'PT'}</span>
          </button>
          <button
            ref={botaoMenuRef}
            type="button"
            className={cn(styles.controle, menuAberto && styles.controleAtivo)}
            onClick={() => setMenuAberto(v => !v)}
            aria-expanded={menuAberto}
            aria-controls="menu-principal"
            aria-label={menuAberto ? t.header.close : t.header.menu}
          >
            <span className={cn(styles.hamburguer, menuAberto && styles.x)} aria-hidden="true">
              <span />
              <span />
            </span>
          </button>
        </div>
      </header>

      <AnimatePresence>
        {menuAberto && (
          <motion.nav
            id="menu-principal"
            className={styles.menu}
            initial={reduzir ? { opacity: 0 } : { clipPath: 'inset(0 0 100% 0)' }}
            animate={reduzir ? { opacity: 1 } : { clipPath: 'inset(0 0 0% 0)' }}
            exit={reduzir ? { opacity: 0 } : { clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: reduzir ? 0.2 : 0.7, ease: EASE_DRAWER }}
            aria-label="Menu"
          >
            <ul className={styles.lista}>
              {NAV_ITEMS.map((item, i) => (
                <li key={item.id} className={styles.itemMascara}>
                  <motion.a
                    href={item.href}
                    className={styles.item}
                    onClick={e => {
                      e.preventDefault();
                      navegar(item.href);
                    }}
                    initial={reduzir ? { opacity: 0 } : { y: '110%' }}
                    animate={reduzir ? { opacity: 1 } : { y: '0%' }}
                    exit={reduzir ? { opacity: 0 } : { y: '110%', transition: { duration: 0.25, ease: EASE_OUT } }}
                    transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.25 + i * 0.05 }}
                  >
                    <span className={styles.numeroItem}>0{i + 1}</span>
                    <span className={styles.textoItem}>{t.header.nav[item.id]}</span>
                  </motion.a>
                </li>
              ))}
            </ul>

            <motion.div
              className={styles.rodapeMenu}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.6, duration: 0.5 } }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
            >
              <a href={MAILTO} className={styles.linkMenu}>
                {LINKS.email}
              </a>
              <div className={styles.redesMenu}>
                {SOCIAL_LINKS.map(rede => (
                  <a key={rede.id} href={rede.href} target="_blank" rel="noopener noreferrer" className={styles.linkMenu}>
                    {rede.label} ↗
                  </a>
                ))}
              </div>
              <p className={styles.status}>
                <span className={styles.ponto} aria-hidden="true" />
                {t.header.available}
              </p>
            </motion.div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
