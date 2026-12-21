// Tela da batalha: lê o estado de batalha.js, desenha, recebe o dedo e solta o peteleco.
import { LARGURA, ALTURA, INIMIGOS, HEROIS } from './dados.js';
import { criarBatalha, lancar, passo, disponiveis, preverCaminho, vivos, armar, HEROI, ZONA, posicionar, trocar, arrumar, iniciar } from './batalha.js';
import { DT, rapidez } from './fisica.js';
import { pensar } from './ia.js';
import { disco, sombra, ARO, cenario, obstaculo, esquecer } from './arte.js';
import { tocar, vibrar } from './som.js';
import { gemasDoMonstro } from './tesouro.js';

const PUXAO = 115, MINIMO = .14; // arrasto para força total; abaixo do mínimo, cancela
const TINTA = '#24161c', LETRA = "'Lilita One', sans-serif";
const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function criarTela(canvas, { aoMudar, aoFim, aoDizer }) {
  const c = canvas.getContext('2d');
  let gemas = 0; // soltas pelos monstros nesta luta (só ficam com a vitória)
  let b = null, regiao = 0, ia = {}, fundo = null, pintado = '', esc = 1, ox = 0, oy = 0, dpr = 1, rodando = false, laco = 0, pausado = false;
  let sel = 0, mira = null, puxo = null, cpu = null, sobra = 0, trava = 0, trauma = 0, fortes = true, final = null, agora = 0, fimEm = 0, semente = 1, guia = false;
  let pega = null, fx = [], fila = [], vista = new Map(), rastro = [], pulos = new Map();

  const doDisco = id => b.discos.find(d => d.id === id);
  const minhaVez = () => b && b.fase === 'mirar' && b.vez === HEROI && !b.fim;
  const arrumando = () => b?.fase === 'posicionar';

  function medir() {
    const q = canvas.getBoundingClientRect();
    if (!q.width || !b) return;
    dpr = Math.min(3, devicePixelRatio || 1);
    const w = Math.round(q.width * dpr), h = Math.round(q.height * dpr), feito = `${w} ${h} ${regiao} ${semente}`;
    if (feito === pintado) return;
    pintado = feito;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } // mudar o tamanho apaga o campo
    esc = Math.min(q.width / LARGURA, q.height / ALTURA);
    ox = (q.width - LARGURA * esc) / 2; oy = (q.height - ALTURA * esc) / 2;
    if (!fundo) { fundo = document.createElement('canvas'); fundo.addEventListener('contextrestored', () => { pintado = ''; medir(); }); }
    fundo.width = w; fundo.height = h; // sempre a mesma imagem: cada uma ocupa uns 7 MB
    const f = fundo.getContext('2d');
    f.setTransform(esc * dpr, 0, 0, esc * dpr, ox * dpr, oy * dpr);
    cenario(f, regiao, b.arena, { x: -ox / esc, y: -oy / esc, w: q.width / esc, h: q.height / esc }, semente);
    desenhar(0); // já repinta, senão a tela mostra um quadro vazio
  }
  new ResizeObserver(medir).observe(canvas);
  // sem memória de vídeo, o celular apaga as imagens: refaz todas quando ela volta
  const refazer = () => { esquecer(); fundo = null; pintado = ''; medir(); };
  canvas.addEventListener('contextrestored', refazer);
  addEventListener('imagens-perdidas', refazer);

  function comecar(fase, indice, equipe, niveis, op) {
    b = criarBatalha(fase, equipe, niveis, op.alvos || [], op.extras || {}); regiao = fase.regiao; ia = op.ia; semente = indice + 1; guia = op.guia;
    gemas = 0; fx = []; fila = []; rastro = []; vista = new Map(); pulos = new Map(); cpu = null; mira = puxo = null;
    fimEm = trava = trauma = sobra = 0; final = null; pausado = false; pega = null; sel = disponiveis(b)[0].id;
    if (op.arrumar) { b.fase = 'posicionar'; arrumar(b, op.formacao); }
    medir(); aoMudar();
    if (!rodando) { rodando = true; let antes = performance.now(); const volta = ++laco; requestAnimationFrame(function q(t) { if (!rodando || volta !== laco) return; requestAnimationFrame(q); const dt = Math.min(.05, (t - antes) / 1000); antes = t; quadro(dt); }); } // agenda antes de desenhar: um erro não congela o jogo
  }

  // ---------- controle ----------
  const ponto = e => { const q = canvas.getBoundingClientRect(); return { x: (e.clientX - q.left - ox) / esc, y: (e.clientY - q.top - oy) / esc }; };
  canvas.addEventListener('pointerdown', e => {
    if (!b || pausado || puxo) return;
    const q = ponto(e), perto = (d, folga) => Math.hypot(d.x - q.x, d.y - q.y) < d.r + folga;
    const inimigo = b.discos.find(d => d.vivo && d.time !== HEROI && perto(d, 2));
    if (inimigo) aoDizer(`${INIMIGOS[inimigo.tipo].nome}: ${INIMIGOS[inimigo.tipo].resumo}`);
    if (arrumando()) {
      const d = vivos(b, HEROI).filter(x => perto(x, 12)).sort((m, n) => Math.hypot(m.x - q.x, m.y - q.y) - Math.hypot(n.x - q.x, n.y - q.y))[0];
      if (!d) return;
      sel = d.id; pega = { id: e.pointerId, d, dx: d.x - q.x, dy: d.y - q.y, x: d.x, y: d.y }; tocar('clique'); vibrar(8); aoMudar();
      try { canvas.setPointerCapture(e.pointerId); } catch { /* toque já solto */ }
      return;
    }
    if (!minhaVez()) return;
    const meu = disponiveis(b).filter(d => perto(d, 16)).sort((m, n) => Math.hypot(m.x - q.x, m.y - q.y) - Math.hypot(n.x - q.x, n.y - q.y))[0];
    if (meu) escolherHeroi(meu.id);
    else { const ja = b.discos.find(d => d.vivo && d.time === HEROI && perto(d, 4)); if (ja) aoDizer(`${HEROIS[ja.tipo].nome} já jogou. Use os outros primeiro.`); }
    puxo = { id: e.pointerId, x: q.x, y: q.y };
    try { canvas.setPointerCapture(e.pointerId); } catch { /* toque já solto */ }
  });
  canvas.addEventListener('pointermove', e => {
    if (pega && e.pointerId === pega.id) { const q = ponto(e); posicionar(b, pega.d.id, q.x + pega.dx, q.y + pega.dy); return; }
    if (!puxo || e.pointerId !== puxo.id || !minhaVez()) return;
    const q = ponto(e), dx = q.x - puxo.x, dy = q.y - puxo.y; // o disco vai para onde o dedo arrasta
    apontar(Math.atan2(dy, dx), Math.min(1, Math.hypot(dx, dy) / PUXAO));
  });
  canvas.addEventListener('pointerup', e => {
    if (!pega || e.pointerId !== pega.id) return;
    const q = ponto(e), { d, x, y } = pega, outro = vivos(b, HEROI).find(o => o !== d && Math.hypot(o.x - q.x, o.y - q.y) < o.r + 4);
    pega = null; // soltou em cima de outro herói: os dois trocam de lugar
    if (outro && trocar(b, d, outro, x, y)) { tocar('toque', .6); vibrar(12); }
    aoMudar();
  });
  canvas.addEventListener('pointerup', e => { if (!puxo || e.pointerId !== puxo.id) return; puxo = null; soltar(); });
  canvas.addEventListener('pointercancel', () => { puxo = null; mira = null; pega = null; });

  function apontar(ang, forca) {
    if (forca >= 1 && mira && mira.forca < 1) vibrar(12); // avisa no dedo que chegou à força total
    mira = forca < MINIMO ? { ang, forca, pts: [], alvo: 0 } : { ang, forca, ...preverCaminho(b, sel, ang, forca) };
  }
  function soltar() {
    const m = mira; mira = null;
    if (m && m.forca >= MINIMO && minhaVez() && lancar(b, sel, m.ang, m.forca)) { guia = false; aoMudar(); }
  }
  function escolherHeroi(id) {
    if (arrumando() && vivos(b, HEROI).some(d => d.id === id)) { sel = id; tocar('clique'); aoMudar(); return true; }
    if (!minhaVez() || !disponiveis(b).some(d => d.id === id)) return false;
    if (sel !== id) { sel = id; mira = null; tocar('clique'); }
    aoMudar(); return true;
  }
  document.addEventListener('keydown', e => {
    if (arrumando() && !pausado && !e.target.closest?.('button')) { // setas movem o herói escolhido
      const d = doDisco(sel), m = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key];
      if (m) { posicionar(b, sel, d.x + m[0], d.y + m[1]); e.preventDefault(); }
      return;
    }
    if (!minhaVez() || pausado || (e.target.closest?.('button') && !e.key.startsWith('Arrow'))) return;
    const m = mira || { ang: -Math.PI / 2, forca: .8 }, passoAng = e.shiftKey ? .01 : .05;
    if (e.key === 'ArrowLeft') apontar(m.ang - passoAng, m.forca);
    else if (e.key === 'ArrowRight') apontar(m.ang + passoAng, m.forca);
    else if (e.key === 'ArrowUp') apontar(m.ang, Math.min(1, m.forca + .05));
    else if (e.key === 'ArrowDown') apontar(m.ang, Math.max(MINIMO, m.forca - .05));
    else if (e.key === 'Enter' || e.key === ' ') { if (!mira) apontar(m.ang, m.forca); else soltar(); }
    else if (e.key === 'Escape') mira = null;
    else return;
    e.preventDefault();
  });

  // ---------- acontecimentos ----------
  const poeira = (x, y, n, cor, v = 160) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, q = v * (.3 + Math.random()); fx.push({ t: 'po', x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, cor, r: 2 + Math.random() * 3, vida: .45, d: .45 }); } };
  const texto = (x, y, s, cor, tam = 24) => fx.push({ t: 'texto', x: Math.max(34, Math.min(LARGURA - 34, x + (Math.random() - .5) * 14)), y: y - 24, s, cor, tam, vida: .95, d: .95 });
  const anel = (x, y, raio, cor) => fx.push({ t: 'anel', x, y, raio, cor, vida: .4, d: .4 });
  const ver = id => { if (!vista.has(id)) vista.set(id, { hp: null, pisca: 0, some: 0, amassa: 0, ang: 0 }); return vista.get(id); };

  const agitado = () => fortes && !calmo();
  const tremer = t => { trauma = Math.min(1, trauma + t); }; // os golpes somam, não recomeçam
  const amassar = (id, ang, f) => { const v = ver(id); v.amassa = .26; v.ang = ang; v.forca = Math.min(1, f); };

  function mostrar(e) {
    const f = (e.vn || 600) / 700;
    if (e.t === 'lancar') { tocar('lancar', e.forca); rastro = []; }
    if (e.t === 'especial') { const d = doDisco(e.id); fx.push({ t: 'nome', s: HEROIS[d.tipo].especial.nome, vida: 1.3, d: 1.3 }); anel(e.x, e.y, 120, '#ffe066'); poeira(e.x, e.y, 26, '#ffe066', 340); tremer(.45); tocar('especial'); vibrar(60); aoMudar(); }
    if (e.t === 'dano') {
      const v = ver(e.id); v.pisca = .16;
      const forte = e.modo === 'batida', meu = doDisco(e.id).time === HEROI;
      texto(e.x, e.y, e.q, e.modo === 'veneno' ? '#b6f06a' : meu ? '#ff8d7a' : '#ffe066', forte ? Math.min(38, 22 + e.q / 3) : 20);
      if (forte) { tocar('batida', e.q / 30, e.combo); vibrar(Math.min(40, 10 + e.q)); poeira(e.x, e.y, 9, '#fff3c4', 220); trava = Math.min(.06, .03 + e.q / 1500); tremer(Math.min(.5, .22 + e.q / 160)); const l = doDisco(b.lancado), a = Math.atan2(e.y - l.y, e.x - l.x); amassar(e.id, a, .5 + e.q / 60); amassar(l.id, a, .5); if (e.combo > 1) fx.push({ t: 'combo', n: e.combo, vida: .9, d: .9 }); }
      else if (e.modo === 'veneno') tocar('veneno'); else if (e.modo === 'espinho' || e.modo === 'carambola') tocar('toque');
      aoMudar();
    }
    if (e.t === 'cura') { if (e.q) texto(e.x, e.y, '+' + e.q, '#9df58b'); anel(e.x, e.y, 44, '#9df58b'); tocar('cura'); aoMudar(); }
    if (e.t === 'flecha') { fx.push({ t: 'flecha', ...e, vida: .16, d: .16 }); tocar('flecha'); }
    if (e.t === 'raio') { fx.push({ t: 'raio', ...e, vida: .32, d: .32 }); anel(e.ax, e.ay, 34, '#fff27a'); tocar('raio'); }
    if (e.t === 'explosao') { fx.push({ t: 'explosao', ...e, vida: .5, d: .5 }); poeira(e.x, e.y, 16, '#ffb12e', 320); tremer(.6); tocar('explosao'); vibrar(50); }
    if (e.t === 'escudo') { anel(e.x, e.y, 46, '#ffe08a'); texto(e.x, e.y, 'Escudo', '#ffe08a', 18); tocar('escudo'); }
    if (e.t === 'furia') { anel(e.x, e.y, 46, '#ff9ccb'); texto(e.x, e.y, 'Fúria', '#ffb3d7', 18); tocar('furia'); }
    if (e.t === 'gelo') { anel(e.x, e.y, 50, '#bdeeff'); texto(e.x, e.y + 22, 'Congelou', '#bdeeff', 18); tocar('gelo'); }
    if (e.t === 'veneno') { texto(e.x, e.y + 22, 'Veneno', '#b6f06a', 18); tocar('veneno'); }
    if (e.t === 'levanta') { anel(e.x, e.y, 50, '#d9b8ff'); texto(e.x, e.y, 'Levantou!', '#e3ccff', 18); tocar('levanta'); ver(e.id).some = 0; aoMudar(); }
    if (e.t === 'divide') { poeira(e.x, e.y, 18, '#8fe05a', 260); texto(e.x, e.y, 'Dividiu!', '#b9ec8c', 20); }
    if (e.t === 'morte') { const d = doDisco(e.id); if (d.time !== HEROI) { const g = gemasDoMonstro(d.chefe); if (g) { gemas += g; fx.push({ t: 'gema', x: d.x, y: d.y, n: g, vida: 1.1, d: 1.1 }); tocar('cura', .6); } } ver(e.id).some = .35; poeira(d.x, d.y, 18, d.time ? '#ff9d7a' : '#ffe9a9', 280); tocar('morte'); tremer(.3); if (!vivos(b, d.time).length) { final = { x: d.x, y: d.y, t: 1 }; trava = .13; tremer(.5); } aoMudar(); }
    if (e.t === 'parede' || e.t === 'toque') { tocar(e.t, f); poeira(e.x, e.y, 3, '#fff3d6', 90); const l = doDisco(b.lancado); if (Math.hypot(l.x - e.x, l.y - e.y) < l.r * 2) amassar(l.id, Math.atan2(l.vy, l.vx), f); }
    if (e.t === 'chega') { anel(e.x, e.y, 60, '#ff8d7a'); poeira(e.x, e.y, 12, '#fff3c4', 200); }
    if (e.t === 'onda') { fx.push({ t: 'nome', s: 'Lá vem mais!', vida: 1.2, d: 1.2 }); tocar('furia'); aoMudar(); }
    if (e.t === 'cristal') { poeira(e.x, e.y, 20, '#c9f2ff', 260); anel(e.x, e.y, 36, '#c9f2ff'); tremer(.18); tocar('gelo'); vibrar(15); }
    if (e.t === 'alvo') { anel(e.x, e.y, 34, '#ffe066'); poeira(e.x, e.y, 12, '#ffe066', 200); texto(e.x, e.y - 10, `${e.n}/${e.de}`, '#ffe066', 24); tocar('cura'); vibrar(15); aoMudar(); }
    if (e.t === 'alvosVoltam') { for (const a of b.alvos) anel(a.x, a.y, 30, '#fff3c4'); aoDizer('As marcas voltaram: pegue todas na mesma jogada.'); }
    if (e.t === 'mola') { tocar('mola'); pulos.set(`${e.ox},${e.oy}`, .25); }
    if (e.t === 'perdeu') aoDizer(e.time ? 'Os monstros estão congelados. Jogue de novo!' : 'Sua equipe perdeu a vez.');
    if (e.t === 'vez') {
      if (e.time === HEROI) { const l = disponiveis(b); if (!l.some(d => d.id === sel)) sel = l[0].id; else if (doDisco(sel).agiu) sel = l[0].id; }
      aoMudar();
    }
    if (e.t === 'fim') { fimEm = agora + 1.1; aoMudar(); }
  }

  // ---------- tempo ----------
  function quadro(dt) {
    if (!b || !fundo) return;
    if (!pausado) {
      agora += dt;
      if (trava > 0) trava -= dt;
      else {
        sobra += final?.t > 0 && agitado() ? dt * .3 : dt; // golpe final em câmera lenta
        while (sobra >= DT && trava <= 0) {
          sobra -= DT;
          if (b.fase === 'movendo') passo(b);
          for (const e of b.ev) e.atraso ? fila.push({ em: agora + e.atraso, e }) : mostrar(e);
          b.ev.length = 0;
        }
        if (trava > 0) sobra = 0;
      }
      fila = fila.filter(x => x.em > agora || (mostrar(x.e), false));
      if (b.fase === 'movendo') { const d = doDisco(b.lancado); if (d.vivo) rastro.push({ x: d.x, y: d.y, v: rapidez(d) }); if (rastro.length > 26) rastro.shift(); } else rastro.shift();
      for (const f of fx) f.vida -= dt;
      fx = fx.filter(f => f.vida > 0);
      trauma = Math.max(0, trauma - dt * 1.5);
      if (final) final.t -= dt;
      for (const [k, v] of pulos) v > dt ? pulos.set(k, v - dt) : pulos.delete(k);
      pensarCpu();
      if (fimEm && agora > fimEm) { fimEm = 0; aoFim(b); }
    }
    desenhar(dt);
  }
  function pensarCpu() {
    if (b.fase !== 'mirar' || b.vez === HEROI || b.fim) { cpu = null; return; }
    cpu ??= { g: pensar(b, ia), desde: agora };
    if (!cpu.r) { const t = performance.now(); while (!cpu.r && performance.now() - t < 7) { const q = cpu.g.next(); if (q.done) cpu.r = q.value; } if (cpu.r) cpu.mira = agora; return; }
    if (agora - cpu.desde > .7 && agora - cpu.mira > .55) { const j = cpu.r; cpu = null; lancar(b, j.id, j.ang, j.forca); }
  }

  // ---------- desenho ----------
  const circ = (x, y, r) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); };
  function escrever(s, x, y, tam, cor, alfa = 1) {
    c.globalAlpha = alfa; c.font = `${tam}px ${LETRA}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.lineWidth = tam * .28; c.strokeStyle = TINTA; c.strokeText(s, x, y); c.fillStyle = cor; c.fillText(s, x, y); c.globalAlpha = 1;
  }
  function desenharDisco(d, dt) {
    const v = ver(d.id);
    if (!d.vivo) { if (v.some <= 0) return; v.some -= pausado ? 0 : dt; }
    v.hp = v.hp === null ? d.hp : v.hp + (d.hp - v.hp) * Math.min(1, dt * 9);
    v.pisca = Math.max(0, v.pisca - dt); v.amassa = Math.max(0, v.amassa - dt);
    const r = d.r * (d.vivo ? 1 + v.pisca * .9 : Math.max(0, v.some / .35)), pode = d.time === HEROI && (arrumando() || minhaVez() && disponiveis(b).includes(d));
    const px = d.r * 2 * esc * dpr, fosco = d.time === HEROI && minhaVez() && !pode;
    const ls = r * 2.75; c.drawImage(sombra(d.r * 2.75 * esc * dpr), d.x - ls / 2 + 6, d.y - ls / 2 + 10, ls, ls);
    if (d.especial || (b.armado && minhaVez() && d.id === sel)) { // raios do especial
      c.save(); c.translate(d.x, d.y); if (!calmo()) c.rotate(agora * 1.6); c.beginPath();
      for (let i = 0; i < 28; i++) { const a = i * Math.PI / 14, q = r + (i % 2 ? 6 : 19); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
      c.closePath(); c.fillStyle = '#ffd23c'; c.fill(); c.lineWidth = 3; c.strokeStyle = TINTA; c.lineJoin = 'round'; c.stroke(); c.restore();
    }
    // lateral da peça, para o disco ter espessura
    c.fillStyle = TINTA; circ(d.x, d.y + 5.5, r); c.fill(); c.fillStyle = d.time === HEROI ? '#1f5a2c' : '#6d1226'; circ(d.x, d.y + 4, r - 1.2); c.fill();
    if (pode) {
      const s = d.id === sel;
      c.lineWidth = s ? 4 : 2.5; c.strokeStyle = s ? '#fff' : 'rgba(255,255,255,.75)';
      circ(d.x, d.y, r + (s ? 6 + (calmo() ? 0 : Math.sin(agora * 5) * 1.6) : 3.5)); c.stroke();
    }
    c.save();
    c.translate(d.x, d.y);
    const vel = rapidez(d);
    if (!calmo() && v.amassa > 0) { // achata no sentido da batida e volta balançando
      const q = v.amassa / .26, k = .24 * v.forca * q * Math.cos((1 - q) * 8);
      c.rotate(v.ang); c.scale(1 - k, 1 + k); c.rotate(-v.ang);
    } else if (!calmo() && vel > 450) { const a = Math.atan2(d.vy, d.vx), k = Math.min(.1, (vel - 450) / 5000); c.rotate(a); c.scale(1 + k, 1 - k); c.rotate(-a); }
    c.drawImage(disco(d.tipo, px, fosco, 'base'), -r, -r, r * 2, r * 2);
    const falta = 1 - Math.max(0, v.hp / d.hpMax);
    if (falta > .005) { // a borda se apaga conforme a vida cai
      c.beginPath(); c.arc(0, 0, r * ARO.r / 101, -Math.PI / 2 - falta * Math.PI * 2, -Math.PI / 2);
      c.lineWidth = r * .125; c.lineCap = 'butt'; c.strokeStyle = '#15090f'; c.stroke();
    }
    c.drawImage(disco(d.tipo, px, fosco, 'cima'), -r, -r, r * 2, r * 2);
    if (v.pisca > 0) { c.globalAlpha = v.pisca * (agitado() ? 4.5 : 1.5); c.fillStyle = '#fff'; circ(0, 0, r); c.fill(); c.globalAlpha = 1; }
    c.restore();
    if (!d.vivo) return;
    if (d.gelo) { c.fillStyle = 'rgba(150,225,255,.6)'; circ(d.x, d.y, r); c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#fff'; c.stroke(); c.beginPath(); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + .5; c.moveTo(d.x - Math.cos(a) * r * .6, d.y - Math.sin(a) * r * .6); c.lineTo(d.x + Math.cos(a) * r * .6, d.y + Math.sin(a) * r * .6); } c.stroke(); }
    if (d.veneno) for (let i = 0; i < 3; i++) { const f = (agora * .8 + i / 3) % 1; c.globalAlpha = 1 - f; c.fillStyle = '#a5ea4f'; circ(d.x + (i - 1) * r * .6, d.y + r * .3 - f * r * 1.3, 3.5); c.fill(); c.globalAlpha = 1; }
    if (d.escudo) { c.lineWidth = 3.5; c.strokeStyle = '#ffe08a'; c.setLineDash([9, 5]); circ(d.x, d.y, r + 3); c.stroke(); c.setLineDash([]); }
    if (d.furia > 1) { c.lineWidth = 3; c.strokeStyle = '#ff6fb0'; c.beginPath(); for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, q = r + (i % 2 ? 3 : 9); c.lineTo(d.x + Math.cos(a) * q, d.y + Math.sin(a) * q); } c.closePath(); c.stroke(); }
    if (b.regra?.guarda && d === b.discos[0]) { // coroa de quem precisa ser protegido
      const y = d.y - r - 8 + (calmo() ? 0 : Math.sin(agora * 3) * 2);
      c.beginPath(); for (const [a, h] of [[-15, 6], [-17, -9], [-8, -2], [0, -13], [8, -2], [17, -9], [15, 6]]) c.lineTo(d.x + a, y + h); c.closePath();
      c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = TINTA; c.stroke(); c.fillStyle = '#ffd23c'; c.fill();
    }
    // vida: número dentro do disco
    const n = Math.max(0, Math.round(v.hp));
    escrever(n, d.x, d.y + r * .57, r * (d.chefe ? .52 : .68), v.hp / d.hpMax > .3 ? '#fff' : '#ffb09c');
  }
  function seta(x, y, [vx, vy], r, cor) { // rumo depois do choque
    const v = Math.hypot(vx, vy); if (v < 60) return;
    const ux = vx / v, uy = vy / v, a = r + 5, f = a + 14 + Math.min(44, v / 16);
    c.beginPath(); c.moveTo(x + ux * a, y + uy * a); c.lineTo(x + ux * f, y + uy * f);
    c.moveTo(x + ux * (f - 9) - uy * 7, y + uy * (f - 9) + ux * 7); c.lineTo(x + ux * f, y + uy * f); c.lineTo(x + ux * (f - 9) + uy * 7, y + uy * (f - 9) - ux * 7);
    c.lineCap = c.lineJoin = 'round'; c.lineWidth = 8; c.strokeStyle = TINTA; c.stroke(); c.lineWidth = 4; c.strokeStyle = cor; c.stroke();
  }
  function desenharMira(d, m, cor) {
    if (m.forca < MINIMO) { escrever('Solte para cancelar', Math.max(90, Math.min(LARGURA - 90, d.x)), d.y - d.r - 20, 17, '#fff'); return; }
    // seta de força, para onde o dedo arrasta
    const cs = Math.cos(m.ang), sn = Math.sin(m.ang), f = d.r + 10 + m.forca * 52;
    const em = (x, y) => [d.x + cs * x - sn * y, d.y + sn * x + cs * y];
    c.beginPath();
    for (const q of [[0, -7], [f - 14, -7], [f - 14, -16], [f + 6, 0], [f - 14, 16], [f - 14, 7], [0, 7]]) c.lineTo(...em(...q));
    c.closePath(); c.lineJoin = c.lineCap = 'round'; c.lineWidth = 6; c.strokeStyle = TINTA; c.stroke();
    c.fillStyle = m.forca > .92 ? '#ff5a36' : m.forca > .55 ? '#ffb12e' : '#ffe9a9'; c.fill();
    let ant = { x: d.x, y: d.y }, cam = 0;
    for (const [x, y] of m.pts || []) {
      cam += Math.hypot(x - ant.x, y - ant.y); ant = { x, y };
      if (cam < 15) continue; cam = 0;
      if (Math.hypot(x - d.x, y - d.y) < f + 12) continue;
      circ(x, y, 4.2); c.fillStyle = TINTA; c.fill(); circ(x, y, 2.8); c.fillStyle = cor; c.fill();
    }
    for (const id of m.furados || []) { const x = doDisco(id); c.lineWidth = 4; c.strokeStyle = '#ffe066'; circ(x.x, x.y, x.r + 5); c.stroke(); }
    if (m.alvo) { const x = doDisco(m.alvo); seta(x.x, x.y, m.empurra, x.r, x.time === HEROI ? '#9df58b' : '#ffe066'); seta(ant.x, ant.y, m.volta, d.r, '#fff'); c.setLineDash([6, 5]); c.lineWidth = 3; c.strokeStyle = '#fff'; circ(ant.x, ant.y, d.r); c.stroke(); c.setLineDash([]); }
  }
  function desenhar(dt) {
    try { pintarQuadro(dt); } catch (erro) { // uma imagem perdida não pode deixar só o fundo na tela: refaz tudo no próximo quadro
      esquecer(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; console.error(erro);
    }
  }
  function zonaDeArrumar() {
    c.save(); c.beginPath(); for (let i = 0; i < b.arena.length; i += 2) c.lineTo(b.arena[i], b.arena[i + 1]); c.closePath(); c.clip();
    c.fillStyle = 'rgba(255,248,214,.22)'; c.fillRect(0, ZONA, LARGURA, ALTURA - ZONA);
    c.setLineDash([12, 8]); c.lineWidth = 4; c.strokeStyle = TINTA; c.beginPath(); c.moveTo(0, ZONA); c.lineTo(LARGURA, ZONA); c.stroke();
    c.lineWidth = 2.5; c.strokeStyle = '#fff6dc'; c.stroke(); c.setLineDash([]); c.restore();
    escrever('Arrume sua equipe aqui', LARGURA / 2, ZONA + 20, 19, '#fff6dc');
  }
  function pintarQuadro(dt) {
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(fundo, 0, 0);
    const s = agitado() ? trauma * trauma * 9 : 0, t = agora * 30, e = esc * dpr;
    c.setTransform(e, 0, 0, e, ox * dpr + s * Math.sin(t * 1.7) * e, oy * dpr + s * Math.sin(t * 2.3) * e);
    if (s || final) c.drawImage(fundo, -ox / esc, -oy / esc, canvas.width / e, canvas.height / e);
    if (final && agitado()) { // aproxima do golpe final e volta
      const q = Math.sin(Math.max(0, Math.min(1, final.t)) * Math.PI), z = 1 + .22 * q;
      c.translate(final.x, final.y); c.scale(z, z); c.translate(-final.x, -final.y);
      c.drawImage(fundo, -ox / esc, -oy / esc, canvas.width / e, canvas.height / e);
    }
    for (const o of b.obs) if (o.vivo) obstaculo(c, o, regiao, pulos.get(`${o.x},${o.y}`) || 0, e);
    if (arrumando()) zonaDeArrumar();
    for (const a of b.alvos) if (!a.pego) desenharAlvo(a);
    const l = doDisco(b.lancado);
    if (l && rastro.length > 2) {
      c.lineCap = 'round';
      for (const [cor, larg] of [[l.especial ? '#ffb800' : l.time === HEROI ? HEROIS[l.tipo].cor : '#c7372f', l.especial ? 2 : 1.5], ['#fff6dc', .6]])
        for (let i = 1; i < rastro.length; i++) { c.globalAlpha = i / rastro.length * .75 * Math.min(1, rastro[i].v / 350); c.strokeStyle = cor; c.lineWidth = l.r * larg * i / rastro.length; c.beginPath(); c.moveTo(rastro[i - 1].x, rastro[i - 1].y); c.lineTo(rastro[i].x, rastro[i].y); c.stroke(); }
      c.globalAlpha = 1;
    }
    const meu = doDisco(sel);
    if (mira && minhaVez()) desenharMira(meu, mira, '#fff');
    if (cpu?.r && agora - cpu.mira > 0) { const d = doDisco(cpu.r.id); desenharMira(d, { ...cpu.r, forca: cpu.r.forca * Math.min(1, (agora - cpu.mira) / .4) }, '#ff8d7a'); }
    for (const d of b.discos) desenharDisco(d, dt);
    if (guia && minhaVez() && !mira) desenharGuia(meu);
    for (const f of fx) desenharEfeito(f);
  }
  // marca da meta: estrela dourada girando no chão
  function desenharAlvo(a) {
    const g = calmo() ? 0 : agora * 1.6, p = 1 + (calmo() ? 0 : .08 * Math.sin(agora * 4));
    c.save(); c.translate(a.x, a.y); c.scale(p, p);
    c.globalAlpha = .45; c.fillStyle = '#1a0820'; c.beginPath(); c.ellipse(2, 5, 19, 8, 0, 0, 7); c.fill(); c.globalAlpha = 1;
    c.lineWidth = 4; c.strokeStyle = TINTA; c.fillStyle = 'rgba(255,224,102,.28)'; circ(0, 0, 19); c.fill(); c.stroke();
    c.setLineDash([5, 5]); c.lineDashOffset = -g * 6; c.lineWidth = 2.5; c.strokeStyle = '#fff3c4'; circ(0, 0, 19); c.stroke(); c.setLineDash([]);
    c.rotate(g * .5); c.beginPath();
    for (let k = 0; k < 10; k++) { const q = k * Math.PI / 5 - Math.PI / 2, rr = k % 2 ? 5.5 : 12; c.lineTo(Math.cos(q) * rr, Math.sin(q) * rr); }
    c.closePath(); c.fillStyle = '#ffd23c'; c.fill(); c.lineWidth = 3; c.strokeStyle = TINTA; c.lineJoin = 'round'; c.stroke(); c.restore();
  }
  function desenharGuia(d) {
    const f = calmo() ? 1 : Math.min(1, (agora % 2) / 1.2), x = d.x + 14 * f, y = d.y - 95 * f;
    c.globalAlpha = .9; c.strokeStyle = '#fff'; c.lineWidth = 5; c.setLineDash([2, 10]); c.lineCap = 'round'; c.beginPath(); c.moveTo(d.x, d.y); c.lineTo(x, y); c.stroke(); c.setLineDash([]);
    c.save(); c.translate(x - 6, y); c.scale(.62, .62); c.rotate(-.25);
    const m = new Path2D('M0 0C6-6 14-2 15 5L18 26L38 30C46 32 48 38 47 46L43 66C42 72 38 76 32 76L14 76C8 76 4 73 1 68L-14 44C-17 38-10 32-4 36L4 43Z');
    c.fillStyle = '#fff'; c.fill(m); c.lineWidth = 5; c.strokeStyle = TINTA; c.lineJoin = 'round'; c.stroke(m); c.restore(); c.globalAlpha = 1;
  }
  function desenharEfeito(f) {
    const q = f.vida / f.d;
    if (f.t === 'po') { const k = 1 - q; c.globalAlpha = q; c.fillStyle = f.cor; circ(f.x + f.vx * k * f.d, f.y + f.vy * k * f.d, f.r * q + .5); c.fill(); }
    if (f.t === 'texto') escrever(f.s, f.x, f.y - (1 - q) * 30, f.tam * (q > .85 ? 1.35 - (1 - q) * 2.3 : 1), f.cor, Math.min(1, q * 2.5));
    if (f.t === 'anel') { c.globalAlpha = q; c.strokeStyle = f.cor; c.lineWidth = 7 * q; circ(f.x, f.y, f.raio * (1.2 - q * .7)); c.stroke(); }
    if (f.t === 'explosao') { c.globalAlpha = q * .75; c.fillStyle = '#ff8a2e'; circ(f.x, f.y, f.raio * (1 - q * q * .7)); c.fill(); c.globalAlpha = q; c.fillStyle = '#fff0b0'; circ(f.x, f.y, f.raio * .55 * q); c.fill(); c.lineWidth = 4; c.strokeStyle = '#fff0b0'; circ(f.x, f.y, f.raio * (1 - q * q * .7)); c.stroke(); }
    if (f.t === 'flecha') {
      const k = 1 - q, a = Math.atan2(f.ay - f.y, f.ax - f.x);
      c.save(); c.translate(f.x + (f.ax - f.x) * k, f.y + (f.ay - f.y) * k); c.rotate(a); c.lineCap = 'round';
      c.strokeStyle = TINTA; c.lineWidth = 7; c.beginPath(); c.moveTo(-26, 0); c.lineTo(6, 0); c.stroke(); c.strokeStyle = '#ffe9a9'; c.lineWidth = 3.5; c.stroke();
      c.beginPath(); c.moveTo(16, 0); c.lineTo(2, -7); c.lineTo(2, 7); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = TINTA; c.stroke(); c.restore();
    }
    if (f.t === 'raio') { // zigue-zague entre os dois heróis
      const dx = f.ax - f.x, dy = f.ay - f.y, L = Math.hypot(dx, dy) || 1, n = Math.max(3, Math.round(L / 26));
      c.beginPath(); c.moveTo(f.x, f.y);
      for (let i = 1; i < n; i++) { const k = i / n, v = (i % 2 ? 11 : -11) * (.6 + q * .4); c.lineTo(f.x + dx * k - dy / L * v, f.y + dy * k + dx / L * v); }
      c.lineTo(f.ax, f.ay); c.lineJoin = c.lineCap = 'round'; c.globalAlpha = Math.min(1, q * 2);
      for (const [cor, w] of [[TINTA, 11], ['#ffd23c', 6.5], ['#fffbd6', 2.5]]) { c.strokeStyle = cor; c.lineWidth = w; c.stroke(); } c.globalAlpha = 1;
    }
    if (f.t === 'gema') { // gema subindo de onde o monstro caiu
      const y = f.y - 20 - (1 - q) * 46, s = q > .85 ? 1 + (q - .85) * 3 : 1;
      c.save(); c.globalAlpha = Math.min(1, q * 2.5); c.translate(f.x - (f.n > 1 ? 14 : 0), y); c.scale(s, s); c.lineJoin = 'round';
      c.beginPath(); c.moveTo(-10, -11); c.lineTo(10, -11); c.lineTo(18, -1); c.lineTo(0, 19); c.lineTo(-18, -1); c.closePath();
      c.fillStyle = '#a54be8'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = TINTA; c.stroke();
      c.beginPath(); c.moveTo(-18, -1); c.lineTo(18, -1); c.moveTo(-6, -1); c.lineTo(0, 19); c.lineTo(6, -1); c.strokeStyle = '#e7c4ff'; c.lineWidth = 1.6; c.stroke();
      c.fillStyle = '#f6e8ff'; c.beginPath(); c.moveTo(-9, -8); c.lineTo(-5, -2); c.lineTo(-13, -2); c.fill(); c.restore();
      if (f.n > 1) escrever(`+${f.n}`, f.x + 18, y + 2, 24, '#e7c4ff', Math.min(1, q * 2.5));
    }
    if (f.t === 'nome') escrever(f.s, LARGURA / 2, 235, Math.min(44, 620 / f.s.length) * (q > .85 ? 1 + (q - .85) * 4 : 1), '#ffd23c', Math.min(1, q * 3));
    if (f.t === 'combo' && f === fx.findLast(x => x.t === 'combo')) escrever(`Combo ${f.n}×`, LARGURA / 2, 300, Math.min(64, 34 + f.n * 4) * (q > .85 ? 1 + (q - .85) * 3 : 1), f.n > 4 ? '#ff9d2e' : '#ffe066', Math.min(1, q * 3));
    c.globalAlpha = 1;
  }

  return {
    armar() { if (pausado || !b || !armar(b)) return false; mira = null; tocar(b.armado ? 'furia' : 'clique'); aoMudar(); return true; },
    iniciar() { if (!b || pausado || !iniciar(b)) return false; pega = null; tocar('lancar', .5); aoMudar(); return true; },
    get arrumando() { return arrumando(); }, get gemas() { return gemas; }, get formacao() { return vivos(b, HEROI).map(d => [Math.round(d.x), Math.round(d.y)]); },
    comecar, escolherHeroi, efeitos(v) { fortes = v; }, pausar(v) { pausado = v; mira = puxo = null; }, parar() { rodando = false; b = null; canvas.width = canvas.height = 0; if (fundo) fundo.width = fundo.height = 0; pintado = ''; }, // devolve a memória do campo à trilha
    get estado() { return b; }, get selecionado() { return sel; }, minhaVez,
    // posição de um disco na página, em px (usada nos testes de toque)
    naPagina(id) { const d = doDisco(id), q = canvas.getBoundingClientRect(); return { x: q.left + ox + d.x * esc, y: q.top + oy + d.y * esc, esc }; },
  };
}

// Miniatura da fase (janela que abre ao tocar na trilha).
export function miniatura(canvas, fase, indice) {
  const dpr = Math.min(3, devicePixelRatio || 1), w = canvas.clientWidth || 130, h = w * ALTURA / LARGURA, e = w * dpr / LARGURA;
  canvas.width = w * dpr; canvas.height = h * dpr;
  const c = canvas.getContext('2d'); c.scale(e, e);
  const b = criarBatalha(fase, []);
  cenario(c, fase.regiao, b.arena, { x: 0, y: 0, w: LARGURA, h: ALTURA }, indice + 1);
  for (const o of b.obs) obstaculo(c, o, fase.regiao);
  for (const d of b.discos) c.drawImage(disco(d.tipo, d.r * 2.6 * e), d.x - d.r * 1.3, d.y - d.r * 1.3, d.r * 2.6, d.r * 2.6);
}
