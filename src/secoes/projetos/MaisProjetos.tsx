import { useId, useState, type PointerEvent as EventoPonteiro } from 'react';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { useIdioma } from '@/aplicativo/provedores/ProvedorIdioma';
import { useModalProjeto } from '@/aplicativo/provedores/ProvedorModalProjeto';
import { cn } from '@/biblioteca/cn';
import { useConsultaMidia } from '@/ganchos/useConsultaMidia';
import type { GalleryItem } from '@/tipos';
import styles from './SecaoProjetos.module.css';

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;

export function MaisProjetos({ projetos }: { projetos: GalleryItem[] }) {
  const { t } = useIdioma();
  const { abrirProjeto, idProjetoAtivo } = useModalProjeto();
  const reduzir = useReducedMotion();
  // A prévia segue o cursor: só faz sentido com mouse.
  const comHover = useConsultaMidia('(hover: hover) and (pointer: fine)');
  const [aberto, setAberto] = useState(false);
  const [emFoco, setEmFoco] = useState<string | null>(null);
  const idConteudo = useId();
  const textos = t.projectsSection;

  // Prévia que segue o cursor sobre a lista (como a lista "Works" da referência).
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const xSuave = useSpring(x, { stiffness: 300, damping: 30, mass: 0.5 });
  const ySuave = useSpring(y, { stiffness: 300, damping: 30, mass: 0.5 });
  const projetoEmFoco = projetos.find(p => p.id === emFoco);

  const aoMover = (e: EventoPonteiro<HTMLUListElement>) => {
    x.set(e.clientX);
    y.set(e.clientY);
  };

  return (
    <div className={styles.mais}>
      <button
        type="button"
        className={styles.barraMais}
        onClick={() => setAberto(v => !v)}
        aria-expanded={aberto}
        aria-controls={idConteudo}
      >
        <span className={cn(styles.circuloMais, aberto && styles.circuloAberto)} aria-hidden="true">
          <span />
          <span />
        </span>
        <span className={styles.tituloMais}>
          {textos.more}
          <span className={styles.contagem}>({String(projetos.length).padStart(2, '0')})</span>
        </span>
        <span className={styles.acaoMais}>
          {aberto ? textos.close : textos.open}
          <span className={cn(styles.setaMais, aberto && styles.setaAberta)} aria-hidden="true">
            ↓
          </span>
        </span>
      </button>

      <AnimatePresence initial={false}>
        {aberto && (
          <motion.div
            id={idConteudo}
            className={styles.conteudoMais}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduzir ? 0.2 : 0.7, ease: EASE_IN_OUT }}
          >
            <div className={styles.cabecalhoLista} aria-hidden="true">
              <span>{textos.columns.project}</span>
              <span>{textos.columns.category}</span>
              <span>{textos.columns.stack}</span>
              <span>{textos.columns.year}</span>
            </div>
            <ul className={styles.lista} onPointerMove={aoMover} onPointerLeave={() => setEmFoco(null)}>
              {projetos.map((projeto, i) => (
                <motion.li
                  key={projeto.id}
                  initial={reduzir ? { opacity: 0 } : { opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.15 + i * 0.06 }}
                >
                  <button
                    type="button"
                    className={styles.linhaLista}
                    onClick={() => abrirProjeto(projeto.id)}
                    onPointerEnter={() => setEmFoco(projeto.id)}
                    onFocus={() => setEmFoco(projeto.id)}
                    onBlur={() => setEmFoco(null)}
                  >
                    <span className={styles.nomeLista}>{projeto.title}</span>
                    <span>{textos.categories[projeto.category]}</span>
                    <span className={styles.stackLista}>{projeto.tags.slice(0, 3).join(' · ')}</span>
                    <span className={styles.anoLista}>
                      {projeto.year}
                      <span className={styles.setaLista} aria-hidden="true">
                        →
                      </span>
                    </span>
                  </button>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {aberto && projetoEmFoco && comHover && !idProjetoAtivo && !reduzir && (
          <motion.div
            key="previa"
            className={styles.previa}
            style={{ x: xSuave, y: ySuave }}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.25, ease: EASE_OUT }}
            aria-hidden="true"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.img
                key={projetoEmFoco.id}
                src={projetoEmFoco.image}
                alt=""
                initial={{ opacity: 0, scale: 1.08 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35, ease: EASE_OUT }}
              />
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
