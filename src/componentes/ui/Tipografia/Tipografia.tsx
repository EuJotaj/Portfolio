import type { ElementType, ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/biblioteca/cn';
import styles from './Tipografia.module.css';

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

/**
 * Revelação "escrita" (clip-path da esquerda para a direita) para usar como
 * `variants` num filho. Quem observa a viewport deve ser o PAI, sem clip-path:
 * um elemento recortado em 100% pode não ser visto pelo IntersectionObserver,
 * e aí a animação só disparava quando algo forçava um novo cálculo.
 */
export function variantesEscrita(
  reduzir: boolean | null,
  { duracao = 1.4, atraso = 0, recorte = '-30% $D -40% -5%' } = {}
) {
  return {
    oculto: reduzir ? { opacity: 0 } : { clipPath: `inset(${recorte.replace('$D', '100%')})` },
    visivel: {
      ...(reduzir ? { opacity: 1 } : { clipPath: `inset(${recorte.replace('$D', '-10%')})` }),
      transition: { duration: reduzir ? 0.4 : duracao, ease: EASE_OUT, delay: atraso },
    },
  };
}

/** Props do pai que observa a viewport e dispara `variantesEscrita` nos filhos. */
export const gatilhoNaTela = (margem = '0px 0px -15% 0px') =>
  ({ initial: 'oculto', whileInView: 'visivel', viewport: { once: true, margin: margem } }) as const;

/** "+  (Texto)" — rótulo de seção do design. */
export function Rotulo({
  children,
  className,
  semSinal,
}: {
  children: ReactNode;
  className?: string;
  /** Sem o "+" inicial. */
  semSinal?: boolean;
}) {
  return (
    <p className={cn(styles.rotulo, className)}>
      {!semSinal && <span aria-hidden="true">+</span>}
      <span>({children})</span>
    </p>
  );
}

interface TituloScriptProps {
  texto: string;
  numero: string;
  escuro?: boolean;
  id?: string;
}

/**
 * Título gigante em caligrafia entre duas linhas finas, com o número da seção.
 * Entra com uma revelação da esquerda para a direita, como se fosse escrito.
 */
export function TituloScript({ texto, numero, escuro, id }: TituloScriptProps) {
  const reduzir = useReducedMotion();
  return (
    <motion.div className={cn(styles.tituloScript, escuro && styles.escuro)} {...gatilhoNaTela()}>
      <span className={styles.linhaTopo} aria-hidden="true" />
      <span className={styles.linhaBase} aria-hidden="true" />
      <motion.h2
        id={id}
        className={styles.script}
        variants={variantesEscrita(reduzir, { recorte: '-30% $D -45% -10%' })}
      >
        {texto}
        <span className={styles.numero}>({numero})</span>
      </motion.h2>
    </motion.div>
  );
}

interface LinhasProps {
  linhas: string[];
  as?: ElementType;
  className?: string;
  atraso?: number;
  /** Anima ao montar em vez de ao entrar na tela. */
  imediato?: boolean;
  /** Com `imediato`: segura a animação enquanto for false (ex.: preloader na tela). */
  ativo?: boolean;
}

/**
 * Cada linha sobe de dentro de uma máscara, com stagger de 70ms.
 * O observador fica na máscara (que está sempre no layout): a linha começa
 * fora dela e, como o overflow corta, o IntersectionObserver nunca a veria.
 */
export function LinhasReveladas({
  linhas,
  as: Tag = 'p',
  className,
  atraso = 0,
  imediato,
  ativo = true,
}: LinhasProps) {
  const reduzir = useReducedMotion();
  const gatilho = imediato
    ? { initial: 'oculto', animate: ativo ? 'visivel' : 'oculto' }
    : { initial: 'oculto', whileInView: 'visivel', viewport: { once: true, margin: '0px 0px -10% 0px' } };

  return (
    <Tag className={className}>
      {linhas.map((linha, i) => (
        <motion.span key={i} className={styles.mascara} {...gatilho}>
          <motion.span
            className={styles.linha}
            variants={{
              oculto: reduzir ? { opacity: 0 } : { y: '105%' },
              visivel: {
                ...(reduzir ? { opacity: 1 } : { y: '0%' }),
                transition: { duration: reduzir ? 0.3 : 0.9, ease: EASE_OUT, delay: atraso + i * 0.07 },
              },
            }}
          >
            {linha}
          </motion.span>
        </motion.span>
      ))}
    </Tag>
  );
}

/** Revela um bloco com leve subida (só transform/opacity). */
export function Revelar({
  children,
  className,
  atraso = 0,
  as = 'div',
}: {
  children: ReactNode;
  className?: string;
  atraso?: number;
  as?: 'div' | 'li' | 'section' | 'p';
}) {
  const reduzir = useReducedMotion();
  const Componente = motion[as];
  return (
    <Componente
      className={className}
      initial={reduzir ? { opacity: 0 } : { opacity: 0, y: 24 }}
      whileInView={reduzir ? { opacity: 1 } : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.8, ease: EASE_OUT, delay: atraso }}
    >
      {children}
    </Componente>
  );
}
