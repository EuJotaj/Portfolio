import { useEffect, useRef, useState, type RefObject } from 'react';
import { cn } from '@/biblioteca/cn';
import styles from './VideoLiquido.module.css';

/**
 * Distorção "líquida" sobre um <video> ao passar o mouse (inspirada no hero do
 * pensatori-irrazionali.com): o vídeo vira textura WebGL e o cursor empurra,
 * arrasta e gira os pixels ao redor; um clique solta uma onda.
 *
 * - Só liga com mouse (hover: hover + pointer: fine) e sem prefers-reduced-motion.
 * - Fora da interação o canvas some e o <video> original aparece: nada é
 *   desenhado em repouso, então o custo é zero quando ninguém está mexendo.
 * - Replica o object-fit: contain + object-position: right center do vídeo.
 */

const VERTICE = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = vec2(a_pos.x * 0.5 + 0.5, 0.5 - a_pos.y * 0.5);
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAGMENTO = `
precision mediump float;
uniform sampler2D u_video;
uniform vec4 u_rect;      // área do vídeo dentro do canvas (x, y, w, h) em 0–1
uniform float u_aspecto;  // largura / altura do canvas
uniform vec2 u_mouse;
uniform vec2 u_vel;
uniform float u_hover;
uniform float u_tempo;
uniform vec3 u_ondas[4];  // (x, y, idade em s); idade < 0 = inativa
varying vec2 v_uv;

const float RAIO = 0.22;
const float DURACAO_ONDA = 2.2;

vec2 onda(vec2 uv, vec3 o) {
  if (o.z < 0.0 || o.z > DURACAO_ONDA) return vec2(0.0);
  vec2 d = uv - o.xy;
  d.x *= u_aspecto;
  float dist = length(d);
  float frente = o.z * 0.32;
  float envelope = 1.0 - smoothstep(0.0, 0.14, abs(dist - frente));
  float some = 1.0 - o.z / DURACAO_ONDA;
  return normalize(d + 1e-5) * sin((dist - frente) * 40.0) * envelope * some * 0.018;
}

void main() {
  vec2 uv = v_uv;
  vec2 d = uv - u_mouse;
  d.x *= u_aspecto;
  float dist = length(d);
  float queda = smoothstep(RAIO, 0.0, dist) * u_hover;
  float velocidade = min(length(u_vel) * 22.0, 1.0);

  // Lente que empurra para fora + arrasto na direção do movimento + redemoinho.
  vec2 empurra = -d * queda * 0.16;
  vec2 arrasto = -u_vel * queda * 1.6;
  vec2 giro = vec2(-d.y, d.x) * queda * velocidade * 0.9;
  vec2 ondulacao = d * sin(dist * 60.0 - u_tempo * 6.0) * queda * 0.05;

  vec2 desloc = empurra + arrasto + giro + ondulacao;
  for (int i = 0; i < 4; i++) desloc += onda(uv, u_ondas[i]);
  desloc.x /= u_aspecto;

  vec2 vuv = (uv + desloc - u_rect.xy) / u_rect.zw;
  if (vuv.x < 0.0 || vuv.y < 0.0 || vuv.x > 1.0 || vuv.y > 1.0) {
    gl_FragColor = vec4(1.0); // branco = invisível com mix-blend-mode: multiply
    return;
  }
  gl_FragColor = texture2D(u_video, vuv);
}
`;

function compilar(gl: WebGLRenderingContext, tipo: number, fonte: string) {
  const shader = gl.createShader(tipo);
  if (!shader) return null;
  gl.shaderSource(shader, fonte);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

interface Props {
  video: RefObject<HTMLVideoElement | null>;
  /** Mesmo object-position horizontal do vídeo: 0 = esquerda, 1 = direita. */
  alinhamentoX?: number;
  className?: string;
}

export function VideoLiquido({ video: videoRef, alinhamentoX = 1, className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ativo, setAtivo] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    const alvo = canvas?.parentElement;
    if (!canvas || !video || !alvo) return;

    const comMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!comMouse || reduzir) return;

    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, premultipliedAlpha: false });
    if (!gl) return;
    const vs = compilar(gl, gl.VERTEX_SHADER, VERTICE);
    const fs = compilar(gl, gl.FRAGMENT_SHADER, FRAGMENTO);
    const programa = gl.createProgram();
    if (!vs || !fs || !programa) return;
    gl.attachShader(programa, vs);
    gl.attachShader(programa, fs);
    gl.linkProgram(programa);
    if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) return;
    gl.useProgram(programa);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(programa, 'a_pos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const textura = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, textura);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const u = (nome: string) => gl.getUniformLocation(programa, nome);
    const uRect = u('u_rect');
    const uAspecto = u('u_aspecto');
    const uMouse = u('u_mouse');
    const uVel = u('u_vel');
    const uHover = u('u_hover');
    const uTempo = u('u_tempo');
    const uOndas = u('u_ondas');

    // Estado da interação (fora do React: muda a cada quadro).
    const mouse = { x: 0.5, y: 0.5, alvoX: 0.5, alvoY: 0.5, vx: 0, vy: 0 };
    let hover = 0;
    let dentro = false;
    const ondas = [-1, -1, -1, -1].map(() => ({ x: 0, y: 0, idade: -1 }));
    let proximaOnda = 0;
    let raf = 0;
    let rodando = false;
    let visivel = false;
    let ultimo = performance.now();
    const inicio = ultimo;

    const ajustarTamanho = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.round(r.width * dpr));
      const h = Math.max(1, Math.round(r.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      // object-fit: contain
      const vw = video.videoWidth || 16;
      const vh = video.videoHeight || 9;
      const escala = Math.min(r.width / vw, r.height / vh);
      const dw = (vw * escala) / r.width;
      const dh = (vh * escala) / r.height;
      gl.uniform4f(uRect, (1 - dw) * alinhamentoX, (1 - dh) / 2, dw, dh);
      gl.uniform1f(uAspecto, r.width / r.height);
    };

    const ondasAtivas = () => ondas.some(o => o.idade >= 0 && o.idade < 2.2);

    const quadro = (agora: number) => {
      const dt = Math.min((agora - ultimo) / 1000, 0.05);
      ultimo = agora;
      // Suavização independente da taxa de quadros.
      const k = 1 - Math.pow(0.001, dt);
      const px = mouse.x;
      const py = mouse.y;
      mouse.x += (mouse.alvoX - mouse.x) * k;
      mouse.y += (mouse.alvoY - mouse.y) * k;
      mouse.vx += (mouse.x - px - mouse.vx) * 0.25;
      mouse.vy += (mouse.y - py - mouse.vy) * 0.25;
      hover += ((dentro ? 1 : 0) - hover) * (1 - Math.pow(0.02, dt));
      ondas.forEach(o => {
        if (o.idade >= 0) o.idade += dt;
      });

      if (video.readyState >= 2) {
        gl.bindTexture(gl.TEXTURE_2D, textura);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video);
      }
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.uniform2f(uVel, mouse.vx, mouse.vy);
      gl.uniform1f(uHover, hover);
      gl.uniform1f(uTempo, (agora - inicio) / 1000);
      gl.uniform3fv(uOndas, ondas.flatMap(o => [o.x, o.y, o.idade]));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      // Só mostra o canvas depois do primeiro quadro desenhado (um buffer WebGL
      // vazio é preto e, com multiply, piscaria preto sobre a página).
      if (!visivel) {
        visivel = true;
        setAtivo(true);
      }

      // Para de desenhar quando o efeito assentou: o <video> volta a aparecer.
      if (!dentro && hover < 0.01 && !ondasAtivas()) {
        rodando = false;
        visivel = false;
        setAtivo(false);
        return;
      }
      raf = requestAnimationFrame(quadro);
    };

    const iniciar = () => {
      if (rodando) return;
      rodando = true;
      ultimo = performance.now();
      ajustarTamanho();
      raf = requestAnimationFrame(quadro);
    };

    const posicao = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
    };

    const aoMover = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const p = posicao(e);
      if (!dentro) {
        // Entra sem "puxão": o centro do efeito começa onde o mouse está.
        mouse.x = mouse.alvoX = p.x;
        mouse.y = mouse.alvoY = p.y;
      }
      mouse.alvoX = p.x;
      mouse.alvoY = p.y;
      dentro = true;
      iniciar();
    };
    const aoSair = () => {
      dentro = false;
    };
    const aoClicar = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const p = posicao(e);
      ondas[proximaOnda] = { x: p.x, y: p.y, idade: 0 };
      proximaOnda = (proximaOnda + 1) % ondas.length;
      iniciar();
    };

    alvo.addEventListener('pointermove', aoMover);
    alvo.addEventListener('pointerleave', aoSair);
    alvo.addEventListener('pointerdown', aoClicar);
    const observador = new ResizeObserver(() => rodando && ajustarTamanho());
    observador.observe(canvas);
    video.addEventListener('loadedmetadata', ajustarTamanho);

    return () => {
      cancelAnimationFrame(raf);
      alvo.removeEventListener('pointermove', aoMover);
      alvo.removeEventListener('pointerleave', aoSair);
      alvo.removeEventListener('pointerdown', aoClicar);
      video.removeEventListener('loadedmetadata', ajustarTamanho);
      observador.disconnect();
      // Sem loseContext(): o canvas é o mesmo entre montagens (StrictMode,
      // HMR) e getContext() devolveria um contexto perdido. Libera só os recursos.
      gl.deleteTexture(textura);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(programa);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [videoRef, alinhamentoX]);

  return <canvas ref={canvasRef} className={cn(styles.canvas, ativo && styles.ativo, className)} aria-hidden="true" />;
}
