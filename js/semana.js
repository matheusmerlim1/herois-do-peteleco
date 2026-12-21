// Presente diário: cada dia seguido vale mais, num ciclo de 7. Pulou um dia, recomeça do primeiro.
// Registro: { ultimo: dia do último presente ('AAAA-MM-DD'), seguidos }.
import { abrirBau } from './tesouro.js';

export const PRESENTES = [ // bau: índice em BAUS (-1 = sem baú)
  { ouro: 60, gemas: 0, bau: -1 }, { ouro: 80, gemas: 3, bau: -1 }, { ouro: 100, gemas: 0, bau: 0 }, { ouro: 130, gemas: 6, bau: -1 },
  { ouro: 160, gemas: 0, bau: 1 }, { ouro: 200, gemas: 10, bau: -1 }, { ouro: 300, gemas: 10, bau: 2 },
];
const numero = dia => { const [a, m, d] = dia.split('-').map(Number); return Date.UTC(a, m - 1, d) / 864e5; };

// O ouro acompanha o avanço na trilha, para o presente continuar valendo a pena
export const presente = (p, k) => ({ ...PRESENTES[k], ouro: Math.round(PRESENTES[k].ouro * (1 + p.fase / 10) / 10) * 10 });

// pode: há presente a receber hoje; seguidos: dias em sequência contando o de hoje; k: posição no ciclo (0 a 6)
export function situacao(p, hoje) {
  const s = p.semana, passou = s ? numero(hoje) - numero(s.ultimo) : null;
  // relógio voltou um dia (fuso, ajuste): espera; data salva muito à frente é relógio errado: recomeça
  const pode = passou === null || passou > 0 || passou < -1, seguidos = !pode ? s.seguidos : passou === 1 ? s.seguidos + 1 : 1;
  return { pode, seguidos, k: (seguidos - 1) % 7, perdeu: pode && passou !== null && passou !== 1 && s.seguidos > 1 };
}

// Entrega o presente de hoje uma vez só; devolve o que saiu ou null.
export function receber(p, hoje, rnd = Math.random) {
  const { pode, seguidos, k } = situacao(p, hoje);
  if (!pode) return null;
  const g = presente(p, k);
  p.semana = { ultimo: hoje, seguidos };
  p.ouro += g.ouro; p.gemas += g.gemas;
  return { ...g, k, seguidos, saiu: g.bau >= 0 ? abrirBau(p, g.bau, rnd, true) : null };
}
