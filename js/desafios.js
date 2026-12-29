// Desafios do dia: três lutas sorteadas pela data, cada uma com a sua regra, e prêmio maior que o das fases da trilha.
// O registro do dia fica no progresso, para os desafios não mudarem enquanto o jogador avança.
import { HEROIS, INIMIGOS, ARENAS, REGIOES, FASES, POSICOES } from './dados.js';
import { cabe, alcanca, sortearAlvos } from './batalha.js';

export const DIFICULDADE = ['Fácil', 'Médio', 'Difícil'];
const POVO = [['gosma', 'goblin', 'aranha'], ['esqueleto', 'morcego', 'xama'], ['diabrete', 'golem', 'orc'],
  ['lobo', 'boneco', 'xama'], ['cavaleiro', 'besteiro', 'orc'], ['caranguejo', 'aguaviva', 'baiacu'],
  ['escorpiao', 'mumia', 'cacto'], ['nuvem', 'harpia', 'gargula'], ['sapo', 'cogumelo', 'jacare'], ['toupeira', 'cristalino', 'robo']];
const CHEFE = ['reigosma', 'rainha', 'dragao', 'yeti', 'reisombrio', 'kraken', 'farao', 'tita', 'bruxa', 'colosso'];
const OBS = ['pilar', 'mola', 'espinho', 'barril', 'cristal'];

export const hoje = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
// média dos níveis, com uma casa decimal
export const nivelDoTime = (equipe, niveis) => equipe.length ? Math.round(equipe.reduce((s, h) => s + (niveis[h] || 1), 0) / equipe.length * 10) / 10 : 0;
// nível dos monstros para um time desse nível: segue a curva das fases da trilha
export const nivelMonstro = exigido => Math.max(1, 1.2 + 1.47 * (exigido - 1));
const faseParecida = exigido => Math.max(0, Math.min(FASES.length - 1, Math.round((exigido - 1) / .32)));

const semente = txt => { let h = 2166136261; for (const ch of txt) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; return h; };
const sorteio = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;

export function novoDia(p, dia) {
  const r = sorteio(semente(dia + ':time')), herois = Object.keys(p.niveis).sort();
  for (let i = herois.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [herois[i], herois[j]] = [herois[j], herois[i]]; }
  return { dia, base: Math.max(1, Math.round(nivelDoTime(p.equipe, p.niveis))), ate: Math.min(REGIOES.length - 1, Math.floor(p.fase / 5)), fixo: herois.slice(0, 4), feitos: [] };
}

// Põe cada peça num ponto livre da faixa pedida; desiste dela se não couber.
function espalhar(r, pol, pecas, faixa, ocupados) {
  const ok = [];
  for (const q of pecas) {
    for (let t = 0; t < 400; t++) {
      const x = t === 0 && q.centro ? 200 : 40 + r() * 320, y = t === 0 && q.centro ? faixa[0] + 50 : faixa[0] + r() * (faixa[1] - faixa[0]);
      if (!cabe(pol, x, y, q.r + 6) || ocupados.some(o => Math.hypot(o.x - x, o.y - y) < o.r + q.r + 10)) continue;
      const o = { ...q, x: Math.round(x), y: Math.round(y) }; ocupados.push(o); ok.push(o); break;
    }
  }
  return ok;
}

// ---------- regras: cada desafio do dia tem a sua ----------
// forca: ajuste no nível dos monstros · quantos: monstros em Fácil, Médio e Difícil (medido em ferramentas/balanco-desafios.js)
export const REGRAS = {
  relogio: { nome: 'Contra o Relógio', forca: .7, quantos: [3, 3, 4], monta: k => ({ rodadas: [6, 7, 7][k] }), texto: r => `Derrube todos em até ${r.rodadas} rodadas.` },
  guarda: { nome: 'Guarda-Costas', forca: .72, quantos: [3, 4, 4], monta: () => ({ guarda: true }), texto: (r, nome) => `Vença sem deixar ${nome || 'o herói número 1'} cair.` },
  estrelas: { nome: 'Caça às Estrelas', forca: .8, quantos: [2, 3, 3], monta: () => ({ objetivo: 'marcas' }), texto: () => 'Pegue as 3 marcas douradas numa jogada só. Os monstros não param de chegar!' },
  combo: { nome: 'Mestre do Combo', forca: .62, quantos: [3, 4, 4], monta: k => ({ objetivo: 'combo', n: [4, 5, 5][k] }), texto: r => `Faça um combo de ${r.n} golpes numa jogada. Os monstros não param de chegar!` },
  ondas: { nome: 'Duas Ondas', forca: .55, quantos: [2, 3, 3], monta: () => ({ ondas: 2 }), texto: () => 'Quando a primeira turma cai, chega outra igual. Vença as duas.' },
  trio: { nome: 'Só Três', forca: .75, quantos: [3, 3, 4], monta: () => ({ time: 3 }), texto: () => 'Lute com três heróis em vez de quatro.' },
  poder: { nome: 'Poder Solto', forca: 1.15, quantos: [3, 4, 4], monta: () => ({ energia: 3 }), texto: () => 'A barra do especial enche três vezes mais rápido, mas os monstros estão mais fortes.' },
  barris: { nome: 'Campo de Barris', forca: 1.05, quantos: [3, 4, 4], monta: () => ({ barris: 5 }), texto: () => 'Cinco barris no campo. Exploda-os nos monstros, e longe dos seus!' },
  chefe: { nome: 'Caça ao Chefe', forca: .6, quantos: [1, 2, 2], monta: () => ({ chefe: true }), texto: () => 'Um chefe defende o campo com a turma dele.' },
};
const embaralhar = (lista, r) => { const l = [...lista]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const DIA0 = Date.UTC(2026, 11, 1) / 864e5;
// As três regras do dia: diferentes entre si e das do dia anterior; em três dias passam as nove.
export function regrasDoDia(dia) {
  const [a, m, d] = dia.split('-').map(Number), n = Math.max(0, Date.UTC(a, m - 1, d) / 864e5 - DIA0);
  let ontem = [], bloco = [];
  for (let b = 0; b <= Math.floor(n / 3); b++) {
    const l = embaralhar(Object.keys(REGRAS), sorteio(semente('regras' + b))), abre = l.filter(x => !ontem.includes(x)).slice(0, 3);
    bloco = [...abre, ...l.filter(x => !abre.includes(x))]; ontem = bloco.slice(6);
  }
  return bloco.slice(n % 3 * 3, n % 3 * 3 + 3);
}

// tipos: só para testes e medições (as regras a usar no lugar das do dia)
export function gerar(reg, tipos = regrasDoDia(reg.dia)) {
  const rd = sorteio(semente(reg.dia + ':lugar')), arenas = embaralhar(Object.keys(ARENAS), rd), lugares = embaralhar(REGIOES.slice(0, reg.ate + 1).map((_, i) => i), rd);
  return tipos.map((tipo, k) => {
    const R = REGRAS[tipo], regra = { tipo, ...R.monta(k) }, r = sorteio(semente(`${reg.dia}:${k}:${tipo}`)), regiao = lugares[k % lugares.length];
    const arena = arenas[k], pol = ARENAS[arena], exigido = Math.max(1, reg.base + [-1, 0, 2][k]);
    const nomes = [...(regra.chefe ? [CHEFE[regiao]] : []), ...Array.from({ length: R.quantos[k] }, () => POVO[regiao][Math.floor(r() * 3)])];
    const ocupados = [];
    const ini = espalhar(r, pol, nomes.map(t => ({ t, r: INIMIGOS[t].r, centro: INIMIGOS[t].chefe })), [60, 250], ocupados);
    const obs = regra.barris ? espalhar(r, pol, Array.from({ length: regra.barris }, () => ({ t: 'barril', r: 17 })), [110, 345], ocupados)
      : espalhar(r, pol, Array.from({ length: 1 + Math.floor(r() * 3) }, () => ({ t: OBS[Math.floor(r() * OBS.length)], r: 16 + Math.floor(r() * 6) })), [280, 345], ocupados);
    const alvos = ini.map(o => [o.x, o.y, o.r]);
    while (obs.length && !alcanca(pol, obs.map(o => [o.t, o.x, o.y, o.r]), POSICOES[2], alvos)) obs.pop(); // nada de barreira
    const fase = { regiao, nome: R.nome, arena, nivel: Math.max(1, nivelMonstro(exigido) * R.forca), libera: '', regra,
      ini: ini.map(o => [o.t, o.x, o.y]), obs: obs.map(o => [o.t, o.x, o.y, o.r]) };
    let marcas = [];
    if (regra.objetivo === 'marcas') for (let s = 1; s <= 30 && marcas.length < 3; s++) marcas = sortearAlvos(fase, 3, semente(reg.dia) + s * 977);
    const equipe = k === 1 ? reg.fixo.slice(0, regra.time || 4) : null;
    return {
      k, dia: reg.dia, nome: R.nome, lugar: REGIOES[regiao].nome, dificuldade: DIFICULDADE[k], exigido, equipe, vagas: regra.time || 4, alvos: marcas,
      regra: R.texto(regra, equipe && HEROIS[equipe[0]].nome), premio: Math.round((100 + 30 * exigido) * [1, 1.5, 2.2][k] / 5) * 5, semente: 100 + semente(reg.dia) % 400 + k, fase0: faseParecida(exigido), fase,
    };
  });
}

export const GEMAS_DESAFIO = [3, 5, 8]; // gemas da primeira vitória em Fácil, Médio e Difícil
// Primeira vitória do dia em cada desafio paga o prêmio; depois dá para repetir sem prêmio.
export function premiar(p, d) {
  const r = p.desafios;
  if (!r || r.dia !== d.dia || r.feitos.includes(d.k)) return 0;
  r.feitos.push(d.k); p.ouro += d.premio; p.gemas = (p.gemas || 0) + GEMAS_DESAFIO[d.k];
  return d.premio;
}
