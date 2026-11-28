import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/biblioteca/cn';
import styles from './Botao.module.css';

type Variante = 'escuro' | 'contorno' | 'contornoClaro' | 'verde';

interface BaseProps {
  variante?: Variante;
  seta?: boolean;
  children: ReactNode;
  className?: string;
}

type BotaoProps = BaseProps &
  (
    | ({ href: string } & AnchorHTMLAttributes<HTMLAnchorElement>)
    | ({ href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>)
  );

export function Botao({ variante = 'escuro', seta = true, children, className, ...resto }: BotaoProps) {
  const classe = cn(styles.botao, styles[variante], className);
  const conteudo = (
    <>
      <span className={styles.rotulo}>{children}</span>
      {seta && (
        <span className={styles.seta} aria-hidden="true">
          <span>→</span>
          <span>→</span>
        </span>
      )}
    </>
  );

  if ('href' in resto && resto.href !== undefined) {
    const { href, ...link } = resto as AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };
    return (
      <a href={href} className={classe} {...link}>
        {conteudo}
      </a>
    );
  }

  const botao = resto as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button type="button" className={classe} {...botao}>
      {conteudo}
    </button>
  );
}
