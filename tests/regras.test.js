import test from 'node:test';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { FASES, ARENAS, HEROIS, INIMIGOS, POSICOES } from '../js/dados.js';
import { alcanca, criarBatalha, armar, lancar, passo, disponiveis, preverCaminho, clonar, HEROI, MONSTRO, ZONA, posicionar, trocar, arrumar, iniciar } from '../js/batalha.js';
import { escolher } from '../js/ia.js';
import * as P from '../js/progresso.js';
import * as D from '../js/desafios.js';
import * as M from '../js/metas.js';
import * as T from '../js/tesouro.js';
import * as S from '../js/semana.js';

const CIMA = -Math.PI / 2;
const dentro = (pol, x, y) => {
  let r = false;
  for (let i = 0, j = pol.length - 2; i < pol.length; j = i, i += 2) {
    const ax = pol[i], ay = pol[i + 1], bx = pol[j], by = pol[j + 1];
    if (ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax) r = !r;
  }
  return r;
};
const borda = (pol, x, y) => {
  let m = 1e9;
  for (let i = 0; i < pol.length; i += 2) {
    const j = (i + 2) % pol.length, ex = pol[j] - pol[i], ey = pol[j + 1] - pol[i + 1];
    const t = Math.max(0, Math.min(1, ((x - pol[i]) * ex + (y - pol[i + 1]) * ey) / (ex * ex + ey * ey)));
    m = Math.min(m, Math.hypot(x - pol[i] - ex * t, y - pol[i + 1] - ey * t));
  }
  return m;
};
const rodar = b => { let n = 0; while (b.fase === 'movendo' && n++ < 5000) passo(b); assert.notEqual(b.fase, 'movendo', 'os discos precisam parar'); };
// campo limpo com heróis e monstros nas posições dadas
const cena = (herois, monstros, obs = []) => {
  const b = criarBatalha({ arena: 'patio', nivel: 1, ini: monstros, obs }, herois.map(h => h[0]));
  herois.forEach((h, i) => { b.discos[i].x = h[1]; b.discos[i].y = h[2]; });
  return b;
};
const INICIAL = ['guerreiro', 'curandeira', 'arqueira', 'guardia'];

test('fases: tudo cabe dentro da arena e nada nasce sobreposto', () => {
  FASES.forEach(f => {
    const pol = ARENAS[f.arena];
    const c = [...f.ini.map(([t, x, y]) => ({ t, x, y, r: INIMIGOS[t].r })), ...f.obs.map(([t, x, y, r]) => ({ t, x, y, r })),
      ...POSICOES.map(([x, y]) => ({ t: 'herói', x, y, r: 33 }))];
    c.forEach((a, i) => {
      assert.ok(dentro(pol, a.x, a.y) && borda(pol, a.x, a.y) >= a.r, `${f.nome}: ${a.t} fora (${a.x},${a.y})`);
      c.slice(i + 1).forEach(b => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= a.r + b.r, `${f.nome}: ${a.t} sobre ${b.t}`));
    });
    if (f.libera) assert.ok(HEROIS[f.libera]);
  });
});
test('toda fase e todo desafio têm passagem: os heróis alcançam cada monstro', () => {
  const ok = f => alcanca(ARENAS[f.arena], f.obs, POSICOES[2], f.ini.map(([t, x, y]) => [x, y, INIMIGOS[t].r]));
  for (const f of FASES) assert.ok(ok(f), `${f.nome}: obstáculos fecham a passagem`);
  assert.equal(ok({ arena: 'recife', obs: [['pilar',110,335,22],['pilar',290,335,22],['mola',200,330,20]], ini: [['kraken',200,110]] }), false, 'a barreira antiga da fase 30');
  const p = P.novo(); p.fase = 30;
  for (let dia = 1; dia <= 120; dia++) for (const d of D.gerar(D.novoDia(p, `2027-05-${dia}`))) assert.ok(ok(d.fase), `${d.nome} de ${dia}/5: sem passagem`);
});
test('discos nunca saem da arena nem ficam rodando para sempre', () => {
  let s = 3; const r = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (const f of FASES) for (let k = 0; k < 25; k++) {
    const b = criarBatalha(f, ['guardia', 'ladino', 'arqueira', 'mago']);
    for (let j = 0; j < 8 && !b.fim; j++) {
      const d = disponiveis(b);
      lancar(b, d[Math.floor(r() * d.length)].id, r() * 6.283, 1); rodar(b);
      for (const x of b.discos) if (x.vivo) assert.ok(dentro(b.arena, x.x, x.y), `${f.nome}: ${x.tipo} saiu (${x.x},${x.y})`);
    }
  }
});
test('guerreiro tira mais vida que os outros na mesma batida', () => {
  const tira = h => {
    const b = cena([[h, 200, 400]], [['orc', 200, 200]]), g = b.discos[1];
    lancar(b, 1, CIMA, 1); while (g.hp === g.hpMax) passo(b);
    return g.hpMax - g.hp;
  };
  for (const h of ['curandeira', 'guardia', 'mago', 'ladino']) assert.ok(tira('guerreiro') > tira(h), h);
});
test('curandeira cura o aliado tocado e a si mesma', () => {
  const b = cena([['curandeira', 200, 500], ['guerreiro', 200, 400]], [['gosma', 60, 60]]);
  b.discos[0].hp = 30; b.discos[1].hp = 30;
  lancar(b, 1, CIMA, .4); rodar(b);
  assert.equal(b.discos[1].hp, 52); assert.equal(b.discos[0].hp, 40);
});
test('efeito vale também na carambola: guerreiro empurra a arqueira e ela atira', () => {
  const b = cena([['guerreiro', 200, 500], ['arqueira', 200, 420]], [['golem', 200, 280]]);
  lancar(b, 1, CIMA, .7); rodar(b);
  assert.ok(b.ev.some(e => e.t === 'flecha'));
});
test('arqueira atira flecha no tocado e no mais próximo', () => {
  const b = cena([['arqueira', 200, 400]], [['golem', 200, 250], ['gosma', 340, 100]]);
  lancar(b, 1, CIMA, .5); rodar(b);
  assert.equal(b.ev.filter(e => e.t === 'flecha').length, 2);
  assert.ok(b.discos[2].hp <= 34 - 12);
});
test('mago explode em volta; barril também explode', () => {
  const b = cena([['mago', 200, 400]], [['golem', 200, 250], ['gosma', 260, 230]]);
  lancar(b, 1, CIMA, .6); rodar(b); assert.ok(b.discos[2].hp < 34);
  const c = cena([['mago', 200, 400]], [['golem', 250, 200]], [['barril', 200, 250, 17]]);
  lancar(c, 1, CIMA, .6); rodar(c); assert.ok(c.discos[1].hp < 85); assert.equal(c.obs[0].vivo, false);
});
test('gelo tira a vez; sozinho, o time congelado passa', () => {
  const b = cena([['gelida', 200, 400]], [['orc', 200, 250]]);
  lancar(b, 1, CIMA, .5); rodar(b);
  assert.ok(b.ev.some(e => e.t === 'perdeu')); assert.equal(b.vez, HEROI); assert.equal(b.discos[1].gelo, 0);
});
test('ladino atravessa dois inimigos em linha', () => {
  const b = cena([['ladino', 200, 450]], [['orc', 200, 300], ['orc', 200, 200]]);
  lancar(b, 1, CIMA, 1); rodar(b);
  assert.ok(b.discos[1].hp < 82 && b.discos[2].hp < 82);
});
test('barda deixa o aliado furioso e guardiã dá escudo', () => {
  const b = cena([['barda', 200, 500], ['guerreiro', 200, 420]], [['gosma', 60, 60]]);
  lancar(b, 1, CIMA, .3); rodar(b); assert.equal(b.discos[1].furia, 1.7);
  const c = cena([['guardia', 200, 500], ['guerreiro', 200, 420]], [['gosma', 60, 60]]);
  lancar(c, 1, CIMA, .3); rodar(c); assert.equal(c.discos[1].escudo, 16);
});
test('esqueleto levanta uma vez e Rei Gosma se divide', () => {
  const b = cena([['guerreiro', 200, 400]], [['esqueleto', 200, 250], ['golem', 60, 60]]);
  b.discos[1].hp = 1; lancar(b, 1, CIMA, .5);
  while (b.discos[1].hp === 1) passo(b);
  assert.ok(b.discos[1].vivo && b.ev.some(e => e.t === 'levanta'));
  const c = cena([['guerreiro', 200, 400]], [['reigosma', 200, 200]]);
  c.discos[1].hp = 85; lancar(c, 1, CIMA, 1); rodar(c);
  assert.equal(c.discos.filter(d => d.tipo === 'gosma').length, 2);
});
test('cada herói joga uma vez antes de repetir, e a vez alterna', () => {
  const b = criarBatalha(FASES[0], INICIAL), ids = [];
  b.discos.forEach(d => { d.hp = d.hpMax = 9999; });
  for (let i = 0; i < 9; i++) { const d = disponiveis(b)[0]; if (b.vez === HEROI) ids.push(d.id); lancar(b, d.id, 1, .2); rodar(b); }
  assert.deepEqual(ids, [1, 2, 3, 4, 1]);
  assert.equal(lancar(b, 1, 0, 1), false); // vez dos monstros
});
test('a mira prevista bate com o lançamento real', () => {
  const b = criarBatalha(FASES[2], INICIAL), p = preverCaminho(b, 3, -1.2, 1), c = clonar(b);
  lancar(c, 3, -1.2, 1); for (let i = 0; i < p.pts.length - 1; i++) passo(c);
  const d = c.discos[2], u = p.pts.at(-2);
  assert.ok(Math.hypot(d.x - u[0], d.y - u[1]) < 8);
});
test('especial: só arma com a barra cheia, gasta ao lançar e cada herói tem o seu', () => {
  const b = cena([['curandeira', 200, 500], ['guerreiro', 60, 400]], [['golem', 200, 200], ['orc', 320, 80]]);
  assert.equal(armar(b), false);
  b.energia = 100; b.discos[1].hp = 20; assert.ok(armar(b));
  lancar(b, 1, Math.PI / 2, .1); assert.equal(b.energia, 0); assert.ok(b.discos[1].hp > 20); rodar(b);
  assert.equal(b.discos[0].especial, false);
  const dano = (h, esp) => {
    const c = cena([[h, 200, 400]], [['golem', 200, 200], ['orc', 320, 80], ['orc', 80, 80]]);
    c.discos.forEach(d => { if (d.time) d.hp = d.hpMax = 999; });
    if (esp) { c.energia = 100; armar(c); }
    lancar(c, 1, CIMA, .7); rodar(c);
    return { tirou: c.discos.reduce((s, d) => s + (d.time ? 999 - d.hp : 0), 0), gelou: c.ev.filter(e => e.t === 'gelo').length };
  };
  for (const h of ['guerreiro', 'arqueira', 'ladino']) assert.ok(dano(h, true).tirou > dano(h, false).tirou * 1.5, h);
  assert.equal(dano('gelida', false).gelou, 1); assert.equal(dano('gelida', true).gelou, 3);
  for (const h in HEROIS) assert.ok(HEROIS[h].especial.nome);
});
test('a barra enche com golpes e não passa de 100', () => {
  const b = cena([['guerreiro', 200, 400]], [['golem', 200, 250]]);
  lancar(b, 1, CIMA, .6); rodar(b); assert.ok(b.energia > 0 && b.energia < 100);
});
test('mira: mostra o rumo depois do choque, e a do ladino atravessa', () => {
  const b = cena([['guerreiro', 200, 450]], [['orc', 200, 250]]), m = preverCaminho(b, 1, CIMA, 1);
  assert.ok(m.alvo === 2 && m.volta[1] > 0 && m.empurra[1] < 0);
  const l = cena([['ladino', 200, 450]], [['orc', 200, 300], ['orc', 200, 200]]);
  assert.deepEqual(preverCaminho(l, 1, CIMA, 1).furados, [2, 3]);
});
test('boneco de neve congela herói, que perde a vez; cristal quebra na primeira batida', () => {
  const b = cena([['guerreiro', 200, 400], ['arqueira', 340, 540]], [['boneco', 200, 200]]);
  lancar(b, 2, 0, .1); rodar(b); assert.equal(b.vez, MONSTRO);
  lancar(b, 3, -CIMA, .8); rodar(b);
  assert.equal(b.vez, HEROI); assert.equal(b.discos[0].gelo, 1); assert.ok(!disponiveis(b).includes(b.discos[0]));
  lancar(b, 2, 0, .1); rodar(b); assert.equal(b.discos[0].gelo, 0);
  const c = cena([['guerreiro', 200, 450]], [['golem', 60, 60]], [['cristal', 200, 250, 22]]);
  lancar(c, 1, CIMA, 1); rodar(c); assert.equal(c.obs[0].vivo, false); assert.equal(c.ev.filter(e => e.t === 'cristal').length, 1);
});
test('quem já tinha vencido as 15 fases abre a 16 sem perder nada', () => {
  const p = P.validar({ ...P.novo(), fase: 15, estrelas: Array(15).fill(3), ouro: 50 });
  assert.equal(p.fase, 15); assert.equal(p.estrelas.length, FASES.length); assert.equal(p.estrelas[14], 3); assert.equal(p.estrelas[15], 0);
});
test('arrumação: só na faixa de baixo, sem encostar, troca de lugar e repete a última', () => {
  const b = criarBatalha(FASES[15], INICIAL), [a, o] = b.discos;
  assert.equal(posicionar(b, 1, 60, 560), false); // ainda não é hora de arrumar
  b.fase = 'posicionar';
  assert.ok(posicionar(b, 1, 70, 560)); assert.deepEqual([a.x, a.y], [70, 560]);
  posicionar(b, 1, 70, 200); assert.ok(a.y - a.r >= ZONA, 'não sobe para o lado dos monstros');
  posicionar(b, 1, o.x, o.y); assert.ok(Math.hypot(a.x - o.x, a.y - o.y) >= a.r + o.r, 'não fica em cima de outro');
  const x = a.x, y = a.y, ox = o.x, oy = o.y; assert.ok(trocar(b, a, o, x, y)); assert.deepEqual([a.x, a.y, o.x, o.y], [ox, oy, x, y]);
  const forma = b.discos.filter(d => !d.time).map(d => [d.x, d.y]), c = criarBatalha(FASES[16], INICIAL);
  c.fase = 'posicionar'; assert.ok(arrumar(c, forma)); assert.deepEqual(c.discos.filter(d => !d.time).map(d => [d.x, d.y]), forma);
  assert.equal(arrumar(c, [[200, 100], [1, 1], [2, 2], [3, 3]]), false); assert.deepEqual(c.discos[0].x, forma[0][0]);
  assert.equal(lancar(c, 1, CIMA, 1), false); assert.ok(iniciar(c)); assert.ok(lancar(c, 1, CIMA, 1));
  assert.deepEqual(P.validar({ ...P.novo(), formacao: forma }).formacao, forma.map(q => q.map(Math.round)));
});
test('desafios do dia: iguais no mesmo dia, mudam no outro, tudo cabe na arena e o prêmio sai uma vez', () => {
  const p = P.novo(); p.fase = 40; p.niveis.mago = 3; p.niveis.barda = 2;
  const a = D.gerar(D.novoDia(p, '2026-12-18')), b = D.gerar(D.novoDia(p, '2026-12-18'));
  assert.deepEqual(a, b); assert.notDeepEqual(a, D.gerar(D.novoDia(p, '2026-12-19')));
  assert.deepEqual(a.map(d => d.dificuldade), ['Fácil', 'Médio', 'Difícil']); assert.ok(a[1].equipe.every(h => p.niveis[h]) && !a[0].equipe);
  assert.ok(a[0].premio < a[1].premio && a[1].premio < a[2].premio);
  for (let dia = 1; dia <= 200; dia++) for (const base of [1, 5, 12]) {
    const q = { ...p, equipe: ['guerreiro', 'curandeira', 'arqueira', 'guardia'], niveis: { ...p.niveis, guerreiro: base, curandeira: base, arqueira: base, guardia: base } };
    for (const d of D.gerar(D.novoDia(q, new Date(Date.UTC(2027, 0, dia)).toISOString().slice(0, 10)))) {
      const pol = ARENAS[d.fase.arena], c = [...d.fase.ini.map(([t, x, y]) => ({ t, x, y, r: INIMIGOS[t].r })), ...d.fase.obs.map(([t, x, y, r]) => ({ t, x, y, r })), ...POSICOES.map(([x, y]) => ({ t: 'herói', x, y, r: 33 }))];
      assert.equal(d.fase.ini.length, D.REGRAS[d.fase.regra.tipo].quantos[d.k] + (d.fase.regra.chefe ? 1 : 0), `${d.nome}: monstros demais para a arena ${d.fase.arena}`);
      assert.equal(d.alvos.length, d.fase.regra.objetivo === 'marcas' ? 3 : 0, `${d.nome}: marcas na arena ${d.fase.arena}`); if (d.equipe) assert.equal(d.equipe.length, d.vagas);
      c.forEach((u, i) => { assert.ok(dentro(pol, u.x, u.y) && borda(pol, u.x, u.y) >= u.r, `${d.nome}: ${u.t} fora`); c.slice(i + 1).forEach(v => assert.ok(Math.hypot(u.x - v.x, u.y - v.y) >= u.r + v.r, `${d.nome}: ${u.t} sobre ${v.t}`)); });
    }
  }
  p.desafios = D.novoDia(p, '2026-12-18'); const o = p.ouro;
  assert.equal(D.premiar(p, a[2]), a[2].premio); assert.equal(D.premiar(p, a[2]), 0); assert.equal(p.ouro, o + a[2].premio);
  assert.equal(D.premiar(p, { ...a[0], dia: '2026-12-17' }), 0);
  assert.deepEqual(P.validar(JSON.parse(JSON.stringify(p))).desafios, p.desafios);
  assert.equal(P.validar({ ...p, desafios: { ...p.desafios, fixo: ['x', 'y', 'z', 'w'] } }).desafios, null);
  assert.equal(D.nivelDoTime(['guerreiro', 'mago'], { guerreiro: 4, mago: 3 }), 3.5);
});
test('Kraken solta águas-vivas ao chegar na metade da vida', () => {
  const c = cena([['guerreiro', 200, 420]], [['kraken', 200, 200]]);
  c.discos[1].hp = 125; lancar(c, 1, CIMA, 1); rodar(c);
  assert.equal(c.discos.filter(d => d.tipo === 'aguaviva').length, 2);
});
test('IA escolhe jogada válida', () => {
  const b = criarBatalha(FASES[14], INICIAL);
  lancar(b, 1, 1, .1); rodar(b); assert.equal(b.vez, MONSTRO);
  const j = escolher(b, { amostras: 12 }); assert.ok(lancar(b, j.id, j.ang, j.forca));
});
test('progresso: prêmio, treino, troca e dado salvo estragado', () => {
  const p = P.novo(), g = P.premiar(p, 2, 1);
  assert.equal(g.gemas, 3); assert.equal(p.gemas, 3); assert.equal(P.premiar(p, 2, 1).gemas, 1); p.gemas = 0; // 1ª vitória: 3 gemas; repetir: 1
  assert.equal(g.est, 2); assert.equal(g.liberou, 'mago'); assert.equal(p.fase, 3); assert.equal(P.premiar(p, 2, 1).liberou, '');
  const o = p.ouro; assert.ok(P.treinar(p, 'mago')); assert.equal(p.ouro, o - 60);
  P.escalar(p, 0, 'mago'); P.escalar(p, 1, 'mago');
  assert.deepEqual(p.equipe, ['curandeira', 'mago', 'arqueira', 'guardia']);
  assert.deepEqual(P.validar({ equipe: ['x', 'guerreiro'], ouro: 'abc', estrelas: 5 }), P.novo());
  assert.equal(P.validar(p).niveis.mago, 2);
});

test('metas: contam derrubadas na mesma jogada, com o especial e no barril; a IA não mexe na contagem', () => {
  const b = cena([['mago', 200, 400]], [['gosma', 200, 250], ['gosma', 250, 220], ['golem', 60, 60]]);
  b.discos[1].hp = b.discos[2].hp = 1; lancar(b, 1, CIMA, .6); rodar(b);
  assert.equal(b.marca.maisQuedas, 2); assert.equal(b.marca.especial, 0);
  const c = cena([['guerreiro', 200, 400]], [['gosma', 200, 250], ['golem', 60, 60]]);
  c.discos[1].hp = 1; c.energia = 100; armar(c); lancar(c, 1, CIMA, .6); rodar(c);
  assert.equal(c.marca.especial, 1);
  const e = cena([['guerreiro', 200, 400]], [['gosma', 250, 200], ['golem', 60, 60]], [['barril', 200, 250, 17]]);
  e.discos[1].hp = 1; lancar(e, 1, CIMA, .6); rodar(e);
  assert.equal(e.obs[0].vivo, false); assert.equal(e.marca.armadilha, 1); assert.equal(e.barril, false);
  const k = clonar(e); k.marca.quedas = 9; k.marca.armadilha = 5; assert.equal(e.marca.armadilha, 1); assert.notEqual(e.marca.quedas, 9);
});
test('metas: toda fase tem quatro possíveis e o ouro de cada uma sai uma vez só', () => {
  assert.equal(FASES.length, 50);
  FASES.forEach((f, i) => {
    const ms = M.metasDaFase(i), obs = new Set(f.obs.map(o => o[0]));
    assert.equal(ms.length, 4);
    assert.deepEqual(ms.map(m => m.tipo).filter((_, k) => k !== 2), ['combo', 'rodadas', 'alvos']);
    for (const m of ms) {
      assert.ok(m.texto.length > 10 && m.texto.length <= 52, m.texto);
      if (!m.final) assert.ok(m.curto, 'recado curto: ' + m.texto);
      if (m.tipo === 'combo') assert.ok(m.n >= 3 && m.n <= 8);
      if (m.tipo === 'rodadas') assert.ok(m.n >= 2 && m.n <= 20);
      if (m.tipo === 'vida') assert.ok(m.n >= 5 && m.n <= 100);
      if (m.tipo === 'duplo') assert.ok(f.ini.length >= 2);
      if (m.tipo === 'armadilha') assert.ok(obs.has('espinho') || obs.has('barril'), `fase ${i + 1} sem armadilha`);
    }
  });
  const tudo = fim => ({ fim, maiorCombo: 99, rodada: 1, marca: { maisQuedas: 9, especial: 9, armadilha: 9 }, discos: [{ time: HEROI, hp: 10, hpMax: 10 }], alvos: [{ pego: true }, { pego: true }] });
  for (const i of [0, 9, 29, 39]) {
    const tipos = M.metasDaFase(i).map(m => m.final);
    assert.deepEqual(M.conferir(tudo(''), i), tipos.map(f => !f), 'sem vitória, as metas do fim não contam');
    const p = P.novo(), r = M.premiarMetas(p, i, tudo('vitoria'));
    assert.equal(r.ouro, 4 * M.premioMeta(i)); assert.equal(p.ouro, r.ouro); assert.equal(p.metas[i], 15);
    assert.ok(r.lista.every(m => m.nova && m.feita));
    const de2 = M.premiarMetas(p, i, tudo('vitoria'));
    assert.equal(de2.ouro, 0); assert.ok(de2.lista.every(m => !m.nova && m.feita));
  }
  const p = P.novo(), meio = { ...tudo('vitoria'), maiorCombo: 0, alvos: [{ pego: true }, { pego: false }] };
  assert.equal(M.premiarMetas(p, 4, meio).ouro, 2 * M.premioMeta(4)); assert.equal(p.metas[4], 6);
  assert.equal(M.premiarMetas(p, 4, tudo('vitoria')).ouro, 2 * M.premioMeta(4)); // só as que faltavam
  assert.equal(M.premiarMetas(p, 4, { ...tudo('vitoria'), alvos: [] }).ouro, 0); // sem marcas no campo não conta
  assert.deepEqual(P.validar({ metas: [7, 19, -1, 'x', 2.7, 15] }).metas.slice(0, 7), [7, 15, 0, 0, 2, 15, 0]);
  assert.equal(P.validar({}).metas.length, 50);
  assert.equal(M.premioMeta(0), 30); assert.equal(M.premioMeta(29), 145);
});

test('marcas douradas: cabem no campo, longe de tudo; valem todas na mesma jogada, com herói ou monstro empurrado', () => {
  FASES.forEach((f, i) => {
    for (let s = 1; s <= 40; s++) {
      const a = M.alvosDaFase(i, s * 7919 + i);
      assert.equal(a.length, 3, `fase ${i + 1}`);
      assert.deepEqual(a, M.alvosDaFase(i, s * 7919 + i), 'mesma semente, mesmas marcas');
      for (const [x, y] of a) {
        assert.ok(dentro(ARENAS[f.arena], x, y) && borda(ARENAS[f.arena], x, y) >= 26 && y <= ZONA - 35);
        assert.ok(f.obs.every(([, ox, oy, or]) => Math.hypot(ox - x, oy - y) >= or + 34));
        assert.ok(f.ini.every(([t, mx, my]) => Math.hypot(mx - x, my - y) >= INIMIGOS[t].r + 30));
        assert.ok(alcanca(ARENAS[f.arena], f.obs, POSICOES[2], [[x, y, 4]]));
      }
    }
  });
  assert.notDeepEqual(M.alvosDaFase(5, 1), M.alvosDaFase(5, 2), 'outra partida, outras marcas');
  // herói passa pela marca na vez dele
  const b = cena([['guerreiro', 200, 450]], [['golem', 60, 60]]); b.alvos = [{ x: 200, y: 300, pego: false }, { x: 340, y: 560, pego: false }];
  lancar(b, 1, CIMA, .7); rodar(b); // pegou uma só: as duas voltam
  assert.ok(b.ev.some(e => e.t === 'alvo' && e.n === 1 && e.de === 2)); assert.ok(b.ev.some(e => e.t === 'alvosVoltam'));
  assert.ok(b.alvos.every(a => !a.pego));
  const j = cena([['guerreiro', 200, 500]], [['golem', 60, 60]]); j.alvos = [{ x: 200, y: 400, pego: false }, { x: 200, y: 280, pego: false }];
  lancar(j, 1, CIMA, .8); rodar(j); // as duas no mesmo caminho: ficam pegas
  assert.ok(j.alvos.every(a => a.pego)); assert.ok(!j.ev.some(e => e.t === 'alvosVoltam'));
  // monstro empurrado pelo herói também vale
  const c = cena([['guerreiro', 200, 450]], [['gosma', 200, 330], ['golem', 60, 60]]); c.alvos = [{ x: 200, y: 200, pego: false }];
  c.discos[1].hp = 999; lancar(c, 1, CIMA, 1); rodar(c);
  assert.equal(c.alvos[0].pego, true);
  // na vez dos monstros não conta, e a IA (que joga em cópias) não pega marca de verdade
  const m = cena([['guerreiro', 60, 560]], [['orc', 200, 150]]); m.alvos = [{ x: 200, y: 330, pego: false }]; m.vez = MONSTRO;
  lancar(m, 2, Math.PI / 2, .8); rodar(m);
  assert.equal(m.alvos[0].pego, false);
  const k = clonar(b); k.alvos[1].pego = true; assert.equal(b.alvos[1].pego, false);
  assert.equal(M.conferir(j, 0)[3], true); assert.equal(M.conferir(b, 0)[3], false);
});

test('tesouro: baú custa gemas, sempre dá peças conforme o nível dele, e peça igual sobe de nível', () => {
  let s = 3; const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const p = P.novo(); p.niveis.mago = 3;
  assert.equal(T.abrirBau(p, 0, rnd), null, 'sem gemas não abre');
  p.gemas = 30000;
  const raras = [0, 0, 0], tipos = {}, vistos = new Set();
  for (let k = 0; k < 3; k++) for (let n = 0; n < 300; n++) {
    const antes = { gemas: p.gemas, ouro: p.ouro, equip: JSON.parse(JSON.stringify(p.equip)) }, r = T.abrirBau(p, k, rnd), b = T.BAUS[k];
    assert.equal(p.gemas, antes.gemas - b.preco);
    assert.ok(r.ouro >= b.ouro[0] && r.ouro <= b.ouro[1]);
    assert.equal(r.pecas.length, b.itens, 'baú nunca vem só com ouro');
    let venda = 0;
    for (const x of r.pecas) {
      assert.ok(p.niveis[x.heroi], 'só herói que o jogador já tem'); vistos.add(x.heroi); tipos[x.tipo] = (tipos[x.tipo] || 0) + 1;
      if (k === 2) assert.ok(x.raridade >= 2, 'baú raro só dá peça rara ou épica');
      raras[k] += x.raridade >= 2; venda += x.venda;
      const agora = p.equip[x.heroi][x.vaga];
      assert.ok(agora.r >= x.raridade && agora.n >= 1 && agora.n <= T.NIVEL_PECA);
    }
    assert.equal(p.ouro, antes.ouro + r.ouro + venda);
    for (const h in antes.equip) for (const v in antes.equip[h]) { // nunca piora
      const a = antes.equip[h][v], d = p.equip[h][v]; assert.ok(d.r > a.r || d.r === a.r && d.n >= a.n, `${h} ${v} piorou`);
    }
  }
  assert.ok(raras[0] / 300 < raras[1] / 600 && raras[1] / 600 < raras[2] / 900 + 1e-9, `raras: ${raras}`);
  assert.ok(tipos.nova && tipos.subiu && tipos.ouro, JSON.stringify(tipos));
  assert.deepEqual([...vistos].sort(), Object.keys(p.niveis).sort());
  assert.equal(T.nomeRaridade('Espada', 2), 'rara'); assert.equal(T.nomeRaridade('Arco', 2), 'raro'); assert.equal(T.nomeRaridade('Adagas', 3), 'épicas'); assert.equal(T.nomeRaridade('Armadura', 3), 'épica');
  // gema: chefe solta 5; os outros, às vezes 1
  assert.equal(T.gemasDoMonstro(true), 5); assert.equal(T.gemasDoMonstro(false, () => .1), 1); assert.equal(T.gemasDoMonstro(false, () => .9), 0);
});
test('tesouro: peça igual sobe de nível até 5, pior ou no máximo vira ouro; loja compra e melhora com ouro', () => {
  const p = P.novo();
  assert.deepEqual(T.receber(p, 'guerreiro', 'arma', 1), { heroi: 'guerreiro', vaga: 'arma', raridade: 1, tipo: 'nova', nivel: 1, venda: 0 });
  for (let n = 2; n <= 5; n++) assert.equal(T.receber(p, 'guerreiro', 'arma', 1).nivel, n);
  const r = T.receber(p, 'guerreiro', 'arma', 1); assert.equal(r.tipo, 'ouro'); assert.ok(r.maximo); assert.equal(p.ouro, T.RARIDADES[0].venda);
  assert.equal(T.receber(p, 'guerreiro', 'arma', 2).tipo, 'nova'); assert.deepEqual(p.equip.guerreiro.arma, { r: 2, n: 1 });
  assert.equal(T.receber(p, 'guerreiro', 'arma', 1).tipo, 'ouro', 'pior vira ouro');
  assert.ok(Math.abs(T.valor('arma', { r: 1, n: 5 }) - .16) < 1e-9 && Math.abs(T.valor('amuleto', { r: 2, n: 1 }) - .24) < 1e-9);
  p.ouro = 0; assert.equal(T.comprar(p, 'curandeira', 'escudo'), null, 'sem ouro não compra');
  p.ouro = 1000; assert.equal(T.comprar(p, 'curandeira', 'escudo').tipo, 'nova'); assert.equal(p.ouro, 1000 - T.RARIDADES[0].compra);
  assert.equal(T.comprar(p, 'curandeira', 'escudo'), null, 'vaga ocupada: melhora em vez de comprar');
  assert.equal(T.comprar(p, 'mago', 'arma'), null, 'herói que ainda não chegou');
  const o = p.ouro; assert.equal(T.melhorar(p, 'curandeira', 'escudo').nivel, 2); assert.equal(p.ouro, o - T.precoMelhora({ r: 1, n: 1 }));
  p.equip.curandeira.escudo.n = 5; p.ouro = 1e6; assert.equal(T.melhorar(p, 'curandeira', 'escudo'), null, 'nível máximo');
});
test('equipamento dá mais ataque, vida e carga do especial na batalha, e o save estragado é limpo', () => {
  const p = P.novo(); p.equip.guerreiro = { arma: { r: 3, n: 1 }, escudo: { r: 1, n: 1 }, amuleto: { r: 1, n: 3 } };
  const sem = criarBatalha(FASES[0], INICIAL), com = criarBatalha(FASES[0], INICIAL, {}, [], T.bonus(p));
  assert.equal(com.discos[0].atq, Math.round(sem.discos[0].atq * 1.25)); assert.equal(com.discos[0].hpMax, Math.round(sem.discos[0].hpMax * 1.08));
  assert.ok(Math.abs(com.discos[0].carga - .18) < 1e-9 && sem.discos[0].carga === 0);
  assert.equal(com.discos[1].atq, sem.discos[1].atq, 'quem não tem equipamento fica igual');
  const v = P.validar({ gemas: -5, equip: { guerreiro: { arma: 9, escudo: 'x' }, inventado: { arma: 2 }, mago: null, arqueira: { arma: 0, escudo: 0 }, ladino: { amuleto: { r: 2, n: 99 } } } });
  assert.equal(v.gemas, 0); assert.deepEqual(v.equip, { guerreiro: { arma: { r: 3, n: 1 } }, ladino: { amuleto: { r: 2, n: 5 } } }, 'o save antigo vira nível 1');
  assert.equal(P.validar({ gemas: 42 }).gemas, 42); assert.deepEqual(P.novo().equip, {});
});

test('discos: cada personagem tem imagem PNG quadrada, com transparência e leve', () => {
  for (const [pasta, lista] of [['herois', HEROIS], ['monstros', INIMIGOS]]) for (const tipo in lista) {
    const f = fs.readFileSync(new URL(`../discos/${pasta}/${tipo}.png`, import.meta.url));
    assert.equal(f.toString('latin1', 1, 4), 'PNG', `${tipo}: não é PNG`);
    const w = f.readUInt32BE(16), h = f.readUInt32BE(20);
    assert.ok(w === h && w >= 256 && w <= 1024, `${tipo}: ${w}×${h}`);
    assert.ok([4, 6].includes(f[25]) || f.includes('tRNS'), `${tipo}: sem fundo transparente`);
    assert.ok(f.length < 1.5e6, `${tipo}: arquivo pesado demais para o celular`);
  }
});

test('presente diário: cresce a cada dia seguido, volta ao começo se pular e sai uma vez por dia', () => {
  const dia = n => new Date(Date.UTC(2026, 11, 28 + n)).toISOString().slice(0, 10); // atravessa o fim do ano
  const p = P.novo(), saidas = [];
  for (let n = 0; n < 15; n++) {
    const antes = { ouro: p.ouro, gemas: p.gemas }, s = S.situacao(p, dia(n)), g = S.receber(p, dia(n));
    assert.deepEqual([s.pode, s.seguidos, s.k, s.perdeu], [true, n + 1, n % 7, false]);
    assert.ok(p.ouro >= antes.ouro + g.ouro); assert.equal(p.gemas, antes.gemas + g.gemas, 'baú de presente não gasta gemas');
    assert.equal(!!g.saiu, g.bau >= 0); if (g.saiu) assert.ok(p.ouro >= antes.ouro + g.ouro + T.BAUS[g.bau].ouro[0]);
    assert.equal(S.receber(p, dia(n)), null, 'uma vez por dia'); assert.equal(S.situacao(p, dia(n)).pode, false);
    saidas.push(g);
  }
  for (let k = 1; k < 7; k++) assert.ok(saidas[k].ouro > saidas[k - 1].ouro);
  assert.equal(saidas[6].bau, 2); assert.equal(saidas[7].k, 0);
  // pulou um dia
  const s = S.situacao(p, dia(16)); assert.deepEqual([s.pode, s.seguidos, s.k, s.perdeu], [true, 1, 0, true]);
  // relógio um dia para trás espera; data absurda no futuro não prende o jogador
  assert.equal(S.situacao(p, dia(13)).pode, false); assert.equal(S.situacao(p, dia(-40)).pode, true);
  // horário de verão e virada de mês contam como um dia só
  assert.equal(S.situacao({ fase: 0, semana: { ultimo: '2028-02-28', seguidos: 3 } }, '2028-02-29').seguidos, 4);
  assert.equal(S.situacao({ fase: 0, semana: { ultimo: '2028-02-29', seguidos: 3 } }, '2028-03-01').seguidos, 4);
  // o ouro acompanha a trilha e o registro sobrevive ao salvar; estragado, recomeça
  assert.equal(S.presente({ fase: 0 }, 0).ouro, 60); assert.equal(S.presente({ fase: 40 }, 0).ouro, 300);
  assert.deepEqual(P.validar(JSON.parse(JSON.stringify(p))).semana, p.semana);
  for (const ruim of [5, {}, { ultimo: 'ontem', seguidos: 2 }, { ultimo: '2026-99-99', seguidos: 2 }]) assert.equal(P.validar({ semana: ruim }).semana, null);
});
test('cacto espeta quem bate nele e o raio salta entre os heróis (no chefe, por todos)', () => {
  const c = cena([['guerreiro', 200, 400]], [['cacto', 200, 250]]); lancar(c, 1, CIMA, 1); rodar(c);
  assert.ok(c.discos[0].hp < c.discos[0].hpMax && c.discos[1].hp < c.discos[1].hpMax);
  for (const [tipo, feridos] of [['nuvem', 2], ['tita', 4]]) {
    const b = cena([['guerreiro', 200, 420], ['curandeira', 60, 560], ['arqueira', 340, 560], ['mago', 200, 570]], [[tipo, 200, 250]]);
    b.vez = MONSTRO; lancar(b, 5, -CIMA, .7);
    for (let i = 0; i < 400 && !b.ev.some(e => e.t === 'raio'); i++) passo(b);
    assert.equal(b.ev.filter(e => e.t === 'raio').length, feridos - 1);
    assert.equal(b.discos.filter(d => d.time === HEROI && d.hp < d.hpMax).length, feridos, tipo);
  }
});
test('quem parou na fase 30 continua na 31 com tudo o que tinha', () => {
  const v = P.validar({ ...P.novo(), fase: 30, estrelas: Array(30).fill(3), metas: Array(30).fill(15), ouro: 500 });
  assert.equal(v.fase, 30); assert.equal(v.estrelas.length, 50); assert.deepEqual([v.estrelas[29], v.estrelas[30], v.metas[29], v.metas[30]], [3, 0, 15, 0]);
});

test('desafios: três regras diferentes por dia, nenhuma repetida do dia anterior, e lugares variados', () => {
  const dias = Array.from({ length: 400 }, (_, n) => new Date(Date.UTC(2026, 11, 15 + n)).toISOString().slice(0, 10));
  let ontem = []; const p = P.novo(); p.fase = 40;
  dias.forEach((dia, n) => {
    const r = D.regrasDoDia(dia);
    assert.equal(new Set(r).size, 3); assert.ok(r.every(x => D.REGRAS[x] && !ontem.includes(x)), `${dia}: ${r} depois de ${ontem}`);
    ontem = r;
    const ds = D.gerar(D.novoDia(p, dia)); assert.equal(new Set(ds.map(d => d.nome)).size, 3); assert.equal(new Set(ds.map(d => d.lugar)).size, 3); assert.equal(new Set(ds.map(d => d.fase.arena)).size, 3);
    assert.ok(ds.every(d => d.regra.length > 20 && d.regra.length < 95 && !/undefined|NaN/.test(d.regra)));
  });
});
test('regras dos desafios: prazo, protegido, ondas, objetivo e barra rápida', () => {
  const luta = (regra, equipe, ini, alvos = []) => criarBatalha({ arena: 'patio', nivel: 1, ini, obs: [], regra }, equipe, {}, alvos);
  const jogar = (b, id, ang = CIMA, f = .1) => { lancar(b, id, ang, f); rodar(b); };
  // prazo: a rodada seguinte ao limite é derrota
  let b = luta({ rodadas: 1 }, ['guerreiro'], [['golem', 200, 80]]); jogar(b, 1); assert.equal(b.fim, ''); jogar(b, 2, CIMA); assert.equal(b.fim, 'derrota');
  // protegido: caiu, perdeu, mesmo com os outros de pé
  b = luta({ guarda: true }, INICIAL, [['golem', 200, 80]]); b.discos[0].vivo = false; b.discos[0].hp = 0; jogar(b, 2); assert.equal(b.fim, 'derrota');
  b = luta({ guarda: true }, INICIAL, [['golem', 200, 80]]); b.discos[1].vivo = false; b.discos[1].hp = 0; jogar(b, 1); assert.equal(b.fim, '');
  // ondas: a segunda turma chega dentro do campo e só depois dela vem a vitória
  b = luta({ ondas: 2 }, ['guerreiro'], [['gosma', 115, 200], ['gosma', 300, 100]]); b.discos[1].hp = 1; b.discos[2].vivo = false; b.discos[2].hp = 0;
  jogar(b, 1, CIMA, 1); assert.equal(b.fim, ''); assert.equal(b.onda, 2);
  const novos = b.discos.filter(d => d.time === MONSTRO && d.vivo); assert.equal(novos.length, 2);
  for (const d of novos) { assert.ok(dentro(b.arena, d.x, d.y)); for (const o of b.discos) if (o !== d && o.vivo) assert.ok(Math.hypot(o.x - d.x, o.y - d.y) >= o.r + d.r - 2); }
  for (const d of novos) { d.hp = 0; d.vivo = false; } b.vez = HEROI; b.fase = 'mirar'; jogar(b, 1); assert.equal(b.fim, 'vitoria');
  // objetivo: as marcas ou o combo dão a vitória com monstros de pé; derrubar todos só chama mais
  b = luta({ objetivo: 'marcas' }, ['guerreiro'], [['golem', 300, 80]], [[115, 400], [115, 330]]); jogar(b, 1, CIMA, 1); assert.equal(b.fim, 'vitoria');
  b = luta({ objetivo: 'combo', n: 3 }, ['guerreiro'], [['golem', 300, 80]]); b.maiorCombo = 3; jogar(b, 1); assert.equal(b.fim, 'vitoria');
  b = luta({ objetivo: 'combo', n: 3 }, ['guerreiro'], [['gosma', 115, 200]]); b.discos[1].hp = 1; jogar(b, 1, CIMA, 1); assert.equal(b.fim, ''); assert.equal(b.onda, 2);
  // a IA pensa numa cópia: nada disso mexe na luta de verdade
  const antes = JSON.stringify([b.onda, b.discos.length, b.fim]); escolher(b, { amostras: 10 }); assert.equal(JSON.stringify([b.onda, b.discos.length, b.fim]), antes);
  const cheia = r => { const c = luta(r, ['guerreiro'], [['golem', 115, 300]]); jogar(c, 1, CIMA, 1); return c.energia; };
  assert.ok(cheia({ energia: 3 }) >= 2 * cheia(null));
});
