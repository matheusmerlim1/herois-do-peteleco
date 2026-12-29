// Teste de ponta a ponta num celular emulado: node tests/tela.mjs [pasta para capturas] [largura] [altura]
import assert from 'node:assert/strict';
import { abrir, espera } from '../ferramentas/navegador.js';
import { jogarAteVencer } from './vencer.mjs';
const [pasta, w, h] = [process.argv[2], +process.argv[3] || 390, +process.argv[4] || 844];
const n = await abrir({ w, h });
const foto = nome => pasta && n.foto(`${pasta}/${nome}.png`);
const clicar = async s => { const q = await n.js(`(()=>{const e=${s};e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`); await n.tocarEm(q.x, q.y); };
const texto = t => `[...document.querySelectorAll('button')].find(b=>b.checkVisibility()&&b.textContent.trim().startsWith('${t}'))`;
const naJanela = t => `[...document.querySelectorAll('#janela button')].find(b=>b.textContent.trim()==='${t}')`;
const ate = async (cond, seg) => { for (let i = 0; i < seg * 10; i++) { if (await n.js(cond)) return; await espera(100); } assert.fail('demorou: ' + cond); };
// presente diário já recebido hoje, para a janela dele não cobrir os outros testes
const HOJE = `(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})()`;
try {
  await n.pronto();
  // na primeira abertura o presente do dia se oferece sozinho, entrega uma vez e não volta
  await ate(`document.querySelector('#janela').open`, 5); await foto('presente');
  assert.equal(await n.js(`document.querySelector('#j-titulo').textContent`), 'Presente do dia');
  assert.equal(await n.js(`document.querySelectorAll('#janela .semana li').length`), 7);
  await clicar(naJanela('Receber')); await espera(300); await foto('presente-recebido');
  assert.equal(await n.js(`document.querySelector('#ouro-n').textContent`), '60');
  assert.equal(await n.js(`JSON.parse(localStorage['peteleco-v1']).semana.ultimo===${HOJE}`), true);
  await clicar(naJanela('Pronto')); await espera(600); assert.equal(await n.js(`document.querySelector('#janela').open`), false);
  await n.recarregar(); await espera(1200); assert.equal(await n.js(`document.querySelector('#janela').open`), false, 'recebido hoje: não oferece de novo');
  // quarto dia depois de três seguidos, no sétimo dia sai o baú raro
  await n.js(`(()=>{const s=JSON.parse(localStorage['peteleco-v1']),d=new Date();d.setDate(d.getDate()-1);s.semana={ultimo:d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),seguidos:6};s.equip={};localStorage['peteleco-v1']=JSON.stringify(s)})()`);
  await n.recarregar(); await ate(`document.querySelector('#janela').open`, 5); await foto('presente-7');
  assert.match(await n.js(`document.querySelector('#j-corpo').textContent`), /7 dias seguidos/);
  await clicar(naJanela('Receber')); await ate(`document.querySelector('#janela .item')`, 4); await espera(500); await foto('presente-bau');
  assert.deepEqual(await n.js(`(()=>{const s=JSON.parse(localStorage['peteleco-v1']);return [s.semana.seguidos,s.gemas]})()`), [7, 10]);
  await clicar(naJanela('Pronto')); await clicar(`document.querySelector('[data-aba=desafios]')`); await espera(200); await foto('presente-aba');
  assert.equal(await n.js(`document.querySelectorAll('#semana .feito').length`), 7);
  await n.js(`localStorage['peteleco-v1']=JSON.stringify({semana:{ultimo:${HOJE},seguidos:1}})`); await n.recarregar();
  await clicar(`document.querySelectorAll('.no')[0]`);
  // a ficha da fase mostra as quatro metas, com o prêmio de cada uma
  assert.equal(await n.js(`document.querySelectorAll('#janela .metas li').length`), 4);
  assert.match(await n.js(`document.querySelector('#janela .metas').textContent`), /combo de 3 golpes.*30/);
  await foto('ficha');
  await clicar(texto('Jogar')); await espera(400);
  // marcas douradas no campo, sorteadas a cada partida
  assert.equal(await n.js(`jogo.tela.estado.alvos.filter(a=>!a.pego).length`), 3);
  // puxão curto cancela
  let q = await n.js(`jogo.tela.naPagina(1)`);
  await n.puxar(q.x, q.y, q.x + 3, q.y + 6); await n.toque('touchEnd'); await espera(100);
  assert.equal(await n.js(`jogo.tela.estado.jogadas`), 0);
  // puxão de verdade lança, e depois o monstro joga sozinho
  await n.puxar(q.x, q.y, q.x + 5, q.y - 120); await foto('mira'); await n.toque('touchEnd');
  assert.ok(await n.js(`new Promise(r=>setTimeout(()=>r(jogo.tela.estado.discos[0].y<495),120))`), 'arrastar para cima lança para cima');
  await ate(`jogo.tela.estado.jogadas===2&&jogo.tela.minhaVez()`, 15);
  // quem já jogou não repete; tocar no cartão troca o herói
  await clicar(`document.querySelectorAll('#cartas button')[0]`); assert.notEqual(await n.js(`jogo.tela.selecionado`), 1);
  await clicar(`document.querySelectorAll('#cartas button')[3]`); assert.equal(await n.js(`jogo.tela.selecionado`), 4);
  // barra cheia: toca, arma, toca de novo, desarma
  await n.js(`jogo.tela.estado.energia=100;jogo.tela.escolherHeroi(4)`); await clicar(`document.querySelector('#especial')`); await foto('especial');
  assert.equal(await n.js(`jogo.tela.estado.armado`), true); await clicar(`document.querySelector('#especial')`); assert.equal(await n.js(`jogo.tela.estado.armado`), false);
  await n.js(`jogo.tela.estado.energia=0`);
  // engrenagem na batalha: pausa, muda e guarda a escolha
  await clicar(`document.querySelector('.placar .engrenagem')`); await foto('config');
  await clicar(`[...document.querySelectorAll('.ajustes label')].find(l=>l.textContent==='Música')`);
  assert.equal(await n.js(`JSON.parse(localStorage['peteleco-v1']).musica`), false); await clicar(texto('Pronto'));
  assert.equal(await n.js(`document.querySelector('#janela').open`), false);
  // pausa congela e continua
  await clicar(`document.querySelector('#pausar')`); await foto('pausa');
  assert.equal(await n.js(`document.querySelectorAll('#janela .metas li').length`), 4, 'a pausa mostra as metas');
  await clicar(texto('Continuar'));
  // vence: deixa os monstros por um fio e joga até acabar
  await n.js(`jogo.tela.estado.discos.forEach(d=>{if(d.time)d.hp=1;else d.hp=d.hpMax=900});jogo.tela.estado.maiorCombo=50`);
  let recado = false;
  for (let i = 0; i < 25 && !(await n.js(`jogo.tela.estado.fim`)); i++) {
    if (!(await n.js(`jogo.tela.minhaVez()`))) { await espera(300); i--; continue; }
    // põe as marcas no caminho do herói, para serem pegas de verdade pela física, todas na mesma jogada
    const t = await n.js(`(()=>{const b=jogo.tela.estado,d=b.discos.find(x=>x.id===jogo.tela.selecionado),m=b.discos.filter(x=>x.vivo&&x.time)[0],p=jogo.tela.naPagina(d.id),a=Math.atan2(m.y-d.y,m.x-d.x),q=b.alvos.filter(x=>!x.pego);q.forEach((al,k)=>{al.x=d.x+Math.cos(a)*(d.r+20+28*k);al.y=d.y+Math.sin(a)*(d.r+20+28*k);});return{...p,ax:p.x+Math.cos(a)*118*p.esc,ay:p.y+Math.sin(a)*118*p.esc}})()`);
    await n.puxar(t.x, t.y, t.ax, t.ay); await n.toque('touchEnd'); await espera(300);
    recado ||= await n.js(`/^Metas? cumpridas?: .*combo de 3 golpes/.test(document.querySelector('#dica').textContent)`);
  }
  assert.ok(recado, 'avisa a meta cumprida no meio da luta');
  assert.ok(await n.js(`jogo.tela.estado.alvos.every(a=>a.pego)`), 'herói passou pelas marcas na mesma jogada');
  await ate(`document.querySelector('#janela').open`, 10); await foto('vitoria');
  assert.equal(await n.js(`document.querySelector('#j-titulo').textContent`), 'Vitória!');
  // a meta do combo foi paga junto com a vitória e ficou salva
  assert.equal(await n.js(`document.querySelectorAll('#janela .metas li.nova').length>=1`), true);
  assert.equal(await n.js(`JSON.parse(localStorage['peteleco-v1']).metas[0]&1`), 1);
  assert.equal(await n.js(`[...document.querySelectorAll('#janela .metas li')].find(l=>/marcas douradas/.test(l.textContent))?.className`), 'nova');
  assert.equal(await n.js(`JSON.parse(localStorage['peteleco-v1']).metas[0]&8`), 8);
  // gemas soltas na luta mais 3 da primeira vitória ficam com o jogador e aparecem no resultado
  const gemasLuta = await n.js(`jogo.tela.gemas`) + 3;
  assert.equal(await n.js(`JSON.parse(localStorage['peteleco-v1']).gemas`), gemasLuta);
  assert.match(await n.js(`document.querySelector('#janela .gemas').textContent`), new RegExp(`\\+${gemasLuta} gemas`));
  await foto('vitoria-metas');
  await clicar(texto('Próxima fase')); assert.match(await n.js(`document.querySelector('#j-titulo').textContent`), /^2\./);
  await clicar(texto('Voltar'));
  assert.equal(await n.js(`document.querySelector('#gemas-n').textContent`), String(gemasLuta), 'contador de gemas no topo');
  // ouro vira treino e o progresso fica salvo
  await clicar(`document.querySelector('[data-aba=herois]')`); await clicar(`document.querySelector('#treinar-guerreiro')`);
  assert.equal(await n.js(`JSON.parse(localStorage['peteleco-v1']).niveis.guerreiro`), 2);
  await n.js(`localStorage['peteleco-v1']=JSON.stringify({semana:{ultimo:${HOJE},seguidos:2},fase:15,ouro:900,estrelas:Array(15).fill(2),niveis:{guerreiro:4,curandeira:3,arqueira:3,guardia:3,mago:3,gelida:3,ladino:3,barda:8}})`);
  await n.recarregar(); await foto('trilha-fim');
  await n.js(`document.querySelector('#trilha').scrollTop=750`); await espera(150); await foto('trilha-meio');
  await clicar(`document.querySelector('[data-aba=herois]')`); await foto('herois');
  await clicar(texto('Escalar')); await foto('troca'); await clicar(`document.querySelector('.trocas button')`);
  assert.equal(await n.js(`JSON.parse(localStorage['peteleco-v1']).equipe[0]`), 'mago');
  // baús: sem gemas não abre; com gemas, o raro traz 3 peças raras ou épicas, que vão para os heróis e ficam salvas
  assert.equal(await n.js(`[...document.querySelectorAll('#baus button')].every(b=>b.disabled)`), true);
  await n.js(`(()=>{const s=JSON.parse(localStorage['peteleco-v1']);s.gemas=40;localStorage['peteleco-v1']=JSON.stringify(s)})()`);
  await n.recarregar();
  assert.equal(await n.js(`document.querySelector('#gemas-n').textContent`), '40');
  await clicar(`document.querySelector('[data-aba=herois]')`);
  const ouroBau = await n.js(`JSON.parse(localStorage['peteleco-v1']).ouro`);
  await clicar(`document.querySelectorAll('#baus button')[2]`); await espera(300); await foto('bau-abrindo');
  await ate(`document.querySelector('#janela .item')`, 4); await espera(500); await foto('bau-aberto');
  const s1 = await n.js(`JSON.parse(localStorage['peteleco-v1'])`);
  assert.equal(s1.gemas, 10); assert.ok(s1.ouro >= ouroBau + 150);
  assert.equal(await n.js(`document.querySelectorAll('#janela .item').length`), 3, 'baú raro: 3 peças');
  assert.equal(Object.values(s1.equip).flatMap(e => Object.values(e)).filter(x => x.r >= 2).length >= 1, true, 'peça rara ou épica equipada');
  assert.equal(await n.js(`document.querySelector('#gemas-n').textContent`), '10');
  assert.equal(await n.js(`[...document.querySelectorAll('#janela button')].find(b=>b.textContent==='Abrir outro').disabled`), true, '10 gemas não abrem outro raro');
  await clicar(naJanela('Pronto'));
  assert.equal(await n.js(`[...document.querySelectorAll('#baus button')].map(b=>b.disabled).join()`), 'false,true,true');
  assert.match(await n.js(`document.querySelector('#lista-herois').textContent`), /(rar[oa]s?|épic[oa]s?) · nível \d: \+\d+% de (ataque|vida|carga do especial)/);
  // loja: compra a peça que falta e melhora a que já tem
  const vaga = await n.js(`(()=>{const b=[...document.querySelectorAll('#lista-herois button[id^=loja-]')].find(b=>b.textContent.startsWith('Comprar')&&!b.disabled);return b&&b.id})()`);
  assert.ok(vaga, 'tem uma vaga vazia para comprar');
  const [, h, v] = vaga.split('-'), ouroLoja = await n.js(`JSON.parse(localStorage['peteleco-v1']).ouro`);
  await clicar(`document.getElementById('${vaga}')`);
  let s2 = await n.js(`JSON.parse(localStorage['peteleco-v1'])`);
  assert.deepEqual(s2.equip[h][v], { r: 1, n: 1 }); assert.equal(s2.ouro, ouroLoja - 220);
  assert.equal(await n.js(`document.activeElement.id`), vaga, 'o foco fica no botão, que agora melhora');
  assert.match(await n.js(`document.getElementById('${vaga}').textContent`), /^Melhorar/);
  await clicar(`document.getElementById('${vaga}')`); s2 = await n.js(`JSON.parse(localStorage['peteleco-v1'])`);
  assert.deepEqual(s2.equip[h][v], { r: 1, n: 2 }); assert.equal(s2.ouro, ouroLoja - 220 - 90);
  await foto('loja');
  await n.js(`document.querySelector('#herois').scrollTop=0`); await foto('baus');
  await clicar(`document.querySelector('#topo .engrenagem')`); await foto('config2'); await clicar(texto('Pronto'));
  await clicar(`document.querySelector('[data-aba=ajuda]')`); await n.js(`document.querySelector('#ajuda').scrollTop=0`); await foto('ajuda');
  for (const i of [3, 9, 14]) { await n.js(`jogo.jogar(${i})`); await espera(500); await foto('fase' + (i + 1)); }
  // antes da luta: arrasta um herói, troca dois de lugar e começa; a arrumação fica salva
  assert.equal(await n.js(`jogo.tela.arrumando`), true);
  q = await n.js(`jogo.tela.naPagina(1)`); let alvo = await n.js(`(()=>{const q=jogo.tela.naPagina(1);return {x:q.x-50*q.esc,y:q.y+40*q.esc}})()`);
  await n.puxar(q.x, q.y, alvo.x, alvo.y); await n.toque('touchEnd'); await espera(200); await foto('arrumar');
  const onde = await n.js(`jogo.tela.formacao[0]`); assert.ok(onde[0] < 115 && onde[1] > 500, 'o herói foi arrastado: ' + onde);
  const [p2, p3] = [await n.js(`jogo.tela.naPagina(2)`), await n.js(`jogo.tela.naPagina(3)`)];
  await n.puxar(p2.x, p2.y, p3.x, p3.y); await n.toque('touchEnd'); await espera(200);
  assert.deepEqual(await n.js(`jogo.tela.naPagina(2)`), p3);
  await clicar(texto('Começar a luta')); assert.equal(await n.js(`jogo.tela.minhaVez()`), true);
  assert.deepEqual(JSON.parse(await n.js(`localStorage['peteleco-v1']`)).formacao[0], onde);
  await n.js(`jogo.jogar(14)`); await espera(400); assert.deepEqual(await n.js(`jogo.tela.formacao[0]`), onde); await n.js(`jogo.tela.iniciar()`);
  // o campo não pode mudar de tamanho com o texto da dica (apagava a tela e travava)
  assert.equal(await n.js(`(()=>{const c=document.querySelector('#campo'),d=document.querySelector('#dica'),antes=c.clientHeight,t=d.textContent;d.textContent='Ao tocar um inimigo, atira uma flecha nele e outra no mais próximo de todos.';const ok=c.clientHeight===antes&&d.scrollHeight<=d.clientHeight;d.textContent='';const ok2=c.clientHeight===antes;d.textContent=t;return ok&&ok2})()`), true);
  // uma jogada forte na última fase, para ver os efeitos
  await n.js(`jogo.tela.estado.energia=100;jogo.tela.armar()`);
  q = await n.js(`jogo.tela.naPagina(3)`); await n.puxar(q.x, q.y, q.x - 25, q.y - 125); await n.toque('touchEnd'); await espera(420); await foto('golpe'); 
  // Voltar do Android: pausa, depois continua
  await espera(300); assert.equal(await n.js(`voltar()`), true); assert.ok(await n.js(`document.querySelector('#janela').open`)); assert.equal(await n.js(`voltar()`), true);
  // botão de jogar de novo: recomeça a mesma fase do zero
  await clicar(`document.querySelector('#repetir')`); if (await n.js(`document.querySelector('#janela').open`)) await clicar(texto('Recomeçar'));
  assert.equal(await n.js(`jogo.tela.arrumando&&jogo.tela.estado.jogadas===0&&document.querySelector('#b-nome').textContent`), '15. Ninho do Dragão');
  await clicar(`document.querySelector('#pausar')`); await clicar(texto('Sair para a trilha'));
  // desafios do dia: escolhe o time, vence, ganha o prêmio uma vez só
  const vencer = () => jogarAteVencer(n);
  await clicar(`document.querySelector('[data-aba=desafios]')`); await espera(200); await foto('desafios');
  assert.equal(await n.js(`document.querySelectorAll('.desafio').length`), 3);
  const premio = await n.js(`jogo.desafios()[0].premio`), ouro0 = await n.js(`JSON.parse(localStorage['peteleco-v1']).ouro`);
  await clicar(texto('Escolher o time')); await foto('escolha');
  assert.match(await n.js(`document.querySelector('.escolha').nextElementSibling.textContent`), /(4 de 4|3 de 3)/);
  assert.equal(await n.js(`document.querySelector('#janela .regra').textContent===jogo.desafios()[0].regra`), true);
  await clicar(`document.querySelector('.escolha button[aria-pressed=true]')`); assert.equal(await n.js(`${naJanela('Jogar o desafio')}.disabled`), true);
  await clicar(`document.querySelector('.escolha button[aria-pressed=false]')`); assert.equal(await n.js(`${naJanela('Jogar o desafio')}.disabled`), false);
  await clicar(naJanela('Jogar o desafio')); assert.equal(await n.js(`document.querySelector('#b-nome').textContent===jogo.desafios()[0].nome&&document.querySelector('#dica').textContent===jogo.desafios()[0].regra`), true);
  await vencer(); await foto('desafio-vencido');
  assert.equal(await n.js(`document.querySelector('#j-titulo').textContent`), 'Desafio vencido!');
  assert.equal(await n.js(`JSON.parse(localStorage['peteleco-v1']).ouro`), ouro0 + premio);
  await clicar(texto('Jogar de novo')); await vencer();
  assert.match(await n.js(`document.querySelector('#j-corpo').textContent`), /já foi recebido/);
  assert.equal(await n.js(`JSON.parse(localStorage['peteleco-v1']).ouro`), ouro0 + premio);
  await clicar(texto('Voltar aos desafios')); assert.equal(await n.js(`document.querySelector('#desafios').hidden`), false);
  assert.ok(await n.js(`document.documentElement.scrollWidth<=innerWidth`));
  assert.deepEqual(n.erros, []);
  console.log('tela: tudo certo');
} catch (e) { console.error(e); await foto('falha'); console.error(n.erros); process.exitCode = 1; }
await n.fechar();
