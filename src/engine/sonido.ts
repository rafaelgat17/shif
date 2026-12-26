// Motor de audio sintetizado (Web Audio API) sin archivos externos.
// Incluye SFX retro y secuenciador breakbeat con cadencia andaluza (Am - G - F - E).

import balanceData from "../data/balance.json";

export type TemaMusica = "menu" | "gestion" | "partido";

interface ConfigTema {
  bpm: number;
  swing: number;
  octavaBajo: number;
  brilloFiltro: number;
  intensidadBateria: number;
  intensidadAcordes: number;
}

const AUDIO_CFG = balanceData.audio;

let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let sfxGain: GainNode | null = null;
let musicGain: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;

let sonidoHabilitado = true;
let factorVolumenSfx = 0.85;
let factorVolumenMusica = 0.7;
let audioDesbloqueado = false;
let desbloqueoRegistrado = false;

let temaActual: TemaMusica = "menu";
let musicaActiva = false;
let timerSecuenciador: number | null = null;
let pasoGlobal = 0; // 0..63 (4 compases x 16 pasos)
let siguienteTiempoPaso = 0;

// Cadencia andaluza: La menor (Am) -> Sol (G) -> Fa (F) -> Mi (E)
interface CompasArmonico {
  raizBajo: number;
  acorde: number[];
}

const CADENCIA_ANDALUZA: CompasArmonico[] = [
  { raizBajo: 110.0, acorde: [220.0, 261.63, 329.63] }, // Am (A, C, E)
  { raizBajo: 98.0, acorde: [196.0, 246.94, 293.66] }, // G  (G, B, D)
  { raizBajo: 87.31, acorde: [174.61, 220.0, 261.63] }, // F  (F, A, C)
  { raizBajo: 82.41, acorde: [164.81, 207.65, 246.94] }, // E  (E, G#, B)
];

function obtenerConfigTema(tema: TemaMusica): ConfigTema {
  return AUDIO_CFG.temas[tema];
}

function asegurarGrafoAudio(permitirCrear: boolean): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx && !permitirCrear) return null;

  if (!audioCtx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }

  if (!masterGain || !sfxGain || !musicGain) {
    masterGain = audioCtx.createGain();
    sfxGain = audioCtx.createGain();
    musicGain = audioCtx.createGain();

    sfxGain.connect(masterGain);
    musicGain.connect(masterGain);
    masterGain.connect(audioCtx.destination);
    aplicarGanancias(true);
  }

  if (!noiseBuffer) {
    const sampleRate = audioCtx.sampleRate;
    const length = sampleRate * 2;
    const buffer = audioCtx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    noiseBuffer = buffer;
  }

  return audioCtx;
}

function aplicarGanancias(inmediato = false): void {
  if (!audioCtx || !masterGain || !sfxGain || !musicGain) return;
  const ahora = audioCtx.currentTime;
  const targetMaster = sonidoHabilitado ? 1 : 0;
  const targetSfx = factorVolumenSfx * AUDIO_CFG.gananciaBaseSfx;
  const targetMusic = factorVolumenMusica * AUDIO_CFG.gananciaBaseMusica;

  if (inmediato) {
    masterGain.gain.setValueAtTime(targetMaster, ahora);
    sfxGain.gain.setValueAtTime(targetSfx, ahora);
    musicGain.gain.setValueAtTime(targetMusic, ahora);
  } else {
    masterGain.gain.setTargetAtTime(targetMaster, ahora, 0.015);
    sfxGain.gain.setTargetAtTime(targetSfx, ahora, 0.02);
    musicGain.gain.setTargetAtTime(targetMusic, ahora, 0.025);
  }
}

function obtenerCtxSfx(): AudioContext | null {
  if (!sonidoHabilitado || factorVolumenSfx <= 0) return null;
  const ctx = asegurarGrafoAudio(true);
  if (!ctx || !sfxGain) return null;
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
  audioDesbloqueado = true;
  return ctx;
}

export function esAudioDesbloqueado(): boolean {
  return audioDesbloqueado;
}

export function setSonidoHabilitado(activo: boolean): void {
  sonidoHabilitado = activo;
  aplicarGanancias();
  if (!activo) {
    detenerBucleSecuenciador();
  } else if (audioDesbloqueado && factorVolumenMusica > 0) {
    iniciarMusica();
  }
}

export function setVolumenSfx(porcentaje: number): void {
  factorVolumenSfx = Math.max(0, Math.min(1, porcentaje / 100));
  aplicarGanancias();
}

export function setVolumenMusica(porcentaje: number): void {
  factorVolumenMusica = Math.max(0, Math.min(1, porcentaje / 100));
  aplicarGanancias();
  if (factorVolumenMusica <= 0) {
    detenerBucleSecuenciador();
  } else if (audioDesbloqueado && sonidoHabilitado) {
    iniciarMusica();
  }
}

export function getTemaMusica(): TemaMusica {
  return temaActual;
}

export function setTemaMusica(tema: TemaMusica): void {
  if (temaActual === tema) return;
  temaActual = tema;
  if (musicaActiva && audioCtx) {
    // Reajusta ligeramente el siguiente tiempo si cambia el BPM
    siguienteTiempoPaso = Math.max(siguienteTiempoPaso, audioCtx.currentTime + 0.04);
  }
}

export function desbloquearAudio(): void {
  const ctx = asegurarGrafoAudio(true);
  if (!ctx) return;
  audioDesbloqueado = true;
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
  aplicarGanancias(true);
  if (sonidoHabilitado && factorVolumenMusica > 0) {
    iniciarMusica();
  }
}

export function inicializarDesbloqueoAudio(): () => void {
  if (typeof window === "undefined" || desbloqueoRegistrado) {
    return () => {};
  }
  desbloqueoRegistrado = true;

  const alInteractuar = () => {
    desbloquearAudio();
    window.removeEventListener("pointerdown", alInteractuar, true);
    window.removeEventListener("keydown", alInteractuar, true);
    window.removeEventListener("touchstart", alInteractuar, true);
  };

  window.addEventListener("pointerdown", alInteractuar, true);
  window.addEventListener("keydown", alInteractuar, true);
  window.addEventListener("touchstart", alInteractuar, true);

  return () => {
    window.removeEventListener("pointerdown", alInteractuar, true);
    window.removeEventListener("keydown", alInteractuar, true);
    window.removeEventListener("touchstart", alInteractuar, true);
    desbloqueoRegistrado = false;
  };
}

// =========================================================
// SINTESIS DE BATERIA Y SINTES PARA EL SECUENCIADOR
// =========================================================

function tocarBombo(ctx: AudioContext, destino: AudioNode, tiempo: number, vel: number): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(145, tiempo);
  osc.frequency.exponentialRampToValueAtTime(42, tiempo + 0.09);

  gain.gain.setValueAtTime(0.0001, tiempo);
  gain.gain.linearRampToValueAtTime(0.95 * vel, tiempo + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, tiempo + 0.16);

  osc.connect(gain);
  gain.connect(destino);
  osc.start(tiempo);
  osc.stop(tiempo + 0.18);
}

function tocarCaja(
  ctx: AudioContext,
  destino: AudioNode,
  tiempo: number,
  vel: number,
  esFantasma = false
): void {
  // Ruido filtrado para el bordón de la caja
  if (noiseBuffer) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const filtro = ctx.createBiquadFilter();
    filtro.type = "bandpass";
    filtro.frequency.setValueAtTime(esFantasma ? 2400 : 1850, tiempo);
    filtro.Q.setValueAtTime(esFantasma ? 1.4 : 0.9, tiempo);

    const gain = ctx.createGain();
    const dur = esFantasma ? 0.055 : 0.125;
    gain.gain.setValueAtTime(0.0001, tiempo);
    gain.gain.linearRampToValueAtTime(0.55 * vel, tiempo + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, tiempo + dur);

    src.connect(filtro);
    filtro.connect(gain);
    gain.connect(destino);
    src.start(tiempo);
    src.stop(tiempo + dur + 0.01);
  }

  // Cuerpo tonal (solo completo en golpes principales)
  if (!esFantasma) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(210, tiempo);
    osc.frequency.exponentialRampToValueAtTime(115, tiempo + 0.065);

    gain.gain.setValueAtTime(0.0001, tiempo);
    gain.gain.linearRampToValueAtTime(0.35 * vel, tiempo + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, tiempo + 0.085);

    osc.connect(gain);
    gain.connect(destino);
    osc.start(tiempo);
    osc.stop(tiempo + 0.095);
  }
}

function tocarHiHat(
  ctx: AudioContext,
  destino: AudioNode,
  tiempo: number,
  vel: number,
  abierto = false
): void {
  if (!noiseBuffer) return;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;

  const filtro = ctx.createBiquadFilter();
  filtro.type = "highpass";
  filtro.frequency.setValueAtTime(abierto ? 6400 : 7800, tiempo);

  const gain = ctx.createGain();
  const dur = abierto ? 0.13 : 0.032;
  gain.gain.setValueAtTime(0.0001, tiempo);
  gain.gain.linearRampToValueAtTime(0.24 * vel, tiempo + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, tiempo + dur);

  src.connect(filtro);
  filtro.connect(gain);
  gain.connect(destino);
  src.start(tiempo);
  src.stop(tiempo + dur + 0.01);
}

function tocarBajoBreak(
  ctx: AudioContext,
  destino: AudioNode,
  tiempo: number,
  freq: number,
  dur: number,
  brilloFiltro: number
): void {
  const oscCuadrada = ctx.createOscillator();
  const oscSierra = ctx.createOscillator();
  const filtro = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  oscCuadrada.type = "square";
  oscSierra.type = "sawtooth";
  oscCuadrada.frequency.setValueAtTime(freq, tiempo);
  oscSierra.frequency.setValueAtTime(freq * 1.004, tiempo);

  filtro.type = "lowpass";
  filtro.frequency.setValueAtTime(brilloFiltro, tiempo);
  filtro.frequency.exponentialRampToValueAtTime(Math.max(220, brilloFiltro * 0.3), tiempo + dur);
  filtro.Q.setValueAtTime(3.2, tiempo);

  gain.gain.setValueAtTime(0.0001, tiempo);
  gain.gain.linearRampToValueAtTime(0.24, tiempo + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, tiempo + dur);

  oscCuadrada.connect(filtro);
  oscSierra.connect(filtro);
  filtro.connect(gain);
  gain.connect(destino);

  oscCuadrada.start(tiempo);
  oscSierra.start(tiempo);
  oscCuadrada.stop(tiempo + dur + 0.015);
  oscSierra.stop(tiempo + dur + 0.015);
}

function tocarAcordeChiptune(
  ctx: AudioContext,
  destino: AudioNode,
  tiempo: number,
  notas: number[],
  dur: number,
  intensidad: number,
  brilloFiltro: number
): void {
  const filtro = ctx.createBiquadFilter();
  filtro.type = "lowpass";
  filtro.frequency.setValueAtTime(brilloFiltro * 1.4, tiempo);
  filtro.connect(destino);

  notas.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = idx === 0 ? "triangle" : "square";
    const tInicio = tiempo + idx * 0.009;
    osc.frequency.setValueAtTime(freq, tInicio);

    gain.gain.setValueAtTime(0.0001, tInicio);
    gain.gain.linearRampToValueAtTime(0.075 * intensidad, tInicio + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, tInicio + dur);

    osc.connect(gain);
    gain.connect(filtro);
    osc.start(tInicio);
    osc.stop(tInicio + dur + 0.015);
  });
}

function programarPaso(paso: number, tiempoBase: number): void {
  if (!audioCtx || !musicGain) return;
  const cfg = obtenerConfigTema(temaActual);
  const compas = Math.floor(paso / 16) % CADENCIA_ANDALUZA.length;
  const step = paso % 16;
  const armonia = CADENCIA_ANDALUZA[compas];

  const durCorchea = 60 / cfg.bpm / 2;
  const durSemicorchea = durCorchea / 2;
  // Swing en semicorcheas impares
  const offsetSwing = step % 2 === 1 ? durSemicorchea * cfg.swing : 0;
  const t = tiempoBase + offsetSwing;

  const velBat = cfg.intensidadBateria;

  // --- BOMBO SINCOPADO ---
  const esBomboMenu = step === 0 || step === 6 || step === 10;
  const esBomboGestion =
    step === 0 || step === 6 || step === 10 || (compas === 3 && step === 14);
  const esBomboPartido =
    step === 0 || step === 3 || step === 6 || step === 10 || step === 14;

  const hayBombo =
    temaActual === "partido"
      ? esBomboPartido
      : temaActual === "gestion"
        ? esBomboGestion
        : esBomboMenu;

  if (hayBombo) {
    tocarBombo(audioCtx, musicGain, t, step === 0 ? velBat : velBat * 0.85);
  }

  // --- CAJA EN 2 Y 4 (pasos 4 y 12) + NOTAS FANTASMA ---
  if (step === 4 || step === 12) {
    tocarCaja(audioCtx, musicGain, t, velBat, false);
  } else {
    const fantasmaComun = step === 7 || step === 9 || step === 15;
    const fantasmaExtra =
      (temaActual === "gestion" && step === 13) ||
      (temaActual === "partido" && (step === 1 || step === 11 || step === 13 || (compas === 3 && step === 14)));
    if (fantasmaComun || fantasmaExtra) {
      tocarCaja(audioCtx, musicGain, t, velBat * 0.34, true);
    }
  }

  // --- HI-HATS CON SWING ---
  const esHatAbierto =
    temaActual === "partido"
      ? step === 2 || step === 6 || step === 10 || step === 14
      : step === 2 || step === 10 || step === 14;
  const velHat = step % 4 === 0 ? 0.85 : step % 2 === 0 ? 0.62 : 0.4;
  tocarHiHat(audioCtx, musicGain, t, velHat * velBat, esHatAbierto);

  // --- BAJO (cuadrada + sierra) ---
  const multOct = Math.pow(2, cfg.octavaBajo - 2);
  const freqBase = armonia.raizBajo * 0.5 * multOct;
  if (temaActual === "partido") {
    if (step % 2 === 0 || step === 11 || step === 15) {
      const esOctava = step === 6 || step === 10 || step === 14;
      const esTension = compas === 3 && step === 15;
      const f = esTension ? freqBase * 2 * (16 / 15) : esOctava ? freqBase * 2 : freqBase;
      tocarBajoBreak(audioCtx, musicGain, t, f, durSemicorchea * 1.45, cfg.brilloFiltro);
    }
  } else if (temaActual === "gestion") {
    if (step === 0 || step === 3 || step === 6 || step === 8 || step === 10 || step === 14) {
      const f = step === 6 || step === 14 ? freqBase * 2 : step === 10 ? freqBase * 1.5 : freqBase;
      tocarBajoBreak(audioCtx, musicGain, t, f, durSemicorchea * 2.1, cfg.brilloFiltro);
    }
  } else {
    if (step === 0 || step === 6 || step === 10 || step === 12) {
      const f = step === 10 ? freqBase * 2 : freqBase;
      tocarBajoBreak(audioCtx, musicGain, t, f, durSemicorchea * 2.3, cfg.brilloFiltro);
    }
  }

  // --- ACORDES CORTOS CHIPTUNE (cadencia andaluza) ---
  const golpeAcorde =
    temaActual === "partido"
      ? step === 0 || step === 3 || step === 6 || step === 10 || step === 12 || step === 14
      : step === 0 || step === 3 || step === 8 || step === 11;

  if (golpeAcorde) {
    const durAcorde = temaActual === "partido" ? durSemicorchea * 1.1 : durSemicorchea * 1.5;
    tocarAcordeChiptune(
      audioCtx,
      musicGain,
      t,
      armonia.acorde,
      durAcorde,
      cfg.intensidadAcordes,
      cfg.brilloFiltro
    );
  }
}

function planificarSecuenciador(): void {
  if (!musicaActiva || !audioCtx || !sonidoHabilitado || factorVolumenMusica <= 0) {
    return;
  }

  const cfg = obtenerConfigTema(temaActual);
  const durSemicorchea = 60 / cfg.bpm / 4;

  while (siguienteTiempoPaso < audioCtx.currentTime + AUDIO_CFG.anticipacionSeg) {
    programarPaso(pasoGlobal, siguienteTiempoPaso);
    siguienteTiempoPaso += durSemicorchea;
    pasoGlobal = (pasoGlobal + 1) % 64;
  }
}

function detenerBucleSecuenciador(): void {
  musicaActiva = false;
  if (timerSecuenciador !== null) {
    window.clearInterval(timerSecuenciador);
    timerSecuenciador = null;
  }
}

export function iniciarMusica(): void {
  if (!audioDesbloqueado || !sonidoHabilitado || factorVolumenMusica <= 0) {
    return;
  }
  const ctx = asegurarGrafoAudio(true);
  if (!ctx) return;
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
  if (musicaActiva) return;

  musicaActiva = true;
  siguienteTiempoPaso = ctx.currentTime + 0.05;
  timerSecuenciador = window.setInterval(
    planificarSecuenciador,
    AUDIO_CFG.planificacionMs
  );
}

export function detenerMusica(): void {
  detenerBucleSecuenciador();
  pasoGlobal = 0;
}

// =========================================================
// EFECTOS DE SONIDO (SFX)
// =========================================================

function tocarTono(
  freqInicio: number,
  freqFin: number,
  duracionSeg: number,
  tipo: OscillatorType = "square",
  volumenBase = 0.06,
  retrasoSeg = 0
): void {
  const ctx = obtenerCtxSfx();
  if (!ctx || !sfxGain) return;

  const ahora = ctx.currentTime + retrasoSeg;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = tipo;
  osc.frequency.setValueAtTime(freqInicio, ahora);
  if (freqFin !== freqInicio) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(20, freqFin),
      ahora + duracionSeg
    );
  }

  gain.gain.setValueAtTime(0.0001, ahora);
  gain.gain.linearRampToValueAtTime(Math.max(0.001, volumenBase), ahora + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, ahora + duracionSeg);

  osc.connect(gain);
  gain.connect(sfxGain);

  osc.start(ahora);
  osc.stop(ahora + duracionSeg + 0.01);
}

export function sonarHover(): void {
  tocarTono(660, 880, 0.045, "triangle", 0.05);
}

export function sonarClick(): void {
  tocarTono(520, 260, 0.055, "square", 0.07);
}

export function sonarArranque(): void {
  tocarTono(261.63, 261.63, 0.16, "triangle", 0.08, 0);
  tocarTono(329.63, 329.63, 0.16, "triangle", 0.075, 0.07);
  tocarTono(392.0, 392.0, 0.18, "triangle", 0.075, 0.14);
  tocarTono(523.25, 523.25, 0.34, "sawtooth", 0.06, 0.21);
}

export function sonarConfirmar(): void {
  tocarTono(440, 440, 0.09, "triangle", 0.08, 0);
  tocarTono(554.37, 554.37, 0.09, "triangle", 0.08, 0.06);
  tocarTono(659.25, 659.25, 0.18, "triangle", 0.085, 0.12);
}

export function sonarError(): void {
  tocarTono(190, 140, 0.14, "sawtooth", 0.08, 0);
  tocarTono(150, 110, 0.16, "sawtooth", 0.075, 0.12);
}

export function sonarPitidoArbitro(): void {
  tocarTono(2450, 2620, 0.11, "sine", 0.075, 0);
  tocarTono(2550, 2380, 0.14, "sine", 0.065, 0.14);
}

export function sonarSilbato(): void {
  sonarPitidoArbitro();
}

export function sonarPublico(duracionSeg = 1.15, intensidad = 0.22): void {
  const ctx = obtenerCtxSfx();
  if (!ctx || !sfxGain || !noiseBuffer) return;

  const ahora = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  src.loop = true;

  const filtro = ctx.createBiquadFilter();
  filtro.type = "bandpass";
  filtro.frequency.setValueAtTime(620, ahora);
  filtro.frequency.exponentialRampToValueAtTime(1180, ahora + duracionSeg * 0.4);
  filtro.frequency.exponentialRampToValueAtTime(520, ahora + duracionSeg);
  filtro.Q.setValueAtTime(0.85, ahora);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, ahora);
  gain.gain.linearRampToValueAtTime(intensidad, ahora + duracionSeg * 0.18);
  gain.gain.exponentialRampToValueAtTime(0.0001, ahora + duracionSeg);

  src.connect(filtro);
  filtro.connect(gain);
  gain.connect(sfxGain);

  src.start(ahora);
  src.stop(ahora + duracionSeg + 0.05);
}

export function sonarGol(): void {
  tocarTono(523.25, 523.25, 0.1, "square", 0.075, 0);
  tocarTono(659.25, 659.25, 0.1, "square", 0.075, 0.09);
  tocarTono(783.99, 783.99, 0.12, "square", 0.075, 0.18);
  tocarTono(1046.5, 1046.5, 0.35, "sawtooth", 0.08, 0.28);
  sonarPublico(1.4, 0.26);
}

export function sonarCajaRegistradora(): void {
  // Doble campanilla metálica y ligero tintineo de monedas
  tocarTono(1318.5, 1318.5, 0.26, "triangle", 0.09, 0);
  tocarTono(2637.0, 2637.0, 0.32, "sine", 0.055, 0);
  tocarTono(1760.0, 1760.0, 0.34, "triangle", 0.095, 0.075);
  tocarTono(3520.0, 3520.0, 0.38, "sine", 0.05, 0.075);
}
