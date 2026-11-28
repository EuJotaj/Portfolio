import { useEffect, useId, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { useIdioma } from '@/aplicativo/provedores/ProvedorIdioma';
import { LinhasReveladas, Rotulo, TituloScript } from '@/componentes/ui/Tipografia';
import { ASSETS } from '@/constantes/recursos';
import { ORDEM_TRAJETORIA, POSICOES_TRAJETORIA } from '@/constantes/conteudo';
import { cn } from '@/biblioteca/cn';
import { TRAJETORIA_CENTRO, TRAJETORIA_VIEWBOX } from '@/constantes/trajetoriaCaminho';
import { useConsultaMidia } from '@/ganchos/useConsultaMidia';
import styles from './SecaoTrajetoria.module.css';

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
// Só transform/opacity (regras emilkowalski/skills).
const VISIVEL = { opacity: 1, y: 0 };
const OCULTO = { opacity: 0, y: 24 };

export function SecaoTrajetoria() {
  const { t } = useIdioma();
  const reduzir = useReducedMotion();
  const mobile = useConsultaMidia('(max-width: 900px)');
  const canvasRef = useRef<HTMLDivElement>(null);
  const [alcancado, setAlcancado] = useState(reduzir ? POSICOES_TRAJETORIA.length : 0);

  const { scrollYProgress } = useScroll({ target: canvasRef, offset: ['start 70%', 'end 80%'] });
  const progresso = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  const idMascara = useId();
  const caminhoRef = useRef<SVGPathElement>(null);
  // Para cada fração do traço, a maior altura (0–1) que a ponta já alcançou:
  // o card aparece quando a linha chega à altura dele, não por % de scroll.
  const alturaAlcancada = useRef<number[]>([]);

  useEffect(() => {
    const caminho = caminhoRef.current;
    if (!caminho) return;
    const total = caminho.getTotalLength();
    const amostras = 400;
    let maximo = 0;
    alturaAlcancada.current = Array.from({ length: amostras + 1 }, (_, i) => {
      const y = caminho.getPointAtLength((i / amostras) * total).y / TRAJETORIA_VIEWBOX.altura;
      maximo = Math.max(maximo, y);
      return maximo;
    });
  }, []);

  // Re-renderiza só quando um novo card é alcançado, não a cada quadro.
  useMotionValueEvent(progresso, 'change', v => {
    if (reduzir) return;
    const tabela = alturaAlcancada.current;
    if (tabela.length === 0) return;
    const y = tabela[Math.round(Math.min(Math.max(v, 0), 1) * (tabela.length - 1))];
    const n = POSICOES_TRAJETORIA.filter(p => y >= p.y - 0.03).length;
    setAlcancado(atual => (atual === n ? atual : n));
  });

  return (
    <section id="trajectory" className={styles.secao} aria-labelledby="titulo-trajetoria">
      <TituloScript id="titulo-trajetoria" texto={t.trajectory.title} numero="02" />

      <div className={styles.intro}>
        <Rotulo>{t.trajectory.label}</Rotulo>
        <LinhasReveladas className={styles.textoIntro} linhas={t.trajectory.intro} />
      </div>

      <div ref={canvasRef} className={styles.canvas}>
        {/* Uma só linha, desenhada do nada ao longo do próprio traço: a máscara
            é um traço largo que percorre a linha central e revela a arte original. */}
        <svg
          className={styles.linha}
          viewBox={`0 0 ${TRAJETORIA_VIEWBOX.largura} ${TRAJETORIA_VIEWBOX.altura}`}
          aria-hidden="true"
        >
          <defs>
            <mask id={idMascara} maskUnits="userSpaceOnUse">
              <motion.path
                ref={caminhoRef}
                d={TRAJETORIA_CENTRO}
                fill="none"
                stroke="#fff"
                strokeWidth={46}
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ pathLength: reduzir ? 1 : progresso }}
              />
            </mask>
          </defs>
          <image
            href={ASSETS.linhaTrajetoria}
            width={TRAJETORIA_VIEWBOX.largura}
            height={TRAJETORIA_VIEWBOX.altura}
            mask={`url(#${idMascara})`}
          />
        </svg>

        <ol className={styles.cards}>
          {ORDEM_TRAJETORIA.map((etapa, i) => {
            const exp = t.experience[etapa.id];
            const pos = POSICOES_TRAJETORIA[i];
            const visivel = i < alcancado;
            const statusTexto = t.trajectory[etapa.status];
            return (
              <li
                key={etapa.id}
                className={styles.item}
                style={{ left: `${pos.x * 100}%`, top: `${pos.y * 100}%` }}
              >
                <motion.div
                  initial={mobile ? OCULTO : false}
                  {...(mobile
                    ? { whileInView: VISIVEL, viewport: { once: true, margin: '0px 0px -15% 0px' } }
                    : { animate: visivel ? VISIVEL : OCULTO })}
                  transition={{ duration: 0.6, ease: EASE_OUT }}
                >
                  <article className={styles.card}>
                    <header className={styles.cardTopo}>
                      <span className={styles.periodo}>{exp.periodShort}</span>
                      <span
                        className={cn(styles.status, etapa.status !== 'completed' && styles.statusAtivo)}
                        title={statusTexto}
                      >
                        <span className="sr-only">{statusTexto}</span>
                      </span>
                    </header>
                    <p className={styles.ano}>{etapa.ano}</p>
                    <h3 className={styles.cargo}>{exp.role}</h3>
                    <p className={styles.empresa}>{exp.company}</p>
                    <p className={styles.resumo}>{t.trajectory.cards[etapa.id]}</p>
                    <p className={styles.tags}>{exp.skills.slice(0, 3).join(' · ')}</p>
                  </article>
                </motion.div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
