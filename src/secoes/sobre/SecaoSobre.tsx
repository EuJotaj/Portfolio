import { useRef, type ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useIdioma } from '@/aplicativo/provedores/ProvedorIdioma';
import { Revelar, Rotulo } from '@/componentes/ui/Tipografia';
import { ASSETS, COORDENADAS } from '@/constantes/recursos';
import styles from './SecaoSobre.module.css';

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

function Palavra({ children, className, indice }: { children: ReactNode; className: string; indice: number }) {
  const reduzir = useReducedMotion();
  // O observador fica na máscara: a palavra começa fora dela (cortada pelo overflow).
  return (
    <motion.span
      className={styles.mascara}
      initial="oculto"
      whileInView="visivel"
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
    >
      <motion.span
        className={className}
        variants={{
          oculto: reduzir ? { opacity: 0 } : { y: '110%', rotate: 2 },
          visivel: {
            ...(reduzir ? { opacity: 1 } : { y: '0%', rotate: 0 }),
            transition: { duration: 1, ease: EASE_OUT, delay: indice * 0.06 },
          },
        }}
      >
        {children}
      </motion.span>
    </motion.span>
  );
}

export function SecaoSobre() {
  const { t } = useIdioma();
  const s = t.about.statement;
  const reduzir = useReducedMotion();
  const canvasRef = useRef<HTMLDivElement>(null);
  const rotaRef = useRef<HTMLDivElement>(null);

  // Os anjos flutuam em sentidos opostos com o scroll; o percurso é curto para
  // que só a ponta (asa/nuvem) cruze as letras, nunca o miolo da frase.
  const { scrollYProgress } = useScroll({ target: canvasRef, offset: ['start end', 'end start'] });
  const xAnjoEsq = useTransform(scrollYProgress, [0, 1], reduzir ? ['0%', '0%'] : ['-10%', '6%']);
  const yAnjoEsq = useTransform(scrollYProgress, [0, 1], reduzir ? ['0%', '0%'] : ['8%', '-8%']);
  const xAnjoDir = useTransform(scrollYProgress, [0, 1], reduzir ? ['0%', '0%'] : ['10%', '-6%']);
  const yAnjoDir = useTransform(scrollYProgress, [0, 1], reduzir ? ['0%', '0%'] : ['-6%', '8%']);

  // A rota "De → Para" é desenhada com o scroll.
  const { scrollYProgress: progressoRota } = useScroll({ target: rotaRef, offset: ['start 85%', 'center 45%'] });
  const tracado = useTransform(progressoRota, [0, 1], [0, 1]);

  return (
    <section id="about" className={styles.sobre} aria-labelledby="titulo-sobre">
      <div className={styles.cabecalho}>
        <Rotulo>{t.about.label}</Rotulo>
        <span>(01)</span>
      </div>

      <div ref={canvasRef} className={styles.canvas}>
        {/* Transforma a gravura em "tinta": branco vira transparente e o traço
            vira preto com alfa proporcional ao escuro. Sobre o cinza o resultado é o
            mesmo de mix-blend-mode: multiply, mas sem depender do navegador
            compor o blend (em alguns, o fundo branco aparecia como uma caixa). */}
        <svg className={styles.filtros} aria-hidden="true" focusable="false">
          {/* alfa = A − luminância: branco opaco → 0, preto → 1, transparente → 0. */}
          <filter id="anjo-tinta" colorInterpolationFilters="sRGB" x="0" y="0" width="1" height="1">
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -0.2126 -0.7152 -0.0722 1 0"
            />
          </filter>
        </svg>
        <motion.img
          className={`${styles.anjo} ${styles.anjoEsquerda}`}
          src={ASSETS.anjoEsquerda}
          alt=""
          loading="lazy"
          style={{ x: xAnjoEsq, y: yAnjoEsq }}
        />
        <motion.img
          className={`${styles.anjo} ${styles.anjoDireita}`}
          src={ASSETS.anjoDireita}
          alt=""
          loading="lazy"
          style={{ x: xAnjoDir, y: yAnjoDir }}
        />

        <h2 id="titulo-sobre" className={styles.frase}>
          <span className={styles.linhaFrase}>
            <Palavra indice={0} className={styles.grande}>
              {s.code}
            </Palavra>
            <Palavra indice={1} className={styles.serif}>
              {s.notOnly}
            </Palavra>
            <Palavra indice={2} className={styles.script}>
              {s.syntax}
            </Palavra>
          </span>
          <span className={styles.linhaFrase}>
            <Palavra indice={3} className={styles.serif}>
              {s.itIs}
            </Palavra>
            <Palavra indice={4} className={styles.grande}>
              {s.bridge}
            </Palavra>
          </span>
          <span className={styles.linhaFrase}>
            <Palavra indice={5} className={styles.grande}>
              {s.ideas}
            </Palavra>
            <Palavra indice={6} className={styles.scriptGrande}>
              &amp;
            </Palavra>
            <Palavra indice={7} className={styles.grande}>
              {s.people}
            </Palavra>
            <Palavra indice={8} className={styles.pequenoForte}>
              {s.real}
            </Palavra>
          </span>
        </h2>
      </div>

      <div ref={rotaRef} className={styles.rota}>
        <svg className={styles.arco} viewBox="0 0 1300 260" fill="none" aria-hidden="true" preserveAspectRatio="none">
          <path d="M10 230 C 350 -60, 950 -60, 1290 230" stroke="var(--cor-linha)" strokeWidth="1.5" strokeDasharray="6 8" />
          <motion.path
            d="M10 230 C 350 -60, 950 -60, 1290 230"
            stroke="var(--cor-tinta)"
            strokeWidth="1.5"
            style={{ pathLength: tracado }}
          />
          <circle cx="10" cy="230" r="7" fill="var(--cor-tinta)" />
          <circle cx="1290" cy="230" r="7" fill="var(--cor-verde)" />
        </svg>

        <div className={styles.de}>
          <p className={styles.lugar}>
            {t.about.fromLabel}
            <br />
            {t.about.fromPlace}
          </p>
          <p className={styles.coord}>{COORDENADAS}</p>
        </div>

        <Revelar className={styles.bio}>
          <Rotulo className={styles.rotuloBio}>{t.about.whoLabel}</Rotulo>
          <p>{t.about.bio}</p>
        </Revelar>

        <div className={styles.para}>
          <p className={styles.lugar}>
            {t.about.toLabel}
            <br />
            {t.about.toPlace}
          </p>
          <p className={styles.coord}>{t.about.toCoords}</p>
        </div>
      </div>

      <ul className={styles.fatos}>
        {t.about.facts.map((fato, i) => (
          <Revelar as="li" key={fato.label} className={styles.fato} atraso={i * 0.06}>
            <span className={styles.fatoRotulo}>{fato.label}</span>
            <span className={styles.fatoValor}>{fato.value}</span>
          </Revelar>
        ))}
      </ul>
    </section>
  );
}
