// Gemas, baús e equipamentos. Monstros derrubados soltam gemas; gemas abrem baús; baús sempre dão peças
// (mais peças e mais raras nos baús melhores). Cada herói tem três vagas: arma (ataque), armadura (vida)
// e amuleto (enche o especial mais rápido). Peça igual à que o herói já tem sobe o nível dela (até 5);
// peça melhor substitui; peça pior, ou de nível máximo, vira ouro. Também dá para comprar e melhorar com ouro.
import { HEROIS } from './dados.js';

export const RARIDADES = [ // r = 1..3 no save
  { nome: 'comum', bonus: .08, venda: 30, compra: 220 },
  { nome: 'rara', bonus: .16, venda: 70, compra: 0 },
  { nome: 'épica', bonus: .25, venda: 150, compra: 0 },
];
export const NIVEL_PECA = 5;
// itens: quantas peças saem; sorte: chance de comum, rara e épica em cada peça
export const BAUS = [
  { id: 'comum', nome: 'Baú comum', preco: 4, ouro: [30, 80], itens: 1, sorte: [.8, .2, 0] },
  { id: 'medio', nome: 'Baú médio', preco: 12, ouro: [80, 180], itens: 2, sorte: [.45, .45, .1] },
  { id: 'raro', nome: 'Baú raro', preco: 30, ouro: [150, 300], itens: 3, sorte: [0, .6, .4] },
];
export const VAGAS = ['arma', 'escudo', 'amuleto']; // 'escudo' é a armadura (nome antigo no save)
export const ARMAS = { guerreiro: 'Espada', curandeira: 'Cajado', arqueira: 'Arco', guardia: 'Lança', mago: 'Varinha', gelida: 'Orbe de gelo', ladino: 'Adagas', barda: 'Alaúde' };
export const nomeDaPeca = (h, vaga) => vaga === 'arma' ? ARMAS[h] : vaga === 'escudo' ? 'Armadura' : 'Amuleto';
// concorda com a peça: espada rara, arco raro, adagas raras
const GENERO = { Espada: 1, Lança: 1, Varinha: 1, Adagas: 2, Armadura: 1 }; // 0 masculino, 1 feminino, 2 plural feminino
const ADJ = [['comum', 'comum', 'comuns'], ['raro', 'rara', 'raras'], ['épico', 'épica', 'épicas']];
export const nomeRaridade = (peca, r) => ADJ[r - 1][GENERO[peca] || 0];
export const efeito = vaga => vaga === 'arma' ? 'ataque' : vaga === 'escudo' ? 'vida' : 'carga do especial';
// bônus da peça: cada nível acima do 1 soma 25% do valor base; o amuleto vale 1,5 vez
export const valor = (vaga, pc) => pc ? RARIDADES[pc.r - 1].bonus * (1 + .25 * (pc.n - 1)) * (vaga === 'amuleto' ? 1.5 : 1) : 0;
export const textoBonus = (vaga, pc) => `+${Math.round(valor(vaga, pc) * 100)}% de ${efeito(vaga)}`;
// preço para melhorar com ouro (um nível)
export const precoMelhora = pc => Math.round([90, 200, 380][pc.r - 1] * pc.n);

// Gemas que um monstro solta ao cair: chefe sempre 5; os outros, 1 mais da metade das vezes
export const CHANCE_GEMA = .55;
export const gemasDoMonstro = (chefe, rnd = Math.random) => chefe ? 5 : rnd() < CHANCE_GEMA ? 1 : 0;

// Bônus de cada herói, para a batalha: { guerreiro: { atq: .16, hp: .08, carga: .12 }, ... }
export function bonus(p) {
  const r = {};
  for (const h in p.equip || {}) { const e = p.equip[h]; r[h] = { atq: valor('arma', e.arma), hp: valor('escudo', e.escudo), carga: valor('amuleto', e.amuleto) }; }
  return r;
}

const sortearDe = (pesos, rnd) => { let x = rnd(); for (let i = 0; i < pesos.length; i++) { if (x < pesos[i]) return i; x -= pesos[i]; } return pesos.length - 1; };
const serve = (pc, r) => !pc || r > pc.r || r === pc.r && pc.n < NIVEL_PECA;

// Entrega uma peça ao herói e diz o que aconteceu:
// tipo 'nova' (vaga vazia ou peça melhor), 'subiu' (igual: nível +1), 'ouro' (pior ou já no máximo)
export function receber(p, heroi, vaga, r) {
  const e = p.equip[heroi] = { ...p.equip[heroi] }, pc = e[vaga];
  if (!pc || r > pc.r) { e[vaga] = { r, n: 1 }; return { heroi, vaga, raridade: r, tipo: 'nova', nivel: 1, venda: 0 }; }
  if (r === pc.r && pc.n < NIVEL_PECA) { e[vaga] = { r, n: pc.n + 1 }; return { heroi, vaga, raridade: r, tipo: 'subiu', nivel: pc.n + 1, venda: 0 }; }
  const venda = RARIDADES[r - 1].venda; p.ouro += venda;
  return { heroi, vaga, raridade: r, tipo: 'ouro', nivel: pc.n, venda, maximo: r === pc.r };
}

// Abre o baú k (0 comum, 1 médio, 2 raro); de graça quando é presente. Devolve null sem gemas; senão
// { ouro, pecas: [{ heroi, vaga, raridade, tipo, nivel, venda }] }. A peça vai de preferência para quem
// está na equipe e para uma vaga onde ela ajuda.
export function abrirBau(p, k, rnd = Math.random, gratis = false) {
  const bau = BAUS[k];
  if (!bau || !gratis && p.gemas < bau.preco) return null;
  if (!gratis) p.gemas -= bau.preco;
  const ouro = Math.round(bau.ouro[0] + rnd() * (bau.ouro[1] - bau.ouro[0])), pecas = [];
  p.ouro += ouro;
  const todos = Object.keys(HEROIS).filter(h => p.niveis[h]), equipe = (p.equipe || []).filter(h => p.niveis[h]);
  for (let i = 0; i < bau.itens; i++) {
    const r = sortearDe(bau.sorte, rnd) + 1, grupo = equipe.length && rnd() < .75 ? equipe : todos;
    const vagas = grupo.flatMap(h => VAGAS.map(v => [h, v])), boas = vagas.filter(([h, v]) => serve(p.equip[h]?.[v], r));
    const lista = boas.length && rnd() < .85 ? boas : vagas, [heroi, vaga] = lista[Math.floor(rnd() * lista.length) % lista.length];
    pecas.push(receber(p, heroi, vaga, r));
  }
  return { ouro, pecas };
}

// Loja: peça comum para a vaga vazia, e melhora de um nível na peça que o herói tem
export function comprar(p, heroi, vaga) {
  if (!p.niveis[heroi] || p.equip[heroi]?.[vaga] || p.ouro < RARIDADES[0].compra) return null;
  p.ouro -= RARIDADES[0].compra;
  return receber(p, heroi, vaga, 1);
}
export function melhorar(p, heroi, vaga) {
  const pc = p.equip[heroi]?.[vaga];
  if (!pc || pc.n >= NIVEL_PECA || p.ouro < precoMelhora(pc)) return null;
  p.ouro -= precoMelhora(pc);
  return receber(p, heroi, vaga, pc.r);
}

// Lê o equipamento do save (aceita o formato antigo, só com a raridade)
export function lerEquip(e) {
  if (!e || typeof e !== 'object') return null;
  const int = (v, a, b) => Math.max(a, Math.min(b, Math.floor(Number(v)) || 0)), r = {};
  for (const v of VAGAS) {
    const x = e[v], pc = typeof x === 'number' ? { r: x, n: 1 } : x && typeof x === 'object' ? x : null;
    if (pc && int(pc.r, 0, 3)) r[v] = { r: int(pc.r, 1, 3), n: int(pc.n, 1, NIVEL_PECA) };
  }
  return Object.keys(r).length ? r : null;
}
