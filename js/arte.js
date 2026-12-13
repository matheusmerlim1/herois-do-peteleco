// Desenho dos discos e do cenário, tudo em vetor (nenhuma imagem externa).
// Os retratos usam um círculo de raio 100 centrado em 0,0.
import { HEROIS } from './dados.js';

const T = '#24161c'; // contorno
const p = (c, cor, d, linha = 5) => {
  const q = new Path2D(d);
  if (cor) { c.fillStyle = cor; c.fill(q); }
  if (linha) { c.lineWidth = linha; c.strokeStyle = T; c.lineJoin = c.lineCap = 'round'; c.stroke(q); }
};
const traco = (c, cor, w, d) => { c.strokeStyle = cor; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(d)); };
const bola = (c, cor, x, y, rx, ry = rx, linha = 0) => {
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fillStyle = cor; c.fill();
  if (linha) { c.lineWidth = linha; c.strokeStyle = T; c.stroke(); }
};

function olhos(c, { y = 4, d = 17, r = 9, iris = '#3a2417', bravo = 0, branco = '#fff' } = {}) {
  for (const l of [-1, 1]) {
    bola(c, branco, l * d, y, r, r * 1.15, 3.5);
    bola(c, iris, l * d + 1.5, y + 1, r * .55, r * .7);
    bola(c, '#fff', l * d - 1.5, y - 3, r * .22);
    if (bravo !== null) traco(c, T, 6, `M${l * (d - 11)} ${y - 13 + bravo * 6}L${l * (d + 11)} ${y - 16 - bravo * 4}`);
  }
}
const rosto = (c, pele, y = 8, w = 40, h = 42) => p(c, pele, `M${-w} ${y - 14}C${-w} ${y - 62} ${w} ${y - 62} ${w} ${y - 14}C${w} ${y + h * .7} ${w * .5} ${y + h} 0 ${y + h}C${-w * .5} ${y + h} ${-w} ${y + h * .7} ${-w} ${y - 14}Z`);
const ombros = (c, cor) => p(c, cor, 'M-80 100C-78 62-40 48 0 48C40 48 78 62 80 100Z');
const sorriso = (c, y = 28, w = 11) => traco(c, T, 5, `M${-w} ${y}Q0 ${y + 10} ${w} ${y - 1}`);

const RETRATOS = {
  guerreiro(c) {
    ombros(c, '#7d8794'); rosto(c, '#eeb489');
    p(c, '#a8431d', 'M-42 4C-46 60-20 82 0 84C20 82 46 60 42 4C34 22 22 20 12 18C4 14-4 14-12 18C-22 20-34 22-42 4Z');
    traco(c, '#5c1f0c', 5, 'M-10 34Q0 28 10 34');
    olhos(c, { y: 0, bravo: 1, iris: '#2f5d8a' });
    p(c, '#aab4c0', 'M-48-6C-52-66-24-80 0-80C24-80 52-66 48-6L34-12C20-18 10-16 8 14L0 20L-8 14C-10-16-20-18-34-12Z');
    traco(c, '#e3e9ef', 6, 'M-32-34C-28-54-18-62-8-66');
    p(c, '#f1dfbd', 'M-46-34C-74-38-82-60-76-84C-68-64-56-60-42-58Z'); p(c, '#f1dfbd', 'M46-34C74-38 82-60 76-84C68-64 56-60 42-58Z');
  },
  curandeira(c) {
    p(c, '#f4f1e4', 'M-58 70C-70-40-40-84 0-84C40-84 70-40 58 70Z');
    ombros(c, '#3f8b4e'); rosto(c, '#a8673f');
    p(c, '#3b1d14', 'M-40-4C-42-46-20-50 0-50C20-50 42-46 40-4C30-24 12-32-6-36C-16-28-32-22-40-4Z');
    olhos(c, { bravo: null, iris: '#2d6b3a', r: 10 }); traco(c, T, 5, 'M-26-13Q-17-18-9-13M9-13Q17-18 26-13'); sorriso(c);
    bola(c, '#e08a6a', -28, 22, 6, 4); bola(c, '#e08a6a', 28, 22, 6, 4);
    p(c, '#e8b93a', 'M-12-62L-4-62L-4-72L6-72L6-62L16-62L16-52L6-52L6-42L-4-42L-4-52L-12-52Z', 4);
  },
  arqueira(c) {
    p(c, '#e8b54a', 'M-46-20C-60 30-52 66-40 86L40 86C52 66 60 30 46-20Z');
    ombros(c, '#145e5b'); rosto(c, '#f6cba3');
    olhos(c, { bravo: .3, iris: '#1f8a86', r: 10 }); sorriso(c, 29, 8);
    p(c, '#e8b54a', 'M-41 0C-44-36-20-44 4-46C24-44 44-34 41 0C32-20 18-26 8-36C-6-22-30-20-41 0Z');
    p(c, '#1c7d78', 'M-56-14C-52-46-30-70 14-92C20-72 52-52 56-14C34-40 10-46 0-46C-14-46-36-38-56-14Z');
    p(c, '#d9482f', 'M34-50C44-76 60-88 78-88C78-66 64-48 42-38Z'); traco(c, T, 4, 'M40-44L66-76');
  },
  guardia(c) {
    ombros(c, '#c4881a'); rosto(c, '#6f4027');
    olhos(c, { y: 4, bravo: .5, iris: '#2a1509' }); sorriso(c, 29, 10);
    p(c, '#f0b92e', 'M-50 26C-58-50-34-72 0-72C34-72 58-50 50 26L32 34C40 6 36-18 22-22L0-12L-22-22C-36-18-40 6-32 34Z');
    p(c, '#c2352b', 'M-8-66C-22-98 12-104 46-92C30-88 18-78 10-66Z');
    p(c, '#fff0b8', 'M0-58L9-44L0-28L-9-44Z', 4);
  },
  mago(c) {
    ombros(c, '#4f2c8f'); rosto(c, '#eec3a0');
    p(c, '#eceaf2', 'M-42 2C-48 60-18 92 2 100C20 90 48 60 42 2C34 24 20 18 0 20C-20 18-34 24-42 2Z');
    traco(c, '#a9a3bd', 5, 'M-18 44Q-12 66-2 80M18 44Q14 62 8 74'); traco(c, T, 5, 'M-8 35Q0 41 8 35');
    olhos(c, { y: 2, bravo: null, iris: '#7046b8' }); traco(c, '#eceaf2', 9, 'M-28-12L-8-13M8-13L28-12');
    p(c, '#6a3fb5', 'M-74-14C-44-34 44-34 74-14C50-12 40-22 30-34C24-60 10-78-26-92C-20-72-30-50-34-34C-40-22-52-12-74-14Z');
    p(c, '#f3c945', 'M-35-34C-12-42 12-42 31-34L34-24C12-32-14-32-38-24Z', 4);
  },
  gelida(c) {
    p(c, '#dff4fc', 'M-50-24C-68 30-56 76-44 92L44 92C56 76 68 30 50-24Z');
    ombros(c, '#2a6ca8'); rosto(c, '#f3d7cc');
    olhos(c, { bravo: .2, iris: '#2f9fd8', r: 10 }); traco(c, '#8c3d5c', 5, 'M-7 30Q0 33 7 29');
    p(c, '#eefaff', 'M-42 4C-46-40-22-50 0-50C22-50 46-40 42 4C34-14 24-26 0-34C-24-26-34-14-42 4Z');
    p(c, '#7fd3f5', 'M-44-34L-40-70L-22-50L-12-86L0-54L12-86L22-50L40-70L44-34C20-50-20-50-44-34Z');
    bola(c, '#fff', 0, -48, 6, 8, 3);
  },
  ladino(c) {
    p(c, '#2c3340', 'M-68 92C-78-30-44-70 0-92C44-70 78-30 68 92Z'); rosto(c, '#c98d62');
    p(c, '#171b24', 'M-46 4C-50-50-24-58 0-60C24-58 50-50 46 4C40-22 26-30 0-32C-26-30-40-22-46 4Z', 0);
    olhos(c, { y: 0, bravo: 1, iris: '#c99417' });
    p(c, '#a52a35', 'M-44 12C-20 22 20 22 44 12C44 40 24 62 0 64C-24 62-44 40-44 12Z'); traco(c, '#70151f', 4, 'M-26 32Q0 40 26 32');
    traco(c, '#7d4125', 5, 'M22-22L30 16');
  },
  barda(c) {
    for (const [x, y, r] of [[-44, 10, 22], [44, 10, 22], [-48, 42, 20], [48, 42, 20], [-38, -16, 20], [38, -16, 20]]) bola(c, '#c4471f', x, y, r, r, 5);
    ombros(c, '#8f2f62'); rosto(c, '#f7cdb0');
    olhos(c, { bravo: null, iris: '#3c7a3a', r: 10 }); traco(c, T, 5, 'M-28-12Q-18-19-9-13M9-13Q18-19 28-12');
    p(c, '#7d1f35', 'M-13 25Q0 30 13 25Q10 42 0 42Q-10 42-13 25Z', 4);
    p(c, '#d2528f', 'M-64-26C-60-62-20-84 24-78C52-74 64-50 60-28C30-46-24-46-64-26Z');
    p(c, '#f4d04e', 'M22-60C40-92 66-96 86-80C76-60 56-48 30-46Z'); traco(c, T, 4, 'M30-52Q54-66 72-78');
  },

  gosma(c) {
    p(c, '#6cbf3f', 'M-66 60C-74 0-44-58 0-60C44-58 74 0 66 60C50 78 34 60 20 74C6 84-10 64-24 76C-40 82-56 74-66 60Z');
    bola(c, '#b9ec8c', -30, -28, 14, 9); olhos(c, { y: 4, d: 22, r: 13, bravo: .4 });
    p(c, '#2f5c1b', 'M-18 34Q0 28 18 34Q12 52 0 52Q-12 52-18 34Z', 4);
  },
  goblin(c) {
    p(c, '#7da43a', 'M-36-10C-70-40-88-30-96-34C-90 4-64 24-36 20Z'); p(c, '#7da43a', 'M36-10C70-40 88-30 96-34C90 4 64 24 36 20Z');
    ombros(c, '#6b4a2b'); rosto(c, '#8fb845', 10, 42, 44); olhos(c, { y: 0, r: 12, iris: '#b3261c', bravo: 1.2, branco: '#fff3a8' });
    p(c, '#7da43a', 'M-7 8L0 24L9 22L4 6Z', 4); p(c, '#3b1512', 'M-22 34Q0 26 22 34Q12 50 0 50Q-12 50-22 34Z', 4);
    p(c, '#fff', 'M-14 33L-8 42L-3 32ZM6 32L11 42L16 34Z', 2);
    p(c, '#8c5a30', 'M-44-18C-40-62 40-62 44-18C20-32-20-32-44-18Z');
  },
  orc(c) {
    ombros(c, '#4b3a33'); p(c, '#4f7d5c', 'M-52-20C-50-70 50-70 52-20C60 24 46 68 0 70C-46 68-60 24-52-20Z');
    olhos(c, { y: -8, d: 21, r: 9, iris: '#a01818', bravo: 1.6, branco: '#ffe9a0' }); bola(c, '#2d4c37', -7, 16, 4); bola(c, '#2d4c37', 7, 16, 4);
    p(c, '#2a1414', 'M-32 34Q0 24 32 34Q22 54 0 54Q-22 54-32 34Z', 4);
    p(c, '#fff7dc', 'M-30 42L-27 12L-14 40ZM30 42L27 12L14 40Z', 4);
    p(c, '#1f1a1c', 'M-12-56L-18-92L-2-74L8-96L14-56Z');
  },
  morcego(c) {
    p(c, '#5a3f78', 'M-20 0C-50-50-84-40-98-14C-82-10-82 10-74 26C-58 14-50 24-44 40C-34 26-26 28-16 34ZM20 0C50-50 84-40 98-14C82-10 82 10 74 26C58 14 50 24 44 40C34 26 26 28 16 34Z');
    p(c, '#7a57a0', 'M-38-20L-36-72L-12-46C-4-50 4-50 12-46L36-72L38-20C46 30 24 56 0 56C-24 56-46 30-38-20Z');
    olhos(c, { y: -4, d: 16, r: 11, iris: '#d1182c', bravo: 1 }); p(c, '#2a1230', 'M-18 22Q0 18 18 22Q10 40 0 40Q-10 40-18 22Z', 4); p(c, '#fff', 'M-12 22L-8 34L-4 22ZM4 22L8 34L12 22Z', 2);
  },
  aranha(c) {
    traco(c, T, 11, 'M-30 0L-66-34L-86-10M-32 14L-72 10L-88 36M-28 28L-58 46L-64 78M30 0L66-34L86-10M32 14L72 10L88 36M28 28L58 46L64 78');
    bola(c, '#463058', 0, -26, 44, 40, 5); p(c, '#e0532d', 'M0-58L12-40L4-30L14-14L-14-14L-4-30L-12-40Z', 3); bola(c, '#5d4074', 0, 24, 36, 32, 5);
    olhos(c, { y: 16, d: 14, r: 10, iris: '#c0182a', bravo: null }); bola(c, '#ffd75a', -28, 4, 5, 5, 2.5); bola(c, '#ffd75a', 28, 4, 5, 5, 2.5);
    p(c, '#fff', 'M-12 40L-7 60L-1 42ZM12 40L7 60L1 42Z', 3);
  },
  esqueleto(c) {
    p(c, '#ece4cf', 'M-54-16C-54-84 54-84 54-16C54 10 42 18 36 26L34 58C20 70-20 70-34 58L-36 26C-42 18-54 10-54-16Z');
    bola(c, T, -21, -4, 16, 18); bola(c, T, 21, -4, 16, 18); bola(c, '#ff9d2e', -19, -2, 6); bola(c, '#ff9d2e', 19, -2, 6);
    p(c, T, 'M0 14L-7 28L7 28Z', 0); traco(c, T, 5, 'M-28 44L28 44M-16 36L-16 56M0 36L0 58M16 36L16 56'); traco(c, '#8d826a', 5, 'M20-66L28-48L20-38');
  },
  xama(c) {
    p(c, '#d9482f', 'M-40-40L-72-84L-34-66L-24-98L0-68L24-98L34-66L72-84L40-40Z'); ombros(c, '#6b4a2b');
    p(c, '#d8b27a', 'M-48-46C-20-58 20-58 48-46C56 10 34 66 0 76C-34 66-56 10-48-46Z');
    p(c, T, 'M-36-12L-8 0L-12 12L-34 6ZM36-12L8 0L12 12L34 6Z', 0); bola(c, '#7dff8a', -21, 1, 5); bola(c, '#7dff8a', 21, 1, 5);
    traco(c, '#2c7d74', 7, 'M0-44L0 22M-34 26L-20 34M34 26L20 34'); p(c, T, 'M-14 46L14 46L8 58L-8 58Z', 0);
  },
  golem(c) {
    p(c, '#8d8478', 'M-60-30L-34-68L22-72L60-36L66 22L36 66L-30 70L-66 28Z'); p(c, '#a89e90', 'M-60-30L-34-68L22-72L10-40L-30-30Z', 0);
    traco(c, '#5b5349', 6, 'M22-72L10-40L34-22M-66 28L-36 36L-30 70M66 22L42 34');
    p(c, '#2a1a12', 'M-40-12L-8-4L-10 14L-38 8ZM40-12L8-4L10 14L38 8Z', 4); bola(c, '#ffb62e', -23, 3, 7); bola(c, '#ffb62e', 23, 3, 7);
    p(c, '#2a1a12', 'M-26 36L26 36L20 50L-20 50Z', 4); p(c, '#6f9a3c', 'M-34-68L-6-70L-14-54L-30-56Z', 3);
  },
  diabrete(c) {
    p(c, '#f3d9a4', 'M-34-36C-62-48-64-76-52-94C-46-70-30-62-14-56ZM34-36C62-48 64-76 52-94C46-70 30-62 14-56Z'); ombros(c, '#5a1420');
    rosto(c, '#d8402c', 10, 44, 46); olhos(c, { y: 2, r: 11, iris: '#24161c', bravo: 1.4, branco: '#ffdf5e' });
    p(c, '#3b0a10', 'M-26 28Q0 40 26 28Q18 54 0 54Q-18 54-26 28Z', 4); p(c, '#fff', 'M-18 33L-12 43L-7 36ZM18 33L12 43L7 36Z', 2);
    p(c, '#ffb12e', 'M0-74C16-56 12-44 0-38C-12-44-16-56 0-74Z', 4);
  },
  reigosma(c) {
    RETRATOS.gosma(c);
    p(c, '#f3c22e', 'M-40-44L-48-90L-22-68L0-98L22-68L48-90L40-44C16-54-16-54-40-44Z'); bola(c, '#d4352f', 0, -62, 8, 8, 3);
  },
  rainha(c) {
    p(c, '#5b3a86', 'M-62 100C-84 20-66-50 0-60C66-50 84 20 62 100Z'); c.save(); c.translate(0, 12); c.scale(.86, .86); RETRATOS.esqueleto(c); c.restore();
    bola(c, '#c06bff', -16, 10, 6); bola(c, '#c06bff', 16, 10, 6);
    p(c, '#d9dde8', 'M-46-36L-60-84L-28-60L0-98L28-60L60-84L46-36C18-50-18-50-46-36Z'); bola(c, '#a63be0', 0, -62, 8, 10, 3);
  },
  dragao(c) {
    p(c, '#f1dcae', 'M-36-44C-64-56-78-80-70-98C-56-78-36-72-18-62ZM36-44C64-56 78-80 70-98C56-78 36-72 18-62Z');
    p(c, '#c9361f', 'M-58-20L-84-34L-74 0L-88 14L-62 24C-50 50-38 74 0 78C38 74 50 50 62 24L88 14L74 0L84-34L58-20C46-64-46-64-58-20Z');
    p(c, '#ef7a2c', 'M-34 30C-30 8 30 8 34 30C38 58 20 72 0 72C-20 72-38 58-34 30Z'); bola(c, T, -12, 32, 5, 7); bola(c, T, 12, 32, 5, 7);
    olhos(c, { y: -10, d: 27, r: 13, iris: '#24161c', bravo: 1.5, branco: '#ffe14d' }); traco(c, T, 5, 'M-24 54Q0 64 24 54'); p(c, '#fff', 'M-20 54L-15 67L-9 58ZM20 54L15 67L9 58Z', 3);
    p(c, '#ffb12e', 'M-10-52L0-76L10-52L4-34L-4-34Z', 4);
  },
};

// fundo do retrato de cada monstro
const FUNDO = { gosma: '#23452a', goblin: '#5a3c22', orc: '#6b2d22', morcego: '#d5a13f', aranha: '#b7b24a', esqueleto: '#3b3f63',
  xama: '#31554d', golem: '#593222', diabrete: '#3a2140', reigosma: '#35255c', rainha: '#22243f', dragao: '#2b1c33' };

export const ARO = { r: 89, w: 9, heroi: '#5fe04a', monstro: '#f0343c' };
const guardados = new Map();
// Disco pronto num canvas quadrado. Borda lisa e clara = herói; borda escura com rebites = monstro.
export function disco(tipo, px, apagado = false) {
  px = Math.max(8, Math.round(px));
  const chave = tipo + px + apagado;
  if (guardados.has(chave)) return guardados.get(chave);
  const cv = document.createElement('canvas'); cv.width = cv.height = px;
  if (apagado) {
    const a = cv.getContext('2d'); a.filter = 'saturate(.3) brightness(.78)'; a.drawImage(disco(tipo, px), 0, 0);
    guardados.set(chave, cv); return cv;
  }
  const c = cv.getContext('2d'), heroi = HEROIS[tipo];
  c.translate(px / 2, px / 2); c.scale(px / 202, px / 202);
  // borda preta grossa com um aro colorido: verde e inteiro = herói; vermelho e em gomos = monstro
  bola(c, '#15090f', 0, 0, 100);
  c.lineWidth = ARO.w; c.strokeStyle = heroi ? ARO.heroi : ARO.monstro;
  if (!heroi) c.setLineDash([ARO.r * Math.PI / 6 - 5, 5]);
  c.beginPath(); c.arc(0, 0, ARO.r, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
  c.save(); c.beginPath(); c.arc(0, 0, 80, 0, 7); c.clip();
  const cor = heroi ? heroi.cor : FUNDO[tipo];
  c.fillStyle = cor; c.fillRect(-100, -100, 200, 200);
  c.fillStyle = 'rgba(255,255,255,.14)';
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .2; c.beginPath(); c.moveTo(0, 10); c.arc(0, 10, 150, a, a + .38); c.fill(); }
  c.translate(0, -5); c.scale(.97, .97);
  RETRATOS[tipo](c);
  c.restore();
  traco(c, 'rgba(255,255,255,.4)', 5, 'M-58-46A74 74 0 0 1-18-72');
  if (guardados.size > 160) guardados.clear();
  guardados.set(chave, cv);
  return cv;
}

// ---------- cenário ----------
const CORES = [
  { fora: '#4f8f3c', fora2: '#3f7a31', tufo: '#76b14b', chao: '#e6cf94', chao2: '#d8bd7c', pedra: '#9aa3a0', pedra2: '#c9d0ca', sombra: '#5b6563' },
  { fora: '#39365a', fora2: '#2d2a4a', tufo: '#5b5787', chao: '#a9a6bd', chao2: '#9894b0', pedra: '#625d86', pedra2: '#8f8ab5', sombra: '#2a2745' },
  { fora: '#4a231f', fora2: '#38181a', tufo: '#e0632a', chao: '#c99672', chao2: '#b8815d', pedra: '#54474d', pedra2: '#857479', sombra: '#271a1e' },
];
const sorteio = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
const contorno = pol => { const q = new Path2D(); for (let i = 0; i < pol.length; i += 2) q.lineTo(pol[i], pol[i + 1]); q.closePath(); return q; };

// c já está em unidades de arena; area = retângulo visível {x,y,w,h}
export function cenario(c, regiao, pol, area, semente) {
  const k = CORES[regiao], r = sorteio(semente * 7919 + 17), q = contorno(pol);
  c.fillStyle = k.fora; c.fillRect(area.x, area.y, area.w, area.h);
  for (let i = 0; i < area.w * area.h / 2600; i++) {
    const x = area.x + r() * area.w, y = area.y + r() * area.h;
    bola(c, k.fora2, x, y, 10 + r() * 22, 6 + r() * 10);
    traco(c, k.tufo, 2.5, `M${x - 5} ${y}l-3-7M${x} ${y}l0-10M${x + 5} ${y}l3-7`);
  }
  c.lineJoin = 'round';
  c.save(); c.translate(0, 7); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 34; c.stroke(q); c.restore();
  c.strokeStyle = T; c.lineWidth = 32; c.stroke(q);
  c.strokeStyle = k.pedra; c.lineWidth = 27; c.stroke(q);
  c.save(); c.translate(0, -2); c.strokeStyle = k.pedra2; c.lineWidth = 17; c.stroke(q); c.restore();
  c.save(); c.setLineDash([3, 25]); c.strokeStyle = k.sombra; c.lineWidth = 28; c.lineCap = 'butt'; c.stroke(q); c.restore();
  c.save(); c.clip(q);
  c.fillStyle = k.chao; c.fillRect(0, 0, 400, 620);
  for (let i = 0; i < 46; i++) bola(c, k.chao2, r() * 400, r() * 620, 6 + r() * 34, 3 + r() * 12);
  for (let i = 0; i < 60; i++) bola(c, k.sombra + '66', r() * 400, r() * 620, 1 + r() * 1.8);
  if (regiao === 2) for (let i = 0; i < 5; i++) { const x = 50 + r() * 300, y = 60 + r() * 480; traco(c, '#7a3320', 5, `M${x} ${y}l18 9l8 20l22 6`); traco(c, '#ff9a3c', 2, `M${x} ${y}l18 9l8 20l22 6`); }
  if (regiao === 1) traco(c, k.chao2, 2, 'M0 100H400M0 200H400M0 300H400M0 400H400M0 500H400M100 0V620M200 0V620M300 0V620');
  // sombra da parede sobre o chão
  c.strokeStyle = 'rgba(30,12,10,.28)'; c.lineWidth = 14; c.translate(0, 4); c.stroke(q); c.restore();
  c.strokeStyle = T; c.lineWidth = 3.5; c.stroke(q);
}

export function obstaculo(c, o, regiao, pulo = 0) {
  const k = CORES[regiao], { x, y } = o, r = o.r * (1 + pulo * .22);
  bola(c, 'rgba(30,12,10,.3)', x + 3, y + 6, r + 1);
  if (o.tipo === 'pilar') {
    bola(c, k.pedra, x, y, r, r, 3.5); bola(c, k.pedra2, x, y - 2, r * .78);
    if (regiao === 0) { bola(c, '#4c8d3a', x, y - 1, r * .66, r * .6); for (const [a, b, s] of [[-.25, -.2, .26], [.22, -.1, .3], [-.05, .22, .28]]) bola(c, '#79b94f', x + a * r, y + b * r, r * s); }
    else traco(c, k.sombra, 3, `M${x - r * .4} ${y - r * .3}l${r * .4} ${r * .2}l${r * .1} ${r * .5}`);
  } else if (o.tipo === 'mola') {
    bola(c, '#e8533a', x, y, r, r, 3.5); bola(c, '#fff1d6', x, y, r * .7); bola(c, '#e8533a', x, y, r * .42); bola(c, '#ffc9a8', x - r * .12, y - r * .14, r * .13);
  } else if (o.tipo === 'espinho') {
    c.beginPath();
    for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10, q = i % 2 ? r * .72 : r * 1.18; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    c.closePath(); c.fillStyle = '#dfe4ea'; c.fill(); c.lineWidth = 3; c.strokeStyle = T; c.stroke();
    bola(c, '#59606e', x, y, r * .58, r * .58, 2.5); bola(c, '#8e97a6', x - r * .15, y - r * .18, r * .2);
  } else {
    bola(c, '#a5612b', x, y, r, r, 3.5); bola(c, '#c98242', x, y, r * .74, r * .74, 2);
    traco(c, '#8a4d20', 2, `M${x - r * .25} ${y - r * .66}V${y + r * .66}M${x + r * .25} ${y - r * .66}V${y + r * .66}`);
    p(c, '#ffb12e', `M${x} ${y - 9}C${x + 8} ${y} ${x + 6} ${y + 8} ${x} ${y + 8}C${x - 6} ${y + 8} ${x - 8} ${y} ${x} ${y - 9}Z`, 2);
  }
}

// ---------- mapa da trilha (SVG) ----------
export const PASSO_MAPA = 142;
export const pontoMapa = (i, total) => ({ x: [50, 72, 60, 30, 26][i % 5], y: 110 + (total - 1 - i) * PASSO_MAPA + (2 - Math.floor(i / 5)) * 70 });
export function mapaSVG(total, altura) {
  const r = sorteio(99), faixa = 5 * PASSO_MAPA + 70;
  let s = '';
  for (let g = 0; g < 3; g++) {
    const base = g === 0 ? altura : altura - faixa * g, topo = g === 2 ? 0 : altura - faixa * (g + 1), k = CORES[g];
    s += `<path d="M-5 ${base + 20}V${topo}Q12 ${topo - 26} 25 ${topo}T50 ${topo}T75 ${topo}T105 ${topo}V${base + 20}Z" fill="${k.fora}" stroke="${T}" stroke-width="3" vector-effect="non-scaling-stroke"/>`;
  }
  const pts = Array.from({ length: total }, (_, i) => pontoMapa(i, total));
  let d = `M50 ${altura + 10}`; let a = { x: 50, y: altura + 10 };
  for (const q of pts) { const m = (a.y + q.y) / 2; d += `C${a.x} ${m} ${q.x} ${m} ${q.x} ${q.y}`; a = q; }
  const via = (cor, w) => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`;
  const trilha = via(T, 38) + via('#d9bd80', 32) + `<path d="${d}" fill="none" stroke="#f0dcab" stroke-width="14" stroke-linecap="round" stroke-dasharray="2 24" vector-effect="non-scaling-stroke"/>`;
  // enfeites ficam em outro SVG, sem esticar
  const enfeites = [];
  for (let y = altura - 30; y > 20; y -= 46) {
    const reg = y > altura - faixa ? 0 : y > altura - faixa * 2 ? 1 : 2;
    for (const lado of [0, 1]) {
      const x = lado ? 82 + r() * 14 : 3 + r() * 14;
      if (pts.some(q => Math.abs(q.y - y) < 64 && Math.abs(q.x - x) < 24)) continue;
      enfeites.push({ x, y: y + r() * 12, reg, tipo: r() < .7 ? 0 : 1, t: .8 + r() * .5 });
    }
  }
  return { fundo: s + trilha, enfeites: enfeites.map(e => `<svg class="enfeite" aria-hidden="true" viewBox="-30 -62 60 70" style="left:${e.x.toFixed(1)}%;top:${e.y.toFixed(0)}px;width:${(56 * e.t).toFixed(0)}px">${ENFEITE[e.reg][e.tipo]}</svg>`).join('') };
}
const L = `stroke="${T}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const ENFEITE = [
  [`<path d="M-5 4V-16H5V4Z" fill="#7d4f2a" ${L}/><path d="M0-58C20-58 24-40 18-34C28-26 20-10 4-13C-6-8-26-12-22-28C-28-42-14-58 0-58Z" fill="#3f8f3a" ${L}/><path d="M-12-40C-10-48-2-50 4-49" fill="none" stroke="#8fd063" stroke-width="5" stroke-linecap="round"/>`,
   `<path d="M-22 4C-26-16-8-26 2-22C18-24 26-8 22 4Z" fill="#9aa3a0" ${L}/><path d="M-12-8Q-6-16 2-15" fill="none" stroke="#dfe6e0" stroke-width="4" stroke-linecap="round"/>`],
  [`<path d="M-16 4V-30C-16-50 16-50 16-30V4Z" fill="#8f8ab5" ${L}/><path d="M0-34V-14M-8-27H8" fill="none" stroke="#39365a" stroke-width="5" stroke-linecap="round"/>`,
   `<path d="M-4 4L-3-20L-20-38M-3-20L4-34L2-54M0-26L18-40" fill="none" stroke="${T}" stroke-width="9" stroke-linecap="round"/><path d="M-4 4L-3-20L-20-38M-3-20L4-34L2-54M0-26L18-40" fill="none" stroke="#7d769f" stroke-width="4" stroke-linecap="round"/>`],
  [`<path d="M-28 4L-10-40L-3-34L6-46L28 4Z" fill="#6e5a5f" ${L}/><path d="M-10-40L-3-34L6-46L11-34C6-24 4-30 0-20C-4-28-8-24-14-30Z" fill="#ff8a34" ${L}/>`,
   `<path d="M-20 4L-14-18L0-28L16-16L22 4Z" fill="#54474d" ${L}/><path d="M-6-18L0-8L-4 2" fill="none" stroke="#ff9a3c" stroke-width="4" stroke-linecap="round"/>`],
];
