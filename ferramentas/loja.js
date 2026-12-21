// Gera as imagens da página da Google Play em loja/: capturas 1080×1920, destaque 1024×500 e ícone 512.
// uso: node ferramentas/loja.js
import fs from 'node:fs';
import { abrir, espera } from './navegador.js';

const PASTA = new URL('../loja/', import.meta.url);
fs.mkdirSync(PASTA, { recursive: true });
const SALVO = { fase: 22, ouro: 1450, estrelas: [...Array(22).fill(3), ...Array(8).fill(0)].map((e, i) => i % 5 === 3 && i < 22 ? 2 : e),
  niveis: { guerreiro: 9, curandeira: 8, arqueira: 9, guardia: 8, mago: 10, gelida: 8, ladino: 7, barda: 8 }, equipe: ['guerreiro', 'mago', 'arqueira', 'curandeira'] };

const n = await abrir({ w: 360, h: 640, dpr: 3 });
const so = `document.querySelector('#baixar')?.remove();document.querySelector('#mr-portfolio-btn')?.closest('nav')?.remove();`;
const reabrir = async () => { const d = new Date(), hoje = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  await n.recarregar(JSON.stringify({ ...SALVO, semana: { ultimo: hoje, seguidos: 4 } })); await espera(700); await n.js(so); await n.js(`document.fonts.ready.then(()=>1)`); };
const foto = async nome => { await espera(350); await n.foto(new URL(nome + '.png', PASTA)); };
const aba = async a => { await n.js(`document.querySelector('[data-aba=${a}]').click()`); await espera(400); };
try {
  await reabrir();
  // 1. trilha no meio do caminho
  await n.js(`document.querySelector('#trilha .atual, #trilha .no:not(.trancada)')?.scrollIntoView({block:'center'})`);
  await n.js(`(()=>{const t=document.querySelector('#trilha'),a=[...t.querySelectorAll('.no')][22];if(a)t.scrollTop+=a.getBoundingClientRect().top-t.getBoundingClientRect().top-t.clientHeight*.45})()`);
  await foto('tela-1-trilha');
  // 2. mirando numa luta do Recife Afundado
  await n.js(`jogo.jogar(26)`); await espera(700);
  await n.js(`document.querySelector('#especial').click()`); await espera(600);
  const q = await n.js(`(()=>{const b=jogo.tela.estado,d=b.discos.find(x=>x.id===jogo.tela.selecionado),m=b.discos.filter(x=>x.vivo&&x.time).sort((a,c)=>a.y-c.y).pop(),p=jogo.tela.naPagina(d.id),a=Math.atan2(m.y-d.y,m.x-d.x);return{...p,ax:p.x+Math.cos(a)*100*p.esc,ay:p.y+Math.sin(a)*100*p.esc}})()`);
  await n.puxar(q.x, q.y, q.ax, q.ay); await foto('tela-2-mira'); await n.toque('touchEnd'); await espera(2500);
  // 3. poder especial armado, no Castelo Sombrio
  await n.js(`jogo.jogar(23)`); await espera(700); await n.js(`document.querySelector('#especial').click()`); await espera(600);
  await n.js(`jogo.tela.estado.energia=100;jogo.tela.escolherHeroi(2)`); await espera(200);
  await n.js(`document.querySelector('#especial').click()`); await foto('tela-3-especial');
  // 4. arrumando os heróis antes da luta no Pico Gelado
  await reabrir(); await n.js(`jogo.jogar(17)`); await espera(700); await foto('tela-4-arrumar');
  // 5. desafios do dia
  await reabrir(); await aba('desafios'); await foto('tela-5-desafios');
  // 6. heróis
  await aba('herois'); await foto('tela-6-herois');

  // destaque 1024×500: discos dos heróis sobre o fundo do bosque, com o nome do jogo
  await n.cmd('Emulation.setDeviceMetricsOverride', { width: 1024, height: 500, deviceScaleFactor: 1, mobile: false });
  const d = await n.js(`import('/js/arte.js').then(async a=>{await a.discosProntos;await document.fonts.load("120px 'Lilita One'");
    const c=document.createElement('canvas');c.width=1024;c.height=500;const x=c.getContext('2d');
    const g=x.createLinearGradient(0,0,0,500);g.addColorStop(0,'#3d7a52');g.addColorStop(1,'#1f4430');x.fillStyle=g;x.fillRect(0,0,1024,500);
    x.fillStyle='rgba(255,240,200,.07)';for(let i=0;i<40;i++){x.beginPath();x.arc((i*197)%1024,(i*131)%500,8+(i*7)%30,0,7);x.fill();}
    x.fillStyle='rgba(0,0,0,.25)';x.beginPath();x.ellipse(512,500,620,150,0,0,7);x.fill();
    const lugar=[['guerreiro',150,330,190],['mago',330,370,150],['arqueira',700,370,150],['curandeira',880,330,190],['guardia',520,395,120]];
    for(const[h,px,py,t]of lugar){x.fillStyle='rgba(20,10,15,.35)';x.beginPath();x.ellipse(px+6,py+t*.44,t*.46,t*.14,0,0,7);x.fill();x.drawImage(a.disco(h,t),px-t/2,py-t/2,t,t);}
    x.textAlign='center';x.font="104px 'Lilita One'";x.lineJoin='round';
    x.lineWidth=18;x.strokeStyle='#2b1a22';x.strokeText('Heróis do Peteleco',512,150);
    const t=x.createLinearGradient(0,70,0,160);t.addColorStop(0,'#fff3c4');t.addColorStop(1,'#f2b33d');x.fillStyle=t;x.fillText('Heróis do Peteleco',512,150);
    x.font="40px 'Lilita One'";x.lineWidth=10;x.strokeText('Mire e derrube os monstros!',512,215);x.fillStyle='#fff';x.fillText('Mire e derrube os monstros!',512,215);
    return c.toDataURL()})`);
  fs.writeFileSync(new URL('destaque-1024x500.png', PASTA), Buffer.from(d.split(',')[1], 'base64'));
  fs.copyFileSync(new URL('../icones/icone-512.png', import.meta.url), new URL('icone-512.png', PASTA));
  if (n.erros.length) console.log('erros na página:', n.erros);
  console.log('imagens em loja/:', fs.readdirSync(PASTA).join(', '));
} finally { await n.fechar(); }
