// Confere a dificuldade do jogo inteiro: fases da trilha, metas de cada fase e regras dos desafios.
// Roda as três medições ao mesmo tempo (um processo por pedaço) e aponta o que sai dos limites.
// uso: node ferramentas/dificuldade.js [--rapido]   (--rapido: menos partidas, só para uma olhada; os erros dele
// precisam ser confirmados na medição completa, que leva uns 9 minutos)
// Sai com código 1 se algum ERRO aparecer; AVISO é só para olhar. As duas primeiras regiões (fases 1 a 10)
// ensinam o jogo: lá vencer sempre é de propósito.
import { spawn } from 'node:child_process';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { FASES, INIMIGOS } from '../js/dados.js';
import { REGRAS } from '../js/desafios.js';

const rapido = process.argv.includes('--rapido');
const PARTIDAS = rapido ? 8 : 20, METAS = rapido ? 6 : 12, DIAS = rapido ? 3 : 6;
const LIMITE = {
  bom: 55, bomChefe: 45, casual: 25, casualChefe: 20, // vitória mínima nas fases (%)
  metaMin: 5, metaMax: 95, // meta que um bom jogador cumpre: nem impossível nem de graça
  desafio: [65, 50, 40], // vitória mínima em Fácil, Médio e Difícil
};
const ferramenta = nome => fileURLToPath(new URL(nome, import.meta.url));

// fila de processos: no máximo um por núcleo, deixando um livre
const tarefas = [];
const pedaco = 5;
for (let de = 1; de <= FASES.length; de += pedaco) {
  const faixa = `${de}-${Math.min(FASES.length, de + pedaco - 1)}`;
  tarefas.push({ tipo: 'fases', args: [ferramenta('balanco.js'), PARTIDAS, faixa] });
  tarefas.push({ tipo: 'metas', args: [ferramenta('balanco-metas.js'), METAS, faixa] });
}
for (const r of Object.keys(REGRAS)) tarefas.push({ tipo: 'desafios', args: [ferramenta('balanco-desafios.js'), DIAS, r] });

const rodar = t => new Promise((ok, ruim) => {
  const pr = spawn(process.execPath, t.args.map(String)); let saida = '', erro = '';
  pr.stdout.on('data', d => { saida += d; }); pr.stderr.on('data', d => { erro += d; });
  pr.on('close', c => c ? ruim(new Error(`${t.args.slice(1).join(' ')}: ${erro.trim()}`)) : ok({ ...t, saida }));
});
const inicio = Date.now(), vagas = Math.max(1, Math.min(7, os.cpus().length - 1)), feitos = [];
let prox = 0;
await Promise.all(Array.from({ length: vagas }, async () => { while (prox < tarefas.length) feitos.push(await rodar(tarefas[prox++])); }));

const erros = [], avisos = [], linhas = t => feitos.filter(f => f.tipo === t).flatMap(f => f.saida.trim().split('\n')).filter(Boolean);
const num = s => [...s.matchAll(/(\d+)%/g)].map(m => +m[1]);
const chefe = i => FASES[i].ini.some(x => INIMIGOS[x[0]].chefe);

// fases
const fases = linhas('fases').map(l => ({ i: +l.slice(0, 2) - 1, l, v: num(l) })).sort((a, b) => a.i - b.i);
console.log('FASES (vitórias do jogador casual e do bom)');
let antes = null;
for (const { i, l, v: [casual, bom] } of fases) {
  console.log(' ', l);
  const c = chefe(i), nome = `fase ${i + 1} ${FASES[i].nome}`;
  if (bom < (c ? LIMITE.bomChefe : LIMITE.bom)) erros.push(`${nome}: difícil demais (bom vence ${bom}%)`);
  if (casual < (c ? LIMITE.casualChefe : LIMITE.casual)) erros.push(`${nome}: difícil demais para o jogador casual (${casual}%)`);
  if (i >= 10 && casual === 100 && bom === 100) avisos.push(`${nome}: fácil demais (os dois vencem sempre)`);
  if (antes && !c && antes.casual - casual > 45) avisos.push(`${nome}: salto de dificuldade (casual ${antes.casual}% → ${casual}%)`);
  if (!c) antes = { casual };
}
if (fases.length !== FASES.length) erros.push(`medição das fases incompleta: ${fases.length} de ${FASES.length}`);

// metas
console.log('\nMETAS (quantas vitórias do jogador bom cumprem cada meta)');
const lerMeta = l => { const v = num(l); return { i: +l.slice(0, 2) - 1, venceu: v[5], metas: v.slice(6, 10), textos: l.split('  ').pop().split(' / ') }; };
for (const l of linhas('metas')) {
  let { i, venceu, metas, textos } = lerMeta(l);
  // 0% numa amostra pequena pode ser azar: mede de novo com mais partidas antes de chamar de erro
  if (venceu >= 25 && metas.some(m => m < LIMITE.metaMin)) {
    const de = await rodar({ args: [ferramenta('balanco-metas.js'), METAS * 3, `${i + 1}-${i + 1}`, 777] });
    ({ venceu, metas } = lerMeta(de.saida.trim()));
  }
  console.log(' ', String(i + 1).padStart(2), FASES[i].nome.padEnd(22), metas.map(m => String(m).padStart(3) + '%').join(' '));
  if (venceu < 25) { avisos.push(`fase ${i + 1}: poucas vitórias para medir as metas`); continue; }
  metas.forEach((m, k) => {
    if (m < LIMITE.metaMin) erros.push(`fase ${i + 1} ${FASES[i].nome}: meta quase impossível (${m}%): ${textos[k]}`);
    else if (m > LIMITE.metaMax) avisos.push(`fase ${i + 1} ${FASES[i].nome}: meta de graça (${m}%): ${textos[k]}`);
  });
}

// desafios
console.log('\nDESAFIOS (vitórias em Fácil, Médio e Difícil)');
for (const l of linhas('desafios')) {
  const tipo = l.split(' ')[0], v = num(l);
  console.log(' ', l);
  v.forEach((x, k) => { if (x < LIMITE.desafio[k]) erros.push(`desafio ${tipo}, ${['Fácil', 'Médio', 'Difícil'][k]}: difícil demais (${x}%)`); });
  if (v[2] - v[0] > 15) avisos.push(`desafio ${tipo}: o Difícil está mais fácil que o Fácil (${v[0]}% × ${v[2]}%)`);
}

console.log(`\n${erros.length} erro(s), ${avisos.length} aviso(s) em ${Math.round((Date.now() - inicio) / 1000)} s (${vagas} processos)`);
for (const e of erros) console.log('ERRO ', e);
for (const a of avisos) console.log('AVISO', a);
if (rapido && erros.length) console.log('\nModo rápido: amostra pequena. Confirme cada ERRO na medição completa (sem --rapido) antes de mexer no jogo.');
else if (erros.length) process.exitCode = 1;
