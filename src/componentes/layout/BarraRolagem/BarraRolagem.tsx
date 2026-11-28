import { useEffect, useRef, useState, type PointerEvent as EventoPonteiro } from 'react';
import { alturaMaxima, ouvirRolagem, rolarPara } from '@/biblioteca/rolagem';
import { cn } from '@/biblioteca/cn';
import styles from './BarraRolagem.module.css';

const ALTURA_TRILHO = 176;
const ALTURA_POLEGAR = 48;
const ESPERA_OCULTAR = 1100;

/**
 * Réplica da barra do pensatori-irrazionali.com: trilho de 4×176px centralizado
 * à direita, polegar branco de 48px com mix-blend `exclusion`, que aparece ao
 * rolar, some quando a página para e pode ser arrastado.
 */
export function BarraRolagem() {
  const polegarRef = useRef<HTMLDivElement>(null);
  const [visivel, setVisivel] = useState(false);
  const [arrastando, setArrastando] = useState(false);
  const [sobre, setSobre] = useState(false);
  const temporizador = useRef(0);

  useEffect(() => {
    const posicionar = (y: number, max: number) => {
      const progresso = max > 0 ? y / max : 0;
      const deslocamento = progresso * (ALTURA_TRILHO - ALTURA_POLEGAR);
      if (polegarRef.current) {
        polegarRef.current.style.transform = `translateY(${deslocamento}px)`;
      }
    };
    posicionar(window.scrollY, alturaMaxima());
    return ouvirRolagem(({ y, max }) => {
      posicionar(y, max);
      setVisivel(true);
      window.clearTimeout(temporizador.current);
      temporizador.current = window.setTimeout(() => setVisivel(false), ESPERA_OCULTAR);
    });
  }, []);

  const aoPressionar = (evento: EventoPonteiro<HTMLDivElement>) => {
    evento.preventDefault();
    const elemento = evento.currentTarget;
    elemento.setPointerCapture(evento.pointerId);
    const inicioY = evento.clientY;
    const inicioScroll = window.scrollY;
    const max = alturaMaxima();
    const pixelsPorUnidade = max / (ALTURA_TRILHO - ALTURA_POLEGAR);
    setArrastando(true);
    document.documentElement.classList.add('arrastando-barra');

    const aoMover = (e: PointerEvent) => {
      rolarPara(inicioScroll + (e.clientY - inicioY) * pixelsPorUnidade, true);
    };
    const aoSoltar = (e: PointerEvent) => {
      elemento.releasePointerCapture(e.pointerId);
      elemento.removeEventListener('pointermove', aoMover);
      elemento.removeEventListener('pointerup', aoSoltar);
      elemento.removeEventListener('pointercancel', aoSoltar);
      setArrastando(false);
      document.documentElement.classList.remove('arrastando-barra');
    };
    elemento.addEventListener('pointermove', aoMover);
    elemento.addEventListener('pointerup', aoSoltar);
    elemento.addEventListener('pointercancel', aoSoltar);
  };

  return (
    <div
      className={cn(styles.barra, (visivel || arrastando || sobre) && styles.visivel)}
      onPointerEnter={() => setSobre(true)}
      onPointerLeave={() => setSobre(false)}
      aria-hidden="true"
    >
      <div className={styles.trilho} />
      <div
        ref={polegarRef}
        className={cn(styles.polegar, arrastando && styles.agarrado)}
        onPointerDown={aoPressionar}
      />
    </div>
  );
}
