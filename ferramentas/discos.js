// Imagens dos discos. uso: node ferramentas/discos.js
// Cria em discos/herois e discos/monstros só o que faltar (desenho original; nunca apaga arte sua)
// e refaz, com as imagens atuais, discos/completos (o disco como aparece no jogo) e discos/folha.png.
import fs from 'node:fs';
import { HEROIS, INIMIGOS } from '../js/dados.js';
import { abrir } from './navegador.js';

const raiz = new URL('../discos/', import.meta.url), tipos = { ...HEROIS, ...INIMIGOS };
for (const d of ['herois', 'monstros', 'completos']) fs.mkdirSync(new URL(d, raiz), { recursive: true });
const n = await abrir();
const gravar = async (arq, e) => fs.writeFileSync(new URL(arq, raiz), Buffer.from((await n.js(e)).split(',')[1], 'base64'));
const arte = corpo => `import('/js/arte.js').then(async a=>{await a.discosProntos;const c=document.createElement('canvas'),x=c.getContext('2d');${corpo};return c.toDataURL()})`;
try {
  for (const t in tipos) {
    const arq = `${HEROIS[t] ? 'herois' : 'monstros'}/${t}.png`;
    if (fs.existsSync(new URL(arq, raiz))) continue;
    await gravar(arq, arte(`c.width=c.height=512;x.translate(256,256);x.scale(512/202,512/202);a.original(x,'${t}')`)); console.log('criado', arq);
  }
  await n.cmd('Page.reload'); await new Promise(r => setTimeout(r, 1500));
  for (const t in tipos) await gravar(`completos/${t}.png`, arte(`c.width=c.height=1024;x.drawImage(a.disco('${t}',1024),0,0)`));
  const lista = Object.entries(tipos).map(([t, d]) => [t, d.nome]);
  await gravar('folha.png', arte(`await document.fonts.load("30px 'Lilita One'");const l=${JSON.stringify(lista)};c.width=1560;c.height=Math.ceil(l.length/6)*300;
    x.fillStyle='#f0dcb0';x.fillRect(0,0,1560,c.height);x.textAlign='center';x.fillStyle='#24161c';x.font="28px 'Lilita One'";
    l.forEach(([t,nome],i)=>{const X=i%6*260,Y=Math.floor(i/6)*300;x.drawImage(a.disco(t,220),X+20,Y+20);x.fillText(nome,X+130,Y+278)})`));
  console.log('pronto: discos/completos e discos/folha.png');
} finally { await n.fechar(); }
