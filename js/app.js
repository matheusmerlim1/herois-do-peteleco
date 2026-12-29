// Telas e navegação: trilha, heróis, ajuda, janelas e a ponte com a batalha.
import { FASES, HEROIS, INIMIGOS, OBSTACULOS, REGIOES } from './dados.js';
import { HEROI, CHEIA, atributo, disponiveis, vivos } from './batalha.js';
import { criarTela, miniatura } from './tela.js';
import { disco, discosProntos, obstaculo, mapaSVG, pontoMapa } from './arte.js';
import * as P from './progresso.js';
import * as som from './som.js';
import * as D from './desafios.js';
import * as M from './metas.js';
import * as T from './tesouro.js';
import * as S from './semana.js';
import { gema, bau, peca } from './arte-tesouro.js';

const $ = s => document.querySelector(s);
let p = P.carregar(), atual = { i: 0 }; // atual: fase da trilha { i } ou desafio { d, equipe }
const salvar = () => P.salvar(p);
const el = (tag, at = {}, ...filhos) => {
  const e = document.createElement(tag);
  for (const k in at) k in e ? e[k] = at[k] : e.setAttribute(k, at[k]);
  e.append(...filhos);
  return e;
};
function retrato(tipo, px) {
  const cv = el('canvas', { 'aria-hidden': 'true' });
  cv.width = cv.height = px * Math.min(3, devicePixelRatio || 1);
  cv.getContext('2d').drawImage(disco(tipo, cv.width), 0, 0);
  return cv;
}
// Medalha da trilha com a sombra (ou o cinza de trancada) já pintada: filtro de CSS é refeito a cada quadro e pesa no celular.
const FOLGA = .25;
function medalha(tipo, lado, aberta) {
  const px = Math.round(lado * Math.min(3, devicePixelRatio || 1)), m = Math.round(px * FOLGA), k = px / lado, img = disco(tipo, px);
  const cv = el('canvas', { 'aria-hidden': 'true' }), c = cv.getContext('2d');
  cv.width = cv.height = px + 2 * m;
  cv.style.cssText = `width:${cv.width / k}px;height:${cv.width / k}px;margin:${-m / k}px`;
  if (aberta) {
    c.shadowColor = 'rgba(20,4,28,.55)'; c.shadowOffsetX = 4 * k; c.shadowOffsetY = 13 * k; c.shadowBlur = 10 * k; c.drawImage(img, m, m);
    c.shadowColor = '#24161c'; c.shadowOffsetX = 0; c.shadowOffsetY = 5 * k; c.shadowBlur = 0;
  } else c.filter = 'grayscale(1) brightness(.45)';
  c.drawImage(img, m, m);
  return cv;
}
const ESTRELA = 'M12 2.5l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.5l-5.9 3.2 1.2-6.6L2.5 9.5l6.6-.9z';
function estrelas(n) {
  const s = el('span', { className: 'estrelas', role: 'img', 'aria-label': `${n} de 3 estrelas` });
  s.innerHTML = [0, 1, 2].map(i => `<svg viewBox="0 0 24 24" class="${i < n ? 'tem' : ''}"><path d="${ESTRELA}"/></svg>`).join('');
  return s;
}
const botao = (txt, fn, classe = '') => el('button', { type: 'button', className: 'botao ' + classe, onclick: () => { som.tocar('clique'); fn(); } }, txt);
const botoes = (...b) => el('div', { className: 'botoes' }, ...b);

// ---------- janela ----------
// aoFechar: o que fazer se a pessoa fechar sem escolher (Esc, Voltar ou toque fora)
const janela = $('#janela');
let aoFechar = null;
function abrir(titulo, conteudo, fechou = null) {
  const h = el('h2', { id: 'j-titulo', tabIndex: -1 }, titulo);
  $('#j-corpo').replaceChildren(h, ...conteudo);
  aoFechar = fechou;
  if (!janela.open) janela.showModal();
  janela.scrollTop = 0; h.focus({ preventScroll: true });
}
function fechar() { aoFechar = null; janela.close(); }
function dispensar() { const f = aoFechar; fechar(); f?.(); }
janela.addEventListener('cancel', e => { e.preventDefault(); dispensar(); });
janela.addEventListener('click', e => {
  if (e.target !== janela || tela.estado?.fim) return;
  const q = janela.getBoundingClientRect();
  if (e.clientX < q.left || e.clientX > q.right || e.clientY < q.top || e.clientY > q.bottom) dispensar();
});

// ---------- trilha ----------
const soltarImagens = e => { for (const cv of e.querySelectorAll('canvas')) cv.width = 0; }; // devolve a memória na hora
// O chão vira imagem comum, pintada uma vez em pedaços de 600 px. Um SVG grande recortado por viewBox
// às vezes é pintado fora do lugar no WebView do celular e cobre a tela inteira.
let chao = null;
function pintarChao(fundo, alt, largura) {
  const pedacos = [], dens = Math.min(1.5, devicePixelRatio || 1), w = Math.round(largura * dens), h = Math.round(601 * dens);
  for (let k = 0; k * 600 < alt; k++) {
    const cv = el('canvas', { className: 'terreno' }); cv.setAttribute('aria-hidden', 'true');
    cv.width = 0; cv.style.top = k * 600 + 'px'; cv.dataset.k = k; pedacos.push(cv);
  }
  const caixa = el('div', { className: 'chao' }, ...pedacos);
  const pintar = async cv => {
    const k = +cv.dataset.k, svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 ${k * 600} 100 601" preserveAspectRatio="none">${fundo}</svg>`;
    const img = new Image(), url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    cv.pronto = true;
    try { img.src = url; await img.decode(); if (cv.pronto) { cv.width = w; cv.height = h; cv.getContext('2d').drawImage(img, 0, 0, w, h); } }
    catch { cv.pronto = false; /* sem o desenho fica a cor de fundo da trilha */ } finally { URL.revokeObjectURL(url); }
  };
  // só os pedaços perto da tela ficam pintados: os longe devolvem a memória
  const olho = 'IntersectionObserver' in window && new IntersectionObserver(es => {
    for (const e of es) { const cv = e.target; if (e.isIntersecting && !cv.pronto) pintar(cv); else if (!e.isIntersecting && cv.pronto) { cv.pronto = false; cv.width = 0; } }
  }, { root: $('#trilha'), rootMargin: '900px 0px' });
  for (const cv of pedacos) olho ? olho.observe(cv) : pintar(cv);
  caixa.olho = olho;
  return caixa;
}
function desenharMapa() {
  const n = FASES.length, alt = pontoMapa(0, n).y + 130, mapa = $('#mapa'), largura = mapa.clientWidth || Math.min(500, innerWidth);
  const { fundo, enfeites } = mapaSVG(n, alt), chave = alt + ':' + largura;
  if (chao?.chave !== chave) { if (chao) { soltarImagens(chao.caixa); chao.caixa.remove(); chao.caixa.olho?.disconnect(); } chao = { chave, caixa: pintarChao(fundo, alt, largura) }; }
  for (const filho of [...mapa.children]) if (filho !== chao.caixa) { soltarImagens(filho); filho.remove(); }
  mapa.style.height = alt + 'px';
  if (chao.caixa.parentNode !== mapa) mapa.prepend(chao.caixa);
  mapa.insertAdjacentHTML('beforeend', enfeites);
  REGIOES.forEach((r, g) => {
    const d = el('div', { className: 'regiao' }, el('span', {}, r.nome));
    d.style.top = pontoMapa(g * 5, n).y + 76 + 'px'; mapa.append(d);
  });
  FASES.forEach((f, i) => {
    const aberta = i <= p.fase, q = pontoMapa(i, n), chefe = f.ini.find(x => INIMIGOS[x[0]].chefe);
    const b = el('button', { type: 'button', className: `no${aberta ? '' : ' trancada'}${i === p.fase ? ' atual' : ''}${chefe ? ' chefe' : ''}` },
      el('span', { className: 'medalha' }, medalha(f.ini[0][0], chefe ? 92 : 74, aberta), el('span', { className: 'num' }, i + 1)),
      el('b', {}, aberta ? f.nome : 'Trancada'));
    b.style.left = q.x + '%'; b.style.top = q.y + 'px';
    if (aberta && p.estrelas[i]) b.append(estrelas(p.estrelas[i]));
    b.onclick = () => { if (aberta) abrirFase(i); else b.querySelector('b').textContent = `Vença a fase ${i}`; };
    mapa.append(b);
  });
}
function irParaAtual() {
  const i = Math.min(p.fase, FASES.length - 1), s = $('#trilha');
  s.scrollTop = pontoMapa(i, FASES.length).y - s.clientHeight * .55;
}

function abrirFase(i) {
  const f = FASES[i], cv = el('canvas', { 'aria-hidden': 'true' }), lista = el('ul'), conta = new Map();
  f.ini.forEach(([t]) => conta.set(t, (conta.get(t) || 0) + 1));
  for (const [t, q] of conta) lista.append(el('li', {}, el('b', {}, `${q > 1 ? q + '× ' : ''}${INIMIGOS[t].nome}: `), INIMIGOS[t].resumo));
  for (const t of new Set(f.obs.map(o => o[0]))) lista.append(el('li', {}, el('b', {}, OBSTACULOS[t].nome + ': '), OBSTACULOS[t].resumo));
  const premio = f.libera && !p.niveis[f.libera] ? [el('p', {}, 'Prêmio: novo herói, ', el('b', {}, HEROIS[f.libera].classe), '.')] : [];
  abrir(`${i + 1}. ${f.nome}`, [estrelas(p.estrelas[i]), el('div', { className: 'ficha' }, cv, lista), ...premio,
    listaMetas(M.metasDaFase(i).map((m, k) => ({ texto: m.texto, feita: !!(p.metas[i] & 1 << k) })), i),
    botoes(botao('Jogar', () => { fechar(); jogar(i); }), botao('Voltar', fechar, 'fraco'))]);
  miniatura(cv, f, i);
}

// Metas da fase: cumpridas ganham ✓; as que ainda pagam mostram o prêmio
function listaMetas(lista, i, titulo = 'Metas') {
  const pr = M.premioMeta(i);
  return el('div', { className: 'metas' }, el('h3', {}, titulo), el('ul', {}, ...lista.map(m => el('li', { className: m.nova ? 'nova' : m.feita ? 'feita' : '' },
    el('span', { className: 'marca', 'aria-hidden': 'true' }, m.feita || m.nova ? '✓' : ''),
    el('span', { className: 'so-leitor' }, m.nova ? 'Cumprida agora: ' : m.feita ? 'Já cumprida: ' : 'A cumprir: '),
    el('span', {}, m.texto),
    m.nova ? el('b', {}, el('span', { className: 'moeda' }), ` +${pr}`) : m.feita ? '' : el('small', {}, el('span', { className: 'moeda' }), ` ${pr}`)))));
}
let avisadas = [], recentes = [], recenteEm = 0; // metas que já viraram recado nesta luta; as dos últimos segundos somam no mesmo recado
function avisarMetas(b) {
  if (atual.d || b.fim) return;
  const feitas = M.conferir(b, atual.i), novas = [];
  M.metasDaFase(atual.i).forEach((m, k) => {
    if (!feitas[k] || avisadas[k] || m.final) return;
    avisadas[k] = true;
    if (!(p.metas[atual.i] & 1 << k)) novas.push(m.curto); // já paga antes: sem festa
  });
  if (!novas.length) return;
  som.tocar('furia'); // várias juntas viram um recado só
  if (performance.now() - recenteEm > 2600) recentes = [];
  recentes.push(...novas); recenteEm = performance.now();
  dizer(recentes.length > 1 ? `Metas cumpridas: ${recentes.join(' e ')}! Vença para ganhar o ouro.` : `Meta cumprida: ${recentes[0]}! Vença a luta para ganhar o ouro.`);
}

// ---------- heróis ----------
function desenharHerois() {
  soltarImagens($('#herois')); desenharBaus();
  $('#equipe').replaceChildren(...p.equipe.map(h => el('div', {}, retrato(h, 84), HEROIS[h].nome)));
  const ordem = Object.keys(HEROIS).sort((a, b) => !!p.niveis[b] - !!p.niveis[a]);
  $('#lista-herois').replaceChildren(...ordem.map(h => {
    const d = HEROIS[h], n = p.niveis[h];
    const info = el('div', {}, el('h3', {}, d.nome + ' ', el('small', {}, d.classe)), el('p', {}, d.resumo), el('p', { className: 'poder' }, el('b', {}, `${d.especial.nome}: `), d.especial.resumo));
    const li = el('li', { className: n ? '' : 'trancado' }, retrato(h, 76), info);
    if (!n) { info.append(el('p', { className: 'numeros' }, `Vença a fase ${FASES.findIndex(f => f.libera === h) + 1} para chamar.`)); return li; }
    const bn = T.bonus(p)[h] || { atq: 0, hp: 0 }, comBonus = (base, nv, x) => Math.round(atributo(base, nv) * (1 + x));
    const sobe = (base, x) => n < P.NIVEL_MAX ? el('span', { className: 'sobe' }, `+${comBonus(base, n + 1, x) - comBonus(base, n, x)}`) : '';
    info.append(el('p', { className: 'numeros' }, `Nível ${n} · Vida ${comBonus(d.hp, n, bn.hp)} `, sobe(d.hp, bn.hp), ` · Ataque ${comBonus(d.atq, n, bn.atq)} `, sobe(d.atq, bn.atq)));
    info.append(equipamento(h));
    const ac = el('div', { className: 'acoes' });
    if (n < P.NIVEL_MAX) {
      const t = botao('Treinar ', () => { if (P.treinar(p, h)) { som.tocar('furia'); salvar(); atualizar(); $(`#treinar-${h}`)?.focus(); } }, 'curto');
      t.id = 'treinar-' + h; t.disabled = p.ouro < P.custo(n);
      t.append(el('span', { className: 'moeda' }), ` ${P.custo(n)}`);
      t.setAttribute('aria-label', `Treinar ${d.nome}: ${P.custo(n)} de ouro`); ac.append(t);
    } else ac.append(el('b', {}, 'Nível máximo'));
    if (!p.equipe.includes(h)) { const b = botao('Escalar', () => escalar(h), 'curto fraco'); b.setAttribute('aria-label', 'Escalar ' + d.nome); ac.append(b); }
    li.append(ac);
    return li;
  }));
}
// As três vagas do herói: arma (ataque), armadura (vida) e amuleto (carga do especial), com a loja
const tituloPeca = (h, v, pc) => { const nome = T.nomeDaPeca(h, v); return `${nome} ${T.nomeRaridade(nome, pc.r)}`; };
function equipamento(h) {
  const e = p.equip[h] || {};
  return el('ul', { className: 'equip', 'aria-label': 'Equipamento' }, ...T.VAGAS.map(v => {
    const nome = T.nomeDaPeca(h, v), pc = e[v], li = el('li', {}), ic = el('span', { className: 'ic' }); ic.innerHTML = peca(nome, pc?.r || 0, 34);
    const texto = el('span', { className: 'txt' }, pc ? `${tituloPeca(h, v, pc)} · nível ${pc.n}: ${T.textoBonus(v, pc)}` : `${nome}: nenhum ainda`);
    li.append(ic, texto);
    const loja = (rotulo, preco, falar, fazer) => {
      const b = botao(rotulo + ' ', () => { const r = fazer(); if (!r) return; som.tocar('furia'); salvar(); atualizar(); $(`#loja-${h}-${v}`)?.focus(); }, 'curto mini');
      b.id = `loja-${h}-${v}`; b.disabled = p.ouro < preco; b.append(el('span', { className: 'moeda' }), ` ${preco}`);
      b.setAttribute('aria-label', `${falar}: ${preco} de ouro`); li.append(b);
    };
    if (!pc) loja('Comprar', T.RARIDADES[0].compra, `Comprar ${nome} comum para ${HEROIS[h].nome}`, () => T.comprar(p, h, v));
    else if (pc.n < T.NIVEL_PECA) loja('Melhorar', T.precoMelhora(pc), `Melhorar ${tituloPeca(h, v, pc)} de ${HEROIS[h].nome} para o nível ${pc.n + 1}`, () => T.melhorar(p, h, v));
    return li;
  }));
}
function desenharBaus() {
  $('#baus').replaceChildren(...T.BAUS.map((b, k) => {
    const pode = p.gemas >= b.preco, ar = el('div', { className: 'arte' }); ar.innerHTML = bau(k, false, 78);
    const bt = botao(`Abrir`, () => abrirBau(k), 'curto' + (pode ? '' : ' fraco'));
    bt.disabled = !pode; bt.setAttribute('aria-label', `Abrir ${b.nome}: ${b.preco} gemas`);
    const preco = el('p', { className: 'preco' }); preco.innerHTML = gema(18); preco.append(` ${b.preco}`);
    return el('div', { className: 'bau-card b' + k }, ar, el('h3', {}, b.nome), preco, bt);
  }));
}
// presente: o que saiu do baú grátis do dia (já entregue e salvo)
function abrirBau(k, presente = null) {
  const r = presente ? presente.saiu : T.abrirBau(p, k); if (!r) return;
  salvar(); atualizar(); som.tocar('clique');
  const b = T.BAUS[k], cena = el('div', { className: 'abrindo' }), corpo = el('div', { className: 'premio-bau', 'aria-live': 'polite' });
  cena.innerHTML = bau(k, false, 150);
  const mais = botao('Abrir outro', () => abrirBau(k), 'fraco'), fim = botoes(botao('Pronto', fechar), presente ? '' : mais);
  mais.disabled = p.gemas < b.preco; fim.hidden = true;
  abrir(presente ? `Presente do dia ${presente.k + 1}: ${b.nome}` : b.nome, [presente ? ganhos(presente) : '', cena, corpo, fim]);
  setTimeout(() => {
    if (!janela.open) return;
    cena.innerHTML = bau(k, true, 150); cena.classList.add('aberto'); som.tocar('vitoria'); som.vibrar(40);
    corpo.append(el('p', { className: 'ganho' }, el('span', { className: 'moeda' }), ` +${r.ouro} de ouro`));
    for (const x of r.pecas || []) {
      const { heroi, vaga, raridade, tipo, nivel, venda } = x, nome = T.nomeDaPeca(heroi, vaga), ic = el('span'); ic.innerHTML = peca(nome, raridade, 64);
      const quem = HEROIS[heroi].nome, bonus = T.textoBonus(vaga, { r: raridade, n: nivel });
      const conta = tipo === 'nova' ? `Equipado! ${bonus}.` : tipo === 'subiu' ? `Igual à que ${quem} já tinha: subiu para o nível ${nivel}! Agora ${bonus}.`
        : x.maximo ? `A de ${quem} já está no nível máximo: virou +${venda} de ouro.` : `${quem} já tem uma melhor: virou +${venda} de ouro.`;
      corpo.append(el('div', { className: `item r${raridade}${tipo === 'subiu' ? ' subiu' : ''}` }, ic, el('div', {},
        el('p', {}, el('b', {}, `${nome} ${T.nomeRaridade(nome, raridade)}`), ` para ${quem}`), el('p', {}, conta))));
    }
    fim.hidden = false; fim.querySelector('button').focus();
  }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 150 : 900);
}
function escalar(h) {
  abrir(`Quem sai para ${HEROIS[h].nome} entrar?`, [
    el('div', { className: 'trocas' }, ...p.equipe.map((x, i) => el('button', { type: 'button', onclick: () => { P.escalar(p, i, h); salvar(); fechar(); atualizar(); } }, retrato(x, 70), HEROIS[x].nome))),
    botoes(botao('Cancelar', fechar, 'fraco'))]);
}

// ---------- batalha ----------
let dicaTempo = 0;
const tela = criarTela($('#campo'), { aoMudar: atualizarBatalha, aoFim: terminar, aoDizer: dizer });
function dizer(t) { // recado que fica um instante no lugar da dica
  $('#dica').textContent = t; clearTimeout(dicaTempo);
  dicaTempo = setTimeout(() => { dicaTempo = 0; atualizarBatalha(); }, 2600);
}
const por = (e, t) => { if (e.textContent !== t) e.textContent = t; };

const jogar = i => lutar({ i });
function lutar(a) {
  atual = a; avisadas = []; recentes = [];
  const { d } = a, i = a.i ?? 0, fase = d ? d.fase : FASES[i], equipe = d ? a.equipe : p.equipe;
  som.musica(fase.regiao); som.acordar();
  if (janela.open) fechar();
  $('#batalha').hidden = false;
  for (const s of ['#topo', '#telas', '#abas']) $(s).inert = true;
  $('#b-nome').textContent = d ? d.nome : `${i + 1}. ${fase.nome}`;
  clearTimeout(dicaTempo); dicaTempo = 0;
  soltarImagens($('#cartas'));
  $('#cartas').replaceChildren(...equipe.map((h, k) => el('button', { type: 'button',
    onclick: () => { if (!tela.escolherHeroi(k + 1) && tela.minhaVez()) dizer(`${HEROIS[h].nome} não pode jogar agora.`); } },
    retrato(h, 34), el('b', {}, HEROIS[h].nome), el('small'), el('span', { className: 'barra' }, el('i')))));
  tela.comecar(fase, d ? d.semente : i, equipe, p.niveis, { extras: T.bonus(p), alvos: d ? d.alvos : M.alvosDaFase(i, Math.random() * 4294967296), ia: P.iaDaFase(d ? d.fase0 : i), guia: !d && i === 0 && !p.estrelas[0], arrumar: !!d || i > 0 || p.estrelas[0] > 0, formacao: p.formacao });
  document.activeElement?.blur();
}
function atualizarBatalha() {
  const b = tela.estado; if (!b) return;
  avisarMetas(b);
  const meu = b.vez === HEROI, pode = disponiveis(b, HEROI);
  if (tela.arrumando) { // antes da luta
    por($('#b-vez'), 'Arrume sua equipe'); $('#b-vez').classList.remove('deles'); por($('#b-rodada'), '');
    [...$('#cartas').children].forEach((bt, k) => { const d = b.discos[k]; bt.setAttribute('aria-pressed', tela.selecionado === d.id); bt.setAttribute('aria-disabled', false); por(bt.querySelector('small'), String(d.hp)); });
    const bt = $('#especial'); bt.className = 'pronto'; bt.removeAttribute('aria-pressed'); bt.setAttribute('aria-disabled', false);
    bt.querySelector('i').style.transform = 'scaleX(1)'; por(bt.querySelector('span'), 'Começar a luta');
    if (!dicaTempo) por($('#dica'), atual.d ? atual.d.regra : 'Arraste os heróis na faixa clara. Solte um sobre o outro para trocar.');
    return;
  }
  por($('#b-vez'), b.fim ? (b.fim === 'vitoria' ? 'Vitória!' : 'Derrota') : meu ? 'Sua vez' : 'Vez dos monstros');
  $('#b-vez').classList.toggle('deles', !meu); por($('#b-rodada'), `Rodada ${b.rodada}${b.regra?.rodadas ? ` de ${b.regra.rodadas}` : ''}${b.regra?.ondas ? ` · Onda ${b.onda} de ${b.regra.ondas}` : ''}`);
  [...$('#cartas').children].forEach((bt, k) => {
    const d = b.discos[k], ok = pode.includes(d);
    bt.setAttribute('aria-pressed', ok && tela.selecionado === d.id); bt.setAttribute('aria-disabled', !ok);
    por(bt.querySelector('small'), !d.vivo ? 'Caiu' : d.gelo ? 'Gelo' : ok ? String(d.hp) : 'Jogou');
    bt.querySelector('i').style.width = d.hp / d.hpMax * 100 + '%';
  });
  const d = b.discos.find(x => x.id === tela.selecionado), esp = HEROIS[d.tipo].especial, bt = $('#especial'), cheia = b.energia >= CHEIA;
  bt.classList.toggle('pronto', cheia); bt.classList.toggle('armado', b.armado);
  bt.setAttribute('aria-disabled', !cheia); bt.setAttribute('aria-pressed', b.armado);
  bt.querySelector('i').style.transform = `scaleX(${b.energia / CHEIA})`;
  por(bt.querySelector('span'), b.armado ? `${esp.nome}: arraste e solte!` : cheia ? `Usar ${esp.nome}` : `Especial ${b.energia}%`);
  if (dicaTempo) return;
  if (b.armado) { por($('#dica'), esp.resumo); return; }
  por($('#dica'), !meu ? 'Toque num monstro para saber o que ele faz.' : b.jogadas === 0 && atual.i === 0 ? 'Arraste o herói na direção do monstro e solte.' : HEROIS[d.tipo].resumo);
}
function sair(aba = atual.d ? 'desafios' : 'trilha') {
  tela.parar(); som.musica(0); $('#batalha').hidden = true;
  for (const s of ['#topo', '#telas', '#abas']) $(s).inert = false;
  atualizar(); irPara(aba); if (aba === 'trilha') irParaAtual(); setTimeout(() => { instalarSePronta(); oferecerPresente(); }, 400);
}
// Botão da batalha: recomeça na hora; com a luta adiantada, pergunta antes.
function repetir() {
  const b = tela.estado;
  if (!b || janela.open) return;
  if (b.fim || b.jogadas < 2) { lutar(atual); return; }
  tela.pausar(true);
  abrir('Jogar esta fase de novo?', [el('p', {}, 'A luta recomeça do zero, com os heróis na mesma arrumação.'),
    botoes(botao('Recomeçar', () => lutar(atual)), botao('Continuar a luta', dispensar, 'fraco'))], () => tela.pausar(false));
}
function pausar() {
  if (!tela.estado || tela.estado.fim || janela.open) return;
  tela.pausar(true);
  const seguir = () => tela.pausar(false);
  const metas = atual.d ? [] : [listaMetas(M.metasDaFase(atual.i).map((m, k) => {
    const ja = !!(p.metas[atual.i] & 1 << k), agora = !m.final && M.conferir(tela.estado, atual.i)[k];
    return { texto: m.texto + (agora && !ja ? ' (cumprida, falta vencer)' : ''), feita: ja };
  }), atual.i)];
  abrir('Pausa', [...metas, atual.d ? el('p', {}, el('b', {}, 'Regra: '), atual.d.regra) : '', botoes(botao('Continuar', dispensar), botao('Recomeçar a fase', () => lutar(atual), 'fraco'),
    botao(atual.d ? 'Sair para os desafios' : 'Sair para a trilha', () => { fechar(); sair(); }, 'fraco'))], seguir);
}
function linhaGemas(n) {
  if (!n) return '';
  const l = el('p', { className: 'gemas' }); l.innerHTML = gema(22); l.append(` +${n} ${n > 1 ? 'gemas' : 'gema'}`);
  return l;
}
function terminarDesafio(b) {
  const ganhou = b.fim === 'vitoria', d = atual.d, corpo = el('div', { className: 'resultado' }), ir = fn => () => { fechar(); fn(); };
  som.tocar(ganhou ? 'vitoria' : 'derrota');
  if (ganhou) {
    const ouro = D.premiar(p, d); p.gemas += tela.gemas; salvar();
    corpo.append(el('p', {}, el('b', {}, d.nome)), linhaGemas(tela.gemas + (ouro ? D.GEMAS_DESAFIO[d.k] : 0)), ouro ? el('p', {}, el('span', { className: 'moeda' }), ` +${ouro} de ouro`) : el('p', {}, 'O prêmio deste desafio já foi recebido hoje.'));
    if (b.maiorCombo > 1) corpo.append(el('p', {}, `Maior combo: ${b.maiorCombo} golpes`));
  } else corpo.append(el('p', {}, el('b', {}, 'Regra: '), d.regra), el('p', {}, `Este desafio pede time de nível ${d.exigido}. Treine os heróis${d.equipe ? '' : ', troque o time'} ou tente outra arrumação.`));
  abrir(ganhou ? 'Desafio vencido!' : 'Sua equipe caiu', [corpo, botoes(botao(ganhou ? 'Jogar de novo' : 'Tentar de novo', () => lutar(atual), ganhou ? 'fraco' : ''),
    botao('Voltar aos desafios', ir(() => sair('desafios')), ganhou ? '' : 'fraco'))], () => sair('desafios'));
}
function terminar(b) {
  if (atual.d) { terminarDesafio(b); return; }
  const i = atual.i, ganhou = b.fim === 'vitoria', bts = botoes(), corpo = el('div', { className: 'resultado' });
  const ir = fn => () => { fechar(); fn(); };
  som.tocar(ganhou ? 'vitoria' : 'derrota');
  if (ganhou) {
    const g = P.premiar(p, i, p.equipe.length - vivos(b, HEROI).length), mt = M.premiarMetas(p, i, b); p.gemas += tela.gemas; salvar();
    corpo.append(estrelas(g.est), el('p', {}, el('span', { className: 'moeda' }), ` +${g.ouro + mt.ouro} de ouro`), linhaGemas(tela.gemas + g.gemas), listaMetas(mt.lista, i));
    if (b.maiorCombo > 1) corpo.append(el('p', {}, `Maior combo: ${b.maiorCombo} golpes`));
    if (g.est < 3) corpo.append(el('p', {}, 'Para três estrelas, vença sem perder nenhum herói.'));
    if (g.liberou) {
      const h = HEROIS[g.liberou];
      corpo.append(el('div', { className: 'ganhou' }, retrato(g.liberou, 104), el('p', {}, el('b', {}, `${h.nome} entrou para o grupo!`)), el('p', {}, `${h.classe}. ${h.resumo}`)));
    }
    if (i + 1 < FASES.length) bts.append(botao('Próxima fase', ir(() => { sair(); abrirFase(i + 1); })));
    else corpo.append(el('p', {}, el('b', {}, 'Você venceu a trilha inteira!')));
    bts.append(botao('Jogar de novo', ir(() => jogar(i)), 'fraco'));
  } else {
    corpo.append(el('p', {}, 'Use ricochetes para fazer combo e jogue a curandeira nos feridos. Repetir fases vencidas também dá ouro para treinar.'));
    bts.append(botao('Tentar de novo', ir(() => jogar(i))), botao('Treinar heróis', ir(() => { sair(); irPara('herois'); }), 'fraco'));
  }
  bts.append(botao('Voltar à trilha', ir(() => sair('trilha')), 'fraco'));
  abrir(ganhou ? 'Vitória!' : 'Sua equipe caiu', [corpo, bts], () => sair('trilha'));
}

// ---------- presente diário ----------
function ganhos(g) { // o ouro e as gemas de um presente
  const l = el('p', { className: 'ganhos' }, el('span', { className: 'moeda' }), ` +${g.ouro}`);
  if (g.gemas) { const i = el('span', { className: 'so-gemas' }); i.innerHTML = gema(20); i.append(` +${g.gemas}`); l.append(i); }
  return l;
}
// Os sete dias: recebidos com ✓, o de hoje em destaque
function calendario(s) {
  return el('ol', { className: 'semana' }, ...S.PRESENTES.map((_, k) => {
    const g = S.presente(p, k), feito = k < s.k || k === s.k && !s.pode, hoje = k === s.k, li = el('li', { className: (feito ? 'feito' : '') + (hoje ? ' hoje' : '') });
    li.append(el('b', {}, hoje ? 'Hoje' : `Dia ${k + 1}`));
    if (g.bau >= 0) { const b = el('span', { className: 'arte' }); b.innerHTML = bau(g.bau, false, 38); li.append(b, el('span', { className: 'so-leitor' }, T.BAUS[g.bau].nome + ' ')); }
    li.append(ganhos(g));
    if (feito) li.append(el('span', { className: 'marca', 'aria-hidden': 'true' }, '✓'), el('span', { className: 'so-leitor' }, 'recebido'));
    return li;
  }));
}
const sequencia = n => n > 1 ? `${n} dias seguidos!` : 'Primeiro dia da sequência.';
function textoSemana(s) {
  if (s.pode) return s.perdeu ? 'Você pulou um dia, então a sequência recomeçou. Cada dia seguido vale mais.' : `${sequencia(s.seguidos)} Cada dia seguido vale mais, e o sétimo traz um baú raro.`;
  return `${sequencia(s.seguidos)} Volte amanhã para receber o próximo presente.`;
}
function desenharSemana() {
  const s = S.situacao(p, D.hoje());
  $('#semana').replaceChildren(el('p', { className: 'miudo' }, textoSemana(s)), calendario(s), ...(s.pode ? [botao('Receber o presente', receberPresente)] : []));
}
let oferecido = ''; // dia em que a janela já se abriu sozinha
function oferecerPresente() {
  const dia = D.hoje(), s = S.situacao(p, dia);
  if (!s.pode || oferecido === dia || janela.open || pronta || !$('#batalha').hidden) return;
  oferecido = dia;
  abrir('Presente do dia', [el('p', {}, textoSemana(s)), calendario(s), botoes(botao('Receber', receberPresente), botao('Depois', fechar, 'fraco'))]);
}
function receberPresente() {
  const g = S.receber(p, D.hoje()); if (!g) { fechar(); return; }
  salvar(); atualizar();
  if (g.saiu) { abrirBau(g.bau, g); return; }
  som.tocar('vitoria'); som.vibrar(40);
  const s = S.situacao(p, D.hoje());
  abrir('Presente recebido!', [el('div', { className: 'premio-bau' }, ganhos(g)), el('p', {}, textoSemana(s)), calendario(s), botoes(botao('Pronto', fechar))]);
}

// ---------- desafios do dia ----------
function desafiosDeHoje() {
  const dia = D.hoje();
  if (p.desafios?.dia !== dia) { p.desafios = D.novoDia(p, dia); salvar(); }
  return D.gerar(p.desafios);
}
const decimal = n => n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
function niveis(equipe, exigido) {
  const n = D.nivelDoTime(equipe, p.niveis), ok = n >= exigido, caixa = (classe, nome, valor) => el('div', { className: classe }, el('dt', {}, nome), el('dd', {}, valor));
  return el('div', {}, el('dl', { className: 'niveis' }, caixa(ok ? 'ok' : 'baixo', 'Nível do seu time', decimal(n)), caixa('', 'Nível necessário', String(exigido))),
    el('p', { className: 'aviso-nivel' }, ok ? 'Seu time está no nível certo.' : `Seu time está ${decimal(exigido - n)} abaixo. Dá para tentar, mas vai ser difícil.`));
}
function desenharDesafios() {
  const lista = desafiosDeHoje(), feitos = p.desafios.feitos, caixa = $('#lista-desafios');
  soltarImagens(caixa);
  const minis = [];
  caixa.replaceChildren(...lista.map(d => {
    const feito = feitos.includes(d.k), cv = el('canvas', { className: 'mini', 'aria-hidden': 'true' }), chefe = d.fase.ini.find(x => INIMIGOS[x[0]].chefe);
    const tipos = [...new Set(d.fase.ini.map(x => INIMIGOS[x[0]].nome))].join(', ');
    minis.push([cv, d]);
    return el('article', { className: 'desafio' + (feito ? ' feito' : '') },
      el('header', {}, el('h3', {}, d.nome), el('span', { className: 'selo s' + d.k }, d.dificuldade)),
      el('div', { className: 'corpo' }, cv, el('div', {},
        el('p', { className: 'regra' }, d.regra),
        el('p', {}, el('b', {}, `${d.lugar}: `), `${d.fase.ini.length} monstros`, chefe ? ` com o chefe ${INIMIGOS[chefe[0]].nome}` : '', ` (${tipos}).`),
        el('p', {}, d.equipe ? el('b', {}, 'Time fixo:') : `Você escolhe os ${d.vagas} heróis.`),
        d.equipe ? el('div', { className: 'time' }, ...d.equipe.map(h => retrato(h, 38))) : '')),
      niveis(d.equipe || p.equipe, d.exigido),
      el('p', { className: 'premio' }, feito ? 'Prêmio recebido hoje. Pode jogar de novo, sem prêmio.' : el('span', { className: 'moeda' }), feito ? '' : `Prêmio: ${d.premio} de ouro`),
      botao(d.equipe ? 'Jogar o desafio' : 'Escolher o time', () => d.equipe ? lutar({ d, equipe: d.equipe }) : escolherTime(d), feito ? 'fraco' : ''));
  }));
  for (const [cv, d] of minis) miniatura(cv, d.fase, d.semente);
  const agora = new Date(), virada = new Date(agora); virada.setHours(24, 0, 0, 0);
  const min = Math.ceil((virada - agora) / 6e4);
  $('#d-renova').textContent = `Novos desafios em ${Math.floor(min / 60)} h ${min % 60} min.`;
  desenharSemana();
  const presente = S.situacao(p, D.hoje()).pode, n = 3 - feitos.length + presente, av = $('#aviso-desafio');
  av.hidden = !n; av.textContent = n; av.setAttribute('aria-label', `${n} prêmios esperando${presente ? ', com o presente do dia' : ''}`);
}
function escolherTime(d) {
  const sel = p.equipe.slice(0, d.vagas), grade = el('div', { className: 'escolha', role: 'group', 'aria-label': 'Heróis' }), med = el('div');
  const conta = el('p', { className: 'numeros', 'aria-live': 'polite' }), jogar = botao('Jogar o desafio', () => lutar({ d, equipe: [...sel] }));
  const pintar = () => {
    for (const b of grade.children) { const i = sel.indexOf(b.dataset.h); b.setAttribute('aria-pressed', i >= 0); b.querySelector('i').textContent = i >= 0 ? i + 1 : ''; }
    conta.textContent = `Escolhidos: ${sel.length} de ${d.vagas}`; med.replaceChildren(niveis(sel, d.exigido)); jogar.disabled = sel.length !== d.vagas;
  };
  for (const h of Object.keys(HEROIS).filter(x => p.niveis[x])) grade.append(el('button', { type: 'button', 'data-h': h, onclick: () => {
    const i = sel.indexOf(h);
    if (i >= 0) sel.splice(i, 1); else if (sel.length < d.vagas) sel.push(h); else return;
    som.tocar('clique'); pintar();
  } }, retrato(h, 56), el('span', {}, HEROIS[h].nome), el('small', {}, `Nível ${p.niveis[h]}`), el('i', { 'aria-hidden': 'true' })));
  abrir(d.nome, [el('p', { className: 'regra' }, d.regra), el('p', {}, `Toque nos heróis para escolher ${d.vagas}. O número mostra a ordem das cartas na luta.`), grade, conta, med, botoes(jogar, botao('Voltar', fechar, 'fraco'))]);
  pintar();
}

// ---------- geral ----------
function irPara(aba) {
  for (const b of $('#abas').children) {
    const s = b.dataset.aba === aba;
    $('#' + b.dataset.aba).hidden = !s;
    s ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
  }
}
const curto = n => n >= 1e5 ? Math.floor(n / 1000) + ' mil' : String(n); // cabe no topo de tela estreita
function atualizar() {
  $('#ouro-n').textContent = curto(p.ouro); $('#gemas-n').textContent = curto(p.gemas); desenharMapa(); desenharHerois(); desenharDesafios();
  const n = Object.values(p.niveis).filter(x => x < P.NIVEL_MAX && p.ouro >= P.custo(x)).length, av = $('#aviso-treino');
  av.hidden = !n; av.textContent = n; av.setAttribute('aria-label', `${n} podem treinar`);
}

$('#abas').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  som.acordar(); som.tocar('clique'); irPara(b.dataset.aba);
  if (b.dataset.aba === 'trilha') irParaAtual();
  if (b.dataset.aba === 'desafios') { desenharDesafios(); $('#desafios').scrollTop = 0; }
};
$('#pausar').onclick = pausar;
$('#repetir').onclick = () => { som.tocar('clique'); repetir(); };
$('#especial').onclick = () => {
  if (tela.arrumando) { if (tela.formacao.length === 4) { p.formacao = tela.formacao; salvar(); } tela.iniciar(); return; }
  if (!tela.armar() && tela.minhaVez()) dizer('Golpes e ajudas enchem a barra do especial.'); };
for (const t in OBSTACULOS) {
  const cv = el('canvas', { width: 138, height: 138, 'aria-hidden': 'true' }), c = cv.getContext('2d');
  c.scale(3, 3); obstaculo(c, { tipo: t, x: 22, y: 21, r: 16 }, 0);
  $('#lista-obstaculos').append(el('li', {}, cv, el('span', {}, el('b', {}, OBSTACULOS[t].nome + ': '), OBSTACULOS[t].resumo)));
}
// ---------- configurações (engrenagem) ----------
const OPCOES = { musica: 'Música', som: 'Sons do jogo', vibrar: 'Vibração', efeitos: 'Tremor, clarões e câmera lenta' };
const perguntarApagar = () => abrir('Apagar todo o progresso?', [el('p', {}, 'Fases, estrelas, ouro e heróis voltam ao começo. Não dá para desfazer.'),
  botoes(botao('Apagar', () => { p = { ...P.novo(), som: p.som, musica: p.musica, vibrar: p.vibrar, efeitos: p.efeitos }; salvar(); fechar(); atualizar(); irPara('trilha'); irParaAtual(); }), botao('Cancelar', fechar, 'fraco'))]);
function configurar() {
  const lutando = !!tela.estado;
  if (janela.open || tela.estado?.fim) return;
  if (lutando) tela.pausar(true);
  const seguir = () => { if (lutando) tela.pausar(false); };
  const lista = Object.entries(OPCOES).map(([k, nome]) => {
    const op = el('input', { type: 'checkbox', checked: p[k], onchange: () => {
      p[k] = op.checked; som.ajustar(p); tela.efeitos(p.efeitos); salvar();
      if (op.checked && k === 'som') som.tocar('cura'); if (op.checked && k === 'vibrar') som.vibrar(40);
    } });
    return el('label', {}, op, nome);
  });
  abrir('Configurações', [el('div', { className: 'ajustes' }, ...lista),
    botoes(botao('Pronto', dispensar), ...(lutando ? [] : [botao('Apagar progresso', perguntarApagar, 'fraco')]))], seguir);
}
for (const b of document.querySelectorAll('.engrenagem')) b.onclick = () => { som.tocar('clique'); configurar(); };
document.addEventListener('keydown', e => {
  if ($('#batalha').hidden || janela.open) return;
  if (/^[1-4]$/.test(e.key)) tela.escolherHeroi(+e.key);
  if (e.key === 'p') pausar();
  if (e.key === 'e') tela.armar();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) { pausar(); som.dormir(); } else { som.acordar(); if (p.desafios?.dia !== D.hoje() && $('#batalha').hidden) { atualizar(); oferecerPresente(); } } });
addEventListener('pointerup', som.acordar);

// Botão Voltar do Android (chamado pelo app): false = não havia nada para fechar, pode sair.
window.voltar = () => {
  if (janela.open) { dispensar(); return true; }
  if (!$('#batalha').hidden) { pausar(); return true; }
  if ($('#trilha').hidden) { irPara('trilha'); irParaAtual(); return true; }
  return false;
};

// ---------- atualização (só no app Android; window.App vem de Principal.java) ----------
let pronta = null; // versão já baixada, esperando a batalha acabar
const listaNotas = t => el('ul', { className: 'notas' }, ...String(t || '').split('\n').map(x => x.replace(/^[-*#\s]+/, '').trim()).filter(Boolean).map(x => el('li', {}, x)));
function instalarSePronta() {
  if (!pronta || tela.estado || janela.open) return;
  const v = pronta; pronta = null;
  abrir(`Atualizando para a ${v.versao}`, [listaNotas(v.notas), el('p', {}, 'O jogo vai fechar por um instante. Se o celular perguntar, toque em Atualizar. Seu progresso continua salvo.')]);
  setTimeout(() => window.App.instalar(), 1800);
}
window.atualizacaoPronta = (versao, notas) => { pronta = { versao, notas }; instalarSePronta(); };
window.atualizacaoFalhou = motivo => { if (!tela.estado) abrir('Atualização não instalada', [el('p', {}, String(motivo || '')), el('p', {}, 'Você pode jogar normalmente. O jogo tenta de novo na próxima vez que abrir.'), botoes(botao('Jogar', fechar))]); };
janela.addEventListener('close', () => setTimeout(() => { instalarSePronta(); oferecerPresente(); }, 400));
if (window.App) {
  $('#versao').textContent = window.App.loja?.() ? `Versão ${window.App.versao()}. As atualizações chegam pela Google Play.` : `Versão ${window.App.versao()}. O jogo se atualiza sozinho ao abrir.`;
  const n = window.App.novidades(); // só vem preenchido na primeira abertura depois de atualizar
  if (n) setTimeout(() => abrir(`Novidades da ${window.App.versao()}`, [listaNotas(n), botoes(botao('Jogar', fechar))]), 300);
  window.App.procurar();
}
som.ajustar(p); tela.efeitos(p.efeitos);
document.querySelector('.ic-gema').innerHTML = gema(20);
document.fonts.load("20px 'Lilita One'");
discosProntos.then(() => {
  atualizar(); irParaAtual(); setTimeout(oferecerPresente, 500); // depois das novidades, se houver
  addEventListener('imagens-perdidas', () => { if ($('#batalha').hidden) atualizar(); }); // imagens que chegaram depois
});
window.jogo = { tela, jogar, lutar, desafios: desafiosDeHoje }; // usado pelos testes de tela
if ('serviceWorker' in navigator && location.protocol === 'https:' && !location.hostname.endsWith('.local')) navigator.serviceWorker.register('sw.js').catch(() => {});
