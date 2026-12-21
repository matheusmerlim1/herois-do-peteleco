// Joga cada fase muitas vezes com uma IA no lugar do jogador e mostra a taxa de vitória.
// uso: node ferramentas/balanco.js [partidas] [fases, ex.: 31-40]
import { FASES } from '../js/dados.js';
import { criarBatalha, passo, lancar, armar, HEROI, vivos } from '../js/batalha.js';
import { escolher } from '../js/ia.js';
import { iaDaFase, novo, premiar, treinar, estrelasDe } from '../js/progresso.js';
const N = +process.argv[2] || 20, [de, ate] = (process.argv[3] || `1-${FASES.length}`).split('-').map(Number);
let s = 7; const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
const p = novo(); // evolui com o ouro que um jogador real teria, sem repetir fases
FASES.forEach((f, i) => {
  if (i + 1 >= de && i + 1 <= ate) {
  let linha = `${String(i + 1).padStart(2)} ${f.nome.padEnd(22)} níveis ${p.equipe.map(h => p.niveis[h]).join('')}`;
  for (const [quem, jogador] of [['casual', { amostras: 5, erro: .12 }], ['bom', { amostras: 14, erro: .05 }]]) {
  let v = 0, jog = 0, est = 0;
  for (let k = 0; k < N; k++) {
    const b = criarBatalha(f, p.equipe, p.niveis);
    while (!b.fim && b.jogadas < 120) {
      if (b.vez === HEROI && !b.armado) armar(b); // usa o especial assim que enche
      const j = escolher(b, b.vez === HEROI ? { ...jogador, sorteio: rnd } : { ...iaDaFase(i), sorteio: rnd });
      lancar(b, j.id, j.ang, j.forca);
      for (let q = 0; q < 3000 && b.fase === 'movendo'; q++) passo(b);
    }
    if (b.fim === 'vitoria') { v++; est += estrelasDe(4 - vivos(b, HEROI).length); }
    jog += b.jogadas;
  }
  linha += ` | ${quem}: ${String(Math.round(v / N * 100)).padStart(3)}% ${(jog / N).toFixed(0)} jogadas ${(est / (v || 1)).toFixed(1)}★`;
  }
  console.log(linha);
  }
  premiar(p, i, 1);
  for (let h = p.equipe.slice().sort((a, b) => p.niveis[a] - p.niveis[b]); treinar(p, h[0]);) h.sort((a, b) => p.niveis[a] - p.niveis[b]);
});
