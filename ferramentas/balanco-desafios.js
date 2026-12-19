// Joga os desafios de vários dias com o time no nível pedido, e abaixo dele, e mostra a taxa de vitória.
// uso: node ferramentas/balanco-desafios.js [dias]
import { HEROIS } from '../js/dados.js';
import { criarBatalha, passo, lancar, armar, HEROI } from '../js/batalha.js';
import { escolher } from '../js/ia.js';
import { iaDaFase } from '../js/progresso.js';
import * as D from '../js/desafios.js';
const DIAS = +process.argv[2] || 12;
let s = 5; const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
const jogador = { amostras: 8, erro: .08 }, todos = Object.keys(HEROIS);
for (const base of [2, 5, 8, 11]) {
  const linha = [];
  for (const k of (process.argv[3] || '012').split('').map(Number)) for (const folga of [0, -2]) {
    let v = 0, n = 0;
    for (let dia = 1; dia <= DIAS; dia++) {
      const niveis = Object.fromEntries(todos.map(h => [h, base])), p = { fase: 30, equipe: todos.slice(0, 4), niveis };
      const d = D.gerar(D.novoDia(p, `2027-03-${dia}`))[k], lv = Math.max(1, d.exigido + folga);
      const equipe = d.equipe || [todos[dia % 8], todos[(dia + 2) % 8], todos[(dia + 4) % 8], todos[(dia + 6) % 8]];
      const b = criarBatalha(d.fase, equipe, Object.fromEntries(todos.map(h => [h, lv])));
      while (!b.fim && b.jogadas < 120) {
        if (b.vez === HEROI && !b.armado) armar(b);
        const j = escolher(b, b.vez === HEROI ? { ...jogador, sorteio: rnd } : { ...iaDaFase(d.fase0), sorteio: rnd });
        lancar(b, j.id, j.ang, j.forca);
        for (let q = 0; q < 3000 && b.fase === 'movendo'; q++) passo(b);
      }
      v += b.fim === 'vitoria'; n++;
    }
    linha.push(`${D.DIFICULDADE[k]}${folga ? ' -2 níveis' : ''}: ${String(Math.round(v / n * 100)).padStart(3)}%`);
  }
  console.log(`time ~${base}: ` + linha.join(' | '));
}
