import { motion, useReducedMotion } from 'framer-motion';
import { useIdioma } from '@/aplicativo/provedores/ProvedorIdioma';
import { useModalCurriculo } from '@/aplicativo/provedores/ProvedorModalCurriculo';
import { Botao } from '@/componentes/ui/Botao';
import { FaixaVelocidade } from '@/componentes/ui/FaixaVelocidade';
import { gatilhoNaTela, Revelar, variantesEscrita } from '@/componentes/ui/Tipografia';
import { NAV_ITEMS } from '@/constantes/navegacao';
import { SOCIAL_LINKS } from '@/constantes/conteudo';
import { COORDENADAS, LINKS, MAILTO } from '@/constantes/recursos';
import { rolarParaSecao } from '@/biblioteca/rolarParaSecao';
import { rolarPara } from '@/biblioteca/rolagem';
import styles from './Rodape.module.css';


export function Rodape() {
  const { t } = useIdioma();
  const { abrirCurriculo } = useModalCurriculo();
  const reduzir = useReducedMotion();
  const f = t.footer;
  const ano = new Date().getFullYear();

  return (
    <footer className={styles.rodape}>
      <motion.div className={styles.topo} {...gatilhoNaTela('0px')}>
        <motion.p className={styles.script} variants={variantesEscrita(reduzir)}>
          {f.script}
        </motion.p>
        <div className={styles.obrigado}>
          <span className={styles.numero}>(06)</span>
          <p className={styles.obrigadoTitulo}>{f.thanks}</p>
          <p className={styles.obrigadoSub}>{f.sub}</p>
        </div>
      </motion.div>

      <div className={styles.colunas}>
        <Revelar className={styles.coluna}>
          <p className={styles.colunaTitulo}>01&nbsp;&nbsp;{f.nav}</p>
          <ul className={styles.listaLinks}>
            {NAV_ITEMS.map(item => (
              <li key={item.id}>
                <a
                  href={item.href}
                  className={styles.link}
                  onClick={e => {
                    e.preventDefault();
                    rolarParaSecao(item.href);
                  }}
                >
                  {t.header.nav[item.id]}
                </a>
              </li>
            ))}
          </ul>
        </Revelar>

        <Revelar className={styles.coluna} atraso={0.06}>
          <p className={styles.colunaTitulo}>02&nbsp;&nbsp;{f.contact}</p>
          <ul className={styles.listaLinks}>
            <li>
              <a href={MAILTO} className={styles.link}>
                {LINKS.email}
              </a>
            </li>
            <li className={styles.textoClaro}>Paulista, PE — Brasil</li>
            <li className={styles.textoApagado}>{COORDENADAS}</li>
          </ul>
        </Revelar>

        <Revelar className={styles.coluna} atraso={0.12}>
          <p className={styles.colunaTitulo}>03&nbsp;&nbsp;{f.social}</p>
          <ul className={styles.listaLinks}>
            {SOCIAL_LINKS.map(rede => (
              <li key={rede.id} className={styles.rede}>
                <a href={rede.href} target="_blank" rel="noopener noreferrer" className={styles.link}>
                  {rede.label} ↗
                </a>
                <span className={styles.textoApagado}>{rede.handle}</span>
              </li>
            ))}
          </ul>
        </Revelar>

        <Revelar className={styles.coluna} atraso={0.18}>
          <p className={styles.colunaTitulo}>04&nbsp;&nbsp;{f.status}</p>
          <p className={styles.disponivel}>
            <span className={styles.ponto} aria-hidden="true" />
            {f.available}
          </p>
          <p className={styles.textoApagadoPequeno}>
            {f.role}
            <br />
            {f.org}
          </p>
          <p className={styles.textoApagadoPequeno}>{f.studying}</p>
          <Botao variante="contornoClaro" onClick={abrirCurriculo} className={styles.botaoCv}>
            {f.downloadCv}
          </Botao>
        </Revelar>
      </div>

      <div className={styles.marca} aria-hidden="true">
        <FaixaVelocidade velocidade={40}>
          <span className={styles.textoMarca}>{f.marquee}</span>
        </FaixaVelocidade>
      </div>

      <div className={styles.base}>
        <span>
          © {ano} Janildo Júnior. {f.copyright}
        </span>
        <span className={styles.credito}>{f.credit}</span>
        <button type="button" className={styles.topoBotao} onClick={() => rolarPara(0)}>
          {f.backToTop}
          <span className={styles.circuloTopo} aria-hidden="true">
            ↑
          </span>
        </button>
      </div>
    </footer>
  );
}
