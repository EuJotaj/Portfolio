import { motion } from 'framer-motion';
import { Secao } from '@/componentes/layout/Secao';
import { TextoDividido } from '@/componentes/ui/TextoDividido';
import {
  SiAngular,
  SiGit,
  SiHtml5,
  SiJavascript,
  SiPython,
  SiReact,
  SiTailwindcss,
  SiTypescript,
} from 'react-icons/si';
import { SKILLS } from '@/constantes/conteudo';
import { useIdioma } from '@/aplicativo/provedores/ProvedorIdioma';
import styles from './SecaoHabilidades.module.css';

const ICONE_POR_HABILIDADE: Record<string, typeof SiJavascript> = {
  JavaScript: SiJavascript,
  React: SiReact,
  Angular: SiAngular,
  TypeScript: SiTypescript,
  'HTML5 / CSS3': SiHtml5,
  Python: SiPython,
  'Tailwind CSS': SiTailwindcss,
  'Git / GitHub': SiGit,
};

const RAIO = 30;
const CIRCUNFERENCIA = 2 * Math.PI * RAIO;

function AnelNivel({ nivel }: { nivel: number }) {
  const progresso = (nivel / 100) * CIRCUNFERENCIA;
  return (
    <svg viewBox="0 0 80 80" className={styles.anel} aria-hidden="true">
      <circle cx="40" cy="40" r={RAIO} className={styles.anelFundo} />
      <motion.circle
        cx="40"
        cy="40"
        r={RAIO}
        className={styles.anelProgresso}
        strokeDasharray={CIRCUNFERENCIA}
        initial={{ strokeDashoffset: CIRCUNFERENCIA }}
        whileInView={{ strokeDashoffset: CIRCUNFERENCIA - progresso }}
        viewport={{ once: true }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        transform="rotate(-90 40 40)"
      />
    </svg>
  );
}

export function SecaoHabilidades() {
  const { t } = useIdioma();

  return (
    <Secao id="stack" className={styles.secao}>
      <div className={styles.cabecalho}>
        <div className={styles.sobrancelha}>{t.skills.categories.frontend}</div>
        <TextoDividido
          lines={[t.skills.titleLine1, t.skills.titleLine2]}
          className={styles.titulo}
        />
      </div>

      <ul className={styles.grade}>
        {SKILLS.map((skill, i) => {
          const topicos = t.skills.tags[skill.tagKey as keyof typeof t.skills.tags] ?? [
            t.skills.categories[skill.category],
          ];
          const Icone = ICONE_POR_HABILIDADE[skill.name];

          return (
            <motion.li
              key={skill.id}
              className={styles.card}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className={styles.topo}>
                <div className={styles.anelWrap}>
                  <AnelNivel nivel={skill.level} />
                  {Icone && <Icone className={styles.icone} aria-hidden="true" />}
                </div>
                <div className={styles.meta}>
                  <span className={styles.nome}>{skill.name}</span>
                  <span className={styles.experiencia}>
                    {skill.experience} anos
                  </span>
                </div>
              </div>

              <div className={styles.rodape}>
                <span className={styles.categoria}>{t.skills.categories[skill.category]}</span>
                <span className={styles.status}>
                  <span className={styles.ponto} />
                  {t.contact.active}
                </span>
              </div>

              <div className={styles.tags}>
                {topicos.map(topico => (
                  <span key={`${skill.id}-${topico}`} className={styles.tag}>
                    {topico}
                  </span>
                ))}
              </div>
            </motion.li>
          );
        })}
      </ul>
    </Secao>
  );
}
