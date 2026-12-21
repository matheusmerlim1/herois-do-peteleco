// Gemas, baús e equipamentos. Monstros derrubados soltam gemas; gemas abrem baús; baús dão ouro e
// equipamento. Cada herói tem duas vagas: a arma dele (mais ataque) e o escudo (mais vida).
// Peça nova melhor que a do herói é equipada sozinha; igual ou pior vira ouro. Sem inventário para arrumar.
import { HEROIS } from './dados.js';

export const RARIDADES = [ // índice 1..3 no save (0 = vaga vazia)
  { nome: 'comum', bonus: .08, venda: 30 },
  { nome: 'rara', bonus: .16, venda: 70 },
  { nome: 'épica', bonus: .25, venda: 150 },
];
export const BAUS = [
  { id: 'comum', nome: 'Baú comum', preco: 5, ouro: [40, 110], equip: .35, sorte: [.85, .15, 0] },
  { id: 'medio', nome: 'Baú médio', preco: 15, ouro: [120, 260], equip: .75, sorte: [.5, .42, .08] },
  { id: 'raro', nome: 'Baú raro', preco: 40, ouro: [220, 450], equip: 1, sorte: [0, .65, .35] },
];
export const ARMAS = { guerreiro: 'Espada', curandeira: 'Cajado', arqueira: 'Arco', guardia: 'Lança', mago: 'Varinha', gelida: 'Orbe de gelo', ladino: 'Adagas', barda: 'Alaúde' };
export const nomeDaPeca = (h, vaga) => vaga === 'arma' ? ARMAS[h] : 'Escudo';
// concorda com a peça: espada rara, arco raro, adagas raras
const GENERO = { Espada: 1, Lança: 1, Varinha: 1, Adagas: 2 }; // 0 masculino, 1 feminino, 2 plural feminino
const ADJ = [['comum', 'comum', 'comuns'], ['raro', 'rara', 'raras'], ['épico', 'épica', 'épicas']];
export const nomeRaridade = (peca, r) => ADJ[r - 1][GENERO[peca] || 0];
export const efeito = vaga => vaga === 'arma' ? 'ataque' : 'vida';

// Gemas que um monstro solta ao cair: chefe sempre 3; os outros, 1 de vez em quando
export const CHANCE_GEMA = .35;
export const gemasDoMonstro = (chefe, rnd = Math.random) => chefe ? 3 : rnd() < CHANCE_GEMA ? 1 : 0;

// Bônus de cada herói, para a batalha: { guerreiro: { atq: .16, hp: .08 }, ... }
export function bonus(p) {
  const r = {};
  for (const h in p.equip || {}) {
    const e = p.equip[h];
    r[h] = { atq: e.arma ? RARIDADES[e.arma - 1].bonus : 0, hp: e.escudo ? RARIDADES[e.escudo - 1].bonus : 0 };
  }
  return r;
}

const sortearDe = (pesos, rnd) => { let x = rnd(); for (let i = 0; i < pesos.length; i++) { if (x < pesos[i]) return i; x -= pesos[i]; } return pesos.length - 1; };

// Abre o baú k (0 comum, 1 médio, 2 raro); de graça quando é presente. Devolve null sem gemas; senão o que saiu:
// { ouro, peca: { heroi, vaga, raridade, nova, venda } | null }
export function abrirBau(p, k, rnd = Math.random, gratis = false) {
  const bau = BAUS[k];
  if (!bau || !gratis && p.gemas < bau.preco) return null;
  if (!gratis) p.gemas -= bau.preco;
  const ouro = Math.round(bau.ouro[0] + rnd() * (bau.ouro[1] - bau.ouro[0]));
  let peca = null, total = ouro;
  if (rnd() < bau.equip) {
    const herois = Object.keys(HEROIS).filter(h => p.niveis[h]);
    const heroi = herois[Math.floor(rnd() * herois.length) % herois.length], vaga = rnd() < .5 ? 'arma' : 'escudo';
    const raridade = sortearDe(bau.sorte, rnd) + 1, atual = p.equip[heroi]?.[vaga] || 0, nova = raridade > atual;
    if (nova) p.equip[heroi] = { arma: 0, escudo: 0, ...p.equip[heroi], [vaga]: raridade };
    const venda = nova ? 0 : RARIDADES[raridade - 1].venda;
    total += venda;
    peca = { heroi, vaga, raridade, nova, venda };
  }
  p.ouro += total;
  return { ouro, peca };
}
