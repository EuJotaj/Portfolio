import { useIdioma } from '@/aplicativo/provedores/ProvedorIdioma';
import { cn } from '@/biblioteca/cn';
import styles from './SeletorVersao.module.css';

interface Props {
  /** Ids das versões do mesmo projeto, na ordem dos botões. */
  versoes: string[];
  ativa: string;
  aoEscolher: (id: string) => void;
}

/** Alterna entre as versões de um mesmo projeto (ex.: Web / Nativo). */
export function SeletorVersao({ versoes, ativa, aoEscolher }: Props) {
  const { t } = useIdioma();

  return (
    <div className={styles.seletor} role="group" aria-label={t.projectsSection.version}>
      {versoes.map(id => (
        <button
          key={id}
          type="button"
          className={cn(styles.opcao, id === ativa && styles.ativa)}
          onClick={() => aoEscolher(id)}
          aria-pressed={id === ativa}
        >
          {t.projects[id].versao}
        </button>
      ))}
    </div>
  );
}
