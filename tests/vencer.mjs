// Joga no navegador até a luta aberta acabar: monstros por um fio, heróis fortes, marcas no caminho do disco.
import { espera } from '../ferramentas/navegador.js';
export async function jogarAteVencer(n) {
  await n.js(`jogo.tela.iniciar();jogo.tela.estado.discos.forEach(d=>{if(d.time)d.hp=1;else d.hp=d.hpMax=900});if(jogo.tela.estado.regra?.rodadas)jogo.tela.estado.regra.rodadas=99;if(jogo.tela.estado.regra?.n)jogo.tela.estado.regra.n=1`);
  for (let i = 0; i < 25 && !(await n.js(`jogo.tela.estado?.fim`)); i++) {
    if (!(await n.js(`jogo.tela.minhaVez()`))) { await espera(300); i--; continue; }
    const t = await n.js(`(()=>{const b=jogo.tela.estado;b.discos.forEach(x=>{if(x.time&&x.vivo)x.hp=1});const d=b.discos.find(x=>x.id===jogo.tela.selecionado),m=b.discos.filter(x=>x.vivo&&x.time)[0],p=jogo.tela.naPagina(d.id),a=Math.atan2(m.y-d.y,m.x-d.x);b.alvos.forEach((x,i)=>{x.x=d.x+Math.cos(a)*(d.r+8+i*6);x.y=d.y+Math.sin(a)*(d.r+8+i*6)});return{...p,ax:p.x+Math.cos(a)*118*p.esc,ay:p.y+Math.sin(a)*118*p.esc}})()`);
    await n.puxar(t.x, t.y, t.ax, t.ay); await n.toque('touchEnd'); await espera(300);
  }
  for (let i = 0; i < 100 && !(await n.js(`document.querySelector('#janela').open`)); i++) await espera(100);
}
