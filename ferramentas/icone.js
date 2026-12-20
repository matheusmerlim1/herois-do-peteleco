// Gera os ícones a partir do próprio retrato do guerreiro. uso: node ferramentas/icone.js
import fs from 'node:fs';
import { abrir } from './navegador.js';
const n = await abrir();
for (const px of [192, 512]) {
  const d = await n.js(`import('/js/arte.js').then(async a=>{await a.discosProntos;const c=document.createElement('canvas');c.width=c.height=${px};const x=c.getContext('2d');x.scale(${px}/100,${px}/100);
    x.fillStyle='#e6cf94';x.fillRect(0,0,100,100);x.fillStyle='#b8321b';x.beginPath();x.moveTo(0,100);x.lineTo(0,62);x.lineTo(50,30);x.lineTo(72,52);x.lineTo(34,100);x.fill();
    x.fillStyle='rgba(36,22,28,.3)';x.beginPath();x.arc(54,52,34,0,7);x.fill();x.drawImage(a.disco('guerreiro',${px}*.7),17,12,68,68);return c.toDataURL()})`);
  fs.writeFileSync(new URL(`../icones/icone-${px}.png`, import.meta.url), Buffer.from(d.split(',')[1], 'base64'));
}
await n.fechar();
