import { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { useIdioma } from '@/aplicativo/provedores/ProvedorIdioma';
import { EXPERIENCE_IDS } from '@/constantes/conteudo';
import styles from './TrajetoriaScroll.module.css';

type EtapaId = (typeof EXPERIENCE_IDS)[number];

const ETAPAS = {
  exp0: { type: 'work', year: '2026', status: 'current' },
  exp1: { type: 'work', year: '2025', status: 'completed' },
  exp2: { type: 'work', year: '2024', status: 'completed' },
  exp3: { type: 'learning', year: '2028', status: 'ongoing' },
  exp4: { type: 'learning', year: '2026', status: 'ongoing' },
} as const;

export function TrajetoriaScroll() {
  const { t } = useIdioma();
  const ref = useRef<HTMLElement>(null);
  const reduzir = useReducedMotion() ?? false;
  const [etapaAtiva, setEtapaAtiva] = useState<EtapaId | null>(null);
  const [habilidadeAtiva, setHabilidadeAtiva] = useState<string | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 60%'] });
  const total = EXPERIENCE_IDS.length;

  return (
    <section ref={ref} id="career" className={styles.secao} aria-labelledby="trajectory-title">
      <header className={styles.cabecalho}>
        <h2 id="trajectory-title" className={styles.titulo}>
          {t.trajectory.title}
        </h2>
      </header>

      <div className={styles.linha}>
        <svg className={styles.trilha} viewBox="0 0 2 100" preserveAspectRatio="none" aria-hidden="true">
          <line x1="1" y1="0" x2="1" y2="100" className={styles.trilhaFundo} vectorEffect="non-scaling-stroke" />
          <motion.line
            x1="1"
            y1="0"
            x2="1"
            y2="100"
            className={styles.trilhaAtiva}
            vectorEffect="non-scaling-stroke"
            style={{ pathLength: reduzir ? 1 : scrollYProgress }}
          />
        </svg>

        <ol className={styles.lista}>
          {EXPERIENCE_IDS.map((id, indice) => (
            <Etapa
              key={id}
              id={id}
              indice={indice}
              total={total}
              progresso={scrollYProgress}
              reduzir={reduzir}
              etapaAtiva={etapaAtiva}
              onEtapa={setEtapaAtiva}
              habilidadeAtiva={habilidadeAtiva}
              onHabilidade={setHabilidadeAtiva}
            />
          ))}
        </ol>
      </div>
    </section>
  );
}

interface EtapaProps {
  id: EtapaId;
  indice: number;
  total: number;
  progresso: MotionValue<number>;
  reduzir: boolean;
  etapaAtiva: EtapaId | null;
  onEtapa: (id: EtapaId | null) => void;
  habilidadeAtiva: string | null;
  onHabilidade: (skill: string | null) => void;
}

function Etapa({
  id,
  indice,
  total,
  progresso,
  reduzir,
  etapaAtiva,
  onEtapa,
  habilidadeAtiva,
  onHabilidade,
}: EtapaProps) {
  const { t } = useIdioma();
  const meta = ETAPAS[id];
  const item = t.experience[id];
  const esquerda = indice % 2 === 0;
  const limiar = indice / total;

  const noEscala = useTransform(progresso, [limiar, limiar + 0.08], [0, 1]);
  const cartaoOpacidade = useTransform(progresso, [limiar + 0.02, limiar + 0.14], [0, 1]);
  const cartaoX = useTransform(
    progresso,
    [limiar + 0.02, limiar + 0.14],
    [reduzir ? 0 : esquerda ? -36 : 36, 0],
  );

  const ativa = etapaAtiva === id;
  const relacionada = habilidadeAtiva !== null && item.skills.includes(habilidadeAtiva);

  return (
    <li className={`${styles.etapa} ${esquerda ? styles.esquerda : styles.direita}`}>
      <motion.span
        className={`${styles.no} ${ativa ? styles.noAtivo : ''}`}
        style={{ scale: noEscala, opacity: noEscala }}
        aria-hidden="true"
      />

      <motion.article
        className={`${styles.cartao} ${ativa ? styles.cartaoAtivo : ''} ${relacionada ? styles.cartaoRelacionado : ''}`}
        style={{ opacity: cartaoOpacidade, x: cartaoX }}
        onMouseEnter={() => onEtapa(id)}
        onMouseLeave={() => onEtapa(null)}
      >
        <div className={styles.topo}>
          <span className={styles.periodo}>{item.period}</span>
          <span className={`${styles.tipo} ${meta.type === 'work' ? styles.tipoTrabalho : styles.tipoEstudo}`}>
            {t.trajectory[meta.type]}
          </span>
        </div>
        <h3 className={styles.empresa}>{item.company}</h3>
        <p className={styles.cargo}>{item.role}</p>
        <p className={styles.descricao}>{item.description}</p>
        <div className={styles.habilidades}>
          {item.skills.map(skill => (
            <span
              key={skill}
              tabIndex={0}
              className={`${styles.chip} ${habilidadeAtiva === skill ? styles.chipAtivo : ''}`}
              onMouseEnter={() => onHabilidade(skill)}
              onMouseLeave={() => onHabilidade(null)}
              onFocus={() => onHabilidade(skill)}
              onBlur={() => onHabilidade(null)}
            >
              {skill}
            </span>
          ))}
        </div>
      </motion.article>
    </li>
  );
}
