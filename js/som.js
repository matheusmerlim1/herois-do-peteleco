// Sons feitos na hora com WebAudio: nenhum arquivo de áudio.
let ac = null, ligado = true, vibra = true, ruidoBuf = null;
export function ajustar(som, vibrar) { ligado = som; vibra = vibrar; if (ac) som ? ac.resume() : ac.suspend(); }
export function acordar() {
  if (!ligado) return;
  try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch { ac = null; }
}
export function dormir() { ac?.suspend(); }
function nota(f1, f2, dur, vol, tipo = 'sine', quando = 0) {
  const t = ac.currentTime + quando, o = ac.createOscillator(), g = ac.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur);
}
function ruido(dur, vol, corte, quando = 0) {
  if (!ruidoBuf) { ruidoBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = ruidoBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = ac.currentTime + quando, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = ruidoBuf; f.type = 'lowpass'; f.frequency.value = corte;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  s.connect(f).connect(g).connect(ac.destination); s.start(t); s.stop(t + dur);
}
const SONS = {
  lancar: f => { ruido(.16, .25 * f, 1800); nota(180, 520, .14, .16, 'triangle'); },
  // o tom sobe a cada golpe do combo
  batida: (f, n = 1) => { nota(170, 60, .16, .4 * f + .1); ruido(.07, .35 * f, 3200); nota(420 * 1.12 ** Math.min(n, 10), 380, .12, .14, 'triangle'); },
  toque: f => { nota(760, 520, .07, .18 * f, 'triangle'); ruido(.03, .14, 4000); },
  parede: f => { nota(230, 120, .08, .2 * f, 'triangle'); ruido(.04, .12 * f, 1400); },
  mola: () => nota(240, 760, .2, .22, 'triangle'),
  flecha: () => { ruido(.1, .14, 6000); nota(980, 300, .12, .1, 'triangle'); },
  explosao: () => { ruido(.5, .55, 700); nota(120, 34, .45, .45); },
  cura: () => [523, 659, 880].forEach((f, i) => nota(f, f, .22, .13, 'sine', i * .07)),
  escudo: () => { nota(420, 640, .18, .15, 'triangle'); nota(840, 1280, .2, .06, 'sine', .04); },
  furia: () => [330, 415, 494].forEach((f, i) => nota(f, f * 1.02, .16, .12, 'sawtooth', i * .05)),
  especial: () => { [262, 392, 523, 784].forEach((f, i) => nota(f, f * 1.5, .3, .16, 'sawtooth', i * .06)); ruido(.4, .3, 900, .1); },
  gelo: () => [1568, 2093, 2637].forEach((f, i) => nota(f, f * .96, .25, .07, 'sine', i * .05)),
  veneno: () => nota(300, 130, .25, .13, 'sawtooth'),
  morte: () => { nota(300, 60, .3, .2, 'square'); ruido(.18, .2, 1200); },
  levanta: () => nota(90, 420, .45, .18, 'sawtooth'),
  vitoria: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, f, i === 3 ? .6 : .2, .2, 'triangle', i * .13)),
  derrota: () => [392, 330, 262].forEach((f, i) => nota(f, f * .97, .35, .18, 'triangle', i * .2)),
  clique: () => nota(520, 420, .05, .1, 'triangle'),
};
export function tocar(nome, f = 1, n) { if (ligado && ac?.state === 'running') SONS[nome]?.(Math.min(1, f), n); }
export function vibrar(ms) { if (vibra) try { navigator.vibrate?.(ms); } catch { /* aparelho sem vibração */ } }
