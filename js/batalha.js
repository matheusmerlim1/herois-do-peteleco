// Regras da batalha. O estado é um objeto simples (a IA clona) e b.ev é a lista de
// acontecimentos que a tela lê para desenhar golpes, curas e sons.
import { HEROIS, INIMIGOS, ARENAS, POSICOES } from './dados.js';
import { VMAX, mover, quicarParede, quicarFixo, chocar, andando, rapidez } from './fisica.js';

export const HEROI = 0, MONSTRO = 1, CHEIA = 100; // CHEIA: energia para usar o especial
const CRESCE = .12;
export const atributo = (base, nivel) => Math.round(base * (1 + CRESCE * (nivel - 1)));

function disco(b, tipo, time, x, y, nivel, extra = null) { // extra: bônus do equipamento { atq, hp, carga }
  const base = time === HEROI ? HEROIS[tipo] : INIMIGOS[tipo];
  const hp = Math.round(atributo(base.hp, nivel) * (1 + (extra?.hp || 0)));
  const d = { id: b.proxId++, tipo, time, x, y, vx: 0, vy: 0, r: base.r, m: base.m, vel: base.vel,
    hp, hpMax: hp, atq: Math.round(atributo(base.atq, nivel) * (1 + (extra?.atq || 0))), efeito: base.efeito || '',
    poder: base.efeito === 'furia' ? base.poder : atributo(base.poder || 0, nivel), raio: base.raio || 0,
    armadura: base.armadura || 0, espinhos: atributo(base.espinhos || 0, nivel), chefe: !!base.chefe, vivo: true, agiu: false,
    gelo: 0, veneno: 0, escudo: 0, furia: 1, usos: 0, especial: false, carga: extra?.carga || 0 };
  b.discos.push(d);
  return d;
}

export function criarBatalha(fase, equipe, niveis = {}, alvos = [], extras = {}) {
  const b = { proxId: 1, discos: [], arena: ARENAS[fase.arena], nivel: fase.nivel, vez: HEROI, fase: 'mirar',
    rodada: 1, jogadas: 0, fim: '', combo: 0, maiorCombo: 0, lancado: 0, energia: 0, armado: false, toques: {}, ev: [], mudo: false, barril: false,
    marca: { quedas: 0, maisQuedas: 0, especial: 0, armadilha: 0 }, // para as metas da fase
    obs: fase.obs.map(([tipo, x, y, r]) => ({ tipo, x, y, r, vivo: true })), alvos: alvos.map(([x, y]) => ({ x, y, pego: false })),
    regra: fase.regra || null, onda: 1, ini: fase.ini }; // regra: só nos desafios do dia
  equipe.forEach((t, i) => disco(b, t, HEROI, ...POSICOES[i], niveis[t] || 1, extras[t]));
  fase.ini.forEach(([t, x, y]) => disco(b, t, MONSTRO, x, y, fase.nivel));
  return b;
}

export const clonar = b => ({ ...b, mudo: true, ev: [], toques: { ...b.toques }, marca: { ...b.marca }, alvos: b.alvos.map(a => ({ ...a })),
  discos: b.discos.map(d => ({ ...d })), obs: b.obs.map(o => ({ ...o })) });

const avisar = (b, t, dados) => { if (!b.mudo) b.ev.push({ t, ...dados }); };
export const vivos = (b, time) => b.discos.filter(d => d.vivo && d.time === time);

// Quem pode jogar agora: cada disco joga uma vez antes de alguém repetir.
export function disponiveis(b, time = b.vez) {
  const soltos = vivos(b, time).filter(d => !d.gelo);
  const prontos = soltos.filter(d => !d.agiu);
  return prontos.length ? prontos : soltos;
}

// ---------- antes da luta: o jogador arruma os heróis na faixa de baixo ----------
export const ZONA = 370; // os heróis ficam inteiros abaixo desta linha
export const cabe = (pol, x, y, r) => {
  let dentro = false, perto = 1e9;
  for (let i = 0, j = pol.length - 2; i < pol.length; j = i, i += 2) {
    const ax = pol[i], ay = pol[i + 1], bx = pol[j], by = pol[j + 1], ex = bx - ax, ey = by - ay;
    if (ay > y !== by > y && x < ex * (y - ay) / ey + ax) dentro = !dentro;
    const t = Math.max(0, Math.min(1, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey)));
    perto = Math.min(perto, Math.hypot(x - ax - ex * t, y - ay - ey * t));
  }
  return dentro && perto >= r;
};
// folga: a arrumação salva vem arredondada e pode ficar meio pixel mais perto da parede
export function lugarLivre(b, d, x, y, folga = 0) {
  const r = d.r - folga;
  if (y - r < ZONA || !cabe(b.arena, x, y, r)) return false;
  const encosta = o => o !== d && o.vivo && Math.hypot(o.x - x, o.y - y) < o.r + r + 2;
  return !b.discos.some(encosta) && !b.obs.some(encosta);
}
// Um disco de raio r consegue sair de "de" e encostar em cada alvo, desviando dos obstáculos?
// (os outros discos se mexem, então não contam). Evita fase com barreira que ninguém atravessa.
// Marcas da meta: n pontos sorteados no meio do campo, longe de tudo e ao alcance dos heróis
export function sortearAlvos(fase, n, semente) {
  let s = (semente >>> 0) || 1; const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const pol = ARENAS[fase.arena], r = [];
  for (let t = 0; t < 2000 && r.length < n; t++) {
    const x = Math.round(40 + rnd() * 320), y = Math.round(100 + rnd() * (ZONA - 135)); // acima da faixa onde se arruma a equipe
    if (!cabe(pol, x, y, 26)) continue;
    if (fase.obs.some(([, ox, oy, or]) => Math.hypot(ox - x, oy - y) < or + 34)) continue;
    if (fase.ini.some(([tp, mx, my]) => Math.hypot(mx - x, my - y) < INIMIGOS[tp].r + 30)) continue;
    if (POSICOES.some(([hx, hy]) => Math.hypot(hx - x, hy - y) < 70)) continue;
    if (r.some(([ax, ay]) => Math.hypot(ax - x, ay - y) < (t < 1000 ? 110 : 80))) continue; // campo apertado: aceita mais perto
    if (!alcanca(pol, fase.obs, POSICOES[2], [[x, y, 4]])) continue;
    r.push([x, y]);
  }
  return r;
}

export function alcanca(pol, obs, de, alvos, r = 33, passo = 8) {
  const fixos = obs.filter(([t]) => t !== 'cristal' && t !== 'barril'); // cristal e barril quebram na primeira batida
  const livre = (x, y) => cabe(pol, x, y, r) && fixos.every(([, ox, oy, or]) => Math.hypot(ox - x, oy - y) >= or + r);
  const chave = (i, j) => i * 1000 + j, visto = new Set(), fila = [];
  const i0 = Math.round(de[0] / passo), j0 = Math.round(de[1] / passo);
  if (!livre(i0 * passo, j0 * passo)) return false;
  fila.push([i0, j0]); visto.add(chave(i0, j0));
  const faltam = new Set(alvos.map((_, k) => k));
  while (fila.length && faltam.size) {
    const [i, j] = fila.pop(), x = i * passo, y = j * passo;
    for (const k of faltam) { const [ax, ay, ar] = alvos[k]; if (Math.hypot(ax - x, ay - y) <= ar + r + passo) faltam.delete(k); }
    for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ni = i + a, nj = j + c;
      if (!visto.has(chave(ni, nj)) && livre(ni * passo, nj * passo)) { visto.add(chave(ni, nj)); fila.push([ni, nj]); }
    }
  }
  return !faltam.size;
}

// Leva o herói até o ponto pedido ou, se ele estiver ocupado, até onde der no caminho.
export function posicionar(b, id, x, y) {
  const d = b.discos.find(o => o.id === id);
  if (b.fase !== 'posicionar' || !d || d.time !== HEROI) return false;
  for (let i = 12; i > 0; i--) {
    const px = d.x + (x - d.x) * i / 12, py = d.y + (y - d.y) * i / 12;
    if (lugarLivre(b, d, px, py)) { d.x = px; d.y = py; return true; }
  }
  return false;
}
// a vai para o lugar de o, e o vai para (x, y), de onde a saiu
export function trocar(b, a, o, x, y) {
  if (b.fase !== 'posicionar' || a === o || a.time !== HEROI || o.time !== HEROI) return false;
  const antes = [a.x, a.y, o.x, o.y];
  [a.x, a.y, o.x, o.y] = [o.x, o.y, x, y];
  if (lugarLivre(b, a, a.x, a.y) && lugarLivre(b, o, o.x, o.y)) return true;
  [a.x, a.y, o.x, o.y] = antes;
  return false;
}
// Repete a última arrumação do jogador, se ela couber nesta arena.
export function arrumar(b, formacao) {
  const hs = vivos(b, HEROI), antes = hs.map(d => [d.x, d.y]);
  if (!Array.isArray(formacao) || formacao.length < hs.length) return false;
  hs.forEach((d, i) => { [d.x, d.y] = formacao[i]; });
  if (hs.every(d => lugarLivre(b, d, d.x, d.y, 1.5))) return true;
  hs.forEach((d, i) => { [d.x, d.y] = antes[i]; });
  return false;
}
export function iniciar(b) { if (b.fase !== 'posicionar') return false; b.fase = 'mirar'; return true; }

// Com a barra cheia, arma (ou desarma) o especial: vale para o próximo herói lançado.
export function armar(b) {
  if (b.vez !== HEROI || b.fase !== 'mirar' || b.energia < CHEIA) return false;
  b.armado = !b.armado;
  return true;
}
// o amuleto do herói lançado enche a barra mais rápido
const carregar = (b, q) => { const l = b.discos.find(x => x.id === b.lancado); b.energia = Math.min(CHEIA, b.energia + q * (b.regra?.energia || 1) * (1 + (l?.time === HEROI ? l.carga : 0))); };
const massa = d => d.especial && d.efeito === 'forte' ? d.m * 4 : d.m;

function usarEspecial(b, d) {
  b.armado = false; b.energia = 0; d.especial = true;
  avisar(b, 'especial', { id: d.id, x: d.x, y: d.y });
  for (const a of vivos(b, d.time)) {
    const onde = { id: a.id, x: a.x, y: a.y };
    if (d.efeito === 'cura') curar(b, a, d.poder * 1.6);
    if (d.efeito === 'escudo') { a.escudo = Math.max(a.escudo, d.poder * 2); avisar(b, 'escudo', onde); }
    if (d.efeito === 'furia') { a.furia = d.poder; avisar(b, 'furia', onde); }
  }
}

export function lancar(b, id, ang, forca) {
  const d = b.discos.find(x => x.id === id), pode = disponiveis(b);
  if (b.fim || b.fase !== 'mirar' || !pode.includes(d)) return false;
  if (d.agiu) pode.forEach(x => { x.agiu = false; }); // todos já jogaram: recomeça o rodízio
  const v = VMAX * d.vel * Math.max(.1, Math.min(1, forca));
  d.vx = Math.cos(ang) * v; d.vy = Math.sin(ang) * v;
  d.agiu = true; b.lancado = id; b.combo = 0; b.toques = {}; b.fase = 'movendo'; b.jogadas++; b.marca.quedas = 0;
  avisar(b, 'lancar', { id, forca });
  if (b.armado && b.vez === HEROI) usarEspecial(b, d);
  return true;
}

function primeira(b, chave) { if (b.toques[chave]) return false; b.toques[chave] = 1; return true; }

function ferir(b, d, q, modo, atraso = 0) {
  if (!d.vivo) return;
  if (modo === 'batida' && d.armadura) q *= 1 - d.armadura;
  q = Math.max(1, Math.round(q));
  const tampa = Math.min(d.escudo, q);
  d.escudo -= tampa; d.hp -= q - tampa;
  if (d.time === HEROI) carregar(b, Math.round(q * .3)); // apanhar também enche a barra
  avisar(b, 'dano', { id: d.id, q, modo, atraso, combo: b.combo, x: d.x, y: d.y });
  if (d.hp > 0) {
    if (d.efeito === 'divide' && !d.usos && d.hp < d.hpMax / 2) {
      d.usos = 1;
      for (const l of [-1, 1]) {
        const g = disco(b, INIMIGOS[d.tipo]?.filho || 'gosma', MONSTRO, d.x + l * 12, d.y + 6, b.nivel);
        g.vx = l * 260; g.vy = 60;
      }
      avisar(b, 'divide', { id: d.id, x: d.x, y: d.y });
    }
    return;
  }
  if (d.efeito === 'levanta' && !d.usos) {
    d.usos = 1; d.hp = Math.round(d.hpMax * .4);
    avisar(b, 'levanta', { id: d.id, x: d.x, y: d.y, atraso });
    return;
  }
  d.hp = 0; d.vivo = false; d.vx = d.vy = 0;
  if (d.time === MONSTRO) {
    const m = b.marca;
    if (b.vez === HEROI) {
      m.maisQuedas = Math.max(m.maisQuedas, ++m.quedas);
      if (b.discos.some(x => x.especial && x.time === HEROI)) m.especial++;
    }
    if (modo === 'espinho' || b.barril) m.armadilha++;
  }
  avisar(b, 'morte', { id: d.id, x: d.x, y: d.y, atraso });
}

function curar(b, d, q) {
  q = Math.min(Math.round(q), d.hpMax - d.hp);
  const limpou = d.veneno > 0; d.veneno = 0;
  if (q <= 0 && !limpou) return;
  d.hp += q;
  avisar(b, 'cura', { id: d.id, q, x: d.x, y: d.y });
}

// time = lado que causou (não se fere); null fere todo mundo
function explodir(b, x, y, raio, q, time) {
  avisar(b, 'explosao', { x, y, raio });
  for (const d of [...b.discos]) {
    if (!d.vivo || d.time === time) continue;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist > raio + d.r) continue;
    const emp = 230 / d.m, n = dist || 1;
    d.vx += (d.x - x) / n * emp; d.vy += (d.y - y) / n * emp;
    ferir(b, d, q, 'explosao');
  }
  for (const o of b.obs) if (o.vivo && o.tipo === 'barril' && Math.hypot(o.x - x, o.y - y) < raio + o.r) estourar(b, o);
}
function estourar(b, o) { o.vivo = false; const antes = b.barril; b.barril = true; explodir(b, o.x, o.y, 88, 18 + 3 * b.nivel, null); b.barril = antes; }

function tocarAliado(b, d, aliado) {
  if (!['cura', 'escudo', 'furia'].includes(d.efeito) || !primeira(b, `a${d.id}-${aliado.id}`)) return;
  if (d.time === HEROI && !d.especial) carregar(b, 6);
  const onde = { id: aliado.id, x: aliado.x, y: aliado.y };
  if (d.efeito === 'cura') { curar(b, aliado, d.poder); if (d.time === HEROI) curar(b, d, d.poder * .45); }
  if (d.efeito === 'escudo') { aliado.escudo = Math.max(aliado.escudo, d.poder); avisar(b, 'escudo', onde); }
  if (d.efeito === 'furia') { aliado.furia = d.poder; avisar(b, 'furia', onde); }
}

const longe = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function golpear(b, d, alvo, vn) {
  if (vn < 45) return;
  const novo = primeira(b, `g${d.id}-${alvo.id}`);
  b.combo++;
  if (d.time === HEROI) { b.maiorCombo = Math.max(b.maiorCombo, b.combo); if (!b.discos.some(x => x.especial)) carregar(b, 7); }
  const dobro = d.especial && (d.efeito === 'forte' || d.efeito === 'atravessa') ? 2 : 1;
  const combo = Math.min(2, 1 + .1 * (b.combo - 1));
  ferir(b, alvo, d.atq * Math.max(.3, Math.min(1.15, vn / 560)) * combo * d.furia * dobro * (novo ? 1 : .6), 'batida');
  if (!novo) return;
  if (alvo.espinhos) ferir(b, d, alvo.espinhos, 'espinho'); // o cacto espeta quem bate nele
  if (d.efeito === 'raio') { // salta do herói tocado para o mais próximo; o do chefe passa por todos
    const outros = vivos(b, alvo.time).filter(x => x !== alvo).sort((p, q) => longe(p, alvo) - longe(q, alvo));
    let de = alvo;
    outros.slice(0, d.chefe ? 3 : 1).forEach((x, i) => {
      avisar(b, 'raio', { x: de.x, y: de.y, ax: x.x, ay: x.y });
      ferir(b, x, d.poder, 'raio', .08 + i * .07); de = x;
    });
  }
  if (d.efeito === 'flecha') {
    const outros = vivos(b, alvo.time).filter(x => x !== alvo).sort((p, q) => longe(p, d) - longe(q, d));
    const todos = d.especial && primeira(b, `s${d.id}`) ? [alvo, ...outros, alvo, ...outros] : [alvo, outros[0]];
    todos.forEach((x, i) => {
      if (!x?.vivo) return;
      avisar(b, 'flecha', { x: d.x, y: d.y, ax: x.x, ay: x.y });
      ferir(b, x, d.poder, 'flecha', .12 + i * .06);
    });
  }
  if (d.efeito === 'explosao' && (d.especial || primeira(b, `x${d.id}`))) explodir(b, alvo.x, alvo.y, d.raio * (d.especial ? 1.3 : 1), d.poder, d.time);
  if (d.efeito === 'gelo' && d.especial && primeira(b, `f${d.id}`)) for (const x of vivos(b, alvo.time)) { x.gelo = 1; avisar(b, 'gelo', { id: x.id, x: x.x, y: x.y }); }
  if (!alvo.vivo) return;
  const onde = { id: alvo.id, x: alvo.x, y: alvo.y };
  if (d.efeito === 'gelo' && primeira(b, `f${d.id}`)) { alvo.gelo = 1; avisar(b, 'gelo', onde); }
  if (d.efeito === 'veneno') { alvo.veneno = 3; avisar(b, 'veneno', onde); }
}

function encontro(b, p, q) {
  const soma = p.r + q.r;
  if (Math.abs(p.x - q.x) >= soma || Math.abs(p.y - q.y) >= soma || longe(p, q) >= soma) return;
  if (p.time !== q.time) {
    const [d, alvo] = p.time === b.vez ? [p, q] : [q, p];
    // quem atravessa só esbarra de verdade quando já está quase parando
    if (d.efeito === 'atravessa' && rapidez(d) > 110) {
      if (!b.toques[`g${d.id}-${alvo.id}`]) { golpear(b, d, alvo, rapidez(d)); if (!d.especial) { d.vx *= .93; d.vy *= .93; } }
      return;
    }
    // o alvo resiste em dobro: quem foi lançado ricocheteia e segue batendo
    golpear(b, d, alvo, chocar(d, alvo, massa(d), alvo.m * 2));
    return;
  }
  const vn = chocar(p, q, massa(p), massa(q));
  if (!vn) return;
  if (p.time === b.vez) {
    tocarAliado(b, p, q); tocarAliado(b, q, p);
    if (vn > 60) avisar(b, 'toque', { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, vn });
  } else if (vn > 90 && primeira(b, `c${p.id}-${q.id}`)) { // monstro jogado em cima de monstro
    ferir(b, p, 5, 'carambola'); ferir(b, q, 5, 'carambola');
  }
}

function obstaculo(b, d, o) {
  if (!o.vivo || longe(d, o) >= d.r + o.r) return;
  const vn = quicarFixo(d, o, o.tipo === 'mola' ? 1.45 : .97);
  if (o.tipo === 'barril') { if (vn > 40) estourar(b, o); return; }
  if (vn < 30) return;
  if (o.tipo === 'cristal') { o.vivo = false; avisar(b, 'cristal', { x: o.x, y: o.y, vn }); return; }
  if (o.tipo === 'espinho' && primeira(b, `e${d.id}`)) ferir(b, d, 8 + b.nivel, 'espinho');
  avisar(b, o.tipo === 'mola' ? 'mola' : 'parede', { x: d.x, y: d.y, vn, ox: o.x, oy: o.y });
}

export function passo(b) {
  if (b.fase !== 'movendo') return;
  let algum = false;
  const ds = b.discos;
  for (const d of ds) if (d.vivo && andando(d)) { mover(d); algum = true; }
  for (let i = 0; i < ds.length; i++) for (let j = i + 1; j < ds.length; j++) {
    const p = ds[i], q = ds[j];
    if (p.vivo && q.vivo && (andando(p) || andando(q))) encontro(b, p, q);
  }
  for (const d of [...ds]) {
    if (!d.vivo) continue;
    for (const o of b.obs) if (d.vivo) obstaculo(b, d, o);
    const f = d.vivo ? quicarParede(d, b.arena) : 0;
    if (f > 60) avisar(b, 'parede', { x: d.x, y: d.y, vn: f });
    if (b.vez === HEROI && d.vivo) for (const a of b.alvos) if (!a.pego && Math.hypot(a.x - d.x, a.y - d.y) <= d.r + 4) {
      a.pego = true; avisar(b, 'alvo', { x: a.x, y: a.y, n: b.alvos.filter(x => x.pego).length, de: b.alvos.length });
    }
  }
  if (!algum) encerrar(b);
}

// Desafios com objetivo próprio: os monstros não param de chegar até ele ser cumprido
const objetivoFeito = b => b.regra.objetivo === 'combo' ? b.maiorCombo >= b.regra.n : b.alvos.length > 0 && b.alvos.every(a => a.pego);
function novaOnda(b) {
  b.onda++;
  for (const [t, x, y] of b.ini) { const d = disco(b, t, MONSTRO, x, y, b.nivel); desencostar(b, d); avisar(b, 'chega', { id: d.id, x: d.x, y: d.y }); }
  avisar(b, 'onda', { n: b.onda });
}

function conferirFim(b) {
  const r = b.regra;
  if (r?.objetivo && objetivoFeito(b)) b.fim = 'vitoria';
  else if (r?.guarda && !b.discos[0].vivo || r?.rodadas && b.rodada > r.rodadas) b.fim = 'derrota';
  else if (r && !vivos(b, MONSTRO).length && vivos(b, HEROI).length && (r.objetivo || b.onda < (r.ondas || 1))) { novaOnda(b); return false; }
  else if (!vivos(b, MONSTRO).length) b.fim = 'vitoria';
  else if (!vivos(b, HEROI).length) b.fim = 'derrota';
  if (b.fim) { b.fase = 'fim'; avisar(b, 'fim', { r: b.fim }); }
  return !!b.fim;
}

function encerrar(b) {
  if (b.combo > 1) avisar(b, 'combo', { n: b.combo, time: b.vez });
  // marcas: valem só se todas forem pegas na mesma jogada; senão voltam ao campo
  if (b.vez === HEROI && b.alvos.some(a => a.pego) && !b.alvos.every(a => a.pego)) {
    for (const a of b.alvos) a.pego = false;
    avisar(b, 'alvosVoltam', {});
  }
  const d = b.discos.find(x => x.id === b.lancado);
  d.furia = 1; d.especial = false;
  if (d.vivo && d.efeito === 'reergue' && d.usos < 3 && b.rodada % 2 === 0) {
    const caido = b.discos.find(x => !x.vivo && x.time === d.time);
    if (caido) {
      d.usos++;
      Object.assign(caido, { vivo: true, hp: Math.round(caido.hpMax * .5), gelo: 0, veneno: 0, agiu: true });
      desencostar(b, caido);
      avisar(b, 'levanta', { id: caido.id, x: caido.x, y: caido.y });
    }
  }
  if (!conferirFim(b)) passarVez(b);
}

// Abre espaço para um disco que volta ao campo, sem mexer em quem já está lá.
function desencostar(b, d) {
  for (let i = 0; i < 60; i++) {
    for (const o of [...b.discos, ...b.obs]) if (o !== d && o.vivo) quicarFixo(d, o);
    quicarParede(d, b.arena);
  }
  d.vx = d.vy = 0;
}

function passarVez(b) {
  for (const d of vivos(b, b.vez)) {
    if (d.gelo) { d.gelo = 0; avisar(b, 'degelo', { id: d.id }); }
    if (d.veneno > 0) { d.veneno--; ferir(b, d, 4 + b.nivel, 'veneno'); }
  }
  if (conferirFim(b)) return;
  if (b.vez === MONSTRO) { b.rodada++; if (b.regra && conferirFim(b)) return; } // acabou o prazo?
  b.vez = 1 - b.vez; b.fase = 'mirar';
  if (!disponiveis(b).length) { avisar(b, 'perdeu', { time: b.vez }); passarVez(b); return; }
  avisar(b, 'vez', { time: b.vez });
}

// Caminho do disco até o primeiro choque (linha de mira) e para onde cada um vai depois dele.
// Quem atravessa só para a linha num aliado; "furados" são os monstros no caminho.
export function preverCaminho(b, id, ang, forca, limite = 300) {
  const c = clonar(b), pts = [], furados = [];
  if (!lancar(c, id, ang, forca)) return { pts, furados, alvo: 0 };
  const d = c.discos.find(x => x.id === id);
  for (let i = 0; i < limite; i++) {
    mover(d);
    if (!andando(d)) break;
    pts.push([d.x, d.y]);
    const alvo = c.discos.find(x => x !== d && x.vivo && !furados.includes(x.id) && longe(x, d) < x.r + d.r);
    if (alvo && d.efeito === 'atravessa' && alvo.time !== d.time && rapidez(d) > 110) { furados.push(alvo.id); if (!d.especial) { d.vx *= .93; d.vy *= .93; } }
    else if (alvo) {
      chocar(d, alvo, massa(d), alvo.m * (alvo.time === d.time ? 1 : 2));
      return { pts, furados, alvo: alvo.id, volta: [d.vx, d.vy], empurra: [alvo.vx, alvo.vy] };
    }
    for (const o of c.obs) {
      if (!o.vivo || longe(d, o) >= d.r + o.r) continue;
      if (o.tipo === 'barril') return { pts, furados, alvo: 0 };
      quicarFixo(d, o, o.tipo === 'mola' ? 1.45 : .97);
    }
    quicarParede(d, c.arena);
  }
  return { pts, furados, alvo: 0 };
}
