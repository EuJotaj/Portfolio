import { useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import type { IconType } from 'react-icons';
import {
  SiAngular,
  SiCss,
  SiGit,
  SiGithub,
  SiHtml5,
  SiJavascript,
  SiPython,
  SiReact,
  SiTailwindcss,
  SiTypescript,
} from 'react-icons/si';
import styles from './HeroTecnologias.module.css';

interface Tecnologia {
  nome: string;
  Icone: IconType;
  cor: string;
  x: number;
  y: number;
  tamanho: number;
  profundidade: number;
}

const TECNOLOGIAS: Tecnologia[] = [
  { nome: 'React', Icone: SiReact, cor: '#61DAFB', x: 50, y: 44, tamanho: 118, profundidade: 1 },
  { nome: 'TypeScript', Icone: SiTypescript, cor: '#3178C6', x: 26, y: 30, tamanho: 82, profundidade: 0.6 },
  { nome: 'JavaScript', Icone: SiJavascript, cor: '#F7DF1E', x: 74, y: 28, tamanho: 80, profundidade: 0.7 },
  { nome: 'Angular', Icone: SiAngular, cor: '#DD0031', x: 16, y: 62, tamanho: 70, profundidade: 0.45 },
  { nome: 'Python', Icone: SiPython, cor: '#3776AB', x: 84, y: 60, tamanho: 74, profundidade: 0.5 },
  { nome: 'HTML5', Icone: SiHtml5, cor: '#E34F26', x: 38, y: 74, tamanho: 60, profundidade: 0.35 },
  { nome: 'CSS3', Icone: SiCss, cor: '#1572B6', x: 66, y: 76, tamanho: 60, profundidade: 0.35 },
  { nome: 'Tailwind', Icone: SiTailwindcss, cor: '#06B6D4', x: 8, y: 18, tamanho: 56, profundidade: 0.25 },
  { nome: 'Git', Icone: SiGit, cor: '#F05032', x: 92, y: 22, tamanho: 56, profundidade: 0.25 },
  { nome: 'GitHub', Icone: SiGithub, cor: '#F0F0F0', x: 60, y: 14, tamanho: 52, profundidade: 0.3 },
];

export function HeroTecnologias() {
  const areaRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const suaX = useSpring(mouseX, { stiffness: 60, damping: 18 });
  const suaY = useSpring(mouseY, { stiffness: 60, damping: 18 });

  useEffect(() => {
    const area = areaRef.current;
    if (!area) return;
    const mover = (e: PointerEvent) => {
      const r = area.getBoundingClientRect();
      mouseX.set(((e.clientX - r.left) / r.width - 0.5) * 2);
      mouseY.set(((e.clientY - r.top) / r.height - 0.5) * 2);
    };
    const zerar = () => {
      mouseX.set(0);
      mouseY.set(0);
    };
    area.addEventListener('pointermove', mover);
    area.addEventListener('pointerleave', zerar);
    return () => {
      area.removeEventListener('pointermove', mover);
      area.removeEventListener('pointerleave', zerar);
    };
  }, [mouseX, mouseY]);

  return (
    <div ref={areaRef} className={styles.campo} aria-hidden="true">
      <div className={styles.halo} />
      {TECNOLOGIAS.map((t, i) => (
        <TecnologiaFlutuante key={t.nome} tec={t} indice={i} suaX={suaX} suaY={suaY} />
      ))}
    </div>
  );
}

function TecnologiaFlutuante({
  tec,
  indice,
  suaX,
  suaY,
}: {
  tec: Tecnologia;
  indice: number;
  suaX: ReturnType<typeof useSpring>;
  suaY: ReturnType<typeof useSpring>;
}) {
  const deslocX = useTransform(suaX, v => v * tec.profundidade * 28);
  const deslocY = useTransform(suaY, v => v * tec.profundidade * 28);
  const { Icone } = tec;

  return (
    <motion.div
      className={styles.item}
      style={{
        left: `${tec.x}%`,
        top: `${tec.y}%`,
        width: tec.tamanho,
        height: tec.tamanho,
        x: deslocX,
        y: deslocY,
      }}
      initial={{ opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.3 + indice * 0.07, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        className={styles.flutuar}
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 4 + indice * 0.3, repeat: Infinity, ease: 'easeInOut' }}
      >
        <div className={styles.cartao} style={{ ['--cor' as string]: tec.cor }}>
          <Icone size={tec.tamanho * 0.5} color={tec.cor} />
        </div>
        <span className={styles.rotulo}>{tec.nome}</span>
      </motion.div>
    </motion.div>
  );
}
