// Física dos discos: passo fixo, sem sorteio. O mesmo lançamento dá sempre o mesmo resultado,
// por isso a mira prevista e as jogadas testadas pela IA batem com o que acontece na tela.
export const DT = 1 / 120;
export const VMAX = 1150;
const ARRASTO = .55, ATRITO = 95, PARADO = 7;

export const andando = d => d.vx !== 0 || d.vy !== 0;
export const rapidez = d => Math.hypot(d.vx, d.vy);

export function mover(d) {
  const v = rapidez(d);
  if (!v) return;
  const nova = v - (v * ARRASTO + ATRITO) * DT;
  if (nova < PARADO) { d.vx = d.vy = 0; return; }
  d.vx *= nova / v; d.vy *= nova / v;
  d.x += d.vx * DT; d.y += d.vy * DT;
}

// Polígono em sentido horário com y para baixo. Devolve a velocidade da batida (0 = não encostou).
export function quicarParede(d, pol) {
  let forca = 0;
  for (let i = 0; i < pol.length; i += 2) {
    const ax = pol[i], ay = pol[i + 1], j = (i + 2) % pol.length;
    const ex = pol[j] - ax, ey = pol[j + 1] - ay, L = Math.hypot(ex, ey);
    const t = ((d.x - ax) * ex + (d.y - ay) * ey) / (L * L);
    let nx, ny, dist;
    if (t > 0 && t < 1) { // face: distância com sinal, positiva do lado de dentro
      nx = -ey / L; ny = ex / L;
      dist = (d.x - ax) * nx + (d.y - ay) * ny;
      if (dist >= d.r || dist < -d.r) continue;
    } else { // quina
      const qx = t <= 0 ? ax : pol[j], qy = t <= 0 ? ay : pol[j + 1];
      nx = d.x - qx; ny = d.y - qy; dist = Math.hypot(nx, ny);
      if (dist >= d.r || dist < 1e-6) continue;
      nx /= dist; ny /= dist;
    }
    d.x += nx * (d.r - dist); d.y += ny * (d.r - dist);
    const vn = d.vx * nx + d.vy * ny;
    if (vn < 0) { d.vx -= 1.94 * vn * nx; d.vy -= 1.94 * vn * ny; forca = Math.max(forca, -vn); }
  }
  return forca;
}

export function quicarFixo(d, o, rest = .97) {
  const dx = d.x - o.x, dy = d.y - o.y, dist = Math.hypot(dx, dy) || 1e-6, soma = d.r + o.r;
  if (dist >= soma) return 0;
  const nx = dx / dist, ny = dy / dist;
  d.x = o.x + nx * soma; d.y = o.y + ny * soma;
  const vn = d.vx * nx + d.vy * ny;
  if (vn >= 0) return 0;
  d.vx -= (1 + rest) * vn * nx; d.vy -= (1 + rest) * vn * ny;
  const v = rapidez(d), teto = VMAX * 1.2;
  if (v > teto) { d.vx *= teto / v; d.vy *= teto / v; }
  return -vn;
}

// ma e mb: massas já ajustadas. Devolve a velocidade de aproximação.
export function chocar(a, b, ma, mb) {
  const dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy) || 1e-6, soma = a.r + b.r;
  if (dist >= soma) return 0;
  const nx = dx / dist, ny = dy / dist, sobra = soma - dist, t = ma + mb;
  a.x -= nx * sobra * mb / t; a.y -= ny * sobra * mb / t;
  b.x += nx * sobra * ma / t; b.y += ny * sobra * ma / t;
  const vn = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
  if (vn <= 0) return 0;
  const imp = 1.96 * vn / (1 / ma + 1 / mb);
  a.vx -= imp / ma * nx; a.vy -= imp / ma * ny;
  b.vx += imp / mb * nx; b.vy += imp / mb * ny;
  return vn;
}
