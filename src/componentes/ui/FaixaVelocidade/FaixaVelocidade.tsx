import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion';
import { cn } from '@/biblioteca/cn';
import styles from './FaixaVelocidade.module.css';

interface FaixaVelocidadeProps {
  children: ReactNode;
  /** Pixels por segundo em repouso. */
  velocidade?: number;
  /** Move para a direita em vez da esquerda. */
  inverter?: boolean;
  className?: string;
  rotuloAcessivel?: string;
}

/**
 * Faixa infinita que acelera e inverte de direção conforme a velocidade do
 * scroll — o mesmo comportamento das faixas da referência.
 */
export function FaixaVelocidade({
  children,
  velocidade = 60,
  inverter = false,
  className,
  rotuloAcessivel,
}: FaixaVelocidadeProps) {
  const reduzir = useReducedMotion();
  const unidadeRef = useRef<HTMLDivElement>(null);
  const [larguraUnidade, setLarguraUnidade] = useState(0);
  const [copias, setCopias] = useState(3);
  const x = useMotionValue(0);
  const sentido = useRef(1);

  const { scrollY } = useScroll();
  const velocidadeScroll = useVelocity(scrollY);
  const suavizada = useSpring(velocidadeScroll, { damping: 50, stiffness: 400 });
  const fator = useTransform(suavizada, [-2000, 0, 2000], [-4, 0, 4], { clamp: false });

  useEffect(() => {
    const unidade = unidadeRef.current;
    if (!unidade) return;
    const medir = () => {
      const largura = unidade.offsetWidth;
      setLarguraUnidade(largura);
      if (largura > 0) setCopias(Math.max(3, Math.ceil(window.innerWidth / largura) + 2));
    };
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(unidade);
    return () => observador.disconnect();
  }, []);

  useAnimationFrame((_, delta) => {
    if (!larguraUnidade || reduzir) return;
    const f = fator.get();
    // Rolar para baixo mantém o sentido padrão; rolar para cima inverte.
    if (f < -0.05) sentido.current = -1;
    else if (f > 0.05) sentido.current = 1;
    const base = inverter ? 1 : -1;
    const passo = base * sentido.current * velocidade * (Math.min(delta, 64) / 1000) * (1 + Math.abs(f));
    const proximo = (((x.get() + passo) % larguraUnidade) - larguraUnidade) % larguraUnidade;
    x.set(proximo);
  });

  return (
    <div className={cn(styles.faixa, className)} aria-label={rotuloAcessivel} role={rotuloAcessivel ? 'marquee' : undefined}>
      <motion.div className={styles.trilho} style={{ x }} aria-hidden={rotuloAcessivel ? true : undefined}>
        {Array.from({ length: copias }, (_, i) => (
          <div key={i} ref={i === 0 ? unidadeRef : undefined} className={styles.unidade}>
            {children}
          </div>
        ))}
      </motion.div>
    </div>
  );
}
