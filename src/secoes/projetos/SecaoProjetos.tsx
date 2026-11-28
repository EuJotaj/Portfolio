import { useIdioma } from '@/aplicativo/provedores/ProvedorIdioma';
import { LinhasReveladas, Rotulo, TituloScript } from '@/componentes/ui/Tipografia';
import { CORES_FAIXA_PROJETO, PROJETOS_DESTAQUE, PROJETOS_EXTRAS } from '@/constantes/conteudo';
import { ProjetoDestaque } from './ProjetoDestaque';
import { MaisProjetos } from './MaisProjetos';
import styles from './SecaoProjetos.module.css';

export function SecaoProjetos() {
  const { t, projects } = useIdioma();
  const destaques = PROJETOS_DESTAQUE.map(id => projects.find(p => p.id === id)).filter(p => p !== undefined);
  const extras = PROJETOS_EXTRAS.map(id => projects.find(p => p.id === id)).filter(p => p !== undefined);

  return (
    <section id="projects" className={styles.secao} aria-labelledby="titulo-projetos">
      <div className={styles.topo}>
        <TituloScript id="titulo-projetos" texto={t.projectsSection.title} numero="03" />
        <div className={styles.intro}>
          <Rotulo>{t.projectsSection.label}</Rotulo>
          <LinhasReveladas className={styles.textoIntro} linhas={t.projectsSection.intro} />
        </div>
        <div className={styles.colunas} aria-hidden="true">
          <span>{t.projectsSection.number}</span>
          <span>{t.projectsSection.project}</span>
        </div>
      </div>

      {destaques.map((projeto, i) => (
        <ProjetoDestaque
          key={projeto.id}
          projeto={projeto}
          indice={i}
          cor={CORES_FAIXA_PROJETO[i % CORES_FAIXA_PROJETO.length]}
        />
      ))}

      <MaisProjetos projetos={extras} />
    </section>
  );
}
