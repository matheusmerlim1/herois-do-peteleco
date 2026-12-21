// Joga no Chrome uma luta de cada regra dos desafios: node tests/desafios.mjs [pasta para capturas]
// Três navegadores ao mesmo tempo, três regras em cada um.
import assert from 'node:assert/strict';
import { abrir, espera } from '../ferramentas/navegador.js';
import { jogarAteVencer } from './vencer.mjs';
import { REGRAS, hoje } from '../js/desafios.js';
const pasta = process.argv[2], tipos = Object.keys(REGRAS);
async function grupo(lista) {
  const n = await abrir({ w: 390, h: 844 });
  try {
    await n.recarregar(JSON.stringify({semana:{ultimo:hoje(),seguidos:2},fase:40,vibrar:false,ouro:900,niveis:{guerreiro:8,curandeira:8,arqueira:8,guardia:8,mago:8}}));
    for (const tipo of lista) {
      await n.js(`import('/js/desafios.js').then(D=>{const s=JSON.parse(localStorage['peteleco-v1']),d=D.gerar(s.desafios,['${tipo}','${tipo}','${tipo}'])[2];window.regraAtual=d.regra;jogo.lutar({d,equipe:s.equipe.slice(0,d.vagas)})})`); await espera(400);
      assert.equal(await n.js(`document.querySelector('#dica').textContent===regraAtual`), true, tipo + ': mostra a regra');
      await n.js(`jogo.tela.iniciar()`); await espera(200); if (pasta) await n.foto(`${pasta}/regra-${tipo}.png`);
      await jogarAteVencer(n);
      assert.equal(await n.js(`document.querySelector('#j-titulo').textContent`), 'Desafio vencido!', tipo);
      await n.js(`[...document.querySelectorAll('#janela button')].find(b=>b.textContent==='Voltar aos desafios').click()`); await espera(300);
    }
    assert.equal(await n.js(`JSON.parse(localStorage['peteleco-v1']).vibrar`), false, 'a opção continua desligada');
    assert.deepEqual(n.erros, []);
  } finally { await n.fechar(); }
}
const r = await Promise.allSettled([0, 1, 2].map(i => grupo(tipos.filter((_, k) => k % 3 === i))));
for (const x of r) if (x.status === 'rejected') { console.error(x.reason); process.exitCode = 1; }
if (!process.exitCode) console.log('desafios: as nove regras certas');
