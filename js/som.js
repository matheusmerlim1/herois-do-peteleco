// Sons feitos na hora com WebAudio: nenhum arquivo de áudio.
let ac = null, ligado = true, comMusica = true, vibra = true, ruidoBuf = null;
export function ajustar({ som, musica, vibrar }) {
  ligado = som; comMusica = musica; vibra = vibrar;
  if (volume) volume.gain.setTargetAtTime(musica ? VOLUME : 0, ac.currentTime, .08);
  if (ac && !som && !musica) ac.suspend(); else acordar();
}
export function acordar() {
  if ((!ligado && !comMusica) || !navigator.userActivation?.hasBeenActive) return; // o navegador só libera som depois de um toque
  try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); tocarMusica(); } catch { ac = null; }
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
  raio: () => { ruido(.16, .2, 3200); nota(1400, 90, .16, .12, 'sawtooth'); },
  gelo: () => [1568, 2093, 2637].forEach((f, i) => nota(f, f * .96, .25, .07, 'sine', i * .05)),
  veneno: () => nota(300, 130, .25, .13, 'sawtooth'),
  morte: () => { nota(300, 60, .3, .2, 'square'); ruido(.18, .2, 1200); },
  levanta: () => nota(90, 420, .45, .18, 'sawtooth'),
  vitoria: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, f, i === 3 ? .6 : .2, .2, 'triangle', i * .13)),
  derrota: () => [392, 330, 262].forEach((f, i) => nota(f, f * .97, .35, .18, 'triangle', i * .2)),
  clique: () => nota(520, 420, .05, .1, 'triangle'),
};
// ---------- música: uma melodia própria por região, tocada nota a nota ----------
// cada compasso tem 8 tempos; 0 = silêncio; números são notas MIDI
const VOLUME = .5;
const TEMAS = [
  { bpm: 108, onda: 'triangle', baixo: [43, 40, 48, 50, 43, 40, 48, 50], terca: [4, 3, 4, 4, 4, 3, 4, 4], canto: [
    74,0,79,0,78,76,74,0, 71,0,76,0,74,71,69,0, 72,0,76,0,79,0,76,74, 69,0,74,0,78,0,74,0,
    74,79,83,0,81,79,78,0, 76,0,79,0,76,74,71,0, 72,74,76,0,74,72,71,0, 69,0,71,72,74,0,0,0] },
  { bpm: 80, onda: 'sine', baixo: [40, 48, 45, 47, 40, 48, 45, 47], terca: [3, 4, 3, 4, 3, 4, 3, 4], canto: [
    76,0,0,75,76,0,71,0, 72,0,0,71,72,0,67,0, 69,0,72,0,76,0,74,72, 71,0,0,0,75,0,71,0,
    79,0,78,76,0,71,0,0, 76,0,74,72,0,67,0,0, 69,71,72,0,69,0,64,0, 71,0,0,0,0,0,0,0] },
  { bpm: 128, onda: 'square', baixo: [38, 38, 46, 45, 38, 41, 46, 45], terca: [3, 3, 4, 4, 3, 4, 4, 4], canto: [
    74,0,74,75,74,0,69,0, 74,0,74,77,75,74,72,0, 70,0,74,0,77,0,74,70, 69,0,73,0,76,0,73,0,
    81,0,79,77,76,0,74,0, 77,0,76,74,72,0,69,0, 70,72,74,0,72,70,69,0, 73,0,0,0,69,0,0,0] },
  { bpm: 92, onda: 'sine', baixo: [45, 41, 48, 43, 45, 41, 50, 40], terca: [3, 4, 4, 4, 3, 4, 3, 4], canto: [
    76,0,81,0,80,81,76,0, 77,0,76,0,72,0,0,0, 79,0,76,0,72,74,76,0, 74,0,71,0,67,0,0,0,
    76,0,81,0,83,84,83,0, 81,0,77,0,76,0,72,0, 74,0,77,0,81,0,80,77, 76,0,0,0,80,0,0,0] },
  { bpm: 120, onda: 'square', baixo: [48, 44, 41, 43, 48, 44, 46, 43], terca: [3, 4, 3, 4, 3, 4, 4, 4], canto: [
    72,0,0,72,75,0,74,72, 68,0,0,68,72,0,70,68, 65,0,68,0,72,0,71,72, 74,0,0,0,71,0,67,0,
    79,0,0,79,80,0,79,75, 72,0,75,0,80,0,79,77, 74,0,77,0,82,0,80,77, 79,0,0,0,71,0,74,0] },
  { bpm: 100, onda: 'triangle', baixo: [43, 48, 45, 50, 43, 48, 50, 43], terca: [4, 4, 3, 4, 4, 4, 4, 4], canto: [
    67,0,71,0,74,0,76,74, 72,0,71,0,67,0,0,0, 69,0,72,0,76,0,74,72, 71,0,69,0,67,0,0,0,
    79,0,76,0,74,0,72,71, 72,0,74,0,76,0,0,0, 74,0,72,71,69,0,67,0, 71,0,0,0,67,0,0,0] },
  { bpm: 104, onda: 'square', baixo: [40, 41, 40, 47, 40, 41, 38, 40], terca: [4, 4, 4, 3, 4, 4, 3, 4], canto: [
    76,0,77,76,75,0,71,0, 72,0,74,72,71,0,69,0, 68,0,71,0,76,0,77,76, 74,0,71,0,74,0,0,0,
    80,0,81,80,77,0,76,0, 77,0,76,74,72,0,69,0, 74,0,72,71,69,0,65,0, 68,0,0,0,64,0,0,0] },
  { bpm: 116, onda: 'triangle', baixo: [41, 43, 40, 45, 41, 43, 48, 48], terca: [4, 4, 3, 3, 4, 4, 4, 4], canto: [
    72,0,77,0,81,0,79,77, 79,0,74,0,71,0,74,0, 76,0,79,0,83,0,81,79, 81,0,76,0,72,0,0,0,
    84,0,81,0,77,0,81,84, 83,0,79,0,74,0,79,0, 79,76,72,76,79,0,84,0, 83,0,79,0,76,0,0,0] },
  { bpm: 84, onda: 'triangle', baixo: [38, 41, 36, 43, 38, 41, 45, 43], terca: [3, 4, 4, 4, 3, 4, 3, 4], canto: [
    74,0,0,72,74,0,69,0, 77,0,76,74,72,0,0,0, 72,0,0,70,72,0,67,0, 74,0,72,70,69,0,0,0,
    69,0,72,0,74,0,77,0, 76,0,74,0,72,0,69,0, 70,0,72,74,72,0,70,69, 74,0,0,0,0,0,0,0] },
  { bpm: 112, onda: 'square', baixo: [45, 45, 43, 41, 45, 45, 40, 40], terca: [3, 3, 4, 4, 3, 3, 4, 4], canto: [
    76,0,76,0,79,0,76,74, 72,0,72,0,76,0,72,71, 69,0,71,72,74,0,72,71, 69,0,0,0,68,0,71,0,
    76,0,81,0,79,77,76,0, 74,0,77,0,76,74,72,0, 71,72,74,0,72,71,69,0, 68,0,0,0,69,0,0,0] },
  { bpm: 84, onda: 'triangle', baixo: [38, 41, 36, 43, 38, 41, 45, 43], terca: [3, 4, 4, 4, 3, 4, 3, 4], canto: [
    74,0,0,72,74,0,69,0, 77,0,76,74,72,0,0,0, 72,0,0,70,72,0,67,0, 74,0,72,70,69,0,0,0,
    69,0,72,0,74,0,77,0, 76,0,74,0,72,0,69,0, 70,0,72,74,72,0,70,69, 74,0,0,0,0,0,0,0] },
  { bpm: 112, onda: 'square', baixo: [45, 45, 43, 41, 45, 45, 40, 40], terca: [3, 3, 4, 4, 3, 3, 4, 4], canto: [
    76,0,76,0,79,0,76,74, 72,0,72,0,76,0,72,71, 69,0,71,72,74,0,72,71, 69,0,0,0,68,0,71,0,
    76,0,81,0,79,77,76,0, 74,0,77,0,76,74,72,0, 71,72,74,0,72,71,69,0, 68,0,0,0,69,0,0,0] },
];
let volume = null, tema = 0, tempo = 0, proxima = 0, relogio = 0;
function som1(midi, t, dur, vol, onda) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = onda; o.frequency.value = 440 * 2 ** ((midi - 69) / 12);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
  o.connect(g).connect(volume); o.start(t); o.stop(t + dur);
}
function tocarMusica() {
  if (relogio) return;
  volume = ac.createGain(); volume.gain.value = comMusica ? VOLUME : 0; volume.connect(ac.destination);
  proxima = ac.currentTime + .1;
  relogio = setInterval(() => {
    if (ac.state !== 'running') return;
    if (proxima < ac.currentTime) proxima = ac.currentTime + .05;
    while (proxima < ac.currentTime + .5) {
      const m = TEMAS[tema], passo = 30 / m.bpm, i = tempo % 64, c = i >> 3, b = i & 7, raiz = m.baixo[c];
      if (comMusica) {
        if (m.canto[i]) som1(m.canto[i], proxima, passo * 2.2, m.onda === 'square' ? .05 : .13, m.onda);
        if (b === 0 || b === 4) som1(raiz, proxima, passo * 3, .2, 'triangle');
        if (b === 3 || b === 6) som1(raiz + 7, proxima, passo * 1.6, .12, 'triangle');
        if (b % 2) som1(raiz + 12 + [0, m.terca[c], 7, m.terca[c]][b >> 1], proxima, passo * 1.4, .05, 'triangle');
      }
      proxima += passo; tempo++;
    }
  }, 120);
}
export function musica(qual) { if (qual !== tema) { tema = qual; tempo = 0; } }

export function tocar(nome, f = 1, n) { if (ligado && ac?.state === 'running') SONS[nome]?.(Math.min(1, f), n); }
export function vibrar(ms) { if (vibra) try { navigator.vibrate?.(ms); } catch { /* aparelho sem vibração */ } }
