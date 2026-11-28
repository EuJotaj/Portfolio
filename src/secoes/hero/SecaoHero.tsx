import { useEffect, useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useIdioma } from '@/aplicativo/provedores/ProvedorIdioma';
import { Botao } from '@/componentes/ui/Botao';
import { VideoLiquido } from '@/componentes/ui/VideoLiquido';
import { usePaginaRevelada } from '@/componentes/layout/TelaCarregamento';
import { LinhasReveladas, Rotulo } from '@/componentes/ui/Tipografia';
import { ASSETS } from '@/constantes/recursos';
import { rolarParaSecao } from '@/biblioteca/rolarParaSecao';
import styles from './SecaoHero.module.css';

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export function SecaoHero() {
  const { t } = useIdioma();
  const reduzir = useReducedMotion();
  // A entrada só começa quando o preloader libera a página.
  const revelado = usePaginaRevelada();
  const secaoRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const { scrollYProgress } = useScroll({ target: secaoRef, offset: ['start start', 'end start'] });
  const yVideo = useTransform(scrollYProgress, [0, 1], ['0%', reduzir ? '0%' : '14%']);
  const escalaVideo = useTransform(scrollYProgress, [0, 1], [1, reduzir ? 1 : 1.08]);
  const yTexto = useTransform(scrollYProgress, [0, 1], ['0%', reduzir ? '0%' : '-30%']);
  const opacidadeTexto = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  // Pausa o vídeo quando o hero sai da tela (economiza bateria).
  useEffect(() => {
    const video = videoRef.current;
    const secao = secaoRef.current;
    if (!video || !secao) return;
    if (reduzir) {
      video.pause();
      return;
    }
    const observador = new IntersectionObserver(([entrada]) => {
      if (entrada.isIntersecting) void video.play().catch(() => undefined);
      else video.pause();
    });
    observador.observe(secao);
    return () => observador.disconnect();
  }, [reduzir]);

  return (
    <section ref={secaoRef} id="home" className={styles.hero} aria-label={t.hero.eyebrow}>
      <motion.div
        className={styles.palco}
        style={{ y: yVideo, scale: escalaVideo }}
        initial={reduzir ? { opacity: 0 } : { opacity: 0, x: 80 }}
        animate={revelado ? { opacity: 1, x: 0 } : undefined}
        transition={{ duration: 1.6, ease: EASE_OUT, delay: 0.15 }}
      >
        <video
          ref={videoRef}
          className={styles.video}
          autoPlay={!reduzir}
          muted
          loop
          playsInline
          preload="auto"
          poster={ASSETS.heroVideo.poster}
          aria-hidden="true"
        >
          <source src={ASSETS.heroVideo.webm} type="video/webm" />
          <source src={ASSETS.heroVideo.mp4} type="video/mp4" />
        </video>
        {/* Distorção líquida ao passar o mouse (só desktop, sem reduced-motion). */}
        <VideoLiquido video={videoRef} alinhamentoX={1} />
      </motion.div>


      <motion.div className={styles.conteudo} style={{ y: yTexto, opacity: opacidadeTexto }}>
        {/* Rótulo e título juntos: o rótulo fica colado ao texto que ele apresenta. */}
        <div className={styles.cabecalhoTexto}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={revelado ? { opacity: 1 } : undefined}
            transition={{ delay: 0.35, duration: 0.6 }}
          >
            <Rotulo semSinal>{t.hero.eyebrow}</Rotulo>
          </motion.div>
          <LinhasReveladas as="h1" className={styles.titulo} linhas={t.hero.lines} atraso={0.4} imediato ativo={revelado} />
        </div>
        <motion.div
          className={styles.acoes}
          initial={reduzir ? { opacity: 0 } : { opacity: 0, y: 16 }}
          animate={revelado ? { opacity: 1, y: 0 } : undefined}
          transition={{ delay: 0.85, duration: 0.7, ease: EASE_OUT }}
        >
          <Botao
            href="#projects"
            onClick={e => {
              e.preventDefault();
              rolarParaSecao('#projects');
            }}
          >
            {t.hero.viewProjects}
          </Botao>
          <Botao
            variante="contorno"
            href="#contact"
            onClick={e => {
              e.preventDefault();
              rolarParaSecao('#contact');
            }}
          >
            {t.hero.contactMe}
          </Botao>
        </motion.div>
      </motion.div>

    </section>
  );
}
