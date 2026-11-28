import { useState, type CSSProperties } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useIdioma } from '@/aplicativo/provedores/ProvedorIdioma';
import { LinhasReveladas, Revelar, Rotulo, TituloScript } from '@/componentes/ui/Tipografia';
import { TECNOLOGIAS } from '@/constantes/conteudo';
import { cn } from '@/biblioteca/cn';
import styles from './SecaoTecnologias.module.css';

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const ANEIS = [
  { raio: 0.268, duracao: 90, sentido: 1, tracejado: false },
  { raio: 0.393, duracao: 140, sentido: -1, tracejado: true },
  { raio: 0.5, duracao: 190, sentido: 1, tracejado: true },
] as const;

export function SecaoTecnologias() {
  const { t } = useIdioma();
  const reduzir = useReducedMotion();
  const [emFoco, setEmFoco] = useState<string | null>(null);
  const [grupoEmFoco, setGrupoEmFoco] = useState<number | null>(null);

  const destacada = (id: string, grupo: number) => emFoco === id || grupoEmFoco === grupo;
  const algumFoco = emFoco !== null || grupoEmFoco !== null;
  const grupos = [0, 1, 2, 3].map(g => TECNOLOGIAS.filter(tec => tec.grupo === g));
  let contador = 0;

  return (
    <section id="tech" className={styles.secao} aria-labelledby="titulo-tecnologias">
      <TituloScript id="titulo-tecnologias" texto={t.tech.title} numero="04" escuro />

      <div className={styles.intro}>
        <Rotulo className={styles.rotulo}>{t.tech.label}</Rotulo>
        <LinhasReveladas className={styles.textoIntro} linhas={t.tech.intro} />
      </div>

      <div className={styles.sistema}>
        <ul className={styles.modulos}>
          {t.tech.modules.map((modulo, g) => (
            <Revelar as="li" key={modulo.id} atraso={g * 0.08}>
              <button
                type="button"
                className={cn(styles.modulo, grupoEmFoco === g && styles.moduloAtivo)}
                onPointerEnter={e => e.pointerType === 'mouse' && setGrupoEmFoco(g)}
                onPointerLeave={e => e.pointerType === 'mouse' && setGrupoEmFoco(null)}
                onFocus={() => setGrupoEmFoco(g)}
                onBlur={() => setGrupoEmFoco(null)}
              >
                <span className={styles.moduloTitulo}>{modulo.title.toUpperCase()}</span>
                <span className={styles.moduloId}>{modulo.id}</span>
                <span className={styles.moduloTexto}>
                  {modulo.lines.map(linha => (
                    <span key={linha}>{linha}</span>
                  ))}
                </span>
              </button>
            </Revelar>
          ))}
        </ul>

        <div className={cn(styles.orbita, algumFoco && styles.orbitaPausada)}>
          {ANEIS.map((anel, i) => (
            <motion.div
              key={anel.raio}
              className={cn(styles.anel, anel.tracejado && styles.anelTracejado)}
              style={{ '--diametro': `${anel.raio * 200}%` } as CSSProperties}
              initial={reduzir ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: '0px 0px -15% 0px' }}
              transition={{ duration: 0.8, ease: EASE_OUT, delay: i * 0.08 }}
              aria-hidden="true"
            />
          ))}

          <motion.div
            className={styles.nucleo}
            initial={reduzir ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: '0px 0px -15% 0px' }}
            transition={{ duration: 0.7, ease: EASE_OUT }}
          >
            <span className={styles.nucleoRotulo}>{t.tech.core.toUpperCase()}</span>
            <span className={styles.nucleoScript}>Stack</span>
            <span className={styles.nucleoRotulo}>{t.tech.count.toUpperCase()}</span>
          </motion.div>

          {ANEIS.map(anel => (
            <div
              key={`giro-${anel.raio}`}
              className={styles.giro}
              style={
                {
                  '--duracao': `${anel.duracao}s`,
                  '--sentido': anel.sentido === 1 ? 'normal' : 'reverse',
                  '--contra': anel.sentido === 1 ? 'reverse' : 'normal',
                } as CSSProperties
              }
            >
              {TECNOLOGIAS.filter(tec => tec.raio === anel.raio).map((tec, i) => (
                <div
                  key={tec.id}
                  className={styles.braco}
                  style={{ width: `${tec.raio * 100}%`, transform: `rotate(${tec.angulo}deg)` }}
                >
                  <div className={styles.contra}>
                    <motion.div
                      className={styles.pilulaPosicao}
                      style={{ rotate: -tec.angulo }}
                      initial={reduzir ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, ease: EASE_OUT, delay: 0.4 + i * 0.06 }}
                    >
                      <span
                        className={cn(
                          styles.pilula,
                          destacada(tec.id, tec.grupo) && styles.pilulaAtiva,
                          algumFoco && !destacada(tec.id, tec.grupo) && styles.pilulaApagada
                        )}
                        onPointerEnter={e => e.pointerType === 'mouse' && setEmFoco(tec.id)}
                        onPointerLeave={e => e.pointerType === 'mouse' && setEmFoco(null)}
                      >
                        <span className={cn(styles.ponto, !tec.ativa && styles.pontoVazio)} aria-hidden="true" />
                        {tec.nome}
                      </span>
                    </motion.div>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>

        <div className={styles.status}>
          {grupos.map((grupo, g) => (
            <ul key={g} className={styles.grupoStatus}>
              {grupo.map((tec, i) => {
                contador += 1;
                return (
                  <Revelar as="li" key={tec.id} atraso={i * 0.04}>
                    <button
                      type="button"
                      className={cn(
                        styles.linhaStatus,
                        !tec.ativa && styles.linhaInativa,
                        destacada(tec.id, tec.grupo) && styles.linhaAtiva
                      )}
                      onPointerEnter={() => setEmFoco(tec.id)}
                      onPointerLeave={() => setEmFoco(null)}
                      onFocus={() => setEmFoco(tec.id)}
                      onBlur={() => setEmFoco(null)}
                    >
                      <span>
                        {String(contador).padStart(2, '0')} {tec.nome.toUpperCase()} /{' '}
                        {(tec.ativa ? t.tech.active : t.tech.learning).toUpperCase()}
                      </span>
                      <span className={cn(styles.ponto, !tec.ativa && styles.pontoVazio)} aria-hidden="true" />
                    </button>
                  </Revelar>
                );
              })}
            </ul>
          ))}
        </div>
      </div>

      <div className={styles.rodape}>
        <span>{t.tech.footnote}</span>
        <span>{t.tech.range}</span>
      </div>
    </section>
  );
}
