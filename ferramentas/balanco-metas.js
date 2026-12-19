// Joga cada fase com a IA no lugar do jogador e mostra quantas vitórias cumprem cada meta.
// uso: node ferramentas/balanco-metas.js [partidas] [fases, ex.: 1-10] [semente]
// Meta boa: nem 0% (impossível) nem ~100% (de graça) para o jogador "bom".
import { FASES } from '../js/dados.js';
import { criarBatalha, passo, lancar, armar, HEROI } from '../js/batalha.js';
import { escolher } from '../js/ia.js';
import { iaDaFase, novo, premiar, treinar } from '../js/progresso.js';
import { metasDaFase, conferir, alvosDaFase } from '../js/metas.js';
const N = +process.argv[2] || 10, [de, ate] = (process.argv[3] || `1-${FASES.length}`).split('-').map(Number);
let s = +process.argv[4] || 12345; const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
const p = novo(); // evolui como na ferramenta de balanço: ganha a fase, treina, segue
const pct = (a, v) => `${String(Math.round(a / (v || 1) * 100)).padStart(3)}%`;
FASES.forEach((f, i) => {
  if (i + 1 >= de && i + 1 <= ate) {
    const ms = metasDaFase(i);
    let linha = `${String(i + 1).padStart(2)} ${f.nome.padEnd(20)}`;
    for (const [quem, jogador] of [['casual', { amostras: 5, erro: .12 }], ['bom', { amostras: 14, erro: .05 }]]) {
      let v = 0; const cont = ms.map(() => 0);
      for (let k = 0; k < N; k++) {
        const b = criarBatalha(f, p.equipe, p.niveis, alvosDaFase(i, rnd() * 4294967296));
        while (!b.fim && b.jogadas < 120) {
          if (b.vez === HEROI && !b.armado) armar(b);
          const j = escolher(b, b.vez === HEROI ? { ...jogador, sorteio: rnd } : { ...iaDaFase(i), sorteio: rnd });
          lancar(b, j.id, j.ang, j.forca);
          for (let q = 0; q < 3000 && b.fase === 'movendo'; q++) passo(b);
        }
        if (b.fim !== 'vitoria') continue;
        v++; conferir(b, i).forEach((ok, m) => { cont[m] += ok; });
      }
      linha += ` | ${quem} ${pct(v, N)} vence:` + cont.map(c => pct(c, v)).join('');
    }
    console.log(linha + '  ' + ms.map(m => m.texto).join(' / '));
  }
  premiar(p, i, 1);
  for (let h = p.equipe.slice().sort((a, b) => p.niveis[a] - p.niveis[b]); treinar(p, h[0]);) h.sort((a, b) => p.niveis[a] - p.niveis[b]);
});
