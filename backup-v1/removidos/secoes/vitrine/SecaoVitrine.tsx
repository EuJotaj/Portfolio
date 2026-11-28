import { motion } from 'framer-motion';
import { Secao } from '@/componentes/layout/Secao';
import { TextoDividido } from '@/componentes/ui/TextoDividido';
import { useIdioma } from '@/aplicativo/provedores/ProvedorIdioma';
import { useModalProjeto } from '@/aplicativo/provedores/ProvedorModalProjeto';
import styles from './SecaoVitrine.module.css';

export function SecaoVitrine() {
  const { projects, t } = useIdioma();
  const { abrirProjeto } = useModalProjeto();

  return (
    <Secao id="showcase">
      <div className={styles.cabecalho}>
        <TextoDividido
          lines={[t.showcase.titleLine1, t.showcase.titleLine2]}
          className={styles.titulo}
        />
        <p className={styles.descricao}>{t.showcase.description}</p>
      </div>

      <ul className={styles.grade}>
        {projects.map((projeto, i) => {
          const temHover = projeto.images.length > 1;
          return (
            <motion.li
              key={projeto.id}
              className={styles.item}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.6, delay: (i % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
            >
              <button
                type="button"
                className={styles.card}
                onClick={() => abrirProjeto(projeto.id)}
                aria-label={projeto.title}
              >
                <div className={styles.midia}>
                  <img src={projeto.image} alt="" className={styles.imagem} loading="lazy" />
                  {temHover && (
                    <img
                      src={projeto.hoverImage}
                      alt=""
                      className={styles.imagemHover}
                      loading="lazy"
                    />
                  )}
                  <span className={styles.ano}>{projeto.year}</span>
                </div>

                <div className={styles.texto}>
                  <h3 className={styles.nomeProjeto}>{projeto.title}</h3>
                  <p className={styles.resumo}>{projeto.shortDescription}</p>
                  <div className={styles.tags}>
                    {projeto.tags.slice(0, 4).map(tag => (
                      <span key={tag} className={styles.tag}>
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </button>
            </motion.li>
          );
        })}
      </ul>
    </Secao>
  );
}
