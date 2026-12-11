import { motion, useReducedMotion } from 'framer-motion';
import { useIdioma } from '@/aplicativo/provedores/ProvedorIdioma';
import { useModalProjeto } from '@/aplicativo/provedores/ProvedorModalProjeto';
import { Botao } from '@/componentes/ui/Botao';
import { gatilhoNaTela, LinhasReveladas, Revelar, Rotulo, variantesEscrita } from '@/componentes/ui/Tipografia';
import type { GalleryItem } from '@/tipos';
import styles from './SecaoProjetos.module.css';


interface Props {
  projeto: GalleryItem;
  indice: number;
  total: number;
}

export function ProjetoDestaque({ projeto, indice, total }: Props) {
  const { t } = useIdioma();
  const { abrirProjeto } = useModalProjeto();
  const reduzir = useReducedMotion();
  const textos = t.projectsSection;
  const destaque = textos.featured[projeto.id];
  const imagens = [0, 1, 2].map(i => projeto.images[i % projeto.images.length]);
  const abrir = () => abrirProjeto(projeto.id);

  return (
    <article className={styles.projeto} aria-labelledby={`projeto-${projeto.id}`}>
      {indice > 0 && (
        <motion.div
          className={styles.divisor}
          aria-hidden="true"
          initial="oculto"
          whileInView="visivel"
          viewport={{ once: true, margin: '0px 0px -15% 0px' }}
        >
          <motion.span
            className={styles.divisorLinha}
            variants={{ oculto: { scaleX: reduzir ? 1 : 0 }, visivel: { scaleX: 1 } }}
            transition={{ duration: 1.1, ease: [0.23, 1, 0.32, 1] }}
          />
          <motion.span
            className={styles.divisorContador}
            variants={{ oculto: { opacity: reduzir ? 1 : 0, y: reduzir ? 0 : 8 }, visivel: { opacity: 1, y: 0 } }}
            transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1], delay: reduzir ? 0 : 0.25 }}
          >
            {String(indice + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </motion.span>
        </motion.div>
      )}
      <div className={styles.grade}>
        {/* Observa a coluna (sem clip-path), não o número recortado. */}
        <motion.div className={styles.colunaNumero} {...gatilhoNaTela('0px 0px -10% 0px')}>
          <motion.span
            className={styles.numero}
            aria-hidden="true"
            variants={variantesEscrita(reduzir, { duracao: 1.3, recorte: '-10% $D -20% -10%' })}
          >
            {indice + 1}
          </motion.span>
        </motion.div>

        <div className={styles.colunaInfo}>
          <div className={styles.metaProjeto}>
            <Rotulo>
              {textos.categories[projeto.category]} · {projeto.year}
            </Rotulo>
            {projeto.emProducao && <span className={styles.seloProducao}>{textos.inProduction}</span>}
          </div>
          <h3 id={`projeto-${projeto.id}`} className={styles.nome}>
            <span className={styles.pontoVerde} aria-hidden="true" />
            {projeto.title}
          </h3>

          {destaque && (
            <dl className={styles.tabela}>
              {destaque.rows.map(([chave, valor], i) => (
                <Revelar key={chave} className={styles.linhaTabela} atraso={i * 0.05}>
                  <dt>{chave}</dt>
                  <dd>{valor}</dd>
                </Revelar>
              ))}
            </dl>
          )}

          <div className={styles.acoes}>
            <Botao onClick={abrir}>{textos.viewProject}</Botao>
            {projeto.web ? (
              <Botao variante="contorno" href={projeto.web} target="_blank" rel="noopener noreferrer">
                {textos.web}
              </Botao>
            ) : projeto.github && !projeto.githubPrivate ? (
              <Botao variante="contorno" href={projeto.github} target="_blank" rel="noopener noreferrer">
                {textos.github}
              </Botao>
            ) : (
              <span className={styles.privado}>{textos.privateRepo}</span>
            )}
          </div>
        </div>
      </div>

      <div className={styles.sobreProjeto}>
        <Rotulo>{textos.aboutProject}</Rotulo>
        <LinhasReveladas
          className={styles.resumo}
          linhas={destaque?.summary ?? [projeto.shortDescription]}
        />
      </div>

      <ul className={styles.prints}>
        {imagens.map((src, i) => (
          <Revelar as="li" key={`${src}-${i}`} atraso={i * 0.08} className={styles.printItem}>
            <button type="button" className={styles.print} onClick={abrir} aria-label={`${projeto.title} — ${textos.captions[i]}`}>
              <img src={src} alt="" loading="lazy" />
              <span className={styles.printVer} aria-hidden="true">
                {textos.viewProject} →
              </span>
            </button>
            <span className={styles.legenda}>{textos.captions[i]}</span>
          </Revelar>
        ))}
      </ul>
    </article>
  );
}
