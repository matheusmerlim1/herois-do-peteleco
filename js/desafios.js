// Desafios do dia: três lutas sorteadas pela data, com prêmio maior que o das fases da trilha.
// O registro do dia fica no progresso, para os desafios não mudarem enquanto o jogador avança.
import { INIMIGOS, ARENAS, REGIOES, FASES, POSICOES } from './dados.js';
import { cabe, alcanca } from './batalha.js';

export const DIFICULDADE = ['Fácil', 'Médio', 'Difícil'];
const TIPO = ['Patrulha', 'Emboscada', 'Cerco'];
const LUGAR = ['do Bosque', 'da Cripta', 'da Serra', 'do Pico', 'do Castelo', 'do Recife'];
const POVO = [['gosma', 'goblin', 'aranha'], ['esqueleto', 'morcego', 'xama'], ['diabrete', 'golem', 'orc'],
  ['lobo', 'boneco', 'xama'], ['cavaleiro', 'besteiro', 'orc'], ['caranguejo', 'aguaviva', 'baiacu']];
const CHEFE = ['reigosma', 'rainha', 'dragao', 'yeti', 'reisombrio', 'kraken'];
const OBS = ['pilar', 'mola', 'espinho', 'barril', 'cristal'];

export const hoje = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
// média dos níveis, com uma casa decimal
export const nivelDoTime = (equipe, niveis) => equipe.length ? Math.round(equipe.reduce((s, h) => s + (niveis[h] || 1), 0) / equipe.length * 10) / 10 : 0;
// nível dos monstros para um time desse nível: segue a curva das fases da trilha
export const nivelMonstro = exigido => Math.max(1, 1.2 + 1.47 * (exigido - 1));
const faseParecida = exigido => Math.max(0, Math.min(FASES.length - 1, Math.round((exigido - 1) / .32)));

const semente = txt => { let h = 2166136261; for (const ch of txt) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; return h; };
const sorteio = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;

export function novoDia(p, dia) {
  const r = sorteio(semente(dia + ':time')), herois = Object.keys(p.niveis).sort();
  for (let i = herois.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [herois[i], herois[j]] = [herois[j], herois[i]]; }
  return { dia, base: Math.max(1, Math.round(nivelDoTime(p.equipe, p.niveis))), ate: Math.min(REGIOES.length - 1, Math.floor(p.fase / 5)), fixo: herois.slice(0, 4), feitos: [] };
}

// Põe cada peça num ponto livre da faixa pedida; desiste dela se não couber.
function espalhar(r, pol, pecas, faixa, ocupados) {
  const ok = [];
  for (const q of pecas) {
    for (let t = 0; t < 400; t++) {
      const x = t === 0 && q.centro ? 200 : 40 + r() * 320, y = t === 0 && q.centro ? faixa[0] + 50 : faixa[0] + r() * (faixa[1] - faixa[0]);
      if (!cabe(pol, x, y, q.r + 6) || ocupados.some(o => Math.hypot(o.x - x, o.y - y) < o.r + q.r + 10)) continue;
      const o = { ...q, x: Math.round(x), y: Math.round(y) }; ocupados.push(o); ok.push(o); break;
    }
  }
  return ok;
}

export function gerar(reg) {
  return [0, 1, 2].map(k => {
    const r = sorteio(semente(`${reg.dia}:${k}`)), regiao = Math.floor(r() * (reg.ate + 1)), arenas = Object.keys(ARENAS);
    const arena = arenas[Math.floor(r() * arenas.length)], pol = ARENAS[arena], exigido = Math.max(1, reg.base + [-1, 0, 2][k]);
    const nomes = [...(k === 2 ? [CHEFE[regiao]] : []), ...Array.from({ length: [3, 4, 2][k] }, () => POVO[regiao][Math.floor(r() * 3)])];
    const ocupados = [];
    const ini = espalhar(r, pol, nomes.map(t => ({ t, r: INIMIGOS[t].r, centro: INIMIGOS[t].chefe })), [60, 250], ocupados);
    const obs = espalhar(r, pol, Array.from({ length: 1 + Math.floor(r() * 3) }, () => ({ t: OBS[Math.floor(r() * OBS.length)], r: 16 + Math.floor(r() * 6) })), [280, 345], ocupados);
    const alvos = ini.map(o => [o.x, o.y, o.r]);
    while (obs.length && !alcanca(pol, obs.map(o => [o.t, o.x, o.y, o.r]), POSICOES[2], alvos)) obs.pop(); // nada de barreira
    return {
      k, dia: reg.dia, nome: `${TIPO[k]} ${LUGAR[regiao]}`, dificuldade: DIFICULDADE[k], exigido, equipe: k === 1 ? reg.fixo : null,
      premio: Math.round((100 + 30 * exigido) * [1, 1.5, 2.2][k] / 5) * 5, semente: 100 + semente(reg.dia) % 400 + k, fase0: faseParecida(exigido),
      fase: { regiao, nome: `${TIPO[k]} ${LUGAR[regiao]}`, arena, nivel: k === 2 ? nivelMonstro(exigido - 1) * .7 : nivelMonstro(exigido), libera: '',
        ini: ini.map(o => [o.t, o.x, o.y]), obs: obs.map(o => [o.t, o.x, o.y, o.r]) },
    };
  });
}

// Primeira vitória do dia em cada desafio paga o prêmio; depois dá para repetir sem prêmio.
export function premiar(p, d) {
  const r = p.desafios;
  if (!r || r.dia !== d.dia || r.feitos.includes(d.k)) return 0;
  r.feitos.push(d.k); p.ouro += d.premio;
  return d.premio;
}
