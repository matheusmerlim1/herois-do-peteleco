// Joga cada regra dos desafios com o time no nível pedido e mostra a taxa de vitória em Fácil, Médio e Difícil.
// uso: node ferramentas/balanco-desafios.js [dias] [regra…]   (sem regra, mede todas; dá para rodar várias ao mesmo tempo)
import { HEROIS, FASES } from '../js/dados.js';
import { criarBatalha, passo, lancar, armar, HEROI } from '../js/batalha.js';
import { escolher } from '../js/ia.js';
import { iaDaFase } from '../js/progresso.js';
import * as D from '../js/desafios.js';
const DIAS = +process.argv[2] || 8, tipos = process.argv.length > 3 ? process.argv.slice(3) : Object.keys(D.REGRAS);
let s = 5; const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
const jogador = { amostras: 10, erro: .07 }, todos = Object.keys(HEROIS);
for (const tipo of tipos) {
  const v = [0, 0, 0], jog = [0, 0, 0]; let n = 0;
  for (const base of [2, 6, 11]) for (let dia = 1; dia <= DIAS; dia++) {
    n++;
    const p = { fase: FASES.length, equipe: todos.slice(0, 4), niveis: Object.fromEntries(todos.map(h => [h, base])) };
    D.gerar(D.novoDia(p, `2027-03-${String(dia).padStart(2, '0')}`), [tipo, tipo, tipo]).forEach((d, k) => {
      const equipe = d.equipe || [0, 2, 4, 6].map(x => todos[(dia + x) % 8]).slice(0, d.vagas);
      const b = criarBatalha(d.fase, equipe, Object.fromEntries(todos.map(h => [h, d.exigido])), d.alvos);
      while (!b.fim && b.jogadas < 100) {
        if (b.vez === HEROI && !b.armado) armar(b);
        const j = escolher(b, b.vez === HEROI ? { ...jogador, sorteio: rnd } : { ...iaDaFase(d.fase0), sorteio: rnd });
        lancar(b, j.id, j.ang, j.forca);
        for (let q = 0; q < 3000 && b.fase === 'movendo'; q++) passo(b);
      }
      v[k] += b.fim === 'vitoria'; jog[k] += b.jogadas;
    });
  }
  console.log(tipo.padEnd(9), D.DIFICULDADE.map((d, k) => `${d} ${String(Math.round(v[k] / n * 100)).padStart(3)}% (${Math.round(jog[k] / n)} jogadas)`).join(' | '));
}
