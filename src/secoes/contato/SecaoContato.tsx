import { motion, useReducedMotion } from 'framer-motion';
import { useIdioma } from '@/aplicativo/provedores/ProvedorIdioma';
import { useModalCurriculo } from '@/aplicativo/provedores/ProvedorModalCurriculo';
import { Botao } from '@/componentes/ui/Botao';
import { FaixaVelocidade } from '@/componentes/ui/FaixaVelocidade';
import {
  gatilhoNaTela,
  LinhasReveladas,
  Revelar,
  Rotulo,
  TituloScript,
  variantesEscrita,
} from '@/componentes/ui/Tipografia';
import { SOCIAL_LINKS } from '@/constantes/conteudo';
import { COORDENADAS, LINKS, MAILTO } from '@/constantes/recursos';
import styles from './SecaoContato.module.css';


export function SecaoContato() {
  const { t } = useIdioma();
  const { abrirCurriculo } = useModalCurriculo();
  const reduzir = useReducedMotion();
  const c = t.contact;

  const itens = [
    { rotulo: c.email, valor: LINKS.email, href: MAILTO, externo: false },
    ...SOCIAL_LINKS.map(rede => ({ rotulo: rede.label, valor: `${rede.handle}`, href: rede.href, externo: true })),
    { rotulo: c.base, valor: 'Paulista, PE', href: undefined, externo: false },
  ];

  return (
    <section id="contact" className={styles.secao} aria-labelledby="titulo-contato">
      <div className={styles.conteudo}>
        <TituloScript id="titulo-contato" texto={c.title} numero="05" />
        <Rotulo>{c.label}</Rotulo>

        <div className={styles.frase}>
          <LinhasReveladas as="p" className={styles.grande} linhas={[c.line1]} />
          <motion.div className={styles.linhaComScript} {...gatilhoNaTela('0px 0px -10% 0px')}>
            <LinhasReveladas as="p" className={styles.grande} linhas={[c.line2]} atraso={0.07} />
            <motion.p className={styles.script} variants={variantesEscrita(reduzir, { atraso: 0.35 })}>
              {c.script}
            </motion.p>
          </motion.div>
        </div>

        <Revelar className={styles.acoes}>
          <Botao href={MAILTO}>{c.sendEmail}</Botao>
          <Botao variante="contorno" onClick={abrirCurriculo}>
            {c.downloadCv}
          </Botao>
        </Revelar>

        <ul className={styles.infos}>
          {itens.map((item, i) => (
            <Revelar as="li" key={item.rotulo} className={styles.info} atraso={i * 0.06}>
              <span className={styles.infoRotulo}>{item.rotulo}</span>
              {item.href ? (
                <a
                  href={item.href}
                  className={styles.infoValor}
                  {...(item.externo ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  {item.valor}
                  {item.externo && <span aria-hidden="true"> ↗</span>}
                </a>
              ) : (
                <span className={styles.infoValor}>{item.valor}</span>
              )}
            </Revelar>
          ))}
        </ul>
        <p className={styles.coord}>{COORDENADAS}</p>
      </div>

      <a href={MAILTO} className={styles.faixa}>
        <span className="sr-only">{c.sendEmail}</span>
        <FaixaVelocidade velocidade={55}>
          <span className={styles.textoFaixa} aria-hidden="true">
            {c.marquee}
          </span>
        </FaixaVelocidade>
      </a>
    </section>
  );
}
