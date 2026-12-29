// Desenhos (SVG) da gema, dos baús e das peças de equipamento, no traço do resto do jogo.
const T = '#24161c';
const L = `stroke="${T}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
export const CORES_RARIDADE = ['#a9b0ad', '#4aa3ff', '#b45cff'];

export const gema = (px = 22) => `<svg class="gema" width="${px}" height="${px}" viewBox="0 0 40 40" aria-hidden="true">
<path d="M10 5h20l8 11-18 21L2 16z" fill="#a54be8" ${L}/><path d="M30 5l8 11-18 21 6-21z" fill="#7a2fc0"/>
<path d="M2 16h36M10 5l4 11 6 21 6-21 4-11" fill="none" stroke="#e7c4ff" stroke-width="1.6"/><path d="M11 8l3 7H6z" fill="#f6e8ff"/>
<path d="M10 5h20l8 11-18 21L2 16z" fill="none" ${L}/></svg>`;

const BAU = [ // corpo, sombra do corpo, ferragens, brilho das ferragens
  ['#9a5f2e', '#6b3d1d', '#5e5858', '#9a9494'],
  ['#2f6f9e', '#1f4a6b', '#c9d3dc', '#ffffff'],
  ['#6b2d8f', '#45195f', '#f2b833', '#ffe9a0'],
];
export function bau(k, aberto = false, px = 96) {
  const [c, s, f, b] = BAU[k];
  const tampa = aberto
    ? `<g transform="translate(0 -14) rotate(-14 14 40)"><path d="M12 40V30C12 14 88 14 88 30V40Z" fill="${c}" ${L}/><path d="M12 40V30C12 14 88 14 88 30V40Z" fill="none" stroke="${f}" stroke-width="0"/><path d="M42 18v22M58 18v22" stroke="${f}" stroke-width="7"/><path d="M12 40h76" ${L}/></g>`
    : `<path d="M12 42V32C12 14 88 14 88 32V42Z" fill="${c}" ${L}/><path d="M70 18c10 3 18 7 18 14v10H74Z" fill="${s}"/><path d="M42 17v25M58 17v25" stroke="${f}" stroke-width="7"/><path d="M42 17v25M58 17v25" fill="none" stroke="${T}" stroke-width="0"/><path d="M12 42V32C12 14 88 14 88 32V42Z" fill="none" ${L}/>`;
  const brilho = aberto ? `<ellipse cx="50" cy="40" rx="34" ry="9" fill="#fff3b0"/><path d="M50 38L34 2M50 38L50 0M50 38L66 2M50 38L22 14M50 38L78 14" stroke="#ffe066" stroke-width="5" stroke-linecap="round" opacity=".85"/>` : '';
  return `<svg class="bau" width="${px}" height="${px * .9}" viewBox="0 -4 100 94" aria-hidden="true">
<ellipse cx="52" cy="84" rx="42" ry="6" fill="#1a0820" opacity=".3"/>${brilho}
<path d="M12 42H88V80H12Z" fill="${c}" ${L}/><path d="M74 42H88V80H74Z" fill="${s}"/><path d="M12 54H88" stroke="${s}" stroke-width="2"/>
<path d="M42 42v38M58 42v38" stroke="${f}" stroke-width="7"/><path d="M44 44v34" stroke="${b}" stroke-width="2"/>
<path d="M12 42H88V80H12Z" fill="none" ${L}/>${tampa}
${aberto ? '' : `<path d="M43 36h14v15l-7 5-7-5z" fill="${f}" ${L}/><circle cx="50" cy="44" r="2.6" fill="${T}"/>`}</svg>`;
}

const PECAS = {
  Espada: `<path d="M34 6l8 0 0 8-18 18-8-8z" fill="#dfe8ee" ${L}/><path d="M38 9L21 26" stroke="#fff" stroke-width="2"/><path d="M12 26l10 10M16 32l-8 8" fill="none" ${L}/><path d="M10 24l14 14" stroke="#c9902f" stroke-width="7" stroke-linecap="round"/><path d="M10 24l14 14" fill="none" stroke="${T}" stroke-width="0"/><path d="M15 33l-8 8" stroke="#7a4a2a" stroke-width="6" stroke-linecap="round"/><circle cx="6" cy="42" r="3.5" fill="#f2b833" ${L}/>`,
  Cajado: `<path d="M14 44L32 14" stroke="${T}" stroke-width="8" stroke-linecap="round"/><path d="M14 44L32 14" stroke="#a5703f" stroke-width="4" stroke-linecap="round"/><circle cx="34" cy="11" r="8" fill="#7fe07a" ${L}/><path d="M34 6v10M29 11h10" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`,
  Arco: `<path d="M12 6C36 10 40 34 36 44" fill="none" stroke="${T}" stroke-width="8" stroke-linecap="round"/><path d="M12 6C36 10 40 34 36 44" fill="none" stroke="#b77a3c" stroke-width="4" stroke-linecap="round"/><path d="M12 6L36 44" stroke="#f3e6c8" stroke-width="1.8"/><path d="M8 30L30 18" stroke="${T}" stroke-width="4.5" stroke-linecap="round"/><path d="M8 30L30 18" stroke="#e8d8b0" stroke-width="2" stroke-linecap="round"/><path d="M33 16l-7-1 3 6z" fill="#dfe8ee" ${L}/>`,
  Lança: `<path d="M8 44L34 14" stroke="${T}" stroke-width="7" stroke-linecap="round"/><path d="M8 44L34 14" stroke="#9a6a3a" stroke-width="3.4" stroke-linecap="round"/><path d="M42 4L28 12l4 4 4 4z" fill="#dfe8ee" ${L}/><path d="M26 18l6 6" stroke="#c43c2c" stroke-width="4" stroke-linecap="round"/>`,
  Varinha: `<path d="M10 42L30 20" stroke="${T}" stroke-width="7" stroke-linecap="round"/><path d="M10 42L30 20" stroke="#6b4a8a" stroke-width="3.4" stroke-linecap="round"/><path d="M34 4l3 8 8 1-6 6 2 8-7-4-7 4 2-8-6-6 8-1z" fill="#ffd23c" ${L}/>`,
  'Orbe de gelo': `<path d="M14 42h20l-4-8H18z" fill="#7d8aa6" ${L}/><circle cx="24" cy="21" r="14" fill="#8fdcff" ${L}/><path d="M24 11v20M15 16l18 10M15 26l18-10" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="19" cy="15" r="3" fill="#fff"/>`,
  Adagas: `<path d="M8 8l18 18M40 8L22 26" stroke="${T}" stroke-width="7" stroke-linecap="round"/><path d="M8 8l18 18M40 8L22 26" stroke="#dfe8ee" stroke-width="3.4" stroke-linecap="round"/><path d="M22 30l-10 10M26 30l10 10" stroke="${T}" stroke-width="7" stroke-linecap="round"/><path d="M22 30l-10 10M26 30l10 10" stroke="#5a3a6a" stroke-width="3.4" stroke-linecap="round"/><path d="M16 26l8 8M32 26l-8 8" stroke="#f2b833" stroke-width="4" stroke-linecap="round"/>`,
  Alaúde: `<path d="M30 16L42 4" stroke="${T}" stroke-width="7" stroke-linecap="round"/><path d="M30 16L42 4" stroke="#7a4a2a" stroke-width="3.4" stroke-linecap="round"/><ellipse cx="20" cy="30" rx="13" ry="11" transform="rotate(-45 20 30)" fill="#d08a3c" ${L}/><circle cx="21" cy="29" r="3.4" fill="${T}"/><path d="M12 38l16-16" stroke="#fff3d6" stroke-width="1.3"/>`,
  Armadura: `<path d="M12 8l7-4h10l7 4 8 6-5 9-4-2v21H13V21l-4 2-5-9z" fill="#9aa8b8" ${L}/><path d="M29 4l7 4 8 6-5 9-4-2v21h-6z" fill="#6f7d8e"/><path d="M19 4q5 6 10 0" fill="none" ${L}/><path d="M24 12v24M17 25h14" stroke="#e8eef4" stroke-width="2.4" stroke-linecap="round"/>`,
  Amuleto: `<path d="M12 4Q24 22 36 4" fill="none" stroke="${T}" stroke-width="5"/><path d="M12 4Q24 22 36 4" fill="none" stroke="#e0b84a" stroke-width="2.4"/><circle cx="24" cy="30" r="13" fill="#ffd23c" ${L}/><circle cx="24" cy="30" r="7" fill="#4aa3ff" ${L}/><path d="M20 27l3-3" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`,
  Escudo: `<path d="M24 4l17 6v12c0 12-8 19-17 23C15 41 7 34 7 22V10z" fill="#c43c2c" ${L}/><path d="M24 4v41C15 41 7 34 7 22V10z" fill="#9a2a20"/><path d="M24 11v26M14 21h20" stroke="#ffd23c" stroke-width="4" stroke-linecap="round"/><path d="M24 4l17 6v12c0 12-8 19-17 23C15 41 7 34 7 22V10z" fill="none" ${L}/>`,
};
// Peça com moldura na cor da raridade (1 comum, 2 rara, 3 épica; 0 = vaga vazia)
export function peca(nome, raridade, px = 44) {
  const cor = raridade ? CORES_RARIDADE[raridade - 1] : '#d9c7a4';
  return `<svg class="peca" width="${px}" height="${px}" viewBox="-4 -4 56 56" aria-hidden="true">
<rect x="-2" y="-2" width="52" height="52" rx="10" fill="${raridade ? '#fff8e6' : '#efe2c4'}" stroke="${cor}" stroke-width="4"/>
${raridade ? PECAS[nome] : `<g opacity=".28">${PECAS[nome]}</g>`}</svg>`;
}
