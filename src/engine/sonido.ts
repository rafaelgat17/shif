// Sintetizador retro estilo SoundBlaster / años 2000 mediante Web Audio API

let audioCtx: AudioContext | null = null;
let sonidoHabilitado = true;
let factorVolumen = 0.85;

export function setSonidoHabilitado(activo: boolean): void {
  sonidoHabilitado = activo;
}

export function setVolumenSfx(porcentaje: number): void {
  factorVolumen = Math.max(0, Math.min(1, porcentaje / 100));
}

function obtenerCtx(): AudioContext | null {
  if (!sonidoHabilitado || factorVolumen <= 0 || typeof window === "undefined") {
    return null;
  }
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return null;

  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function tocarTono(
  freqInicio: number,
  freqFin: number,
  duracionSeg: number,
  tipo: OscillatorType = "square",
  volumenBase = 0.05,
  retrasoSeg = 0
): void {
  const ctx = obtenerCtx();
  if (!ctx) return;

  const ahora = ctx.currentTime + retrasoSeg;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const vol = Math.max(0.001, volumenBase * factorVolumen);

  osc.type = tipo;
  osc.frequency.setValueAtTime(freqInicio, ahora);
  if (freqFin !== freqInicio) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(20, freqFin),
      ahora + duracionSeg
    );
  }

  gain.gain.setValueAtTime(0.0001, ahora);
  gain.gain.linearRampToValueAtTime(vol, ahora + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, ahora + duracionSeg);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(ahora);
  osc.stop(ahora + duracionSeg + 0.01);
}

export function sonarHover(): void {
  tocarTono(660, 880, 0.045, "triangle", 0.028);
}

export function sonarClick(): void {
  tocarTono(520, 260, 0.055, "square", 0.04);
}

export function sonarArranque(): void {
  tocarTono(261.63, 261.63, 0.16, "triangle", 0.05, 0);
  tocarTono(329.63, 329.63, 0.16, "triangle", 0.045, 0.07);
  tocarTono(392.0, 392.0, 0.18, "triangle", 0.045, 0.14);
  tocarTono(523.25, 523.25, 0.34, "sawtooth", 0.035, 0.21);
}

export function sonarConfirmar(): void {
  tocarTono(440, 440, 0.09, "triangle", 0.05, 0);
  tocarTono(554.37, 554.37, 0.09, "triangle", 0.05, 0.06);
  tocarTono(659.25, 659.25, 0.18, "triangle", 0.055, 0.12);
}

export function sonarError(): void {
  tocarTono(190, 140, 0.14, "sawtooth", 0.05, 0);
  tocarTono(150, 110, 0.16, "sawtooth", 0.045, 0.12);
}

export function sonarPitidoArbitro(): void {
  tocarTono(2450, 2620, 0.12, "sine", 0.04, 0);
  tocarTono(2550, 2380, 0.14, "sine", 0.035, 0.14);
}

export function sonarGol(): void {
  tocarTono(523.25, 523.25, 0.1, "square", 0.05, 0);
  tocarTono(659.25, 659.25, 0.1, "square", 0.05, 0.09);
  tocarTono(783.99, 783.99, 0.12, "square", 0.05, 0.18);
  tocarTono(1046.5, 1046.5, 0.35, "sawtooth", 0.05, 0.28);
}
