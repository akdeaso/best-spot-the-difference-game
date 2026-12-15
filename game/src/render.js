// render.js — every pixel of LAST EXPOSURE, drawn in code.
// Two framed photographs on a darkroom wall, a film strip of the frames you
// have left, safelight red for what a mistake costs. No image assets at all.

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const PANEL = { w: 580, h: 548, y: 112, leftX: 36, rightX: 664 };
export const FONT = 'Georgia, "Times New Roman", serif';
export const SANS = '"Trebuchet MS", Verdana, sans-serif';

const TAU = Math.PI * 2;
function circle(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } }
function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function tri(c, x1, y1, x2, y2, x3, y3, fill) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath(); c.fillStyle = fill; c.fill(); }
function line(c, x1, y1, x2, y2, stroke, w = 2) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = stroke; c.lineWidth = w; c.stroke(); }
function text(c, str, x, y, size, fill, align = 'left', font = SANS, weight = 'bold') {
  c.font = `${weight} ${size}px ${font}`; c.fillStyle = fill; c.textAlign = align; c.textBaseline = 'middle';
  c.fillText(str, x, y);
}
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return `rgb(${r},${g},${b})`;
}

// ---------------------------------------------------------------- backdrops
export function paintRoomBackdrop(c, sceneDef) {
  const pal = sceneDef.palette;
  const grad = c.createLinearGradient(0, 0, 0, PANEL.h);
  grad.addColorStop(0, pal.sky[0]); grad.addColorStop(0.55, pal.wall); grad.addColorStop(1, pal.floor);
  rect(c, 0, 0, PANEL.w, PANEL.h, grad);
  const kind = sceneDef.base.backdrop;
  c.save();
  // distant silhouettes, one motif per darkroom
  c.globalAlpha = 0.32; c.fillStyle = pal.ink;
  if (kind === 'harbor' || kind === 'lighthouse') {
    for (let i = 0; i < 5; i++) { const x = 60 + i * 118; rect(c, x, 26, 5, 150, pal.ink); tri(c, x + 3, 30, x + 3, 120, x + 52, 120, pal.ink); }
    rect(c, 0, 168, PANEL.w, 10, pal.ink);
  } else if (kind === 'observatory' || kind === 'clocktower') {
    c.beginPath(); c.arc(290, 190, 168, Math.PI, 0); c.fill();
    for (let i = 0; i < 40; i++) circle(c, (i * 149) % 580, (i * 67) % 170 + 12, 2, '#ffffff');
    circle(c, 478, 62, 26, '#f4ead0'); circle(c, 466, 54, 22, pal.sky[1]);
  } else if (kind === 'greenhouse' || kind === 'aquarium') {
    for (let i = 0; i <= 6; i++) line(c, i * 97, 0, i * 97 - 60, 300, pal.ink, 5);
    for (let i = 0; i < 4; i++) line(c, 0, 40 + i * 76, PANEL.w, 40 + i * 76, pal.ink, 4);
    for (let i = 0; i < 26; i++) circle(c, (i * 173) % 580, 30 + (i * 89) % 260, 4 + (i % 4) * 3, '#ffffff');
  } else if (kind === 'station' || kind === 'library' || kind === 'apothecary') {
    for (let i = 0; i < 4; i++) { const x = 36 + i * 142; c.beginPath(); c.arc(x + 56, 120, 56, Math.PI, 0); c.fill(); rect(c, x, 120, 112, 190, pal.ink); }
  } else if (kind === 'circus') {
    for (let i = 0; i < 9; i++) tri(c, 290, -30, i * 74 - 40, 250, i * 74 + 34, 250, i % 2 ? pal.ink : '#ffffff');
  } else if (kind === 'bakery' || kind === 'teahouse') {
    for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(38 + i * 72, 66, 38, 0, Math.PI); c.fillStyle = i % 2 ? '#c94f42' : '#f2e3c8'; c.globalAlpha = 0.75; c.fill(); }
    c.globalAlpha = 0.32; c.fillStyle = pal.ink;
    circle(c, 290, 190, 86, pal.ink); circle(c, 290, 190, 72, pal.sky[0]);
  }
  c.restore();
  // warm pool of light, floorboards, shelves the props stand on
  const glow = c.createRadialGradient(290, 210, 40, 290, 260, 430);
  glow.addColorStop(0, pal.glow); glow.addColorStop(1, 'rgba(0,0,0,0)');
  rect(c, 0, 0, PANEL.w, PANEL.h, glow);
  rect(c, 0, PANEL.h - 42, PANEL.w, 42, shade(pal.floor.startsWith('#') ? pal.floor : '#5d3b26', -18));
  for (const y of [118, 216, 322, 436]) {
    rect(c, 18, y + 2, PANEL.w - 36, 9, pal.wood);
    rect(c, 18, y + 2, PANEL.w - 36, 3, shade(pal.wood, 34));
    tri(c, 34, y + 11, 34, y + 30, 58, y + 11, shade(pal.wood, -26));
    tri(c, PANEL.w - 34, y + 11, PANEL.w - 34, y + 30, PANEL.w - 58, y + 11, shade(pal.wood, -26));
  }
  // hanging safelight bulbs
  for (const x of [96, 290, 484]) {
    line(c, x, 0, x, 30, pal.ink, 3);
    circle(c, x, 40, 11, pal.accent); circle(c, x, 40, 22, pal.glow);
  }
}

// ------------------------------------------------------------------- props
export function paintProp(c, prop, palette) {
  if (prop.vanished) return;
  const s = prop.size, col = prop.color, dark = shade(col, -42), light = shade(col, 42);
  c.save();
  c.translate(prop.x, prop.y);
  c.scale(prop.flip, 1);
  c.fillStyle = 'rgba(0,0,0,.28)';
  c.beginPath(); c.ellipse(0, 3, s * 0.42, s * 0.1, 0, 0, TAU); c.fill();
  const u = s / 50; // unit: props are designed on a 50px grid
  c.scale(u, u);
  const ink = palette.ink;
  switch (prop.kind) {
    case 'boat': tri(c, -24, -6, 24, -6, 14, 6, dark); rect(c, -24, -10, 48, 5, col); line(c, 0, -10, 0, -44, ink, 3); tri(c, 2, -44, 2, -14, 20, -14, '#f2e3c8'); tri(c, -2, -40, -2, -14, -16, -14, light); break;
    case 'crate': rect(c, -20, -38, 40, 38, col); line(c, -20, -38, 20, 0, dark, 4); line(c, 20, -38, -20, 0, dark, 4); c.strokeStyle = dark; c.lineWidth = 4; c.strokeRect(-20, -38, 40, 38); break;
    case 'barrel': c.beginPath(); c.ellipse(0, -19, 17, 20, 0, 0, TAU); c.fillStyle = col; c.fill(); rect(c, -17, -30, 34, 5, dark); rect(c, -17, -12, 34, 5, dark); break;
    case 'lamp': case 'lantern': line(c, 0, -46, 0, -34, ink, 3); tri(c, -14, -34, 14, -34, 8, -12, dark); rect(c, -9, -24, 18, 16, '#ffe9a8'); circle(c, 0, -16, 15, 'rgba(255,220,130,.45)'); rect(c, -12, -8, 24, 6, dark); rect(c, -4, -2, 8, 2, ink); break;
    case 'sign': rect(c, -3, -26, 6, 26, dark); rect(c, -24, -48, 48, 24, col); c.strokeStyle = dark; c.lineWidth = 3; c.strokeRect(-24, -48, 48, 24); line(c, -16, -40, 14, -40, '#fff8e8', 4); line(c, -16, -31, 6, -31, '#fff8e8', 4); break;
    case 'gull': case 'pigeon': c.beginPath(); c.ellipse(0, -16, 20, 12, -0.3, 0, TAU); c.fillStyle = '#f4f1e8'; c.fill(); circle(c, 18, -28, 8, '#f4f1e8'); tri(c, 25, -28, 36, -24, 25, -21, '#e0a458'); circle(c, 20, -30, 2, ink); tri(c, -16, -20, -34, -30, -14, -8, col); line(c, -2, -5, -2, 0, '#e0a458', 3); line(c, 6, -5, 6, 0, '#e0a458', 3); break;
    case 'owl': c.beginPath(); c.ellipse(0, -22, 16, 22, 0, 0, TAU); c.fillStyle = col; c.fill(); tri(c, -14, -40, -6, -30, -16, -28, dark); tri(c, 14, -40, 6, -30, 16, -28, dark); circle(c, -7, -30, 6, '#fff8e8'); circle(c, 7, -30, 6, '#fff8e8'); circle(c, -7, -30, 3, ink); circle(c, 7, -30, 3, ink); tri(c, -3, -22, 3, -22, 0, -16, '#e0a458'); c.beginPath(); c.ellipse(0, -12, 9, 11, 0, 0, TAU); c.fillStyle = light; c.fill(); break;
    case 'rope': c.strokeStyle = col; c.lineWidth = 6; for (const r of [18, 12, 6]) { c.beginPath(); c.arc(0, -18, r, 0, TAU); c.stroke(); } line(c, 16, -8, 26, 0, col, 5); break;
    case 'bottle': rect(c, -11, -30, 22, 30, col); rect(c, -5, -44, 10, 15, col); rect(c, -6, -48, 12, 5, dark); rect(c, -8, -22, 16, 12, '#f2e3c8'); line(c, -8, -28, -8, -4, 'rgba(255,255,255,.6)', 3); break;
    case 'jar': rect(c, -15, -34, 30, 34, col); rect(c, -16, -40, 32, 7, dark); circle(c, -6, -18, 5, light); circle(c, 7, -10, 6, light); circle(c, 4, -26, 4, light); break;
    case 'flag': line(c, -14, 0, -14, -48, ink, 4); tri(c, -14, -48, 24, -39, -14, -29, col); circle(c, -14, -50, 4, '#e0a458'); break;
    case 'fish': c.beginPath(); c.ellipse(-2, -20, 22, 12, 0, 0, TAU); c.fillStyle = col; c.fill(); tri(c, 16, -20, 30, -32, 30, -8, dark); circle(c, -14, -23, 3, '#fff'); circle(c, -14, -23, 1.6, ink); c.strokeStyle = light; c.lineWidth = 3; c.beginPath(); c.arc(-4, -20, 10, -1, 1); c.stroke(); break;
    case 'telescope': c.save(); c.rotate(-0.5); rect(c, -6, -40, 44, 13, col); rect(c, 32, -42, 9, 17, dark); rect(c, -14, -37, 9, 7, dark); c.restore(); line(c, 0, -22, -14, 0, ink, 4); line(c, 0, -22, 14, 0, ink, 4); line(c, 0, -22, 0, 0, ink, 4); break;
    case 'globe': circle(c, 0, -28, 19, '#7fb8c9'); c.beginPath(); c.ellipse(-6, -34, 9, 6, 0.5, 0, TAU); c.fillStyle = col; c.fill(); c.beginPath(); c.ellipse(8, -20, 7, 5, -0.4, 0, TAU); c.fillStyle = col; c.fill(); c.strokeStyle = dark; c.lineWidth = 3; c.beginPath(); c.arc(0, -28, 22, 0.4, 2.6); c.stroke(); tri(c, -12, 0, 12, 0, 0, -10, dark); break;
    case 'star': c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 10 : 23, a = -Math.PI / 2 + i * Math.PI / 5; const x = Math.cos(a) * r, y = -24 + Math.sin(a) * r; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); c.fillStyle = col; c.fill(); circle(c, 0, -24, 4, light); break;
    case 'moon': circle(c, 2, -26, 20, col); circle(c, 13, -33, 15, palette.wall); circle(c, -8, -18, 3, dark); break;
    case 'book': rect(c, -16, -42, 32, 42, col); rect(c, -16, -42, 7, 42, dark); rect(c, -5, -34, 16, 12, '#f2e3c8'); line(c, -5, -14, 11, -14, light, 3); line(c, -5, -8, 8, -8, light, 3); break;
    case 'candle': rect(c, -8, -30, 16, 30, '#f2e3c8'); rect(c, -8, -30, 16, 5, col); c.beginPath(); c.ellipse(0, -40, 5, 9, 0, 0, TAU); c.fillStyle = '#ffb84d'; c.fill(); circle(c, 0, -40, 14, 'rgba(255,190,90,.4)'); rect(c, -14, -3, 28, 4, dark); break;
    case 'clock': circle(c, 0, -26, 22, '#f7efdb'); c.strokeStyle = col; c.lineWidth = 6; c.beginPath(); c.arc(0, -26, 22, 0, TAU); c.stroke(); line(c, 0, -26, 0, -40, ink, 4); line(c, 0, -26, 11, -20, ink, 4); circle(c, 0, -26, 3, dark); tri(c, -12, 0, 12, 0, 0, -8, dark); break;
    case 'chart': case 'map': case 'scroll': rect(c, -22, -42, 44, 40, '#f2e3c8'); c.strokeStyle = dark; c.lineWidth = 3; c.strokeRect(-22, -42, 44, 40); c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.moveTo(-16, -12); c.lineTo(-6, -26); c.lineTo(4, -18); c.lineTo(15, -34); c.stroke(); circle(c, 15, -34, 4, '#c94f42'); circle(c, -14, -34, 5, light); break;
    case 'key': c.strokeStyle = col; c.lineWidth = 6; c.beginPath(); c.arc(-12, -34, 10, 0, TAU); c.stroke(); line(c, -5, -27, 20, -6, col, 6); line(c, 12, -13, 20, -20, col, 6); line(c, 18, -8, 25, -14, col, 6); break;
    case 'plant': tri(c, -14, -16, 14, -16, 9, 0, '#b56545'); rect(c, -15, -20, 30, 6, dark); for (let i = -2; i <= 2; i++) { c.save(); c.rotate(i * 0.42); c.beginPath(); c.ellipse(0, -36, 6, 17, 0, 0, TAU); c.fillStyle = i % 2 ? col : light; c.fill(); c.restore(); } break;
    case 'pot': tri(c, -17, -26, 17, -26, 12, 0, col); rect(c, -19, -32, 38, 8, dark); circle(c, 0, -13, 5, light); break;
    case 'flower': line(c, 0, 0, 0, -26, '#5d8a5a', 4); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; circle(c, Math.cos(a) * 11, -36 + Math.sin(a) * 11, 8, col); } circle(c, 0, -36, 7, '#ffd98a'); c.beginPath(); c.ellipse(-9, -14, 8, 4, -0.6, 0, TAU); c.fillStyle = '#5d8a5a'; c.fill(); break;
    case 'butterfly': c.beginPath(); c.ellipse(-13, -32, 13, 9, -0.6, 0, TAU); c.fillStyle = col; c.fill(); c.beginPath(); c.ellipse(13, -32, 13, 9, 0.6, 0, TAU); c.fill(); c.beginPath(); c.ellipse(-10, -16, 10, 7, 0.5, 0, TAU); c.fillStyle = light; c.fill(); c.beginPath(); c.ellipse(10, -16, 10, 7, -0.5, 0, TAU); c.fill(); rect(c, -3, -40, 6, 26, ink); circle(c, -13, -32, 3, '#fff'); circle(c, 13, -32, 3, '#fff'); break;
    case 'bee': c.beginPath(); c.ellipse(0, -24, 17, 13, 0, 0, TAU); c.fillStyle = '#e8b84b'; c.fill(); rect(c, -8, -36, 6, 24, ink); rect(c, 4, -36, 6, 24, ink); c.beginPath(); c.ellipse(-4, -42, 11, 6, -0.5, 0, TAU); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(); circle(c, -14, -27, 2.4, ink); break;
    case 'mushroom': rect(c, -7, -20, 14, 20, '#f2e3c8'); c.beginPath(); c.arc(0, -20, 22, Math.PI, 0); c.fillStyle = col; c.fill(); circle(c, -10, -30, 4, '#fff'); circle(c, 8, -36, 5, '#fff'); circle(c, 14, -24, 3, '#fff'); break;
    case 'leaf': c.save(); c.rotate(0.5); c.beginPath(); c.ellipse(0, -24, 13, 24, 0, 0, TAU); c.fillStyle = col; c.fill(); line(c, 0, -46, 0, -2, dark, 3); c.restore(); break;
    case 'snail': c.beginPath(); c.ellipse(4, -10, 22, 9, 0, 0, TAU); c.fillStyle = light; c.fill(); circle(c, -8, -24, 16, col); c.strokeStyle = dark; c.lineWidth = 3; c.beginPath(); c.arc(-8, -24, 10, 0, TAU); c.stroke(); c.beginPath(); c.arc(-8, -24, 5, 0, TAU); c.stroke(); line(c, 20, -14, 26, -28, light, 4); circle(c, 27, -30, 4, ink); break;
    case 'sun': for (let i = 0; i < 8; i++) { const a = i * TAU / 8; line(c, Math.cos(a) * 16, -26 + Math.sin(a) * 16, Math.cos(a) * 25, -26 + Math.sin(a) * 25, col, 5); } circle(c, 0, -26, 15, '#ffd98a'); circle(c, -5, -29, 2.2, ink); circle(c, 5, -29, 2.2, ink); c.strokeStyle = ink; c.lineWidth = 2.4; c.beginPath(); c.arc(0, -23, 6, 0.2, Math.PI - 0.2); c.stroke(); break;
    case 'train': rect(c, -26, -34, 42, 24, col); rect(c, 12, -26, 14, 16, dark); rect(c, -22, -30, 10, 10, '#ffe9a8'); rect(c, -7, -30, 10, 10, '#ffe9a8'); rect(c, -24, -44, 9, 11, dark); circle(c, -16, -6, 7, ink); circle(c, 4, -6, 7, ink); circle(c, 19, -6, 6, ink); circle(c, -19, -50, 5, 'rgba(255,255,255,.8)'); circle(c, -26, -56, 7, 'rgba(255,255,255,.6)'); break;
    case 'suitcase': rect(c, -22, -34, 44, 34, col); rect(c, -22, -20, 44, 5, dark); c.strokeStyle = dark; c.lineWidth = 4; c.strokeRect(-9, -44, 18, 11); rect(c, -16, -30, 8, 8, '#f2e3c8'); rect(c, 8, -14, 9, 7, light); break;
    case 'ticket': c.save(); c.rotate(-0.18); rect(c, -24, -32, 48, 24, '#f2e3c8'); c.strokeStyle = col; c.lineWidth = 3; c.strokeRect(-24, -32, 48, 24); line(c, 8, -32, 8, -8, col, 3); text(c, '№ 8', -8, -20, 13, dark, 'center'); c.restore(); break;
    case 'umbrella': c.beginPath(); c.arc(0, -22, 26, Math.PI, 0); c.fillStyle = col; c.fill(); for (const x of [-17, 0, 17]) circle(c, x, -22, 8, col); line(c, 0, -48, 0, -6, ink, 4); c.strokeStyle = ink; c.lineWidth = 4; c.beginPath(); c.arc(6, -6, 6, Math.PI, 0, true); c.stroke(); break;
    case 'cat': c.beginPath(); c.ellipse(0, -13, 17, 13, 0, 0, TAU); c.fillStyle = col; c.fill(); circle(c, 13, -27, 11, col); tri(c, 5, -34, 8, -45, 14, -35, col); tri(c, 15, -35, 21, -45, 23, -33, col); circle(c, 10, -28, 2, ink); circle(c, 18, -28, 2, ink); c.strokeStyle = dark; c.lineWidth = 5; c.beginPath(); c.arc(-20, -18, 12, 0.6, 2.6); c.stroke(); break;
    case 'bench': rect(c, -26, -30, 52, 6, col); rect(c, -26, -18, 52, 6, col); rect(c, -22, -12, 6, 12, dark); rect(c, 16, -12, 6, 12, dark); break;
    case 'bell': c.beginPath(); c.arc(0, -26, 17, Math.PI, 0); c.fillStyle = col; c.fill(); rect(c, -19, -27, 38, 6, dark); circle(c, 0, -16, 6, dark); circle(c, 0, -46, 5, light); break;
    case 'bread': c.beginPath(); c.ellipse(0, -16, 24, 14, 0, 0, TAU); c.fillStyle = '#d9a05b'; c.fill(); for (const x of [-13, 0, 13]) line(c, x - 4, -26, x + 4, -18, '#a8743a', 4); break;
    case 'cake': rect(c, -22, -22, 44, 22, col); rect(c, -22, -28, 44, 8, '#fff3e0'); for (const x of [-14, 0, 14]) { line(c, x, -28, x, -38, '#f2e3c8', 4); circle(c, x, -41, 3.4, '#ffb84d'); } circle(c, -10, -12, 4, light); circle(c, 10, -12, 4, light); break;
    case 'cup': tri(c, -15, -30, 15, -30, 10, -4, col); c.strokeStyle = dark; c.lineWidth = 4; c.beginPath(); c.arc(19, -18, 8, -1.2, 1.2); c.stroke(); rect(c, -18, -4, 36, 4, dark); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-5, -36); c.quadraticCurveTo(-9, -44, -4, -50); c.stroke(); break;
    case 'teapot': c.beginPath(); c.ellipse(0, -17, 20, 15, 0, 0, TAU); c.fillStyle = col; c.fill(); tri(c, 16, -24, 30, -34, 20, -12, dark); c.strokeStyle = dark; c.lineWidth = 5; c.beginPath(); c.arc(-20, -20, 9, 1.8, 4.4); c.stroke(); circle(c, 0, -34, 5, dark); rect(c, -12, -4, 24, 4, dark); break;
    case 'wheat': for (let i = -1; i <= 1; i++) { line(c, i * 9, 0, i * 13, -34, '#c9a24b', 3); for (let j = 0; j < 4; j++) { c.beginPath(); c.ellipse(i * 13 - 5, -34 - j * 6, 4, 7, -0.5, 0, TAU); c.fillStyle = col; c.fill(); c.beginPath(); c.ellipse(i * 13 + 5, -34 - j * 6, 4, 7, 0.5, 0, TAU); c.fill(); } } break;
    case 'rollingpin': c.save(); c.rotate(-0.25); rect(c, -18, -26, 36, 13, '#e3c298'); rect(c, -27, -23, 9, 7, dark); rect(c, 18, -23, 9, 7, dark); c.restore(); break;
    case 'apple': circle(c, -8, -16, 14, col); circle(c, 8, -16, 14, col); line(c, 0, -28, 3, -40, '#6b4a2c', 4); c.beginPath(); c.ellipse(11, -38, 8, 4, -0.5, 0, TAU); c.fillStyle = '#5d8a5a'; c.fill(); circle(c, -11, -22, 4, 'rgba(255,255,255,.55)'); break;
    case 'quill': c.save(); c.rotate(0.6); c.beginPath(); c.ellipse(0, -28, 8, 24, 0, 0, TAU); c.fillStyle = '#f4f1e8'; c.fill(); line(c, 0, -50, 0, -2, col, 3); c.restore(); rect(c, -10, -10, 20, 10, ink); break;
    case 'skull': circle(c, 0, -28, 17, '#efe6d0'); rect(c, -10, -16, 20, 13, '#efe6d0'); circle(c, -7, -28, 5, ink); circle(c, 7, -28, 5, ink); tri(c, 0, -22, -3, -15, 3, -15, ink); for (const x of [-6, 0, 6]) line(c, x, -12, x, -4, ink, 2.4); break;
    case 'gem': tri(c, -16, -34, 16, -34, 0, -4, col); tri(c, -16, -34, 0, -34, -8, -16, light); tri(c, 16, -34, 0, -34, 8, -16, dark); rect(c, -16, -40, 32, 7, light); break;
    case 'shell': c.beginPath(); c.arc(0, -8, 21, Math.PI, 0); c.fillStyle = col; c.fill(); for (let i = -2; i <= 2; i++) line(c, 0, -8, i * 9, -26 + Math.abs(i) * 3, dark, 3); rect(c, -21, -10, 42, 5, dark); break;
    case 'anchor': c.strokeStyle = col; c.lineWidth = 6; c.beginPath(); c.arc(0, -40, 7, 0, TAU); c.stroke(); line(c, 0, -33, 0, -4, col, 6); line(c, -14, -28, 14, -28, col, 5); c.beginPath(); c.arc(0, -18, 17, 0.3, Math.PI - 0.3); c.stroke(); tri(c, -19, -14, -11, -22, -8, -8, col); tri(c, 19, -14, 11, -22, 8, -8, col); break;
    case 'bubble': circle(c, -8, -30, 13, 'rgba(190,230,240,.45)'); circle(c, 12, -16, 9, 'rgba(190,230,240,.45)'); circle(c, 6, -42, 7, 'rgba(190,230,240,.45)'); circle(c, -12, -35, 3.4, 'rgba(255,255,255,.9)'); break;
    case 'crab': c.beginPath(); c.ellipse(0, -16, 19, 12, 0, 0, TAU); c.fillStyle = col; c.fill(); circle(c, -24, -30, 9, col); circle(c, 24, -30, 9, col); circle(c, -6, -26, 3, ink); circle(c, 6, -26, 3, ink); for (const d of [-1, 1]) for (let i = 0; i < 3; i++) line(c, d * 16, -10 - i * 3, d * 27, -3 - i * 5, dark, 4); break;
    case 'gear': for (let i = 0; i < 8; i++) { const a = i * TAU / 8; c.save(); c.translate(Math.cos(a) * 18, -24 + Math.sin(a) * 18); c.rotate(a); rect(c, -4, -6, 9, 12, col); c.restore(); } circle(c, 0, -24, 17, col); circle(c, 0, -24, 7, dark); break;
    case 'scale': line(c, 0, -44, 0, -6, ink, 4); line(c, -24, -40, 24, -40, ink, 4); for (const d of [-24, 24]) { line(c, d, -40, d - 9, -24, ink, 2.4); line(c, d, -40, d + 9, -24, ink, 2.4); c.beginPath(); c.arc(d, -24, 11, 0, Math.PI); c.fillStyle = col; c.fill(); } tri(c, -12, 0, 12, 0, 0, -8, dark); circle(c, 0, -46, 4, col); break;
    case 'balloon': c.beginPath(); c.ellipse(0, -32, 17, 20, 0, 0, TAU); c.fillStyle = col; c.fill(); tri(c, -4, -13, 4, -13, 0, -7, dark); c.strokeStyle = ink; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, -7); c.quadraticCurveTo(7, 0, 0, 4); c.stroke(); circle(c, -6, -40, 4.4, 'rgba(255,255,255,.6)'); break;
    case 'hat': rect(c, -13, -42, 26, 30, col); rect(c, -13, -20, 26, 7, dark); c.beginPath(); c.ellipse(0, -10, 26, 6, 0, 0, TAU); c.fillStyle = col; c.fill(); circle(c, 15, -30, 5, light); break;
    case 'drum': rect(c, -19, -32, 38, 30, col); c.beginPath(); c.ellipse(0, -32, 19, 6, 0, 0, TAU); c.fillStyle = '#f2e3c8'; c.fill(); line(c, -19, -24, 19, -12, light, 4); line(c, 19, -24, -19, -12, light, 4); line(c, -6, -38, -20, -50, dark, 4); line(c, 8, -38, 22, -48, dark, 4); break;
    case 'fan': for (let i = 0; i < 5; i++) { c.save(); c.rotate(-0.9 + i * 0.45); tri(c, 0, -4, -8, -42, 8, -42, i % 2 ? col : light); c.restore(); } circle(c, 0, -4, 5, dark); break;
    case 'can': rect(c, -13, -30, 26, 30, col); tri(c, 13, -26, 28, -38, 14, -14, dark); c.strokeStyle = dark; c.lineWidth = 4; c.beginPath(); c.arc(-15, -20, 8, 1.4, 4.6); c.stroke(); circle(c, 0, -15, 5, light); break;
    default: circle(c, 0, -22, 18, col); circle(c, -6, -28, 5, light);
  }
  if (prop.stripe) { rect(c, -17, -27, 34, 6, 'rgba(255,248,232,.92)'); }
  c.restore();
}

// ------------------------------------------------------------------ panels
function paintPanel(c, state, side) {
  const x0 = side === 'left' ? PANEL.leftX : PANEL.rightX;
  const scene = state.scene;
  // photograph frame with sprocket holes, like a strip of film
  rect(c, x0 - 12, PANEL.y - 12, PANEL.w + 24, PANEL.h + 24, '#1c140e');
  c.strokeStyle = '#6b4a2c'; c.lineWidth = 3; c.strokeRect(x0 - 12, PANEL.y - 12, PANEL.w + 24, PANEL.h + 24);
  for (let i = 0; i < 14; i++) {
    rect(c, x0 + 8 + i * 41, PANEL.y - 9, 18, 6, '#3a2a1a');
    rect(c, x0 + 8 + i * 41, PANEL.y + PANEL.h + 3, 18, 6, '#3a2a1a');
  }
  c.save();
  c.beginPath(); c.rect(x0, PANEL.y, PANEL.w, PANEL.h); c.clip();
  c.translate(x0, PANEL.y);
  paintRoomBackdrop(c, scene.def);
  const props = side === 'left' ? scene.honestProps : scene.forgedProps;
  for (const prop of props) paintProp(c, prop, scene.def.palette);
  // found markers: gold rings on BOTH photographs, numbered in find order
  state.foundOrder.forEach((answerIdx, n) => {
    const a = scene.answers[answerIdx];
    c.strokeStyle = '#ffd23f'; c.lineWidth = 5;
    c.beginPath(); c.arc(a.x, a.y - 24, 34, 0, TAU); c.stroke();
    c.strokeStyle = 'rgba(255,210,63,.5)'; c.lineWidth = 2;
    c.beginPath(); c.arc(a.x, a.y - 24, 41, 0, TAU); c.stroke();
    circle(c, a.x + 30, a.y - 52, 12, '#ffd23f');
    text(c, String(n + 1), a.x + 30, a.y - 51, 15, '#2e1c10', 'center');
  });
  if (state.hintPulse && state.hintPulse.until > state.now) {
    const a = scene.answers[state.hintPulse.answerIdx];
    const t = 1 - (state.hintPulse.until - state.now) / 2400;
    c.strokeStyle = `rgba(255,90,80,${0.95 - t * 0.5})`; c.lineWidth = 5;
    c.setLineDash([12, 9]);
    c.beginPath(); c.arc(a.x, a.y - 24, 62 + Math.sin(t * 18) * 8, 0, TAU); c.stroke();
    c.setLineDash([]);
  }
  if (state.wrongFlash && state.wrongFlash.side === side && state.wrongFlash.until > state.now) {
    const { x, y } = state.wrongFlash;
    line(c, x - 16, y - 16, x + 16, y + 16, '#ff5148', 7);
    line(c, x + 16, y - 16, x - 16, y + 16, '#ff5148', 7);
  }
  if (state.reticle.visible && state.reticle.side === side) {
    c.strokeStyle = '#fff3c4'; c.lineWidth = 3;
    c.beginPath(); c.arc(state.reticle.x, state.reticle.y, 26, 0, TAU); c.stroke();
    line(c, state.reticle.x - 36, state.reticle.y, state.reticle.x - 14, state.reticle.y, '#fff3c4', 3);
    line(c, state.reticle.x + 14, state.reticle.y, state.reticle.x + 36, state.reticle.y, '#fff3c4', 3);
    line(c, state.reticle.x, state.reticle.y - 36, state.reticle.x, state.reticle.y - 14, '#fff3c4', 3);
    line(c, state.reticle.x, state.reticle.y + 14, state.reticle.x, state.reticle.y + 36, '#fff3c4', 3);
  }
  c.restore();
  rect(c, x0 + 14, PANEL.y + 12, 218, 26, 'rgba(20,13,8,.78)');
  text(c, side === 'left' ? 'THE HONEST PHOTOGRAPH' : 'THE FORGERY', x0 + 123, PANEL.y + 26, 14.5, side === 'left' ? '#f2e3c8' : '#ff9d94', 'center');
}

// --------------------------------------------------------------------- HUD
function paintFilmStrip(c, state) {
  // The spent resource, counted in the HUD: one frame per exposure left.
  const total = 36, left = Math.max(0, state.film);
  text(c, 'FILM', 880, 30, 14, '#d9c9a8', 'left');
  text(c, `${left} FRAMES LEFT`, 1236, 30, 19, left <= 6 ? '#ff5148' : '#ffd98a', 'right');
  for (let i = 0; i < total; i++) {
    const x = 880 + (i % 18) * 20, y = 46 + Math.floor(i / 18) * 24;
    rect(c, x, y, 16, 19, i < left ? '#e8b84b' : '#33261a');
    rect(c, x + 2, y + 3, 12, 9, i < left ? '#7a4a2c' : '#241a10');
    if (i >= left) line(c, x + 1, y + 17, x + 15, y + 2, '#8a3a32', 2);
  }
}

function paintHud(c, state) {
  rect(c, 0, 0, VIEW_W, 96, '#1c140e');
  rect(c, 0, 94, VIEW_W, 3, '#6b4a2c');
  text(c, 'LAST EXPOSURE', 36, 32, 31, '#f2e3c8', 'left', FONT);
  text(c, 'every wrong click burns a film frame you need before dawn', 36, 64, 15.5, '#c9a87a', 'left', SANS, 'normal');
  const remain = state.scene.answers.filter((a) => !a.found).length;
  text(c, `${state.scene.def.title}`, 470, 28, 19, '#ffd98a', 'center');
  text(c, `Scene ${state.scene.def.index + 1} of 144 · ${state.scene.def.subtitle}`, 470, 52, 14, '#d9c9a8', 'center', SANS, 'normal');
  // difference pips + the counter of how many remain
  for (let i = 0; i < 8; i++) circle(c, 452 + i * 20, 78, 7, i < 8 - remain ? '#ffd23f' : '#4a3826');
  text(c, remain === 0 ? 'ALL 8 FOUND' : `${remain} STILL HIDDEN`, 628, 78, 17, remain === 0 ? '#8ff0a8' : '#ff9d94', 'left');
  paintFilmStrip(c, state);
  // dawn bar: time pressure you can feel in the frame
  const frac = Math.max(0, state.dawnLeft / state.dawnTotal);
  rect(c, 36, 88, 700, 5, '#33261a');
  rect(c, 36, 88, 700 * frac, 5, frac < 0.25 ? '#ff5148' : '#e88a4e');
  text(c, 'DAWN IN', 744, 90, 11, '#c9a87a', 'left');
}

function paintBottomBar(c, state) {
  rect(c, 0, 684, VIEW_W, 116, '#1c140e');
  rect(c, 0, 684, VIEW_W, 3, '#6b4a2c');
  text(c, `SCORE ${state.score}`, 36, 716, 22, '#f2e3c8');
  text(c, `streak ×${state.streak} · scenes proven ${state.scenesCleared} · accuracy ${state.clicks ? Math.round(100 * state.hits / state.clicks) : 100}%`, 36, 746, 15, '#c9a87a', 'left', SANS, 'normal');
  text(c, state.message, 36, 774, 16.5, '#ffd98a', 'left', SANS, 'normal');
  const buttons = [
    ['HINT  −2 FRAMES', 'H', 688], ['ZOOM LENS', 'Z', 884], ['MAP · 144 SCENES', 'Tab', 1080],
  ];
  for (const [label, key, x] of buttons) {
    rect(c, x, 700, 176, 44, '#2e2013');
    c.strokeStyle = '#8a6238'; c.lineWidth = 2; c.strokeRect(x, 700, 176, 44);
    text(c, label, x + 88, 716, 15, '#f2e3c8', 'center');
    text(c, `key ${key}`, x + 88, 734, 12, '#c9a87a', 'center', SANS, 'normal');
  }
  text(c, 'click either photograph · arrows + Enter mark · wrong click = −1 frame · P pause · M mute', 978, 768, 13.5, '#a98a64', 'center', SANS, 'normal');
}

export function paintPlayScreen(c, state) {
  rect(c, 0, 0, VIEW_W, VIEW_H, '#241a10');
  paintHud(c, state);
  paintPanel(c, state, 'left');
  paintPanel(c, state, 'right');
  paintBottomBar(c, state);
  if (state.zoomLens && state.mouse.inside) paintZoomLens(c, state);
  if (state.paused) overlay(c, 'PAUSED', 'The darkroom waits. Press P to keep developing.');
}

function paintZoomLens(c, state) {
  // A free secondary tool: the archivist's loupe. It never spends film.
  const { x, y } = state.mouse;
  const side = x < 640 ? 'left' : 'right';
  const x0 = side === 'left' ? PANEL.leftX : PANEL.rightX;
  const lx = x - x0, ly = y - PANEL.y;
  if (lx < 0 || lx > PANEL.w || ly < 0 || ly > PANEL.h) return;
  c.save();
  c.beginPath(); c.arc(x, y, 104, 0, TAU); c.clip();
  c.translate(x, y); c.scale(1.9, 1.9); c.translate(-lx, -ly);
  paintRoomBackdrop(c, state.scene.def);
  const props = side === 'left' ? state.scene.honestProps : state.scene.forgedProps;
  for (const prop of props) paintProp(c, prop, state.scene.def.palette);
  c.restore();
  c.strokeStyle = '#e8b84b'; c.lineWidth = 6;
  c.beginPath(); c.arc(x, y, 104, 0, TAU); c.stroke();
  line(c, x + 74, y + 74, x + 128, y + 128, '#8a6238', 13);
  text(c, 'LOUPE ×1.9 — free', x, y - 122, 14, '#ffd98a', 'center');
}

function overlay(c, title, sub) {
  rect(c, 0, 0, VIEW_W, VIEW_H, 'rgba(16,10,6,.72)');
  text(c, title, 640, 356, 58, '#f2e3c8', 'center', FONT);
  text(c, sub, 640, 416, 20, '#d9c9a8', 'center', SANS, 'normal');
}

// ------------------------------------------------------------- other screens
export function paintTitleScreen(c, state) {
  rect(c, 0, 0, VIEW_W, VIEW_H, '#1c140e');
  const grad = c.createRadialGradient(640, 330, 60, 640, 380, 760);
  grad.addColorStop(0, 'rgba(255,150,80,.28)'); grad.addColorStop(1, 'rgba(0,0,0,0)');
  rect(c, 0, 0, VIEW_W, VIEW_H, grad);
  text(c, 'LAST EXPOSURE', 640, 150, 84, '#f2e3c8', 'center', FONT);
  text(c, 'a spot-the-difference darkroom', 640, 206, 24, '#c9a87a', 'center', FONT, 'italic');
  const lines = [
    'A forger has retouched 144 photographs. You have one night, one camera,',
    'and 36 frames of film to prove every forgery before dawn.',
    '',
    'Find the 8 differences in each pair. A wrong click burns 1 frame.',
    'A hint burns 2. Clearing a scene earns 4 back. Run dry, and the',
    'evidence is ruined — the forger walks at sunrise.',
  ];
  lines.forEach((l, i) => text(c, l, 640, 282 + i * 34, 21, '#e8dcc2', 'center', SANS, 'normal'));
  text(c, '144 scenes · 1,152 differences · 12 darkrooms', 640, 524, 25, '#ffd98a', 'center');
  rect(c, 490, 566, 300, 58, '#8a3a2c');
  c.strokeStyle = '#e8b84b'; c.lineWidth = 3; c.strokeRect(490, 566, 300, 58);
  text(c, 'BEGIN THE NIGHT  ⏎', 640, 596, 23, '#fff3e0', 'center');
  text(c, 'click either photograph · arrows + Enter · H hint (−2 frames) · Z loupe · Tab map', 640, 676, 16, '#a98a64', 'center', SANS, 'normal');
  if (state.best) text(c, `best night so far: ${state.best} scenes proven`, 640, 716, 16, '#c9a87a', 'center', SANS, 'normal');
}

export function paintMapScreen(c, state) {
  rect(c, 0, 0, VIEW_W, VIEW_H, '#1c140e');
  text(c, 'THE CONTACT SHEET — 144 SCENES', 640, 52, 36, '#f2e3c8', 'center', FONT);
  text(c, '12 darkrooms × 4 lights × 3 forgery sets · 1,152 differences · click a frame to develop it', 640, 88, 17, '#c9a87a', 'center', SANS, 'normal');
  const bases = [...new Set(state.catalogue.map((s) => s.base.name))];
  bases.forEach((name, row) => {
    const y = 122 + row * 52;
    text(c, name, 36, y + 18, 16.5, '#e8dcc2', 'left');
    for (let i = 0; i < 12; i++) {
      const scene = state.catalogue[row * 12 + i];
      const x = 262 + i * 82;
      const done = state.cleared.has(scene.index);
      const current = state.scene && state.scene.def.index === scene.index;
      rect(c, x, y, 72, 40, done ? '#3d5a34' : current ? '#8a3a2c' : '#2e2013');
      c.strokeStyle = current ? '#ffd23f' : '#6b4a2c'; c.lineWidth = current ? 3 : 1.6;
      c.strokeRect(x, y, 72, 40);
      text(c, String(scene.index + 1), x + 36, y + 13, 15, done ? '#bfe8b0' : '#f2e3c8', 'center');
      text(c, scene.palette.id.slice(0, 4) + '·' + scene.diffSet.id.slice(0, 4), x + 36, y + 29, 10.5, '#c9a87a', 'center', SANS, 'normal');
    }
  });
  text(c, `${state.cleared.size} of 144 proven · ${state.film} film frames left · Tab or Esc returns to the photographs`, 640, 762, 18, '#ffd98a', 'center');
}

export function paintClearedScreen(c, state) {
  paintPlayScreen(c, state);
  rect(c, 0, 0, VIEW_W, VIEW_H, 'rgba(16,10,6,.66)');
  rect(c, 340, 196, 600, 408, '#f2e3c8');
  c.strokeStyle = '#8a6238'; c.lineWidth = 4; c.strokeRect(340, 196, 600, 408);
  text(c, 'FORGERY PROVEN', 640, 256, 46, '#5d3b26', 'center', FONT);
  text(c, state.scene.def.title, 640, 300, 20, '#8a5a3b', 'center', SANS, 'normal');
  state.scene.answers.forEach((a, i) => {
    text(c, `${i + 1}.  ${a.label}`, 640, 344 + i * 27, 17.5, '#3a2a1a', 'center', SANS, 'normal');
  });
  text(c, `+4 film frames developed · ${state.film} left · score ${state.score}`, 640, 574, 19, '#5d7a3a', 'center');
  rect(c, 490, 620, 300, 52, '#8a3a2c');
  text(c, 'NEXT PHOTOGRAPH  ⏎', 640, 647, 20, '#fff3e0', 'center');
}

export function paintVerdictScreen(c, state) {
  rect(c, 0, 0, VIEW_W, VIEW_H, '#1c140e');
  const grad = c.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, state.film > 0 ? 'rgba(255,170,90,.35)' : 'rgba(120,40,40,.3)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  rect(c, 0, 0, VIEW_W, VIEW_H, grad);
  text(c, state.film > 0 ? 'DAWN — THE EVIDENCE HOLDS' : 'OUT OF FILM', 640, 150, 56, '#f2e3c8', 'center', FONT);
  text(c, state.film > 0
    ? 'The court sees every retouched pixel. The forger is finished.'
    : 'The last frame burned on a guess. The forger walks at sunrise.', 640, 206, 21, '#d9c9a8', 'center', SANS, 'normal');
  const rows = [
    ['Scenes proven', `${state.scenesCleared} of 144`],
    ['Differences found', `${state.totalFound} of 1,152`],
    ['Film frames left', String(Math.max(0, state.film))],
    ['Accuracy', `${state.clicks ? Math.round(100 * state.hits / state.clicks) : 100}%  (${state.hits}/${state.clicks} marks)`],
    ['Best streak', `×${state.bestStreak}`],
    ['Score', String(state.score)],
    ['Rank', state.rank],
  ];
  rows.forEach(([k, v], i) => {
    text(c, k, 470, 286 + i * 46, 21, '#c9a87a', 'right', SANS, 'normal');
    text(c, v, 510, 286 + i * 46, 23, '#f2e3c8', 'left');
  });
  rect(c, 490, 632, 300, 56, '#8a3a2c');
  c.strokeStyle = '#e8b84b'; c.lineWidth = 3; c.strokeRect(490, 632, 300, 56);
  text(c, 'ANOTHER NIGHT  ⏎', 640, 661, 22, '#fff3e0', 'center');
}
