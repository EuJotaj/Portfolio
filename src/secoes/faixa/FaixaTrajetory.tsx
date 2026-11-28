import { useIdioma } from '@/aplicativo/provedores/ProvedorIdioma';
import { FaixaVelocidade } from '@/componentes/ui/FaixaVelocidade';
import { ASSETS } from '@/constantes/recursos';
import styles from './FaixaTrajetory.module.css';

/**
 * Faixa do design: logo — CARGO — TRAJETORY. A logo e o "Trajetory" vêm da arte
 * exportada do Figma; o cargo é texto e usa o mesmo rótulo do hero, para que
 * as duas seções nunca digam coisas diferentes.
 */
export function FaixaTrajetory() {
  const { t } = useIdioma();
  const cargo = t.hero.eyebrow.toUpperCase();

  return (
    <section className={styles.faixa} aria-label={`Jota — ${t.hero.eyebrow} — Trajetory`}>
      <FaixaVelocidade velocidade={70}>
        <div className={styles.arte} aria-hidden="true">
          <img className={styles.parte} src={ASSETS.faixa.logo} alt="" width={360} height={198} draggable={false} />
          <span className={styles.cargo}>{cargo}</span>
          <img
            className={styles.parte}
            src={ASSETS.faixa.script}
            alt=""
            width={1222}
            height={198}
            draggable={false}
          />
        </div>
      </FaixaVelocidade>
    </section>
  );
}
