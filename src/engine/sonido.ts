// Motor de audio sintetizado (Web Audio API) sin archivos externos.
// Incluye SFX retro y secuenciador breakbeat andaluz 16-bit (Am - G - F - E).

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
let musicBusIn: GainNode | null = null;
let musicCompressor: DynamicsCompressorNode | null = null;
let musicDrive: WaveShaperNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let metalBuffer: AudioBuffer | null = null;

let sonidoHabilitado = true;
let factorVolumenSfx = 0.85;
let factorVolumenMusica = 0.7;
let audioDesbloqueado = false;
let desbloqueoRegistrado = false;

let temaActual: TemaMusica = "menu";
let musicaActiva = false;
let timerSecuenciador: number | null = null;
let pasoGlobal = 0; // 0..127 (8 compases x 16 pasos)
let siguienteTiempoPaso = 0;

interface CompasArmonico {
  raizBajo: number;
  acorde: number[];
  escalaFrigia: number[]; // notas para arpegio / lead andaluz
}

// Cadencia andaluza (Am -> G -> F -> E) con escala frigia dominante / menor armónica
const CADENCIA_ANDALUZA: CompasArmonico[] = [
  {
    raizBajo: 110.0, // A2
    acorde: [220.0, 261.63, 329.63, 392.0], // Am7
    escalaFrigia: [220.0, 246.94, 261.63, 293.66, 329.63, 349.23, 392.0, 440.0],
  },
  {
    raizBajo: 98.0, // G2
    acorde: [196.0, 246.94, 293.66, 392.0], // G
    escalaFrigia: [196.0, 220.0, 246.94, 293.66, 329.63, 392.0, 440.0, 493.88],
  },
  {
    raizBajo: 87.31, // F2
    acorde: [174.61, 220.0, 261.63, 349.23], // Fmaj7
    escalaFrigia: [174.61, 196.0, 220.0, 261.63, 293.66, 329.63, 349.23, 440.0],
  },
  {
    raizBajo: 82.41, // E2
    acorde: [164.81, 207.65, 246.94, 329.63], // E (G# bien marcado)
    escalaFrigia: [164.81, 174.61, 207.65, 220.0, 246.94, 261.63, 311.13, 329.63],
  },
];

function crearCurvaSaturacion16Bit(cantidad = 28): Float32Array<ArrayBuffer> {
  const muestras = 256;
  const buffer = new ArrayBuffer(muestras * Float32Array.BYTES_PER_ELEMENT);
  const curva = new Float32Array(buffer);
  const k = cantidad;
  for (let i = 0; i < muestras; i++) {
    const x = (i * 2) / muestras - 1;
    // Recorte suave con toque armónico tipo consola/sampler retro
    curva[i] = ((Math.PI + k) * x) / (Math.PI + k * Math.abs(x));
  }
  return curva;
}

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

  if (
    !masterGain ||
    !sfxGain ||
    !musicGain ||
    !musicBusIn ||
    !musicDrive ||
    !musicCompressor
  ) {
    masterGain = audioCtx.createGain();
    sfxGain = audioCtx.createGain();
    musicGain = audioCtx.createGain();

    // Bus de música con saturación suave + compresión para pegada techno
    musicBusIn = audioCtx.createGain();
    musicDrive = audioCtx.createWaveShaper();
    musicDrive.curve = crearCurvaSaturacion16Bit(34);
    musicDrive.oversample = "2x";

    musicCompressor = audioCtx.createDynamicsCompressor();
    musicCompressor.threshold.setValueAtTime(-16, audioCtx.currentTime);
    musicCompressor.knee.setValueAtTime(14, audioCtx.currentTime);
    musicCompressor.ratio.setValueAtTime(5.5, audioCtx.currentTime);
    musicCompressor.attack.setValueAtTime(0.004, audioCtx.currentTime);
    musicCompressor.release.setValueAtTime(0.14, audioCtx.currentTime);

    musicBusIn.connect(musicDrive);
    musicDrive.connect(musicCompressor);
    musicCompressor.connect(musicGain);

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
    // Ligero escalonado para sabor 16-bit
    let ultimo = 0;
    for (let i = 0; i < length; i++) {
      if (i % 2 === 0) {
        ultimo = Math.random() * 2 - 1;
      }
      data[i] = ultimo;
    }
    noiseBuffer = buffer;
  }

  if (!metalBuffer) {
    const sampleRate = audioCtx.sampleRate;
    const length = Math.floor(sampleRate * 0.4);
    const buffer = audioCtx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    const ratios = [1, 1.34, 1.67, 2.08, 2.57, 3.12];
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      let s = 0;
      for (let r = 0; r < ratios.length; r++) {
        s += Math.sin(2 * Math.PI * 310 * ratios[r] * t);
      }
      data[i] = (s / ratios.length) * Math.exp(-t * 28);
    }
    metalBuffer = buffer;
  }

  return audioCtx;
}

function aplicarGanancias(inmediato = false): void {
  if (!audioCtx || !masterGain || !sfxGain || !musicGain) return;
  const ahora = audioCtx.currentTime;
  const targetMaster = sonidoHabilitado ? 1 : 0;
  const targetSfx = factorVolumenSfx * AUDIO_CFG.gananciaBaseSfx;
  const targetMusic = factorVolumenMusica * AUDIO_CFG.gananciaBaseMusica * 1.15;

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
// SINTESIS BREAKBEAT ANDALUZ + 16-BIT TECHNO
// =========================================================

function tocarBombo(ctx: AudioContext, destino: AudioNode, tiempo: number, vel: number): void {
  const osc = ctx.createOscillator();
  const click = ctx.createOscillator();
  const gain = ctx.createGain();
  const clickGain = ctx.createGain();

  osc.type = "triangle";
  osc.frequency.setValueAtTime(195, tiempo);
  osc.frequency.exponentialRampToValueAtTime(56, tiempo + 0.055);
  osc.frequency.exponentialRampToValueAtTime(38, tiempo + 0.17);

  gain.gain.setValueAtTime(0.0001, tiempo);
  gain.gain.linearRampToValueAtTime(1.15 * vel, tiempo + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.0001, tiempo + 0.19);

  // Transitorio seco de sampler retro
  click.type = "square";
  click.frequency.setValueAtTime(1200, tiempo);
  click.frequency.exponentialRampToValueAtTime(220, tiempo + 0.014);
  clickGain.gain.setValueAtTime(0.26 * vel, tiempo);
  clickGain.gain.exponentialRampToValueAtTime(0.0001, tiempo + 0.016);

  osc.connect(gain);
  click.connect(clickGain);
  gain.connect(destino);
  clickGain.connect(destino);

  osc.start(tiempo);
  click.start(tiempo);
  osc.stop(tiempo + 0.21);
  click.stop(tiempo + 0.02);
}

function tocarCaja(
  ctx: AudioContext,
  destino: AudioNode,
  tiempo: number,
  vel: number,
  esFantasma = false
): void {
  if (noiseBuffer) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;

    const filtro = ctx.createBiquadFilter();
    filtro.type = "bandpass";
    filtro.frequency.setValueAtTime(esFantasma ? 2900 : 2100, tiempo);
    filtro.Q.setValueAtTime(esFantasma ? 1.8 : 1.05, tiempo);

    const brillo = ctx.createBiquadFilter();
    brillo.type = "highshelf";
    brillo.frequency.setValueAtTime(4200, tiempo);
    brillo.gain.setValueAtTime(esFantasma ? 3 : 7, tiempo);

    const gain = ctx.createGain();
    const dur = esFantasma ? 0.048 : 0.14;
    gain.gain.setValueAtTime(0.0001, tiempo);
    gain.gain.linearRampToValueAtTime((esFantasma ? 0.42 : 0.78) * vel, tiempo + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, tiempo + dur);

    src.connect(filtro);
    filtro.connect(brillo);
    brillo.connect(gain);
    gain.connect(destino);
    src.start(tiempo);
    src.stop(tiempo + dur + 0.01);
  }

  if (!esFantasma) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(260, tiempo);
    osc.frequency.exponentialRampToValueAtTime(125, tiempo + 0.055);

    gain.gain.setValueAtTime(0.0001, tiempo);
    gain.gain.linearRampToValueAtTime(0.32 * vel, tiempo + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, tiempo + 0.075);

    osc.connect(gain);
    gain.connect(destino);
    osc.start(tiempo);
    osc.stop(tiempo + 0.085);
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
  filtro.frequency.setValueAtTime(abierto ? 6200 : 8200, tiempo);

  const gain = ctx.createGain();
  const dur = abierto ? 0.145 : 0.035;
  gain.gain.setValueAtTime(0.0001, tiempo);
  gain.gain.linearRampToValueAtTime((abierto ? 0.34 : 0.25) * vel, tiempo + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, tiempo + dur);

  src.connect(filtro);
  filtro.connect(gain);
  gain.connect(destino);
  src.start(tiempo);
  src.stop(tiempo + dur + 0.01);

  // Toque metálico FM/16-bit en abiertos
  if (abierto && metalBuffer) {
    const mSrc = ctx.createBufferSource();
    mSrc.buffer = metalBuffer;
    const mGain = ctx.createGain();
    mGain.gain.setValueAtTime(0.11 * vel, tiempo);
    mGain.gain.exponentialRampToValueAtTime(0.0001, tiempo + 0.12);
    mSrc.connect(mGain);
    mGain.connect(destino);
    mSrc.start(tiempo);
    mSrc.stop(tiempo + 0.13);
  }
}

function tocarBajoAcidBreak(
  ctx: AudioContext,
  destino: AudioNode,
  tiempo: number,
  freq: number,
  dur: number,
  brilloFiltro: number,
  acento = false
): void {
  if (!Number.isFinite(freq) || freq <= 0) return;

  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const filtro = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc1.type = "sawtooth";
  osc2.type = "square";
  osc1.frequency.setValueAtTime(freq, tiempo);
  osc2.frequency.setValueAtTime(freq * 1.007, tiempo);

  const pico = acento ? brilloFiltro * 1.45 : brilloFiltro * 0.95;
  filtro.type = "lowpass";
  filtro.frequency.setValueAtTime(Math.min(4800, pico), tiempo);
  filtro.frequency.exponentialRampToValueAtTime(Math.max(190, brilloFiltro * 0.24), tiempo + dur);
  filtro.Q.setValueAtTime(acento ? 6.5 : 3.8, tiempo);

  gain.gain.setValueAtTime(0.0001, tiempo);
  gain.gain.linearRampToValueAtTime(acento ? 0.34 : 0.24, tiempo + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, tiempo + dur);

  osc1.connect(filtro);
  osc2.connect(filtro);
  filtro.connect(gain);
  gain.connect(destino);

  osc1.start(tiempo);
  osc2.start(tiempo);
  osc1.stop(tiempo + dur + 0.02);
  osc2.stop(tiempo + dur + 0.02);
}

function tocarStabAndaluz(
  ctx: AudioContext,
  destino: AudioNode,
  tiempo: number,
  notas: number[],
  dur: number,
  intensidad: number,
  brilloFiltro: number
): void {
  const filtro = ctx.createBiquadFilter();
  filtro.type = "bandpass";
  filtro.frequency.setValueAtTime(Math.min(3400, brilloFiltro * 0.9), tiempo);
  filtro.Q.setValueAtTime(1.1, tiempo);
  filtro.connect(destino);

  notas.slice(0, 3).forEach((freq, idx) => {
    if (!Number.isFinite(freq) || freq <= 0) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = idx === 1 ? "sawtooth" : "square";
    osc.frequency.setValueAtTime(freq * (idx === 2 ? 1.005 : 1), tiempo);

    gain.gain.setValueAtTime(0.0001, tiempo);
    gain.gain.linearRampToValueAtTime(0.095 * intensidad, tiempo + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, tiempo + dur);

    osc.connect(gain);
    gain.connect(filtro);
    osc.start(tiempo);
    osc.stop(tiempo + dur + 0.02);
  });
}

function tocarLead16Bit(
  ctx: AudioContext,
  destino: AudioNode,
  tiempo: number,
  freq: number,
  dur: number,
  intensidad: number
): void {
  if (!Number.isFinite(freq) || freq <= 0) return;

  const osc = ctx.createOscillator();
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  const gain = ctx.createGain();

  osc.type = "square";
  osc.frequency.setValueAtTime(freq, tiempo);

  // Vibrato sutil de 16 bits en notas largas
  lfo.type = "sine";
  lfo.frequency.setValueAtTime(6.2, tiempo);
  lfoGain.gain.setValueAtTime(dur > 0.14 ? freq * 0.015 : 0, tiempo);
  lfo.connect(lfoGain);
  lfoGain.connect(osc.frequency);

  gain.gain.setValueAtTime(0.0001, tiempo);
  gain.gain.linearRampToValueAtTime(0.11 * intensidad, tiempo + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, tiempo + dur);

  osc.connect(gain);
  gain.connect(destino);

  lfo.start(tiempo);
  osc.start(tiempo);
  lfo.stop(tiempo + dur + 0.02);
  osc.stop(tiempo + dur + 0.02);
}

function programarPaso(paso: number, tiempoBase: number): void {
  if (!audioCtx || !musicBusIn) return;
  const cfg = obtenerConfigTema(temaActual);
  const compasGlobal = Math.floor(paso / 16);
  const compas = compasGlobal % CADENCIA_ANDALUZA.length;
  const step = paso % 16;
  const esFinalFrase = compasGlobal % 4 === 3;
  const armonia = CADENCIA_ANDALUZA[compas];

  const bpmEfectivo =
    temaActual === "partido"
      ? Math.max(cfg.bpm, 136)
      : temaActual === "gestion"
        ? Math.max(cfg.bpm, 128)
        : Math.max(cfg.bpm, 124);

  const durCorchea = 60 / bpmEfectivo / 2;
  const durSemicorchea = durCorchea / 2;
  const swingEfectivo = Math.min(0.45, cfg.swing * 1.15);
  const offsetSwing = step % 2 === 1 ? durSemicorchea * swingEfectivo : 0;
  const t = tiempoBase + offsetSwing;

  const velBat = Math.min(1.25, cfg.intensidadBateria * 1.15);

  // --- BOMBO BREAKBEAT SINCOPADO ---
  const patronBombo =
    temaActual === "partido"
      ? [0, 3, 6, 10, 13]
      : temaActual === "gestion"
        ? [0, 6, 9, 10, 14]
        : [0, 6, 10, 14];
  const hayBombo =
    patronBombo.includes(step) || (esFinalFrase && step === 15 && temaActual !== "menu");

  if (hayBombo) {
    tocarBombo(audioCtx, musicBusIn, t, step === 0 ? velBat : velBat * 0.88);
  }

  // --- CAJA + FANTASMAS + BREAK ROLLS ---
  if (step === 4 || step === 12) {
    tocarCaja(audioCtx, musicBusIn, t, velBat, false);
  } else {
    const esRollFinal = esFinalFrase && step >= 13;
    const fantasmaBase = step === 7 || step === 9 || step === 15;
    const fantasmaExtra =
      step === 1 ||
      step === 11 ||
      (temaActual === "partido" && (step === 3 || step === 14));

    if (esRollFinal) {
      tocarCaja(audioCtx, musicBusIn, t, velBat * 0.72, step === 13);
    } else if (fantasmaBase || fantasmaExtra) {
      tocarCaja(audioCtx, musicBusIn, t, velBat * 0.36, true);
    }
  }

  // --- HI-HATS + RIDE 16-BIT ---
  const esHatAbierto =
    step === 2 ||
    step === 6 ||
    step === 10 ||
    step === 14 ||
    (temaActual === "partido" && step === 15);
  const velHat = step % 4 === 0 ? 0.92 : step % 2 === 0 ? 0.68 : 0.48;
  tocarHiHat(audioCtx, musicBusIn, t, velHat * velBat, esHatAbierto);

  // --- BAJO ACID / BREAK ---
  const multOct = Math.pow(2, cfg.octavaBajo - 2);
  const freqBase = armonia.raizBajo * 0.5 * multOct;
  const pasosBajo =
    temaActual === "partido"
      ? [0, 2, 3, 6, 8, 10, 11, 14, 15]
      : [0, 2, 3, 6, 8, 10, 12, 14];

  if (pasosBajo.includes(step)) {
    const acento = step === 0 || step === 6 || step === 10;
    const f =
      step === 15 && compas === 3
        ? freqBase * 2 * (16 / 15)
        : step === 6 || step === 14
          ? freqBase * 2
          : step === 10
            ? freqBase * 1.5
            : freqBase;
    tocarBajoAcidBreak(
      audioCtx,
      musicBusIn,
      t,
      f,
      durSemicorchea * (acento ? 1.55 : 0.95),
      cfg.brilloFiltro * 1.25,
      acento
    );
  }

  // --- STABS ANDALUCES (cadencia flamenca) ---
  const pasosStab =
    temaActual === "partido" ? [0, 3, 6, 10, 13] : [0, 3, 8, 10, 14];
  if (pasosStab.includes(step)) {
    tocarStabAndaluz(
      audioCtx,
      musicBusIn,
      t,
      armonia.acorde,
      durSemicorchea * 1.2,
      Math.max(0.75, cfg.intensidadAcordes),
      cfg.brilloFiltro
    );
  }

  // --- MELODIA / ARPEGIO 16-BIT (entra tras el primer compás) ---
  if (compasGlobal >= 1) {
    const escala = armonia.escalaFrigia;
    const patronLead =
      compasGlobal % 2 === 0
        ? [0, 2, 4, 7, 5, 4, 2, 3]
        : [4, 5, 7, 6, 4, 2, 1, 0];
    if (step % 2 === 0 || (temaActual === "partido" && step === 11)) {
      const idxPatron = Math.floor(step / 2) % patronLead.length;
      const idxNota = patronLead[idxPatron] % escala.length;
      const notaBase = escala[idxNota] ?? escala[0];
      const octavaLead = step === 6 || step === 14 ? 2 : 1;
      const durLead = step === 14 ? durSemicorchea * 2.2 : durSemicorchea * 1.3;
      tocarLead16Bit(
        audioCtx,
        musicBusIn,
        t,
        notaBase * octavaLead,
        durLead,
        temaActual === "partido" ? 0.95 : 0.72
      );
    }
  }
}

function planificarSecuenciador(): void {
  if (!musicaActiva || !audioCtx || !sonidoHabilitado || factorVolumenMusica <= 0) {
    return;
  }

  const cfg = obtenerConfigTema(temaActual);
  const bpmEfectivo =
    temaActual === "partido"
      ? Math.max(cfg.bpm, 136)
      : temaActual === "gestion"
        ? Math.max(cfg.bpm, 128)
        : Math.max(cfg.bpm, 124);
  const durSemicorchea = 60 / bpmEfectivo / 4;

  while (siguienteTiempoPaso < audioCtx.currentTime + AUDIO_CFG.anticipacionSeg) {
    programarPaso(pasoGlobal, siguienteTiempoPaso);
    siguienteTiempoPaso += durSemicorchea;
    pasoGlobal = (pasoGlobal + 1) % 128;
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
  tocarTono(1318.5, 1318.5, 0.26, "triangle", 0.09, 0);
  tocarTono(2637.0, 2637.0, 0.32, "sine", 0.055, 0);
  tocarTono(1760.0, 1760.0, 0.34, "triangle", 0.095, 0.075);
  tocarTono(3520.0, 3520.0, 0.38, "sine", 0.05, 0.075);
}