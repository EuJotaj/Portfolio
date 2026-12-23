import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useDragControls,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type PanInfo,
} from 'framer-motion';
import { CarrosselImagens } from '@/componentes/ui/CarrosselImagens';
import { SeletorVersao } from '@/componentes/ui/SeletorVersao';
import { useModalProjeto } from '@/aplicativo/provedores/ProvedorModalProjeto';
import { useIdioma } from '@/aplicativo/provedores/ProvedorIdioma';
import { getProjectById } from '@/constantes/projetos';
import { cn } from '@/biblioteca/cn';
import type { GalleryItem, VideoProjeto } from '@/tipos';
import type { Translations } from '@/i18n';
import styles from './ModalProjeto.module.css';

/** Curva de gaveta (iOS / Vaul): entrada longa e macia, sem "quique". */
const EASE_GAVETA = [0.32, 0.72, 0, 1] as const;
const ENTRADA = { duration: 0.6, ease: EASE_GAVETA };
const SAIDA = { duration: 0.32, ease: EASE_GAVETA };
/** Arrastar além disso (px) ou soltar rápido fecha o painel. */
const LIMIAR_FECHAR = 140;
const VELOCIDADE_FECHAR = 600;

const SELETOR_FOCAVEL =
  'a[href], button:not([disabled]), video[controls], [tabindex]:not([tabindex="-1"]), input, select, textarea';

function MidiaProjeto({ project, labels }: { project: GalleryItem; labels: Translations['modal'] }) {
  const videos: VideoProjeto[] =
    project.videos ??
    (project.video ? [{ src: project.video, capa: project.image, rotulo: labels.viewVideo, legenda: '' }] : []);
  // Índice do vídeo aberto; igual a videos.length, mostra as imagens.
  const [aba, setAba] = useState(0);
  const video = videos[aba];
  const temLegenda = videos.some(v => v.legenda);
  // Telas inteiras (project.videos): o seletor fica acima da mídia, para não cobri-las.
  const seletorFora = Boolean(project.videos);

  const seletor = videos.length > 0 && (
    <div className={cn(styles.seletorMidia, seletorFora && styles.seletorFora)} role="group" aria-label={project.title}>
      {[...videos.map(v => v.rotulo), labels.viewImages].map((rotulo, i) => (
        <button
          key={rotulo}
          type="button"
          className={cn(styles.opcaoMidia, aba === i && styles.opcaoMidiaAtiva)}
          onClick={() => setAba(i)}
          aria-pressed={aba === i}
        >
          {rotulo}
        </button>
      ))}
    </div>
  );

  return (
    <div>
      {seletorFora && seletor}
      <div className={styles.midia}>
        {!seletorFora && seletor}
        {video ? (
          <video
            key={video.src}
            className={styles.video}
            src={video.src}
            poster={video.capa}
            controls
            playsInline
            preload="metadata"
            aria-label={`${labels.videoLabel}: ${project.title}${video.legenda && ` — ${video.legenda}`}`}
          />
        ) : (
          <CarrosselImagens
            images={project.images}
            alt={project.title}
            resetKey={project.id}
            className={styles.carrossel}
            ajustarImagem={Boolean(project.videos)}
            labels={{
              prev: labels.carouselPrev,
              next: labels.carouselNext,
              slideOf: labels.slideOf,
            }}
          />
        )}
      </div>
      {temLegenda && (
        <p className={styles.legendaMidia} aria-live="polite">
          {video?.legenda}
        </p>
      )}
    </div>
  );
}

/**
 * Painel de estudo de caso que sobe de baixo (bottom sheet) ocupando ~92% da
 * tela. Fecha com Esc, clique no fundo ou arrastando a alça para baixo; o
 * foco fica preso no painel e volta ao elemento de origem ao fechar.
 */
export function ModalProjeto() {
  const { idProjetoAtivo, fecharProjeto, trocarProjeto } = useModalProjeto();
  const { t } = useIdioma();
  const reduzir = useReducedMotion();
  const project = idProjetoAtivo ? getProjectById(idProjetoAtivo, t) : null;

  const painelRef = useRef<HTMLDivElement>(null);
  const botaoFecharRef = useRef<HTMLButtonElement>(null);
  const origemFocoRef = useRef<HTMLElement | null>(null);
  const controlesArraste = useDragControls();

  // O fundo clareia conforme o painel é arrastado para baixo.
  const y = useMotionValue(0);
  // Na entrada/saída o valor vem em '%' (o fade do fundo cuida disso); só o
  // arraste, em px, deve clarear o fundo.
  const opacidadeFundo = useTransform(y, v =>
    typeof v === 'number' ? Math.min(1, Math.max(0, 1 - v / 600)) : 1
  );

  const aberto = Boolean(project);

  // Guarda quem tinha o foco, foca o painel e devolve o foco ao fechar.
  useEffect(() => {
    if (!aberto) return;
    origemFocoRef.current = document.activeElement as HTMLElement | null;
    const id = requestAnimationFrame(() => botaoFecharRef.current?.focus({ preventScroll: true }));
    return () => {
      cancelAnimationFrame(id);
      origemFocoRef.current?.focus({ preventScroll: true });
    };
  }, [aberto]);

  // Página ao fundo reduzida e escurecida: a classe no <html> dispara a
  // transição CSS em [data-pagina], com a origem no centro da tela atual.
  useEffect(() => {
    if (!aberto || reduzir) return;
    const raiz = document.documentElement;
    raiz.style.setProperty('--origem-pagina', `${window.scrollY + window.innerHeight / 2}px`);
    raiz.classList.add('painel-aberto');
    return () => raiz.classList.remove('painel-aberto');
  }, [aberto, reduzir]);

  // Esc fecha e Tab circula só dentro do painel. Fica no document para
  // funcionar mesmo quando o foco cai no <body> após um clique no painel.
  useEffect(() => {
    if (!aberto) return;
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        fecharProjeto();
        return;
      }
      const painel = painelRef.current;
      if (e.key !== 'Tab' || !painel) return;
      const focaveis = Array.from(painel.querySelectorAll<HTMLElement>(SELETOR_FOCAVEL));
      if (focaveis.length === 0) return;
      const primeiro = focaveis[0];
      const ultimo = focaveis[focaveis.length - 1];
      const ativo = document.activeElement;
      const fora = !painel.contains(ativo);
      if (e.shiftKey && (ativo === primeiro || fora)) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && (ativo === ultimo || fora)) {
        e.preventDefault();
        primeiro.focus();
      }
    };
    document.addEventListener('keydown', aoTeclar);
    return () => document.removeEventListener('keydown', aoTeclar);
  }, [aberto, fecharProjeto]);

  const aoSoltar = (_: unknown, info: PanInfo) => {
    if (info.offset.y > LIMIAR_FECHAR || info.velocity.y > VELOCIDADE_FECHAR) fecharProjeto();
  };

  const destaque = project ? t.projectsSection.featured[project.id] : undefined;
  const colunas = t.projectsSection.columns;
  const linhasTabela: [string, string][] = project
    ? [...(destaque?.rows ?? [
        [colunas.category, t.projectsSection.categories[project.category] ?? project.category],
        [colunas.stack, project.tags.slice(0, 4).join(' · ')],
        [colunas.year, project.year],
      ])]
    : [];
  if (project && !linhasTabela.some(([chave]) => chave === t.modal.repository)) {
    linhasTabela.push([
      t.modal.repository,
      project.githubPrivate ? t.modal.privateRepo : project.github ? t.modal.publicRepo : '—',
    ]);
  }

  // Conteúdo entra em sequência depois que o painel já subiu boa parte.
  const item = {
    oculto: reduzir ? { opacity: 0 } : { opacity: 0, y: 16 },
    visivel: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.23, 1, 0.32, 1] as const } },
  };

  return (
    <AnimatePresence>
      {project && (
        <div key="painel-projeto" className={styles.raiz}>
          <motion.div
            className={styles.fundo}
            onClick={fecharProjeto}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: ENTRADA }}
            exit={{ opacity: 0, transition: SAIDA }}
            aria-hidden="true"
          >
            <motion.div className={styles.fundoCor} style={{ opacity: opacidadeFundo }} />
          </motion.div>

          <motion.div
            ref={painelRef}
            className={styles.painel}
            role="dialog"
            aria-modal="true"
            aria-labelledby="painel-projeto-titulo"
            style={{ y }}
            initial={reduzir ? { opacity: 0 } : { y: '100%' }}
            animate={reduzir ? { opacity: 1, transition: { duration: 0.2 } } : { y: 0, transition: ENTRADA }}
            exit={reduzir ? { opacity: 0, transition: { duration: 0.15 } } : { y: '100%', transition: SAIDA }}
            drag={reduzir ? false : 'y'}
            dragListener={false}
            dragControls={controlesArraste}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.04, bottom: 1 }}
            dragMomentum={false}
            onDragEnd={aoSoltar}
          >
            <div
              className={styles.barraTopo}
              onPointerDown={e => {
                if ((e.target as HTMLElement).closest('button')) return;
                controlesArraste.start(e);
              }}
            >
              <span className={styles.alca} aria-hidden="true" />
              <span className="sr-only">{t.modal.dragToClose}</span>
              <span className={styles.tituloTopo} aria-hidden="true">
                {project.title}
              </span>
              <div className={styles.acoesTopo}>
                {project.versoes && (
                  <SeletorVersao versoes={project.versoes} ativa={project.id} aoEscolher={trocarProjeto} />
                )}
                <button
                  ref={botaoFecharRef}
                  type="button"
                  className={styles.botaoFechar}
                  onClick={fecharProjeto}
                  aria-label={t.modal.close}
                >
                  <span aria-hidden="true">×</span>
                </button>
              </div>
            </div>

            <div key={project.id} className={cn(styles.corpo, 'rolagem-interna')} data-rolagem-nativa>
              <motion.div
                className={styles.conteudo}
                initial="oculto"
                animate="visivel"
                variants={{ visivel: { transition: { staggerChildren: 0.05, delayChildren: reduzir ? 0 : 0.18 } } }}
              >
                <motion.div variants={item}>
                  <MidiaProjeto key={project.id} project={project} labels={t.modal} />
                </motion.div>

                <motion.header className={styles.cabecalho} variants={item}>
                  <p className={styles.meta}>
                    <span className={styles.tagCategoria}>
                      {t.categoryTags[project.category] ?? project.category}
                    </span>
                    <span className={styles.separadorMeta} aria-hidden="true">
                      •
                    </span>
                    <span>{project.year}</span>
                    {project.preLancamento && (
                      <span className={styles.seloProducao}>{t.projectsSection.preRelease}</span>
                    )}
                    {project.emProducao && (
                      <span className={styles.seloProducao}>{t.projectsSection.inProduction}</span>
                    )}
                  </p>
                  <h2 id="painel-projeto-titulo" className={styles.titulo}>
                    <span className={styles.pontoVerde} aria-hidden="true" />
                    {project.title}
                  </h2>
                </motion.header>

                <div className={styles.grade}>
                  <motion.section className={styles.ficha} variants={item} aria-label={t.modal.details}>
                    <p className={styles.rotulo}>+ ({t.modal.details})</p>
                    <dl className={styles.tabela}>
                      {linhasTabela.map(([chave, valor]) => (
                        <div key={chave} className={styles.linhaTabela}>
                          <dt>{chave}</dt>
                          <dd>{valor}</dd>
                        </div>
                      ))}
                    </dl>
                  </motion.section>

                  <motion.section className={styles.texto} variants={item}>
                    <p className={styles.rotulo}>+ ({t.projectsSection.aboutProject})</p>
                    {destaque?.summary && <p className={styles.resumo}>{destaque.summary.join(' ')}</p>}
                    <p className={styles.descricao}>{project.description}</p>
                    {project.aviso && (
                      <p className={styles.aviso} role="note">
                        <span className={styles.avisoRotulo}>{project.avisoRotulo ?? t.modal.securityNote}</span>
                        {project.aviso}
                      </p>
                    )}
                  </motion.section>
                </div>

                <motion.ul className={styles.etiquetas} variants={item}>
                  {project.tags.map(tag => (
                    <li key={tag} className={styles.etiqueta}>
                      {tag}
                    </li>
                  ))}
                </motion.ul>

                <motion.div className={styles.acoes} variants={item}>
                  {project.githubPrivate ? (
                    <span className={styles.botaoDesabilitado}>{t.modal.privateRepo}</span>
                  ) : project.github ? (
                    <a href={project.github} target="_blank" rel="noopener noreferrer" className={styles.botaoAcao}>
                      {t.modal.viewGithub} <span aria-hidden="true">↗</span>
                    </a>
                  ) : null}
                  {project.web && (
                    <a
                      href={project.web}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.botaoAcaoContorno}
                    >
                      {t.modal.viewWeb} <span aria-hidden="true">↗</span>
                    </a>
                  )}
                  {project.playableUrl && (
                    <a
                      href={project.playableUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.botaoAcaoContorno}
                    >
                      {t.modal.playProject} <span aria-hidden="true">↗</span>
                    </a>
                  )}
                </motion.div>

                {project.nota && (
                  <motion.p className={styles.nota} variants={item}>
                    {project.nota}
                  </motion.p>
                )}
              </motion.div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
