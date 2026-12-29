// Metas de cada fase da trilha: quatro por fase, cada uma paga ouro extra na primeira vez que é cumprida
// (numa vitória). Os números saem de partidas simuladas, para que cerca de metade das vitórias de um bom
// jogador cumpra cada meta: conferir com `node ferramentas/balanco-metas.js`.
import { FASES } from './dados.js';
import { HEROI, sortearAlvos } from './batalha.js';

// [combo, rodadas, terceira meta] por fase
const TABELA = [
  [3, 3, ['duplo', 2]], [4, 4, ['especial', 1]], [4, 3, ['vida', 95]], [4, 3, ['especial', 1]], [6, 6, ['duplo', 2]],
  [4, 4, ['vida', 95]], [5, 6, ['armadilha', 1]], [4, 4, ['vida', 85]], [5, 4, ['duplo', 2]], [6, 6, ['armadilha', 1]],
  [4, 4, ['especial', 1]], [6, 5, ['vida', 70]], [5, 5, ['armadilha', 1]], [6, 9, ['duplo', 2]], [7, 6, ['vida', 50]],
  [5, 4, ['vida', 80]], [4, 5, ['armadilha', 1]], [5, 5, ['duplo', 2]], [6, 10, ['vida', 65]], [6, 6, ['duplo', 2]],
  [6, 9, ['duplo', 2]], [6, 7, ['armadilha', 1]], [6, 8, ['vida', 50]], [6, 8, ['armadilha', 1]], [6, 14, ['duplo', 2]],
  [5, 8, ['duplo', 2]], [5, 5, ['armadilha', 1]], [6, 9, ['vida', 55]], [5, 8, ['armadilha', 1]], [7, 9, ['duplo', 2]],
  [5, 8, ['armadilha', 1]], [5, 8, ['vida', 60]], [6, 10, ['duplo', 2]], [7, 8, ['vida', 65]], [6, 11, ['especial', 1]],
  [5, 6, ['duplo', 2]], [6, 8, ['armadilha', 1]], [6, 9, ['vida', 50]], [6, 9, ['armadilha', 1]], [7, 11, ['duplo', 2]],
  [5, 8, ['armadilha', 1]], [5, 8, ['vida', 60]], [6, 10, ['duplo', 2]], [6, 9, ['armadilha', 1]], [6, 11, ['especial', 1]],
  [5, 7, ['duplo', 2]], [6, 8, ['vida', 60]], [6, 9, ['vida', 50]], [6, 9, ['armadilha', 1]], [7, 11, ['duplo', 2]],
];

// Quantas marcas aparecem no campo de cada fase (4ª meta: passar um disco por todas)
const MARCAS = () => 3;
export const alvosDaFase = (i, semente) => sortearAlvos(FASES[i], MARCAS(i), semente);

const vidaDaEquipe = b => {
  const hs = b.discos.filter(d => d.time === HEROI);
  return hs.reduce((a, d) => a + Math.max(0, d.hp), 0) / hs.reduce((a, d) => a + d.hpMax, 0) * 100;
};
function armadilhas(i) {
  const t = new Set(FASES[i].obs.map(o => o[0]));
  return t.has('espinho') && t.has('barril') ? 'num espinho ou com um barril' : t.has('barril') ? 'com a explosão de um barril' : 'num espinho';
}

// final: só dá para saber no fim da luta (as outras podem ser cumpridas no meio dela)
const TIPOS = {
  combo: { texto: n => `Faça um combo de ${n} golpes numa jogada`, curto: n => `combo de ${n} golpes`, feita: (b, n) => b.maiorCombo >= n },
  rodadas: { texto: n => `Vença em até ${n} rodadas`, feita: (b, n) => b.fim === 'vitoria' && b.rodada <= n, final: true },
  duplo: { texto: n => `Derrube ${n} monstros numa jogada só`, curto: n => `${n} monstros numa jogada`, feita: (b, n) => b.marca.maisQuedas >= n },
  especial: { texto: () => 'Derrube um monstro com o poder especial', curto: () => 'monstro derrubado com o especial', feita: b => b.marca.especial >= 1 },
  armadilha: { texto: (n, i) => `Derrube um monstro ${armadilhas(i)}`, curto: () => 'monstro derrubado na armadilha', feita: b => b.marca.armadilha >= 1 },
  alvos: { texto: n => `Pegue as ${n} marcas douradas numa jogada só`, curto: n => `${n} marcas numa jogada`, feita: b => b.alvos.length > 0 && b.alvos.every(a => a.pego) },
  vida: { texto: n => n >= 100 ? 'Vença sem nenhum herói perder vida' : `Vença com ${n}% da vida da equipe ou mais`, feita: (b, n) => b.fim === 'vitoria' && vidaDaEquipe(b) >= n - 1e-9, final: true },
};

export const premioMeta = i => Math.round((30 + 4 * i) / 5) * 5;

// As quatro metas da fase i: { tipo, n, texto, final }
export function metasDaFase(i) {
  const [c, r, [t, n]] = TABELA[i];
  return [['combo', c], ['rodadas', r], [t, n], ['alvos', MARCAS(i)]].map(([tipo, q]) => ({ tipo, n: q, texto: TIPOS[tipo].texto(q, i), curto: TIPOS[tipo].curto?.(q) || '', final: !!TIPOS[tipo].final }));
}
// Quais metas a batalha já cumpriu (as finais só contam na vitória)
export const conferir = (b, i) => metasDaFase(i).map(m => TIPOS[m.tipo].feita(b, m.n));

// Paga as metas cumpridas pela primeira vez; devolve [{ texto, nova, feita }] e o ouro ganho.
export function premiarMetas(p, i, b) {
  const feitas = conferir(b, i), antes = p.metas[i];
  let ouro = 0;
  const lista = metasDaFase(i).map((m, k) => {
    const nova = feitas[k] && !(antes & 1 << k);
    if (nova) { ouro += premioMeta(i); p.metas[i] |= 1 << k; }
    return { texto: m.texto, nova, feita: !!(p.metas[i] & 1 << k) };
  });
  p.ouro += ouro;
  return { lista, ouro };
}
