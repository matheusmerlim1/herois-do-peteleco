// Desenho dos discos e do cenário. O personagem de cada disco vem de discos/herois ou discos/monstros (PNG);
// os retratos em vetor daqui são o desenho original, usado quando falta a imagem.
// Os retratos usam um círculo de raio 100 centrado em 0,0.
import { HEROIS, INIMIGOS } from './dados.js';

const T = '#24161c'; // contorno
// A luz vem sempre de cima, à esquerda: cada forma ganha sombra embaixo à direita e brilho na
// borda oposta, e o contorno engrossa no lado da sombra, como num traço de pincel.
function iluminar(c, q, o) {
  c.save(); c.clip(q);
  const borda = (dx, dy, cor) => {
    const f = new Path2D(); f.rect(-2000, -2000, 4000, 4000); f.addPath(q, new DOMMatrix().translate(dx, dy));
    c.fillStyle = cor; c.fill(f, 'evenodd');
  };
  borda(-o * 1.5, -o * 1.6, 'rgba(58,14,78,.16)');
  borda(-o * .8, -o * .9, 'rgba(48,10,66,.3)');
  borda(o * .42, o * .5, 'rgba(255,246,208,.42)');
  c.restore();
}
function contornar(c, q, linha) {
  c.strokeStyle = T; c.lineJoin = c.lineCap = 'round'; c.lineWidth = linha; c.stroke(q);
  c.save(); c.translate(linha * .2, linha * .28); c.lineWidth = linha * .8; c.stroke(q); c.restore();
}
const p = (c, cor, d, linha = 5) => {
  const q = new Path2D(d);
  if (cor) { c.fillStyle = cor; c.fill(q); if (linha) iluminar(c, q, linha >= 5 ? 9 : linha * .8); }
  if (linha) contornar(c, q, linha);
};
const traco = (c, cor, w, d) => { c.strokeStyle = cor; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(d)); };
const bola = (c, cor, x, y, rx, ry = rx, linha = 0) => {
  const q = new Path2D(); q.ellipse(x, y, rx, ry, 0, 0, 7);
  c.fillStyle = cor; c.fill(q);
  if (linha) { iluminar(c, q, Math.min(9, rx * .17)); contornar(c, q, linha); }
};

function olhos(c, { y = 4, d = 17, r = 9, iris = '#3a2417', bravo = 0, branco = '#fff' } = {}) {
  for (const l of [-1, 1]) {
    bola(c, branco, l * d, y, r, r * 1.15, 3.5);
    bola(c, iris, l * d + 1.5, y + 1, r * .55, r * .7);
    bola(c, '#150a10', l * d + 1.5, y + 1, r * .27, r * .38);
    c.save(); c.beginPath(); c.ellipse(l * d, y, r, r * 1.15, 0, 0, 7); c.clip(); c.fillStyle = 'rgba(50,14,60,.38)'; c.fillRect(l * d - r, y - r * 1.2, r * 2, r * .75); c.restore();
    bola(c, '#fff', l * d - r * .2, y - r * .32, r * .24); bola(c, 'rgba(255,255,255,.7)', l * d + r * .38, y + r * .45, r * .13);
    if (bravo !== null) traco(c, T, 6, `M${l * (d - 11)} ${y - 13 + bravo * 6}L${l * (d + 11)} ${y - 16 - bravo * 4}`);
  }
}
function rosto(c, pele, y = 8, w = 40, h = 42) {
  const d = `M${-w} ${y - 14}C${-w} ${y - 62} ${w} ${y - 62} ${w} ${y - 14}C${w} ${y + h * .7} ${w * .5} ${y + h} 0 ${y + h}C${-w * .5} ${y + h} ${-w} ${y + h * .7} ${-w} ${y - 14}Z`;
  p(c, pele, d);
  c.save(); c.clip(new Path2D(d));
  const g = c.createLinearGradient(0, y - 46, 0, y + 2); g.addColorStop(0, 'rgba(70,16,62,.62)'); g.addColorStop(1, 'rgba(70,16,62,0)'); c.fillStyle = g; c.fillRect(-w, y - 60, w * 2, 64);
  bola(c, 'rgba(226,70,60,.2)', -w * .68, y + 15, 11, 8); bola(c, 'rgba(226,70,60,.2)', w * .68, y + 15, 11, 8); c.restore();
  traco(c, 'rgba(84,24,30,.6)', 3.5, `M2 ${y + 4}q6 8-3 10`);
}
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
  caranguejo(c) {
    traco(c, T, 9, 'M-56 30L-86 42M-54 46L-80 68M56 30L86 42M54 46L80 68'); traco(c, '#c43a22', 5, 'M-56 30L-86 42M-54 46L-80 68M56 30L86 42M54 46L80 68');
    p(c, '#e0532d', 'M-52-6C-92-18-100-60-74-80L-62-52L-48-72C-32-50-34-22-52-6Z'); p(c, '#e0532d', 'M52-6C92-18 100-60 74-80L62-52L48-72C32-50 34-22 52-6Z');
    traco(c, T, 7, 'M-16-36L-22-62M16-36L22-62');
    p(c, '#ef6a3c', 'M-64 14C-66-30-32-44 0-44C32-44 66-30 64 14C62 48 32 66 0 66C-32 66-62 48-64 14Z');
    for (const [x, y, r] of [[-34, 0, 7], [30, -8, 6], [-10, 40, 5], [40, 30, 6]]) bola(c, '#ffb08a', x, y, r);
    olhos(c, { y: -66, d: 22, r: 11, iris: '#24161c', bravo: .5 }); p(c, '#7a1d12', 'M-18 20Q0 30 18 20Q12 36 0 36Q-12 36-18 20Z', 4);
  },
  aguaviva(c) {
    const t = 'M-40 20C-50 44-30 60-44 86M-16 24C-24 50-6 64-18 92M8 24C2 50 20 66 10 94M32 20C26 46 46 60 36 88';
    traco(c, T, 12, t); traco(c, '#c46bd8', 7, t); traco(c, '#f2b6f7', 2.5, 'M-42 26C-50 44-34 56-46 80M10 28C4 50 20 64 12 88');
    p(c, '#e48ee8', 'M-66 16C-70-48-32-78 0-78C32-78 70-48 66 16C48 4 34 22 16 10C2 24-14 24-30 10C-44 22-56 6-66 16Z');
    bola(c, 'rgba(255,255,255,.55)', -30, -46, 14, 9); bola(c, 'rgba(255,255,255,.4)', 36, -40, 6, 4);
    olhos(c, { y: -18, d: 20, r: 10, bravo: null, iris: '#5a1e6e' }); sorriso(c, 6, 9);
  },
  baiacu(c) {
    for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 + .2, s = Math.sin(a), co = Math.cos(a); p(c, '#efe1ad', `M${co * 50 - s * 9} ${s * 50 + co * 9}L${co * 80} ${s * 80}L${co * 50 + s * 9} ${s * 50 - co * 9}Z`, 3); }
    p(c, '#ff9a3c', 'M56 0L88-22L84 24Z', 4); bola(c, '#f2c84b', 0, 2, 58, 56, 5); bola(c, '#fff2c4', 0, 28, 40, 22);
    for (const [x, y] of [[-30, -30], [-8, -40], [16, -34], [36, -18], [-40, -6]]) bola(c, '#c9952a', x, y, 4.5);
    olhos(c, { y: -6, d: 22, r: 13, iris: '#2a4a5a', bravo: .7 }); bola(c, '#c94a2f', 0, 30, 10, 8, 3.5); bola(c, '#5a1a12', 0, 31, 5, 4);
  },
  kraken(c) {
    const t = 'M-44 26C-76 46-84 78-60 98M-16 36C-28 64-18 84-34 102M16 36C28 64 18 84 34 102M44 26C76 46 84 78 60 98';
    traco(c, T, 24, t); traco(c, '#9a3a8c', 16, t); for (const [x, y] of [[-70, 66], [-26, 74], [26, 74], [70, 66], [-62, 86], [62, 86]]) bola(c, '#f0a6dc', x, y, 4);
    p(c, '#a8439a', 'M-56 14C-64-56-28-92 0-92C28-92 64-56 56 14C52 34 30 44 0 44C-30 44-52 34-56 14Z');
    for (const [x, y, r] of [[-30, -62, 7], [24, -70, 5], [40, -40, 8], [-44, -30, 5]]) bola(c, '#cf6ec0', x, y, r);
    olhos(c, { y: -12, d: 25, r: 14, iris: '#24161c', bravo: 1.5, branco: '#ffe24d' }); traco(c, T, 6, 'M-20 24Q0 16 20 24');
    p(c, '#f3c22e', 'M-34-80L-44-110L-18-94L0-118L18-94L44-110L34-80C12-88-12-88-34-80Z', 4);
  },
  lobo(c) {
    p(c, '#c4d6e6', 'M-58 100C-74 50-66 10-44-14L44-14C66 10 74 50 58 100Z');
    p(c, '#6f8ba6', 'M-44-18L-54-84L-14-52C-5-55 5-55 14-52L54-84L44-18C62 6 48 34 24 44L0 74L-24 44C-48 34-62 6-44-18Z');
    p(c, '#e9a9a4', 'M-42-40L-46-66L-27-50ZM42-40L46-66L27-50Z', 3);
    p(c, '#eef6fb', 'M-50 14C-30 8-16 14-8-2L0-34L8-2C16 14 30 8 50 14C42 34 30 40 22 44L0 72L-22 44C-30 40-42 34-50 14Z', 3);
    olhos(c, { y: -6, d: 22, r: 9, iris: '#1d7fc4', bravo: 1.5, branco: '#fff6c9' });
    p(c, T, 'M-12 26Q0 20 12 26Q8 38 0 40Q-8 38-12 26Z', 0); traco(c, T, 4.5, 'M0 40V48M-16 50Q-6 58 0 48Q6 58 16 50'); p(c, '#fff', 'M-13 52L-9 63L-4 54ZM13 52L9 63L4 54Z', 2);
  },
  boneco(c) {
    p(c, '#eaf5fb', 'M-74 100C-76 60-44 44 0 44C44 44 76 60 74 100Z'); bola(c, '#f7fcff', 0, 4, 52, 50, 5);
    p(c, '#c93a34', 'M-50 40C-24 58 24 58 50 40L54 56C26 74-26 74-54 56Z'); p(c, '#c93a34', 'M22 60L42 56L50 92L30 96Z', 4);
    bola(c, T, -20, -6, 8, 9); bola(c, T, 20, -6, 8, 9); bola(c, '#7fe0ff', -18, -8, 3.4); bola(c, '#7fe0ff', 22, -8, 3.4); traco(c, T, 6, 'M-34-24L-10-16M34-24L10-16');
    p(c, '#f08a2c', 'M-6 4L34 14L-4 18Z', 4); for (const [x, y] of [[-24, 24], [-13, 31], [0, 33], [13, 31], [24, 24]]) bola(c, T, x, y, 3.6);
    p(c, '#34425a', 'M-56-34C-30-46 30-46 56-34L54-26C28-36-28-36-54-26Z', 4); p(c, '#34425a', 'M-34-40L-30-90L30-90L34-40C14-46-14-46-34-40Z'); p(c, '#5fc4ea', 'M-33-52C-12-58 12-58 33-52L34-41C12-47-12-47-34-41Z', 3);
  },
  cavaleiro(c) {
    p(c, '#a3232f', 'M-8-58C-30-70-40-92-18-98C10-104 44-92 52-66C34-74 22-66 10-56Z'); ombros(c, '#4b5468');
    p(c, '#7f8aa0', 'M-50 4C-54-44-30-64 0-64C30-64 54-44 50 4L40 52L0 76L-40 52Z');
    p(c, '#b9c3d4', 'M-6-64L6-64L9-14L0-4L-9-14Z', 4); p(c, '#1a1420', 'M-44-10L-6-2L-8 14L-40 8ZM44-10L6-2L8 14L40 8Z', 4);
    bola(c, '#ff4b3a', -23, 4, 6, 4.5); bola(c, '#ff4b3a', 23, 4, 6, 4.5); traco(c, T, 4.5, 'M0 18V64M-14 28V56M14 28V56M-28 30V48M28 30V48'); traco(c, '#dfe6f0', 3.5, 'M-42-18C-38-40-26-52-14-56');
  },
  besteiro(c) {
    p(c, '#3f5a3a', 'M-66 94C-76-24-46-66 0-92C46-66 76-24 66 94Z'); p(c, '#e2d8bd', 'M-42-14C-42-60 42-60 42-14C42 8 34 14 28 22L26 46C14 56-14 56-26 46L-28 22C-34 14-42 8-42-14Z');
    bola(c, T, -16, -6, 12, 13); bola(c, T, 16, -6, 12, 13); bola(c, '#8dff6a', -15, -5, 4.6); bola(c, '#8dff6a', 17, -5, 4.6); p(c, T, 'M0 8L-5 18L5 18Z', 0); traco(c, T, 4, 'M-20 32H20M-10 26V44M0 26V46M10 26V44');
    p(c, '#4f7248', 'M-52 10C-56-44-24-62 0-74C24-62 56-44 52 10C44-22 26-38 0-40C-26-38-44-22-52 10Z');
    traco(c, T, 12, 'M-62 58Q0 92 62 58'); traco(c, '#a8672f', 6, 'M-62 58Q0 92 62 58'); traco(c, '#f4ead0', 3, 'M-60 57L0 48L60 57'); p(c, '#d5dbe4', 'M-5 78L-5 50L-11 50L0 32L11 50L5 50L5 78Z', 3.5);
  },
  yeti(c) {
    p(c, '#dfeffa', 'M-78 100L-84 66L-70 62L-82 34L-66 28L-74-4L-56-10L-56-42L-36-44L-24-72L-8-60L4-80L18-60L34-68L40-44L58-40L56-10L74-4L66 28L82 34L70 62L84 66L78 100Z');
    p(c, '#f3dfae', 'M-46-40C-70-46-82-66-76-88C-64-70-50-64-34-60ZM46-40C70-46 82-66 76-88C64-70 50-64 34-60Z');
    p(c, '#6fa3cf', 'M-42-8C-42-42 42-42 42-8C52 22 36 54 0 56C-36 54-52 22-42-8Z'); olhos(c, { y: -6, d: 19, r: 11, iris: '#123f78', bravo: 1.6, branco: '#fff3a8' });
    bola(c, '#27496f', -7, 15, 4, 5); bola(c, '#27496f', 7, 15, 4, 5); p(c, '#1b2440', 'M-28 28Q0 20 28 28Q22 50 0 50Q-22 50-28 28Z', 4); p(c, '#fff', 'M-21 28L-16 41L-10 27ZM21 28L16 41L10 27ZM-13 49L-9 38L-4 50ZM13 49L9 38L4 50Z', 2.5);
  },
  reisombrio(c) {
    p(c, '#3a1d5c', 'M-84 100C-92 30-62-30-40-46L40-46C62-30 92 30 84 100Z'); p(c, '#8d2bb8', 'M-60 100C-56 70-34 56 0 56C34 56 56 70 60 100Z');
    p(c, '#3c4258', 'M-50 0C-54-42-30-60 0-60C30-60 54-42 50 0L44 40L22 70L0 58L-22 70L-44 40Z'); p(c, '#0f0a16', 'M-38-12C-20-20-8-10 0 4C8-10 20-20 38-12C40 14 22 26 8 22L6 52L0 56L-6 52L-8 22C-22 26-40 14-38-12Z', 4);
    for (const l of [-1, 1]) { bola(c, 'rgba(214,92,255,.45)', l * 20, 2, 13, 10); bola(c, '#e58bff', l * 20, 2, 7, 5.5); bola(c, '#fff', l * 20, 1, 3, 2.4); }
    p(c, '#e0a92e', 'M-48-30L-66-84L-34-60L-24-94L0-64L24-94L34-60L66-84L48-30C18-46-18-46-48-30Z'); bola(c, '#b02be0', 0, -50, 9, 11, 3.5); bola(c, '#b02be0', -30, -46, 5, 6, 2.5); bola(c, '#b02be0', 30, -46, 5, 6, 2.5);
  },
};

// fundo do retrato de cada monstro
const FUNDO = { gosma: '#7a3fb0', goblin: '#e0902c', orc: '#d8563a', morcego: '#ffd23c', aranha: '#b8d83a', esqueleto: '#4a56b8',
  xama: '#8a3fa0', golem: '#e07a3a', diabrete: '#4a3a8a', reigosma: '#8a3fd0', rainha: '#2fa0a8', dragao: '#3a4a9a',
  lobo: '#2a4a9a', boneco: '#2f8fe0', cavaleiro: '#8a3a6a', besteiro: '#e0a83a', yeti: '#1f3fa0', reisombrio: '#c03a7a',
  caranguejo: '#2fb0d0', aguaviva: '#2a5ad0', baiacu: '#1fa8b0', kraken: '#1f6fa8',
  escorpiao: '#2f9a8a', mumia: '#7a4ab0', cacto: '#e8782c', farao: '#1f4fb0', nuvem: '#3a52b8', harpia: '#f0a83c', gargula: '#7a4a9a', tita: '#2a2f7a',
  sapo: '#e0702c', cogumelo: '#2a8a6a', jacare: '#c0a02c', bruxa: '#2f7a3a', toupeira: '#3a7ab8', cristalino: '#7a3ab0', robo: '#d8563a', colosso: '#1f8a9a' };

export const ARO = { r: 89, w: 11 };
const ARO_COR = { heroi: ['#7cf03c', '#35b03a'], monstro: ['#ff4a4a', '#b8183c'] };
const guardados = new Map();
const guardar = (chave, w, pintar) => {
  let cv = guardados.get(chave);
  if (cv) { guardados.delete(chave); guardados.set(chave, cv); return cv; } // usada agora: vai para o fim da fila
  // solta a menos usada sem apagá-la: quem ainda a desenha neste quadro termina normalmente
  if (guardados.size > 260) guardados.delete(guardados.keys().next().value);
  cv = document.createElement('canvas'); cv.width = cv.height = w; pintar(cv.getContext('2d'), cv); guardados.set(chave, cv);
  cv.addEventListener('contextlost', perdeu); // o celular sem memória de vídeo apaga a imagem
  return cv;
};

// ---------- imagens dos personagens ----------
export const arquivoDisco = tipo => `discos/${HEROIS[tipo] ? 'herois' : 'monstros'}/${tipo}.png`;
const imagens = new Map();
const carregadas = Promise.all([...Object.keys(HEROIS), ...Object.keys(INIMIGOS)].map(tipo => new Promise(pronto => {
  const i = new Image();
  i.onload = () => { imagens.set(tipo, i); pronto(); };
  i.onerror = pronto; // sem a imagem, fica o desenho original
  i.src = new URL('../' + arquivoDisco(tipo), import.meta.url).href;
})));
let abriu = false;
// Na internet lenta o jogo abre sem esperar mais; as imagens entram quando chegarem.
export const discosProntos = Promise.race([carregadas, new Promise(r => setTimeout(r, 2500))]).then(() => { abriu = true; });
carregadas.then(() => { if (abriu) { guardados.clear(); dispatchEvent(new Event('imagens-perdidas')); } });

// O quadro da imagem é o quadrado do disco, de -101 a 101.
export function original(c, tipo) { c.save(); c.translate(0, -4); c.scale(.96, .96); c.shadowColor = 'transparent'; RETRATOS[tipo]?.(c); c.restore(); }
function personagem(c, tipo) {
  const i = imagens.get(tipo);
  if (!i) return original(c, tipo);
  const k = 202 / Math.max(i.naturalWidth, i.naturalHeight), w = i.naturalWidth * k, h = i.naturalHeight * k;
  c.imageSmoothingQuality = 'high'; c.drawImage(i, -w / 2, -h / 2, w, h);
}

// Disco pronto num canvas quadrado. Aro verde inteiro = herói; aro vermelho em gomos = monstro.
// camada: 'base' (aro e fundo), 'cima' (personagem, que passa por cima do aro) ou tudo.
export function disco(tipo, px, apagado = false, camada = '') {
  px = Math.max(8, Math.round(px));
  return guardar(`${tipo} ${px} ${apagado} ${camada}`, px, c => {
    if (apagado) { c.filter = 'saturate(.3) brightness(.74)'; c.drawImage(disco(tipo, px, false, camada), 0, 0); return; }
    const heroi = HEROIS[tipo], cor = heroi ? heroi.cor : FUNDO[tipo];
    c.translate(px / 2, px / 2); c.scale(px / 202, px / 202);
    if (camada !== 'cima') {
      bola(c, '#15090f', 0, 0, 100);
      // aro em dois tons chapados, com a sombra dura embaixo à direita
      const [claro, escuro] = ARO_COR[heroi ? 'heroi' : 'monstro'], meio = (x, y) => { c.save(); c.beginPath(); c.arc(x, y, 101, 0, 7); c.clip(); };
      const aro = k => { c.lineWidth = ARO.w; c.strokeStyle = k; if (!heroi) c.setLineDash([ARO.r * Math.PI / 6 - 6, 6]); c.beginPath(); c.arc(0, 0, ARO.r, 0, Math.PI * 2); c.stroke(); c.setLineDash([]); };
      aro(escuro); meio(-22, -24); aro(claro); c.restore();
      c.save(); c.beginPath(); c.arc(0, 0, 81, 0, 7); c.clip();
      c.fillStyle = cor; c.fillRect(-100, -100, 200, 200);
      c.fillStyle = 'rgba(255,255,255,.16)';
      for (let i = 0; i < 9; i++) { const a = i * Math.PI / 4.5 + .2; c.beginPath(); c.moveTo(0, 6); c.arc(0, 6, 150, a, a + .32); c.fill(); }
      c.beginPath(); c.arc(0, 0, 90, 0, 7); c.arc(-14, -14, 84, 0, 7, true); c.fillStyle = 'rgba(27,10,50,.3)'; c.fill('evenodd');
      c.restore();
    }
    if (camada !== 'base') {
      // embaixo o recorte segue o disco; em cima fica aberto, e chifres, chapéus e coroas saltam do aro
      c.save(); c.beginPath(); c.rect(-101, -101, 202, 92); c.arc(0, 0, 81, -.11, Math.PI + .11); c.closePath(); c.clip();
      personagem(c, tipo); c.restore();
      c.save(); c.beginPath(); c.arc(0, 0, 81, 0, 7); c.clip(); // penumbra embaixo, onde entra o número
      const g = c.createLinearGradient(0, 10, 0, 82); g.addColorStop(0, 'rgba(24,6,34,0)'); g.addColorStop(1, 'rgba(24,6,34,.5)'); c.fillStyle = g; c.fillRect(-90, 10, 180, 80); c.restore();
    }
  });
}
// Sombra macia no chão.
export function esquecer() { guardados.clear(); }
let avisado = 0;
function perdeu() { guardados.clear(); if (!avisado) avisado = setTimeout(() => { avisado = 0; dispatchEvent(new Event('imagens-perdidas')); }, 50); }
export const sombra = px => guardar('sombra ' + (px = Math.max(8, Math.round(px))), px, c => {
  const h = px / 2, g = c.createRadialGradient(h, h, h * .5, h, h, h); g.addColorStop(0, 'rgba(34,8,30,.62)'); g.addColorStop(.6, 'rgba(34,8,30,.34)'); g.addColorStop(1, 'rgba(34,8,30,0)');
  c.fillStyle = g; c.fillRect(0, 0, px, px);
});

// ---------- cenário ----------
const CORES = [
  { fora: '#4f8f3c', fora2: '#3f7a31', tufo: '#76b14b', chao: '#e6cf94', chao2: '#d8bd7c', pedra: '#9aa3a0', pedra2: '#c9d0ca', sombra: '#5b6563' },
  { fora: '#39365a', fora2: '#2d2a4a', tufo: '#5b5787', chao: '#a9a6bd', chao2: '#9894b0', pedra: '#625d86', pedra2: '#8f8ab5', sombra: '#2a2745' },
  { fora: '#4a231f', fora2: '#38181a', tufo: '#e0632a', chao: '#c99672', chao2: '#b8815d', pedra: '#54474d', pedra2: '#857479', sombra: '#271a1e' },
  { fora: '#6f9dc0', fora2: '#557fa6', tufo: '#d9eef9', chao: '#cfe3ee', chao2: '#aecbdd', pedra: '#7fa6c2', pedra2: '#dff1fb', sombra: '#456884' },
  { fora: '#33244a', fora2: '#241838', tufo: '#6b4a93', chao: '#9a90a8', chao2: '#857a96', pedra: '#564a68', pedra2: '#8b7ba3', sombra: '#231a30' },
  { fora: '#1f7a94', fora2: '#17627a', tufo: '#5fd0d8', chao: '#f0dcb0', chao2: '#e0c690', pedra: '#6f98a6', pedra2: '#c6e0e6', sombra: '#36586a' },
  { fora: '#dba544', fora2: '#c48a34', tufo: '#f6d684', chao: '#f5dda6', chao2: '#e3c283', pedra: '#c98f4a', pedra2: '#f2cd90', sombra: '#7a4a24' },
  { fora: '#6f92e4', fora2: '#5476cc', tufo: '#dbe7ff', chao: '#e2e5f7', chao2: '#c6cbea', pedra: '#8a86c9', pedra2: '#dcdafc', sombra: '#4a4590' },
  { fora: '#4a6a3a', fora2: '#3a5530', tufo: '#8fbf5a', chao: '#b8b27a', chao2: '#a09a62', pedra: '#6a7a5a', pedra2: '#a8b88a', sombra: '#2f3a26' },
  { fora: '#4a3a5a', fora2: '#3a2c48', tufo: '#7ae0ff', chao: '#b0a090', chao2: '#9a8a7a', pedra: '#6a5a70', pedra2: '#a090b0', sombra: '#2a2030' },
];
const sorteio = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
const contorno = pol => { const q = new Path2D(); for (let i = 0; i < pol.length; i += 2) q.lineTo(pol[i], pol[i + 1]); q.closePath(); return q; };

const mistura = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');

// c já está em unidades de arena; area = retângulo visível {x,y,w,h}
export function cenario(c, regiao, pol, area, semente) {
  const k = CORES[regiao], r = sorteio(semente * 7919 + 17), q = contorno(pol), n = pol.length;
  // mato em volta, do fundo para a frente
  c.fillStyle = k.fora2; c.fillRect(area.x, area.y, area.w, area.h);
  for (let y = area.y - 10; y < area.y + area.h + 30; y += 17) for (let x = area.x - 10 + r() * 20; x < area.x + area.w + 20; x += 24 + r() * 14) {
    const t = 11 + r() * 9, yy = y + r() * 8;
    bola(c, 'rgba(12,4,24,.28)', x + 4, yy + 6, t, t * .8);
    bola(c, mistura(k.fora2, k.fora, r()), x, yy, t, t * .82); bola(c, mistura(k.fora, k.tufo, .18 + r() * .3), x - t * .22, yy - t * .25, t * .58, t * .42);
    if (r() < .28) traco(c, k.tufo, 2.2, `M${x - 5} ${yy}l-4-8M${x} ${yy}l0-11M${x + 5} ${yy}l4-8`);
    if (regiao === 0 && r() < .1) { for (let i = 0; i < 5; i++) bola(c, '#fff3d6', x + Math.cos(i * 1.257) * 3.4, yy + Math.sin(i * 1.257) * 3.4, 2.3); bola(c, '#f1b52c', x, yy, 2); }
    if (regiao === 2 && r() < .12) bola(c, '#ff8a34', x, yy, 1.8);
    if (regiao === 3 && r() < .5) bola(c, '#f4fbff', x - 3, yy - t * .5, t * .6, t * .34);
    if (regiao === 5 && r() < .2) { bola(c, 'rgba(225,250,255,.6)', x + 5, yy - t * .9, 2.8); bola(c, 'rgba(225,250,255,.45)', x + 1, yy - t * 1.4, 1.8); }
    if (regiao === 6 && r() < .07) { traco(c, '#2f6a34', 8, `M${x} ${yy}v-17M${x} ${yy - 5}h7v-6`); traco(c, '#5fae4a', 4, `M${x} ${yy}v-17M${x} ${yy - 5}h7v-6`); }
    if (regiao === 7 && r() < .4) { bola(c, 'rgba(255,255,255,.75)', x - 6, yy, t * .7, t * .45); bola(c, '#ffffff', x + 3, yy - 4, t * .7, t * .5); }
    if (regiao === 4 && r() < .08) { bola(c, 'rgba(190,90,255,.3)', x, yy, 5); bola(c, '#d79bff', x, yy, 2); }
  }
  // muro projeta sombra para fora
  c.save(); c.translate(7, 12); c.lineJoin = 'round'; c.strokeStyle = 'rgba(14,4,24,.22)'; for (const w of [52, 42, 34]) { c.lineWidth = w; c.stroke(q); } c.restore();
  // chão
  c.save(); c.clip(q);
  c.fillStyle = k.chao; c.fillRect(0, 0, 400, 620);
  for (let i = 0; i < 70; i++) { const x = r() * 400, y = r() * 620; c.globalAlpha = .25 + r() * .4; bola(c, r() < .55 ? k.chao2 : mistura(k.chao, '#ffffff', .3), x, y, 12 + r() * 46, 3 + r() * 9); }
  c.globalAlpha = 1;
  if (regiao === 4) { // tapete vermelho com barra dourada
    c.fillStyle = '#7d2036'; c.fillRect(146, 0, 108, 620); c.fillStyle = '#95304a'; c.fillRect(160, 0, 80, 620);
    for (const x of [151, 249]) traco(c, '#d9a43a', 3.4, `M${x} 0V620`);
    for (let y = 20; y < 620; y += 62) traco(c, 'rgba(230,180,80,.4)', 2.6, `M200 ${y}l16 22l-16 22l-16-22Z`);
  }
  if (regiao === 1 || regiao === 4) for (let y = 0; y < 620; y += 52) for (let x = (y / 52 & 1) * -34; x < 400; x += 68) { // lajes
    c.fillStyle = r() < .5 ? 'rgba(255,255,255,.07)' : 'rgba(40,24,80,.09)'; c.fillRect(x + 1, y + 1, 66, 50);
    traco(c, 'rgba(52,38,92,.34)', 2.2, `M${x} ${y + 52}h68v-52`); traco(c, 'rgba(255,255,255,.2)', 1.4, `M${x + 2} ${y + 48}v-45h62`);
  }
  for (let i = 0; i < 34; i++) { const x = r() * 400, y = r() * 620, t = 1.6 + r() * 3.4; bola(c, 'rgba(40,14,34,.3)', x + 1.5, y + 2, t, t * .8); bola(c, mistura(k.pedra, k.chao, .4), x, y, t, t * .8); bola(c, 'rgba(255,255,255,.35)', x - t * .3, y - t * .3, t * .4); }
  if (regiao === 0) for (let i = 0; i < 16; i++) { const x = r() * 400, y = r() * 620; traco(c, '#8fa24a', 2.2, `M${x - 4} ${y}l-3-6M${x} ${y}l0-8M${x + 4} ${y}l3-6`); }
  if (regiao === 2) for (let i = 0; i < 6; i++) { const x = 40 + r() * 300, y = 60 + r() * 480, d = `M${x} ${y}l${16 + r() * 8} 9l8 ${16 + r() * 10}l24 5l7 13`; traco(c, 'rgba(255,120,30,.16)', 22, d); traco(c, 'rgba(255,120,30,.22)', 13, d); traco(c, '#5e2018', 7, d); traco(c, '#ff7a1e', 3.6, d); traco(c, '#ffe08a', 1.4, d); }
  if (regiao === 3) for (let i = 0; i < 9; i++) { // rachaduras e riscos no gelo
    const x = 30 + r() * 330, y = 40 + r() * 530, d = `M${x} ${y}l${14 + r() * 16} ${8 + r() * 8}l${6 + r() * 10} ${16 + r() * 12}M${x + 18} ${y + 10}l${14 + r() * 8}-9`;
    if (i < 5) { traco(c, 'rgba(70,120,160,.5)', 3.2, d); traco(c, 'rgba(255,255,255,.75)', 1.3, d); } else traco(c, 'rgba(255,255,255,.6)', 2.4, `M${x} ${y}l${24 + r() * 30}-${12 + r() * 14}`);
  }
  if (regiao === 5) for (let i = 0; i < 10; i++) { // ondinhas de luz, conchas e estrelas-do-mar
    const x = 20 + r() * 360, y = 30 + r() * 560;
    if (i < 5) traco(c, 'rgba(255,255,255,.4)', 2.2, `M${x} ${y}q10-6 20 0t20 0`);
    else if (i < 8) { let d = ''; for (let j = 0; j < 10; j++) { const a = j * Math.PI / 5 - Math.PI / 2, v = j % 2 ? 3 : 8; d += `${j ? 'L' : 'M'}${(x + Math.cos(a) * v).toFixed(1)} ${(y + Math.sin(a) * v).toFixed(1)}`; } p(c, '#f08a5d', d + 'Z', 1.4); }
    else { bola(c, '#f7e6cf', x, y, 6, 5, 1.4); traco(c, '#c99a74', 1.2, `M${x} ${y - 4}V${y + 4}M${x - 3} ${y - 3}L${x - 3} ${y + 4}M${x + 3} ${y - 3}L${x + 3} ${y + 4}`); }
  }
  if (regiao === 6) for (let i = 0; i < 16; i++) { // ondas na areia
    const x = r() * 370, y = 20 + r() * 580, d = `M${x} ${y}q14-8 28 0t28 0`; traco(c, 'rgba(150,94,36,.35)', 2.6, d); traco(c, 'rgba(255,250,220,.6)', 1.6, `M${x} ${y + 3}q14-8 28 0t28 0`);
  }
  if (regiao === 7) { // piso de nuvem com estrelas e raios gravados
    for (let i = 0; i < 9; i++) { const x = 30 + r() * 340, y = 30 + r() * 560; c.globalAlpha = .55; bola(c, '#ffffff', x, y, 26, 9); bola(c, '#ffffff', x + 14, y - 6, 16, 8); c.globalAlpha = 1; }
    for (let i = 0; i < 6; i++) { const x = 40 + r() * 320, y = 40 + r() * 530; traco(c, 'rgba(110,104,190,.45)', 3, `M${x} ${y}l-7 12h9l-6 13`); }
  }
  if (regiao === 8) for (let i = 0; i < 11; i++) { // poças de lama e folhas de vitória-régia
    const x = 30 + r() * 340, y = 30 + r() * 560; c.globalAlpha = .45; bola(c, '#6f6a3a', x, y, 24, 10); c.globalAlpha = 1;
    if (r() < .5) { bola(c, '#4f9a3c', x + 8, y - 2, 8, 5, 1.2); traco(c, '#2f6a2c', 1.6, `M${x + 8} ${y - 2}l6-3`); }
  }
  if (regiao === 9) { // trilhos da mina e pedrinhas de cristal
    for (let y = 4; y < 620; y += 26) traco(c, 'rgba(90,60,40,.4)', 6, `M160 ${y}H240`);
    traco(c, 'rgba(70,70,90,.55)', 4, 'M170 0V620M230 0V620');
    for (let i = 0; i < 8; i++) { const x = 30 + r() * 340, y = 30 + r() * 560; p(c, r() < .5 ? '#7ae0ff' : '#c79bff', `M${x} ${y - 7}l5 7l-5 7l-5-7Z`, 1.2); }
  }
  // poça de luz no meio, penumbra nos cantos e sombra do muro de cima e da esquerda
  let g = c.createRadialGradient(170, 250, 40, 200, 310, 380); g.addColorStop(0, 'rgba(255,248,208,.36)'); g.addColorStop(.45, 'rgba(255,248,208,0)'); g.addColorStop(1, 'rgba(48,12,62,.5)');
  c.fillStyle = g; c.fillRect(0, 0, 400, 620);
  c.save(); c.translate(6, 9); c.lineJoin = 'round'; c.strokeStyle = 'rgba(44,12,44,.1)'; for (const w of [46, 38, 30, 24]) { c.lineWidth = w; c.stroke(q); } c.restore();
  c.restore();
  // muro: base escura e uma pedra de cada vez
  c.save(); // as pedras ficam do lado de fora da linha onde o disco quica
  const fora = new Path2D(); fora.rect(-60, -60, 520, 740); fora.addPath(q); c.clip(fora, 'evenodd');
  c.lineJoin = 'round'; c.strokeStyle = T; c.lineWidth = 34; c.stroke(q);
  const pedra = (x, y, ang, w, h) => {
    c.save(); c.translate(x, y); c.rotate(ang);
    const s = new Path2D(); s.roundRect(-w / 2, -h / 2, w, h, 4.5);
    c.fillStyle = mistura(mistura(k.pedra, k.sombra, r() * .35), k.pedra2, r() * .55); c.fill(s);
    c.save(); c.clip(s); c.rotate(-ang);
    const l = c.createLinearGradient(-12, -14, 12, 14); l.addColorStop(0, 'rgba(255,250,220,.5)'); l.addColorStop(.45, 'rgba(255,250,220,0)'); l.addColorStop(1, 'rgba(34,8,52,.55)'); c.fillStyle = l; c.fillRect(-40, -40, 80, 80); c.restore();
    c.lineWidth = 2.4; c.strokeStyle = T; c.stroke(s);
    if (r() < .3) traco(c, 'rgba(30,10,40,.45)', 1.5, `M${-w * .2} ${-h * .3}l${w * .15} ${h * .3}l${-w * .05} ${h * .2}`);
    c.restore();
    if (regiao === 0 && r() < .16) { bola(c, '#4f8f3c', x, y, 6, 4.5); bola(c, '#86c255', x - 1.5, y - 1.5, 3.4, 2.4); }
    if (regiao === 3 && r() < .5) bola(c, '#f6fcff', x, y - 4, 8, 3.6); // neve em cima do muro
  };
  for (let i = 0; i < n; i += 2) {
    const ax = pol[i], ay = pol[i + 1], j = (i + 2) % n, dx = pol[j] - ax, dy = pol[j + 1] - ay, L = Math.hypot(dx, dy), ang = Math.atan2(dy, dx);
    const qt = Math.max(1, Math.round(L / 27)), passo = L / qt;
    for (let m = 0; m < qt; m++) { const t = (m + .5) * passo / L; pedra(ax + dx * t + dy / L * 7, ay + dy * t - dx / L * 7, ang, passo - 1, 16); }
  }
  for (let i = 0; i < n; i += 2) { // quinas
    const a = [pol[(i - 2 + n) % n], pol[(i - 1 + n) % n]], z = [pol[(i + 2) % n], pol[(i + 3) % n]], x = pol[i], y = pol[i + 1];
    const u = Math.hypot(x - a[0], y - a[1]), v = Math.hypot(z[0] - x, z[1] - y);
    const nx = (y - a[1]) / u + (z[1] - y) / v, ny = -(x - a[0]) / u - (z[0] - x) / v, l = Math.hypot(nx, ny) || 1;
    bola(c, mistura(k.pedra, k.pedra2, .5), x + nx / l * 7, y + ny / l * 7, 11.5, 11.5, 2.6);
  }
  c.restore();
  c.strokeStyle = T; c.lineWidth = 3.5; c.stroke(q);
}

// Obstáculo: pintado uma vez e guardado, porque aparece em todo quadro.
// e = escala da tela, fixa: no zoom do golpe final a escala do desenho muda a cada quadro.
export function obstaculo(c, o, regiao, pulo = 0, e = c.getTransform().a) {
  const lado = o.r * 3.4, px = Math.ceil(lado * e);
  const cv = guardar(`${o.tipo} ${o.r} ${regiao} ${px}`, px, x => { x.scale(e, e); x.translate(lado / 2, lado / 2); pintarObstaculo(x, o.tipo, o.r, regiao); });
  const s = lado * (1 + pulo * .5);
  c.drawImage(sombra(lado * e), o.x - lado * .42 + 5, o.y - lado * .42 + 9, lado * .84, lado * .84);
  c.drawImage(cv, o.x - s / 2, o.y - s / 2, s, s);
}
function pintarObstaculo(c, tipo, r, regiao) {
  const k = CORES[regiao];
  if (tipo === 'pilar') {
    bola(c, k.sombra, 0, 4, r, r, 2.4); bola(c, k.pedra, 0, 0, r, r, 2.4);
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; traco(c, T, 1.4, `M${Math.cos(a) * r * .74} ${Math.sin(a) * r * .74}L${Math.cos(a) * r * .97} ${Math.sin(a) * r * .97}`); }
    bola(c, k.pedra2, 0, -1, r * .74, r * .74, 1.3);
    if (regiao === 0 || regiao === 8) { bola(c, '#2f6b2c', 0, 0, r * .6, r * .56, 1.3); for (const [a, b, s] of [[-.2, .16, .27], [.24, .12, .26], [.02, -.18, .3], [-.22, -.12, .2]]) { bola(c, '#4f9a3c', a * r, b * r, r * s, r * s, .9); bola(c, '#a6dc6a', (a - .07) * r, (b - .09) * r, r * s * .42); } }
    else if (regiao === 1) { // caveira entalhada
      bola(c, k.sombra, 0, -r * .06, r * .4, r * .36); p(c, k.sombra, `M${-r * .2} ${r * .2}h${r * .4}v${r * .22}h${-r * .4}Z`, 0);
      bola(c, k.pedra2, -r * .16, -r * .04, r * .11, r * .13); bola(c, k.pedra2, r * .16, -r * .04, r * .11, r * .13);
    } else if (regiao === 3) { bola(c, '#f6fcff', 0, -r * .06, r * .62, r * .56, 1.3); bola(c, '#cfe6f3', r * .12, r * .12, r * .34, r * .26);
    } else if (regiao === 5) { bola(c, '#ff8f9a', 0, 0, r * .6, r * .56, 1.3); for (const [a, b] of [[-.25, -.2], [.2, -.24], [.05, .2], [-.22, .16], [.28, .12]]) bola(c, '#ffd1d5', a * r, b * r, r * .1);
    } else if (regiao === 4 || regiao === 9) { p(c, '#8d2bb8', `M0 ${-r * .5}L${r * .4} 0L0 ${r * .46}L${-r * .4} 0Z`, 1.4); p(c, '#dd9bff', `M0 ${-r * .4}L${-r * .28} 0L0 ${r * .04}Z`, 0);
    } else { const d = `M${-r * .45} ${-r * .25}l${r * .35} ${r * .2}l${r * .08} ${r * .4}l${r * .4} ${r * .1}`; traco(c, 'rgba(255,120,30,.35)', 9, d); traco(c, '#ff7a1e', 4, d); traco(c, '#ffe08a', 1.6, d); }
  } else if (tipo === 'mola') {
    bola(c, '#7a1420', 0, 4, r, r, 2.4); bola(c, '#e8432f', 0, 0, r, r, 2.4); bola(c, '#fff1d6', 0, -1, r * .72, r * .72, 1.2); bola(c, '#e8432f', 0, -2, r * .46, r * .46, 1.2);
    bola(c, 'rgba(255,255,255,.75)', -r * .16, -r * .2, r * .13, r * .09);
  } else if (tipo === 'cristal') {
    p(c, '#4f9fd0', `M${-r * .95} ${r * .25}L${-r * .6} ${-r * .55}L${-r * .1} ${r * .1}L${-r * .2} ${r * .9}Z`, 2); p(c, '#4f9fd0', `M${r * .95} ${r * .2}L${r * .65} ${-r * .6}L${r * .1} ${r * .1}L${r * .25} ${r * .9}Z`, 2);
    p(c, '#8fd8f7', `M0 ${-r * 1.02}L${r * .44} ${-r * .4}L${r * .34} ${r * .82}L0 ${r}L${-r * .34} ${r * .82}L${-r * .44} ${-r * .4}Z`, 2.2);
    p(c, '#e6faff', `M0 ${-r * .9}L${-r * .36} ${-r * .38}L${-r * .28} ${r * .7}L${-r * .06} ${-r * .28}Z`, 0); traco(c, 'rgba(38,96,140,.55)', 1.4, `M0 ${-r * .95}L${r * .04} ${-r * .28}L${r * .02} ${r * .92}M${r * .04} ${-r * .28}L${r * .4} ${-r * .38}`);
  } else if (tipo === 'espinho') {
    const estrela = (q, giro) => { let d = ''; for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10 + giro, v = i % 2 ? r * .66 : q; d += `${i ? 'L' : 'M'}${(Math.cos(a) * v).toFixed(1)} ${(Math.sin(a) * v).toFixed(1)}`; } return d + 'Z'; };
    p(c, '#8b93a6', estrela(r * 1.3, .16), 1.8); p(c, '#e4e8f0', estrela(r * 1.14, 0), 1.8);
    bola(c, '#4a4f63', 0, 0, r * .6, r * .6, 1.4); bola(c, 'rgba(255,255,255,.6)', -r * .2, -r * .24, r * .16, r * .11);
  } else {
    bola(c, '#5a2c14', 0, 4, r, r, 2.4); bola(c, '#a85f2a', 0, 0, r, r, 2.4);
    c.lineWidth = r * .16; c.strokeStyle = '#5d5a66'; c.beginPath(); c.arc(0, 0, r * .86, 0, 7); c.stroke(); c.lineWidth = 1.4; c.strokeStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(0, 0, r * .9, 3.4, 4.9); c.stroke();
    traco(c, 'rgba(60,24,10,.7)', 1.8, `M${-r * .38} ${-r * .62}V${r * .62}M0 ${-r * .74}V${r * .74}M${r * .38} ${-r * .62}V${r * .62}`);
    bola(c, 'rgba(255,170,40,.35)', 0, 0, r * .62); p(c, '#ff8a1e', `M0 ${-r * .58}C${r * .5} 0 ${r * .36} ${r * .46} 0 ${r * .46}C${-r * .36} ${r * .46} ${-r * .5} 0 0 ${-r * .58}Z`, 1.2); bola(c, '#ffe68a', 0, r * .16, r * .15, r * .2);
  }
}

// ---------- mapa da trilha (SVG) ----------
export const PASSO_MAPA = 142;
export const pontoMapa = (i, total) => ({ x: [50, 72, 60, 30, 26][i % 5], y: 110 + (total - 1 - i) * PASSO_MAPA + (Math.ceil(total / 5) - 1 - Math.floor(i / 5)) * 70 });
export function mapaSVG(total, altura) {
  const r = sorteio(99), faixa = 5 * PASSO_MAPA + 70, quantas = Math.ceil(total / 5);
  const regiaoEm = y => Math.max(0, Math.min(quantas - 1, Math.floor((altura - y) / faixa)));
  let s = '';
  for (let g = 0; g < quantas; g++) {
    const base = g === 0 ? altura : altura - faixa * g, topo = g === quantas - 1 ? -30 : altura - faixa * (g + 1), k = CORES[g];
    s += `<path d="M-5 ${base + 20}V${topo}Q12 ${topo - 26} 25 ${topo}T50 ${topo}T75 ${topo}T105 ${topo}V${base + 20}Z" fill="${k.fora}" stroke="${T}" stroke-width="3" vector-effect="non-scaling-stroke"/>`;
  }
  // manchas de mato claro e escuro
  for (let i = 0; i < altura / 9; i++) { const y = r() * altura, g = regiaoEm(y), w = 4 + r() * 9; s += `<ellipse cx="${(r() * 100).toFixed(1)}" cy="${y.toFixed(0)}" rx="${w.toFixed(1)}" ry="${(w * 1.5).toFixed(1)}" fill="${r() < .6 ? CORES[g].fora2 : CORES[g].tufo}" opacity="${(.15 + r() * .28).toFixed(2)}"/>`; }
  const pts = Array.from({ length: total }, (_, i) => pontoMapa(i, total));
  let d = `M50 ${altura + 10}`; let a = { x: 50, y: altura + 10 };
  for (const q of pts) { const m = (a.y + q.y) / 2; d += `C${a.x} ${m} ${q.x} ${m} ${q.x} ${q.y}`; a = q; }
  const via = (cor, w) => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`;
  const trilha = `<g transform="translate(1.4 9)" opacity=".3">${via('#1a0820', 44)}</g>` + via(T, 40) + via('#b98d52', 34) + via('#dcbf80', 27) + `<path d="${d}" fill="none" stroke="#f0dcab" stroke-width="14" stroke-linecap="round" stroke-dasharray="2 24" vector-effect="non-scaling-stroke"/>`;
  // enfeites ficam em outro SVG, sem esticar
  const enfeites = [];
  for (let y = altura - 30; y > 20; y -= 46) {
    const reg = regiaoEm(y);
    for (const lado of [0, 1]) {
      const x = lado ? 82 + r() * 14 : 3 + r() * 14;
      if (pts.some(q => Math.abs(q.y - y) < 64 && Math.abs(q.x - x) < 24)) continue;
      enfeites.push({ x, y: y + r() * 12, reg, tipo: r() < .7 ? 0 : 1, t: .8 + r() * .5 });
    }
  }
  return { fundo: s + trilha, enfeites: enfeites.map(e => `<svg class="enfeite" aria-hidden="true" viewBox="-30 -62 60 70" style="left:${e.x.toFixed(1)}%;top:${e.y.toFixed(0)}px;width:${(56 * e.t).toFixed(0)}px">${ENFEITE[e.reg][e.tipo]}</svg>`).join('') };
}
const L = `stroke="${T}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const chao = '<ellipse cx="5" cy="3" rx="24" ry="7" fill="#1a0820" opacity=".38"/>';
const ENFEITE = [
  [`${chao}<path d="M-5 4V-16H5V4Z" fill="#7d4f2a" ${L}/><path d="M1 3V-14H4V3Z" fill="#4a2a1c"/><path d="M0-58C20-58 24-40 18-34C28-26 20-10 4-13C-6-8-26-12-22-28C-28-42-14-58 0-58Z" fill="#3c8a38" ${L}/><path d="M18-34C28-26 20-10 4-13C-4-9-16-11-20-18C-4-14 12-18 13-34C16-42 12-50 8-55C20-52 23-40 18-34Z" fill="#1f5a34"/><path d="M-19-32C-21-44-10-54 0-54C-8-48-6-42-13-38C-17-36-16-30-19-32Z" fill="#8fd063"/><circle cx="3" cy="-40" r="4" fill="#63b04a"/><circle cx="-8" cy="-24" r="4.5" fill="#63b04a"/>`,
   `${chao}<path d="M-22 4C-26-16-8-26 2-22C18-24 26-8 22 4Z" fill="#9aa3a0" ${L}/><path d="M22 3C26-8 18-22 6-21C14-14 12-2-4 3Z" fill="#59636a"/><path d="M-17-4Q-12-17 0-18Q-8-11-9-3Z" fill="#e2e9e2"/><path d="M-20 3q3-7 7-1q3-8 8 0Z" fill="#5aa544"/>`],
  [`${chao}<path d="M-16 4V-30C-16-50 16-50 16-30V4Z" fill="#8f8ab5" ${L}/><path d="M15 3V-30C15-40 8-44 3-45C9-38 9-30 9 3Z" fill="#524b80"/><path d="M-13 1V-30C-13-38-8-42-3-43C-8-36-9-30-9 1Z" fill="#c9c5e6"/><path d="M0-34V-14M-8-27H8" fill="none" stroke="#322e54" stroke-width="5" stroke-linecap="round"/><path d="M-19 4q5-9 9 0q4-7 8 0Z" fill="#5b5787"/>`,
   `${chao}<path d="M-4 4L-3-20L-20-38M-3-20L4-34L2-54M0-26L18-40" fill="none" stroke="${T}" stroke-width="10" stroke-linecap="round"/><path d="M-4 4L-3-20L-20-38M-3-20L4-34L2-54M0-26L18-40" fill="none" stroke="#6d6590" stroke-width="5" stroke-linecap="round"/><path d="M-6 2L-5-20L-20-37M2-35L1-53" fill="none" stroke="#b5aedb" stroke-width="1.8" stroke-linecap="round"/>`],
  [`${chao}<path d="M-28 4L-10-40L-3-34L6-46L28 4Z" fill="#75606a" ${L}/><path d="M6-44L27 3H6L2-14Z" fill="#3d2b38"/><path d="M-24 2L-10-36L-9-14Z" fill="#a89099"/><path d="M-10-40L-3-34L6-46L11-34C6-24 4-30 0-18C-4-28-8-24-14-30Z" fill="#ff7a1e" ${L}/><path d="M-7-36L-3-31L5-41L7-34C3-28 1-32-1-25C-4-31-7-29-9-32Z" fill="#ffe08a"/>`,
   `${chao}<path d="M-20 4L-14-18L0-28L16-16L22 4Z" fill="#54474d" ${L}/><path d="M0-27L15-15L21 3H5Z" fill="#2d2129"/><path d="M-17 1L-12-16L-2-23L-8-4Z" fill="#85747c"/><path d="M-6-18L0-8L-4 2" fill="none" stroke="#ff7a1e" stroke-width="5" stroke-linecap="round"/><path d="M-6-18L0-8L-4 2" fill="none" stroke="#ffe08a" stroke-width="1.8" stroke-linecap="round"/>`],
  [`${chao}<path d="M-5 4V-12H5V4Z" fill="#6b4a3a" ${L}/><path d="M0-60L13-40H7L19-22H11L24-6H-24L-11-22H-19L-7-40H-13Z" fill="#3f7f86" ${L}/><path d="M0-58L12-41H6L18-23H10L22-7H4C10-24 6-42 0-58Z" fill="#245560"/><path d="M0-60L9-46Q4-42 0-46Q-5-41-9-46ZM-7-40L-15-28Q-9-24-5-29Q0-24 5-29Q10-24 15-28L7-40ZM-11-22L-21-9Q-14-5-9-10Q-3-5 3-10Q9-5 20-9L11-22Z" fill="#f4fbff"/>`,
   `${chao}<path d="M-22 4L-18-18L-9-4L-4-44L8-6L16-26L22 4Z" fill="#7cc6ea" ${L}/><path d="M-4-42L7-5L5 3H-3Z" fill="#3f86b8"/><path d="M-5-34L-8-2L-12 2L-9-4ZM-18-13L-19 1L-15-2ZM15-21L11 2L9-4Z" fill="#e9fbff"/><path d="M-26 5Q-18-5-8 1Q2-6 12 1Q20-4 26 5Z" fill="#f4fbff"/>`],
  [`${chao}<path d="M-15 4V-36H15V4Z" fill="#6d5f86" ${L}/><path d="M14 3V-35H4V3Z" fill="#43355c"/><path d="M-19-34L0-60L19-34Z" fill="#8d2b4a" ${L}/><path d="M1-57L17-35H6Z" fill="#5d1833"/><path d="M-5-10V-20Q0-27 5-20V-10Z" fill="#ffd35c" ${L}/><path d="M-13 1V-32H-10V1Z" fill="#a597c2"/>`,
   `${chao}<path d="M-3 4V-34H3V4Z" fill="#5a3a2a" ${L}/><path d="M-10-34H10L6-24H-6Z" fill="#8b7ba3" ${L}/><path d="M0-60C12-48 9-36 0-35C-9-36-12-46-5-50C-4-46-1-48 0-60Z" fill="#a63be0" ${L}/><path d="M0-50C6-44 4-38 0-37C-4-38-5-42-1-44Z" fill="#f0b8ff"/>`],
  [`${chao}<path d="M-3 4L-4-20L-18-34M-4-20L2-40L-2-56M0-24L14-38L16-50" fill="none" stroke="${T}" stroke-width="11" stroke-linecap="round"/><path d="M-3 4L-4-20L-18-34M-4-20L2-40L-2-56M0-24L14-38L16-50" fill="none" stroke="#ff7f8a" stroke-width="6" stroke-linecap="round"/><path d="M-6 2L-6-20L-17-31M0-38L-3-54" fill="none" stroke="#ffc6ca" stroke-width="2" stroke-linecap="round"/>`,
   `${chao}<path d="M-22 4C-24-16-10-30 0-30C10-30 24-16 22 4Z" fill="#f6e0c2" ${L}/><path d="M0-28V2M-10-25L-12 2M10-25L12 2M-18-14L-20 2M18-14L20 2" fill="none" stroke="#c99a74" stroke-width="2.5" stroke-linecap="round"/><path d="M-26 5Q-14-2 0 3Q14-2 26 5Z" fill="#e9d29a"/>`],
  [`${chao}<path d="M-6 4V-46C-6-56 6-56 6-46V4Z" fill="#4f9a45" ${L}/><path d="M-6-14H-18V-32C-18-38-10-38-10-32V-22H-6ZM6-20H18V-40C18-46 10-46 10-40V-28H6Z" fill="#4f9a45" ${L}/><path d="M5 2V-46C5-51 2-52 1-52V2Z" fill="#2f6a34"/><path d="M-3-44V-4" stroke="#a5dd7c" stroke-width="2.4" stroke-linecap="round"/><circle cx="0" cy="-54" r="4.5" fill="#ff5a8a" ${L}/>`,
   `${chao}<path d="M-28 4L0-48L28 4Z" fill="#e8b95c" ${L}/><path d="M0-46L27 3H8Z" fill="#a86f2c"/><path d="M-18-14H6M-10-28H3M-24-2H9" fill="none" stroke="#a86f2c" stroke-width="2.4" stroke-linecap="round"/>`],
  [`<ellipse cx="4" cy="4" rx="24" ry="5" fill="#1a0820" opacity=".22"/><path d="M-20-8C-32-10-28-28-16-26C-14-42 10-42 12-28C26-32 32-10 18-8Z" fill="#ffffff" ${L}/><path d="M18-9C28-12 26-26 14-25C16-16 4-12-16-12L-18-9Z" fill="#b9c9f2"/><path d="M2-8L-7 6H1L-3 18L12 1H4L9-8Z" fill="#ffd23c" ${L}/>`,
   `<ellipse cx="3" cy="4" rx="18" ry="5" fill="#1a0820" opacity=".25"/><path d="M-20-22H20L10-4L0 4L-10-4Z" fill="#8a86c9" ${L}/><path d="M19-21L9-4L0 3L4-20Z" fill="#4a4590"/><path d="M-24-22C-22-32 22-32 24-22Z" fill="#7cc860" ${L}/><path d="M-6-28V-52H6V-28Z" fill="#dcdafc" ${L}/><path d="M-10-52H10V-58H-10Z" fill="#dcdafc" ${L}/>`],
  [`${chao}<path d="M-8 4C-10-20-6-40-4-56M4 4C6-18 10-34 14-48M-2 4C-2-16 0-30 2-40" fill="none" stroke="${T}" stroke-width="7" stroke-linecap="round"/><path d="M-8 4C-10-20-6-40-4-56M4 4C6-18 10-34 14-48M-2 4C-2-16 0-30 2-40" fill="none" stroke="#6a9a3a" stroke-width="3.5" stroke-linecap="round"/><path d="M-7-60Q-4-72-1-60V-46Q-4-42-7-46Z" fill="#8a4a2a" ${L}/><path d="M11-52Q14-64 17-52V-40Q14-36 11-40Z" fill="#8a4a2a" ${L}/>`,
   `${chao}<path d="M-6 4V-14H6V4Z" fill="#fff0d0" ${L}/><path d="M-22-12C-22-36 22-36 22-12Z" fill="#e8443a" ${L}/><circle cx="-9" cy="-22" r="4" fill="#fff6e6"/><circle cx="8" cy="-26" r="3.5" fill="#fff6e6"/><circle cx="14" cy="-16" r="2.5" fill="#fff6e6"/>`],
  [`${chao}<path d="M-18 4L-14-24L-6-30L-2 4Z" fill="#7ae0ff" ${L}/><path d="M-4 4L0-48L10-40L12 4Z" fill="#b07ae8" ${L}/><path d="M10 4L16-20L24-14L22 4Z" fill="#7ae0ff" ${L}/><path d="M0-44L3 2H-1Z" fill="#e6ccff"/>`,
   `${chao}<path d="M-16-24L-10-36L0-30L8-40L16-24Z" fill="#ffd23c" ${L}/><path d="M-22-24H22L18 0H-18Z" fill="#7a6a5a" ${L}/><circle cx="-11" cy="2" r="6" fill="#3a3448" ${L}/><circle cx="11" cy="2" r="6" fill="#3a3448" ${L}/>`],
];
