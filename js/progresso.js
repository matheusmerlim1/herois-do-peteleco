// Progresso salvo no aparelho: fases, estrelas, ouro, heróis e equipe.
import { HEROIS, FASES } from './dados.js';
const CHAVE = 'peteleco-v1';
export const NIVEL_MAX = 20;
export const custo = nivel => 60 + 50 * (nivel - 1);
const INICIAIS = ['guerreiro', 'curandeira', 'arqueira', 'guardia'];

export const novo = () => ({ fase: 0, estrelas: FASES.map(() => 0), metas: FASES.map(() => 0), ouro: 0, gemas: 0, equip: {},
  niveis: Object.fromEntries(INICIAIS.map(h => [h, 1])), equipe: [...INICIAIS], som: true, musica: true, vibrar: true, efeitos: true, formacao: null, desafios: null, semana: null });

export function validar(p) {
  const n = novo();
  if (!p || typeof p !== 'object') return n;
  const int = (v, a, b) => Math.max(a, Math.min(b, Math.floor(Number(v)) || 0));
  n.fase = int(p.fase, 0, FASES.length);
  n.estrelas = FASES.map((_, i) => int(p.estrelas?.[i], 0, 3));
  n.metas = FASES.map((_, i) => int(p.metas?.[i], 0, 15)); // uma marca por meta cumprida
  n.ouro = int(p.ouro, 0, 1e7);
  n.gemas = int(p.gemas, 0, 1e6);
  for (const h in HEROIS) { // equipamento: raridade 0 (vazio) a 3 em cada vaga
    const e = p.equip?.[h];
    if (e && typeof e === 'object' && (e.arma || e.escudo)) n.equip[h] = { arma: int(e.arma, 0, 3), escudo: int(e.escudo, 0, 3) };
  }
  for (const h in HEROIS) if (p.niveis?.[h]) n.niveis[h] = int(p.niveis[h], 1, NIVEL_MAX);
  const eq = Array.isArray(p.equipe) ? [...new Set(p.equipe)].filter(h => n.niveis[h]) : [];
  if (eq.length === 4) n.equipe = eq;
  const f = p.formacao; // onde o jogador deixou cada herói da equipe na última luta
  if (Array.isArray(f) && f.length === 4 && f.every(q => Array.isArray(q) && q[0] >= 0 && q[0] <= 400 && q[1] >= 0 && q[1] <= 620)) n.formacao = f.map(q => [Math.round(q[0]), Math.round(q[1])]);
  const d = p.desafios; // desafios do dia: estragado, ou de herói que não existe, é refeito
  if (d && /^\d{4}-\d\d-\d\d$/.test(d.dia) && Array.isArray(d.fixo) && d.fixo.length === 4 && new Set(d.fixo).size === 4 && d.fixo.every(h => n.niveis[h]) && Array.isArray(d.feitos))
    n.desafios = { dia: d.dia, base: int(d.base, 1, NIVEL_MAX), ate: int(d.ate, 0, 99), fixo: [...d.fixo], feitos: [...new Set(d.feitos.map(k => int(k, 0, 2)))] };
  const s = p.semana; // presente diário
  if (s && /^\d{4}-\d\d-\d\d$/.test(s.ultimo) && Number.isFinite(Date.parse(s.ultimo))) n.semana = { ultimo: s.ultimo, seguidos: int(s.seguidos, 1, 1e5) };
  n.som = p.som !== false; n.musica = p.musica !== false; n.vibrar = p.vibrar !== false; n.efeitos = p.efeitos !== false;
  return n;
}
export function carregar() { try { return validar(JSON.parse(localStorage.getItem(CHAVE))); } catch { return novo(); } }
export function salvar(p) { try { localStorage.setItem(CHAVE, JSON.stringify(p)); } catch { /* sem espaço: segue sem salvar */ } }

export const iaDaFase = i => ({ amostras: Math.min(40, 10 + i * 2), erro: Math.max(.04, .2 - i * .012) });
export const estrelasDe = perdidos => Math.max(1, 3 - perdidos);

// Aplica a vitória e devolve o que foi ganho.
export function premiar(p, i, perdidos) {
  const est = estrelasDe(perdidos), antes = p.estrelas[i];
  const ouro = Math.round((70 + 18 * i) * (antes ? .4 : 1)) + 10 * Math.max(0, est - antes);
  p.estrelas[i] = Math.max(antes, est);
  p.ouro += ouro; p.fase = Math.max(p.fase, i + 1);
  const heroi = FASES[i].libera, liberou = heroi && !p.niveis[heroi] ? heroi : '';
  if (liberou) { // chega no nível médio do grupo, para já ser útil
    const ns = Object.values(p.niveis);
    p.niveis[heroi] = Math.max(1, Math.round(ns.reduce((a, b) => a + b, 0) / ns.length));
  }
  return { est, ouro, liberou };
}
export function treinar(p, h) {
  const n = p.niveis[h];
  if (!n || n >= NIVEL_MAX || p.ouro < custo(n)) return false;
  p.ouro -= custo(n); p.niveis[h]++;
  return true;
}
// Põe o herói no lugar indicado; se ele já está na equipe, os dois trocam de lugar.
export function escalar(p, lugar, h) {
  if (!p.niveis[h]) return;
  const j = p.equipe.indexOf(h);
  if (j >= 0) p.equipe[j] = p.equipe[lugar];
  p.equipe[lugar] = h;
}
