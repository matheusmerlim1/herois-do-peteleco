// A IA testa lançamentos numa cópia da batalha e fica com o melhor; "erro" desvia a mira.
import { clonar, lancar, passo, disponiveis } from './batalha.js';

function nota(antes, depois, time) {
  let n = 0;
  if (antes.regra && time === 0) n += (depois.fim === 'vitoria' ? 400 : 0) + (antes.regra.objetivo === 'combo' ? depois.maiorCombo * 12 : 0);
  for (const d of depois.discos) {
    const a = antes.discos.find(x => x.id === d.id);
    const perdeu = (a ? a.hp + a.escudo : 0) - (d.hp + d.escudo), caiu = a?.vivo && !d.vivo;
    if (!a && antes.regra) continue; // chegou na onda nova
    if (d.time === time) n += -perdeu * .7 - (caiu ? 30 : 0) + (d.furia > 1 && a?.furia === 1 ? 9 : 0);
    else n += perdeu + (caiu ? 40 : 0) + (d.gelo && !a?.gelo ? 12 : 0) + (d.veneno > (a?.veneno || 0) ? 10 : 0);
  }
  return n;
}

// Gerador: a tela roda alguns testes por quadro, para não travar celular fraco.
export function* pensar(b, { amostras = 40, erro = .05, sorteio = Math.random } = {}) {
  const meus = disponiveis(b), outros = b.discos.filter(d => d.vivo && d.time !== b.vez);
  let melhor = null;
  for (let i = 0; i < amostras; i++) {
    const d = meus[i % meus.length], alvo = outros[Math.floor(sorteio() * outros.length)];
    const ang = sorteio() < .6 ? Math.atan2(alvo.y - d.y, alvo.x - d.x) + (sorteio() - .5) * .35 : sorteio() * Math.PI * 2;
    const forca = .75 + sorteio() * .25, c = clonar(b);
    lancar(c, d.id, ang, forca);
    for (let k = 0; k < 900 && c.fase === 'movendo'; k++) passo(c);
    const n = nota(b, c, b.vez);
    if (!melhor || n > melhor.n) melhor = { id: d.id, ang, forca, n };
    yield;
  }
  melhor.ang += (sorteio() + sorteio() - 1) * erro * 2;
  return melhor;
}
export function escolher(b, op) {
  const g = pensar(b, op);
  for (;;) { const r = g.next(); if (r.done) return r.value; }
}
