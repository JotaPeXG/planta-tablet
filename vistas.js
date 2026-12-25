// Prévia 3D, Cortes e Editor de vistas de parede do app de tablet (mesmas ideias do Editor de planta do suplemento).
// Usa o estado global S (index.html) e a geometria G (geom.js). Tudo em canvas 2D, sem bibliotecas: funciona sem internet.
(function () {
'use strict';
const q = (s, r) => (r || document).querySelector(s);
const PH = () => S.ph || 2100, LAJE = () => S.laje || 20;
const pavZ = (i) => i * (S.pe + LAJE());
const r10 = (n) => Math.round(n / 10) * 10;

// ============================================================ estilo
const css = document.createElement('style');
css.textContent = `
.tela { flex:1; min-height:0; display:none; flex-direction:column; background:#f3f4f6; position:relative; }
.tela .barra { background:#fff; border-bottom:1px solid #d1d5db; padding:6px 8px; display:flex; gap:8px; align-items:center; flex-wrap:wrap; }
.tela button, .tela select { height:42px; border:1px solid #9ca3af; border-radius:8px; background:#f9fafb; padding:0 12px; font-weight:600; font-size:14px; color:#111827; }
.tela button.on { background:#2563eb; color:#fff; border-color:#2563eb; }
.tela button.pri { background:#2563eb; color:#fff; border-color:#2563eb; }
.tela button.bad { color:#dc2626; border-color:#dc2626; }
.tela label.ck { display:flex; gap:6px; align-items:center; font-size:14px; padding:0 6px; }
.tela label.ck input { width:22px; height:22px; }
.tela .dica { color:#6b7280; font-size:12px; }
.tela .cvbox { flex:1; position:relative; min-height:0; min-width:0; background:#fff; }
.tela canvas { position:absolute; inset:0; width:100%; height:100%; touch-action:none; }
.tela .leg { display:flex; gap:14px; padding:4px 10px; font-size:12px; color:#374151; background:#fff; border-top:1px solid #e5e7eb; }
.tela .leg i { display:inline-block; width:12px; height:12px; margin-right:4px; vertical-align:-2px; border-radius:2px; }
.cols { flex:1; display:flex; min-height:0; }
.cols > .col { display:flex; flex-direction:column; min-width:0; min-height:0; }
.divisor { flex:0 0 18px; background:#f3f4f6; border-left:1px solid #d1d5db; border-right:1px solid #d1d5db; cursor:col-resize; touch-action:none; display:flex; align-items:center; justify-content:center; user-select:none; -webkit-user-select:none; }
.divisor span { width:5px; height:54px; border-radius:3px; background:#9ca3af; }
.divisor.on { background:#dbeafe; } .divisor.on span { background:#2563eb; }
.ptoFundo { position:fixed; inset:0; background:rgba(15,23,42,.45); z-index:2147482500; display:flex; align-items:center; justify-content:center; }
.ptoDlg { background:#fff; border-radius:14px; padding:14px; width:min(560px,94vw); max-height:94vh; display:flex; flex-direction:column; gap:10px; box-shadow:0 12px 40px rgba(0,0,0,.4); }
.ptoTit { font-weight:700; font-size:16px; color:#111827; }
.ptoGrupos { overflow:auto; max-height:52vh; }
.ptoGrupos h4 { margin:8px 0 6px; font-size:12px; letter-spacing:.04em; color:#374151; }
.ptoGr { display:grid; grid-template-columns:1fr 1fr; gap:6px; }
.tela .ptoGr button { text-align:left; height:40px; }
.ptoPe { display:flex; justify-content:flex-end; gap:8px; }
.vpR { width:340px; overflow:auto; touch-action:pan-y; background:#fff; border-left:1px solid #d1d5db; padding:8px 10px; display:flex; flex-direction:column; gap:6px; }
.vpAlca { flex:none; width:14px; margin:0 -7px; z-index:5; cursor:col-resize; touch-action:none; position:relative; }
.vpAlca::after { content:''; position:absolute; left:5px; top:calc(50% - 24px); width:4px; height:48px; border-radius:2px; background:#94a3b8; }
.vpCard { display:flex; flex-direction:column; align-items:center; gap:2px; padding:6px; border:2px solid #d1d5db; border-radius:6px; background:#fff; font-size:12px; height:auto !important; }
.vpCard.on, .tela button.vpCard.on { border-color:#2563eb; background:#dbeafe; color:#111827; }   /* escolhido = azul clarinho com borda azul (como no suplemento) */
.vpCard b { color:#1d4ed8; font-weight:600; }
.vpR h4 { margin:8px 0 2px; font-size:14px; }
.vpR .g { display:flex; flex-wrap:wrap; gap:6px; }
.vpR .g button, .vpR .g select { height:40px; font-size:13px; }
.vp3 { height:230px; position:relative; border:1px solid #d1d5db; border-radius:6px; background:#f6f7fb; flex:none; }
.vpL3 { max-height:200px; overflow:auto; border:1px solid #d1d5db; border-radius:6px; min-height:70px; }
.vpL3 div { padding:9px 10px; border-bottom:1px solid #eef0f3; font-size:14px; display:flex; justify-content:space-between; gap:8px; }
.vpL3 div.on { background:#dbeafe; font-weight:600; }
.vpF2 { display:grid; grid-template-columns:1fr 1fr; gap:6px; }
.vpF2 label { display:flex; flex-direction:column; font-size:11px; color:#6b7280; gap:2px; }
.vpF2 input, .vpF2 select { height:40px; font-size:16px; border:1px solid #9ca3af; border-radius:6px; padding:0 8px; width:100%; user-select:text; -webkit-user-select:text; }
.vpF2 .l { grid-column:1 / 3; }
#vcEd { position:fixed; z-index:30; display:none; background:#fff; border:2px solid #2563eb; border-radius:10px; padding:8px; box-shadow:0 4px 14px #0005; flex-direction:column; gap:6px; width:230px; touch-action:auto; }
#vcEd input { width:100%; height:48px; font-size:22px; font-weight:700; text-align:center; border:1px solid #9ca3af; border-radius:6px; user-select:text; -webkit-user-select:text; }
#vcEd .l { display:flex; gap:6px; } #vcEd button { flex:1; height:42px; border:1px solid #9ca3af; border-radius:6px; background:#f9fafb; font-weight:600; }
#vcEd button.pri { background:#2563eb; color:#fff; border-color:#2563eb; } #vcEd small { text-align:center; color:#6b7280; }
@media (max-width:900px) { .divisor { cursor:row-resize; border:0; border-top:1px solid #d1d5db; border-bottom:1px solid #d1d5db; } .divisor span { width:54px; height:5px; } }
@media (max-width:900px) { .vpAlca { display:none; } .cols { flex-direction:column; } .vpR { width:auto; border-left:0; border-top:1px solid #d1d5db; max-height:46%; } }
`;
document.head.appendChild(css);

// ============================================================ utilidades de desenho
function prep(cv) {
  const r = cv.getBoundingClientRect(), d = window.devicePixelRatio || 1, w = Math.round(r.width * d), h = Math.round(r.height * d);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, r.width, r.height);
  return { c: c, w: r.width, h: r.height };
}
function rot(c, x, y, txt, o) {
  o = o || {}; const fs = o.fs || 13; c.font = (o.b ? '600 ' : '') + fs + 'px system-ui,sans-serif';
  const w = c.measureText(txt).width + 10, h = fs + 8;
  c.fillStyle = o.bg || 'rgba(255,255,255,.93)'; c.fillRect(x - w / 2, y - h / 2, w, h);
  if (o.borda) { c.strokeStyle = o.borda; c.lineWidth = 1; c.strokeRect(x - w / 2 + .5, y - h / 2 + .5, w - 1, h - 1); }
  c.fillStyle = o.cor || '#374151'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, x, y + 1);
  return { x: x - w / 2 - 6, y: y - h / 2 - 8, w: w + 12, h: h + 16 };
}
function linha(c, x1, y1, x2, y2, cor, lw, trac) { c.save(); c.strokeStyle = cor; c.lineWidth = lw || 1; if (trac) c.setLineDash(trac); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.restore(); }
// cota horizontal; cb = o que fazer ao digitar um valor novo (toque no número)
function cotaH(c, x1, x2, y, txt, cor, lst, cb, tit, val) {
  cor = cor || '#1d4ed8'; linha(c, x1, y, x2, y, cor, 1); linha(c, x1, y - 5, x1, y + 5, cor, 1); linha(c, x2, y - 5, x2, y + 5, cor, 1);
  const b = rot(c, (x1 + x2) / 2, y, String(txt), { cor: cor });   // v1.81: sem contorno quadrado (pedido); o toque continua valendo
  if (cb && lst) { b.cb = cb; b.tit = tit || 'Medida (mm)'; b.val = val === undefined ? txt : val; lst.push(b); }
}
// v1.77: número da cota vertical EM PÉ (de baixo para cima, como na planta); a caixa do toque fica em pé também
function rotV(c, x, y, txt, o) {
  o = o || {}; const fs = o.fs || 13; c.font = (o.b ? '600 ' : '') + fs + 'px system-ui,sans-serif';
  const w = c.measureText(txt).width + 10, h = fs + 8;
  c.save(); c.translate(x, y); c.rotate(-Math.PI / 2);
  c.fillStyle = o.bg || 'rgba(255,255,255,.93)'; c.fillRect(-w / 2, -h / 2, w, h);
  if (o.borda) { c.strokeStyle = o.borda; c.lineWidth = 1; c.strokeRect(-w / 2 + .5, -h / 2 + .5, w - 1, h - 1); }
  c.fillStyle = o.cor || '#374151'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 0, 1); c.restore();
  return { x: x - h / 2 - 8, y: y - w / 2 - 6, w: h + 16, h: w + 12 };
}
function cotaV(c, x, y1, y2, txt, cap, cor, lst, cb, tit, val) {
  cor = cor || '#1d4ed8'; linha(c, x, y1, x, y2, cor, 1); linha(c, x - 5, y1, x + 5, y1, cor, 1); linha(c, x - 5, y2, x + 5, y2, cor, 1);
  const ym = (y1 + y2) / 2, b = rotV(c, x, ym, String(txt), { cor: cor, b: true });   // v1.81: sem contorno quadrado
  if (cap) { c.save(); c.translate(x + 22, ym); c.rotate(-Math.PI / 2);   /* v1.79: legenda mais longe do número (pedido): ~6 px de folga da caixa */ c.font = '11px system-ui,sans-serif'; c.fillStyle = cor; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(cap, 0, 0); c.restore(); }   // legenda (PEITORIL, PORTA...) em pé, ao lado da linha
  if (cb && lst) { b.cb = cb; b.tit = tit || 'Medida (mm)'; b.val = val === undefined ? txt : val; lst.push(b); }
}
function noBox(lst, x, y) { for (let i = lst.length - 1; i >= 0; i--) { const b = lst[i]; if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b; } return null; }
let padrao = null;
function hachura(c, cor) {
  const k = document.createElement('canvas'); k.width = k.height = 8; const g = k.getContext('2d'); g.strokeStyle = cor; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-1, 9); g.lineTo(9, -1); g.moveTo(-1, 1); g.lineTo(1, -1); g.moveTo(7, 9); g.lineTo(9, 7); g.stroke();
  return c.createPattern(k, 'repeat');
}

// janelinha para digitar uma medida
let edEl = null;
function pedir(x, y, titulo, val, cb) { Calc.abrir(x, y, titulo, val, [{ txt: 'OK', cb: cb }]); }
function tocarCotas(lst, e, cv) {
  const r = cv.getBoundingClientRect(), b = noBox(lst, e.clientX - r.left, e.clientY - r.top);
  if (!b) return false; pedir(e.clientX, e.clientY, b.tit, b.val, b.cb); return true;
}

// ============================================================ motor 3D (canvas 2D, algoritmo do pintor)
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const nrm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const avg = (l) => { const s = [0, 0, 0]; l.forEach(p => { s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; }); return [s[0] / l.length, s[1] / l.length, s[2] / l.length]; };
const hexRgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const LUZ = nrm([-0.35, -0.55, 0.75]);

function addBox(lista, c8, cor, o) {
  o = o || {}; const cen = avg(c8), fs = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
  const sol = { pg: c8.slice(0, 4).map(p => [p[0], p[1]]), z0: Math.min(c8[0][2], c8[4][2]), z1: Math.max(c8[0][2], c8[4][2]), pil: !!o.pil };   // o volume (prisma) da peça: usado para as linhas em volta do pilar
  fs.forEach((ix, fi) => {
    if (o.semBase && fi === 0) return;
    const p = ix.map(i => c8[i]), c = avg(p); let n = nrm(cr(sub(p[1], p[0]), sub(p[3], p[0]))); if (dot(n, sub(c, cen)) < 0) n = [-n[0], -n[1], -n[2]];
    lista.push({ p: p, c: c, n: n, cor: cor, e: [1, 1, 1, 1], capa: o.capa || 1, max: o.max, sol: sol });
  });
}
const prisma = (pg, za, zb) => pg.map(p => [p[0], p[1], za]).concat(pg.map(p => [p[0], p[1], zb]));
// ---- rasterizador com z-buffer (1/z) em canvas: as faces nunca se misturam, mesmo com a câmera perto
function tri(buf, zb, W, H, x0, y0, w0, x1, y1, w1, x2, y2, w2, col) {
  const det = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (Math.abs(det) < 1e-9) return;
  const dwx = ((w1 - w0) * (y2 - y0) - (w2 - w0) * (y1 - y0)) / det, dwy = ((x1 - x0) * (w2 - w0) - (x2 - x0) * (w1 - w0)) / det;
  const ya = Math.max(0, Math.ceil(Math.min(y0, y1, y2) - 0.5)), yb = Math.min(H - 1, Math.ceil(Math.max(y0, y1, y2) - 0.5) - 1);
  for (let y = ya; y <= yb; y++) {
    const yc = y + 0.5; let xl = 1e9, xr = -1e9;
    if ((y0 <= yc && y1 > yc) || (y1 <= yc && y0 > yc)) { const x = x0 + (yc - y0) / (y1 - y0) * (x1 - x0); if (x < xl) xl = x; if (x > xr) xr = x; }
    if ((y1 <= yc && y2 > yc) || (y2 <= yc && y1 > yc)) { const x = x1 + (yc - y1) / (y2 - y1) * (x2 - x1); if (x < xl) xl = x; if (x > xr) xr = x; }
    if ((y2 <= yc && y0 > yc) || (y0 <= yc && y2 > yc)) { const x = x2 + (yc - y2) / (y0 - y2) * (x0 - x2); if (x < xl) xl = x; if (x > xr) xr = x; }
    if (xr < xl) continue;
    const xs = Math.max(0, Math.ceil(xl - 0.5)), xe = Math.min(W - 1, Math.ceil(xr - 0.5) - 1); let wv = w0 + dwx * (xs + 0.5 - x0) + dwy * (yc - y0), i = y * W + xs;
    for (let x = xs; x <= xe; x++, i++, wv += dwx) if (wv > zb[i]) { zb[i] = wv; buf[i] = col; }
  }
}
function lin(buf, zb, W, H, x0, y0, w0, x1, y1, w1, col, grosso) {
  const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))); if (!(n > 0) || n > 20000) return;
  for (let k = 0; k <= n; k++) {
    const t = k / n, x = Math.floor(x0 + (x1 - x0) * t), y = Math.floor(y0 + (y1 - y0) * t), wv = w0 + (w1 - w0) * t;
    for (let o = 0; o < (grosso ? 2 : 1); o++) {
      const xx = x + (o && Math.abs(x1 - x0) < Math.abs(y1 - y0) ? 1 : 0), yy = y + (o && Math.abs(x1 - x0) >= Math.abs(y1 - y0) ? 1 : 0);
      if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; const i = yy * W + xx; if (wv >= zb[i] * 0.996) buf[i] = col;
    }
  }
}
const BG = (255 << 24) | (251 << 16) | (247 << 8) | 246, BORDA = (255 << 24) | (66 << 16) | (53 << 8) | 47;   // v1.96: borda mais escura (#2f3542, como no WebGL)
const NEAR = 60;
function clipNear(P) {   // P: vértices [xc,yc,zc] da câmera; recorta em zc >= NEAR
  const out = [];
  for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i + 1) % P.length], da = a[2] - NEAR, db = b[2] - NEAR;
    if (da >= 0) out.push(a);
    if ((da >= 0) !== (db >= 0)) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, NEAR]); }
  }
  return out;
}

function Cena(cv) {
  const me = this; me.cv = cv; me.yaw = -0.62; me.pitch = 0.52; me.dist = 9000; me.tgt = [0, 0, 0]; me.fs = []; me.orig = []; me.rot = []; me.ptrs = new Map(); me.sujo = false;
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  cv.addEventListener('pointerdown', (e) => {
    try { cv.setPointerCapture(e.pointerId); } catch (_) {}
    me.ptrs.set(e.pointerId, { x: e.offsetX, y: e.offsetY }); me.toque = me.ptrs.size === 1 ? { x: e.offsetX, y: e.offsetY, mov: 0 } : null;
    if (me.ptrs.size === 2) { const [a, b] = [...me.ptrs.values()]; me.pin = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, dist: me.dist, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }; }
  });
  cv.addEventListener('pointermove', (e) => {
    const p = me.ptrs.get(e.pointerId); if (!p) return; const dx = e.offsetX - p.x, dy = e.offsetY - p.y; p.x = e.offsetX; p.y = e.offsetY;
    if (me.toque) { me.toque.mov = Math.max(me.toque.mov, Math.hypot(e.offsetX - me.toque.x, e.offsetY - me.toque.y)); if (me.toque.mov < 6) return; }   // toque parado não gira a cena
    if (me.ptrs.size >= 2 && me.pin) {
      const [a, b] = [...me.ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      me.dist = Math.max(300, Math.min(200000, me.pin.dist * me.pin.d / (d || 1))); me.pan(mx - me.pin.mx, my - me.pin.my); me.pin.mx = mx; me.pin.my = my;
    } else if ((e.buttons & 6) || (e.pointerType === 'pen' && (e.buttons & 2))) me.pan(dx, dy);
    else { me.yaw -= dx * 0.008; me.pitch = Math.max(0.03, Math.min(1.553, me.pitch + dy * 0.006)); }
    me.pedir();
  });
  const duplo = window.criarDuplo ? criarDuplo() : null;
  const fim = (e) => {
    const t = me.toque; me.ptrs.delete(e.pointerId); if (me.ptrs.size < 2) me.pin = null;
    if (t && e.type === 'pointerup' && me.ptrs.size === 0 && t.mov < 6) {
      let m = null; if (me.aoTocar) { me.rot.forEach(rt => { if (rt._s) { const d = Math.hypot(rt._s[0] - t.x, rt._s[1] - t.y); if (d < 18 && (!m || d < m.d)) m = { rt: rt, d: d }; } }); if (m) me.aoTocar(m.rt); }
      if (duplo && duplo(t.x, t.y, !m, e.pointerType === 'pen') && !m) sairComandos();   /* v1.72: dois toques no vazio saem dos comandos (antes: enquadrava; agora o botão Vista padrão enquadra) */
    } else if (duplo && e.type === 'pointerup') duplo(0, 0, false);
    me.toque = null; me.pedir();
  };
  cv.addEventListener('pointerup', fim); cv.addEventListener('pointercancel', fim);
  cv.addEventListener('wheel', (e) => { e.preventDefault(); me.dist = Math.max(300, Math.min(200000, me.dist * (e.deltaY < 0 ? 0.87 : 1.15))); me.pedir(); }, { passive: false });
}
Cena.prototype.cam = function (w, h) {
  const p = this.pitch, y = this.yaw, eye = [this.tgt[0] + this.dist * Math.sin(y) * Math.cos(p), this.tgt[1] - this.dist * Math.cos(y) * Math.cos(p), this.tgt[2] + this.dist * Math.sin(p)];
  const f = nrm(sub(this.tgt, eye)), r = nrm(cr(f, [0, 0, 1])), u = cr(r, f);
  return { eye: eye, f: f, r: r, u: u, fl: 1.2 * h, cx: w / 2, cy: h / 2 };
};
Cena.prototype.pan = function (dx, dy) {
  const { w, h } = this.dimen(), k = this.dist / (1.2 * h), c = this.cam(w, h);
  for (let i = 0; i < 3; i++) this.tgt[i] += -c.r[i] * dx * k + c.u[i] * dy * k;
};
Cena.prototype.dimen = function () { const r = this.cv.getBoundingClientRect(); return { w: r.width, h: r.height }; };
Cena.prototype.set = function (lista, rot, malhas) { this.orig = lista; this.rot = rot || []; this.malhas = malhas || []; this._geo = null; };   /* v1.90: malhas = módulos da biblioteca ({ pos, idx, grupos, bb }) */
Cena.prototype.ajustar = function () {
  const pts = []; this.orig.forEach(f => f.p.forEach(p => pts.push(p))); (this.malhas || []).forEach(m => { pts.push(m.bb.slice(0, 3), m.bb.slice(3, 6)); });
  if (!pts.length) { this.tgt = [0, 0, 0]; this.dist = 6000; this.pedir(); return; }
  const mn = [1e12, 1e12, 1e12], mx = [-1e12, -1e12, -1e12]; pts.forEach(p => { for (let i = 0; i < 3; i++) { mn[i] = Math.min(mn[i], p[i]); mx[i] = Math.max(mx[i], p[i]); } });
  this.tgt = [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2];
  const rad = Math.hypot(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]) / 2, { w, h } = this.dimen();
  this.dist = Math.max(500, rad * 1.2 * h / (0.46 * Math.min(w, h))); this.pedir();
};
Cena.prototype.vista = function (n) {
  const v = { padrao: [-0.62, 0.78], frontal: [0, 0.03], superior: [0, 1.553], direita: [Math.PI / 2, 0.03], iso: [-Math.PI / 4, 0.615] }[n] || [-0.62, 0.52];
  this.yaw = v[0]; this.pitch = v[1]; this.ajustar();
};
Cena.prototype.pedir = function () { const me = this; if (me.sujo) return; me.sujo = true; requestAnimationFrame(() => { me.sujo = false; me.desenhar(); }); };
Cena.prototype.desenharSoft = function () {
  this.rot.forEach(rt => { rt._s = null; });
  const cv = this.cv, r = cv.getBoundingClientRect(), cw = r.width, chh = r.height; if (cw < 4 || chh < 4) return;
  const rs = this.ptrs.size > 0 ? 1 : Math.min(window.devicePixelRatio || 1, 1.5), W = Math.max(2, Math.round(cw * rs)), H = Math.max(2, Math.round(chh * rs));
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; this.img = null; }
  if (!this.img) { this.img = new ImageData(W, H); this.buf = new Uint32Array(this.img.data.buffer); this.zb = new Float32Array(W * H); }
  const buf = this.buf, zb = this.zb; buf.fill(BG); zb.fill(0);
  const cam = this.cam(cw, chh), fl = cam.fl * rs, cx = cam.cx * rs, cy = cam.cy * rs, grosso = rs > 1.2;
  const pj = (p) => [cx + fl * p[0] / p[2], cy - fl * p[1] / p[2], 1 / p[2]];
  this.orig.forEach(f => {
    if (dot(f.n, sub(cam.eye, f.c)) <= 0) return;
    const P = f.p.map(p => { const v = sub(p, cam.eye); return [dot(v, cam.r), dot(v, cam.u), dot(v, cam.f)]; });
    const rgb = hexRgb(f.cor), sh = 0.6 + 0.4 * Math.max(0, dot(f.n, LUZ)), col = (255 << 24) | (Math.round(rgb[2] * sh) << 16) | (Math.round(rgb[1] * sh) << 8) | Math.round(rgb[0] * sh);
    const C = clipNear(P); if (C.length < 3) return; const Q = C.map(pj);
    for (let i = 1; i + 1 < Q.length; i++) tri(buf, zb, W, H, Q[0][0], Q[0][1], Q[0][2], Q[i][0], Q[i][1], Q[i][2], Q[i + 1][0], Q[i + 1][1], Q[i + 1][2], col);
    f._P = P;
  });
  (this.malhas || []).forEach(m => {   /* v1.90: módulos da biblioteca (triângulos com cor por grupo, dos dois lados) */
    const P = m.pos;
    m.grupos.forEach(g => {
      const rgb = hexRgb(g[0]);
      for (let t = g[1]; t < g[1] + g[2]; t++) {
        const ia = m.idx[t * 3] * 3, ib = m.idx[t * 3 + 1] * 3, ic = m.idx[t * 3 + 2] * 3, a = [P[ia], P[ia + 1], P[ia + 2]], b = [P[ib], P[ib + 1], P[ib + 2]], d = [P[ic], P[ic + 1], P[ic + 2]];
        let n = nrm(cr(sub(b, a), sub(d, a))); const c = [(a[0] + b[0] + d[0]) / 3, (a[1] + b[1] + d[1]) / 3, (a[2] + b[2] + d[2]) / 3]; if (dot(n, sub(cam.eye, c)) < 0) n = [-n[0], -n[1], -n[2]];
        const sh = 0.6 + 0.4 * Math.max(0, dot(n, LUZ)), col = (255 << 24) | (Math.round(rgb[2] * sh) << 16) | (Math.round(rgb[1] * sh) << 8) | Math.round(rgb[0] * sh);
        const C = clipNear([a, b, d].map(p => { const v = sub(p, cam.eye); return [dot(v, cam.r), dot(v, cam.u), dot(v, cam.f)]; })); if (C.length < 3) continue; const Q = C.map(pj);
        for (let i = 1; i + 1 < Q.length; i++) tri(buf, zb, W, H, Q[0][0], Q[0][1], Q[0][2], Q[i][0], Q[i][1], Q[i][2], Q[i + 1][0], Q[i + 1][1], Q[i + 1][2], col);
      }
    });
  });
  this.orig.forEach(f => {
    if (!f._P || dot(f.n, sub(cam.eye, f.c)) <= 0) return;
    for (let i = 0; i < f._P.length; i++) {
      if (f.e && !f.e[i]) continue; let a = f._P[i], b = f._P[(i + 1) % f._P.length]; if (a[2] < NEAR && b[2] < NEAR) continue;
      if (a[2] < NEAR) { const t = (NEAR - a[2]) / (b[2] - a[2]); a = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, NEAR]; } else if (b[2] < NEAR) { const t = (NEAR - b[2]) / (a[2] - b[2]); b = [b[0] + (a[0] - b[0]) * t, b[1] + (a[1] - b[1]) * t, NEAR]; }
      const A = pj(a), B = pj(b); lin(buf, zb, W, H, A[0], A[1], A[2], B[0], B[1], B[2], BORDA, grosso);
    }
  });
  const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.putImageData(this.img, 0, 0); c.setTransform(rs, 0, 0, rs, 0, 0);
  this.rot.forEach(rt => {
    const v = sub(rt.p, cam.eye), z = dot(v, cam.f); if (z < NEAR) return;
    const sx = cam.cx + cam.fl * dot(v, cam.r) / z, sy = cam.cy - cam.fl * dot(v, cam.u) / z, ix = Math.floor(sx * rs), iy = Math.floor(sy * rs);
    if (ix < 0 || iy < 0 || ix >= W || iy >= H) return; if (1 / z < zb[iy * W + ix] * 0.985) return;   // escondido atrás de uma parede
    rt._s = [sx, sy]; c.beginPath(); c.arc(sx, sy, 11, 0, 7); c.fillStyle = rt.on ? '#d97706' : '#2563eb'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke();
    c.fillStyle = '#fff'; c.font = '600 12px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(rt.t, sx, sy + 1);
  });
};

// ---- motor WebGL (Three.js): luz, sombra e profundidade pela placa de vídeo. Se o WebGL não existir, cai no desenho por software acima.
let GL = null;
function glPronto() {
  if (GL !== null) return GL;
  try {
    if (!window.THREE) return (GL = false);
    const r = new THREE.WebGLRenderer({ canvas: document.createElement('canvas'), antialias: true, preserveDrawingBuffer: true });   // v1.96: sem logarithmicDepthBuffer (ele grava a profundidade no shader e anula o polygonOffset das faces: as linhas sumiam dentro delas)
    r.setClearColor(0xf6f7fb, 1); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; GL = r;
  } catch (e) { GL = false; }
  return GL;
}
// ---- v1.96 (pedido do usuário: motor gráfico melhor, texturas, linhas de contorno mais vivas)
// LUZ AMBIENTE: uma "sala de estúdio" clara com painéis de luz vira mapa de ambiente (PMREM): as faces pegam a luz da sala inteira, não só do sol
let AMB = null;
function ambiente(r) {
  if (AMB !== null) return AMB;
  try {
    const th = THREE, sc = new th.Scene(), cx = new th.BoxGeometry(1, 1, 1);
    const sala = new th.Mesh(cx, new th.MeshBasicMaterial({ color: 0x4a4f58, side: th.BackSide })); sala.scale.set(20, 20, 20); sc.add(sala);
    const painel = (x, y, z, sx, sy, sz, k) => { const m = new th.Mesh(cx, new th.MeshBasicMaterial({ color: new th.Color(k, k, k) })); m.position.set(x, y, z); m.scale.set(sx, sy, sz); sc.add(m); };
    painel(0, 0, 9.6, 14, 14, 0.2, 0.85);                                                 // teto claro (Z para cima, como a planta)
    painel(-9.6, -2, 3, 0.2, 8, 5, 0.8); painel(9.6, 3, 3, 0.2, 7, 5, 0.6); painel(2, -9.6, 3, 7, 0.2, 5, 0.7); painel(-3, 9.6, 3, 7, 0.2, 5, 0.5);
    const pm = new th.PMREMGenerator(r); AMB = pm.fromScene(sc, 0.04).texture; pm.dispose(); cx.dispose();
  } catch (e) { console.warn('ambiente', e); AMB = false; }
  return AMB;
}
// TEXTURAS DOS MÓDULOS (suplemento 2.259+): a imagem vem no arquivo da biblioteca (data URL) e fica guardada aqui; ao terminar de carregar, as cenas redesenham
const TEXMOD = new Map();
function texModulo(T, cena) {
  let t = TEXMOD.get(T.img);
  if (!t) {
    t = new THREE.TextureLoader().load(T.img, () => { t.userData.cenas.forEach(c => c.pedir()); });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace || t.colorSpace; t.anisotropy = 8; t.userData.cenas = new Set(); TEXMOD.set(T.img, t);
  }
  if (cena) t.userData.cenas.add(cena);
  return t;
}
// UV de "caixa" nas coordenadas do módulo (SolidWorks: X largura, Y altura, Z profundidade): face em pé = imagem em pé (veio vertical, regra do usuário);
// tampo/base = veio ao longo da largura. T.w x T.h = quanto a imagem cobre em mm (o mesmo tamanho da aparência no SolidWorks).
function uvCaixa(a, b, c, T, uv) {
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
  const nx = Math.abs(uy * vz - uz * vy), ny = Math.abs(uz * vx - ux * vz), nz = Math.abs(ux * vy - uy * vx);
  [a, b, c].forEach(p => {
    if (ny >= nx && ny >= nz) uv.push(p[2] / T.w, p[0] / T.h);        // tampo / base
    else if (nx >= nz) uv.push(p[2] / T.w, p[1] / T.h);               // lateral (olha para X)
    else uv.push(p[0] / T.w, p[1] / T.h);                             // frente / fundo (olha para Z)
  });
}
// v2.00: módulos da biblioteca só pelo lado da frente das faces (o SolidWorks entrega os triângulos virados para fora): o verso de uma peça fina
// (fórmica 0,8 mm, chapa) não briga mais com a face da frente no tablet (listras), e face colada em outra (verso da fórmica x MDF) some
const ladoModulo = () => window.__LADO_MOD === 'dois' ? THREE.DoubleSide : THREE.FrontSide;
// LINHAS DE CONTORNO GROSSAS: o WebGL só desenha linha de 1 px; aqui cada linha vira uma faixa de LARG px (2 triângulos virados para a tela),
// cortada no plano da câmera e um tiquinho à frente da face (log depth) para não sumir dentro dela
const LARG_LINHA = 0.85, COR_LINHA = '#2f3542';   // v1.97: metade da v1.96 (pedido do usuário)
function linhasGrossas(seg, cor) {   // seg = [ax, ay, az, bx, by, bz, ...]
  const th = THREE, n = seg.length / 6, P = new Float32Array(n * 12), O = new Float32Array(n * 12), L = new Float32Array(n * 4), idx = new Uint32Array(n * 6);
  for (let s = 0; s < n; s++) {
    const a = s * 6, ord = [[0, 3, 1], [0, 3, -1], [3, 0, -1], [3, 0, 1]];   // [este ponto, o outro, lado]
    ord.forEach((q, k) => { for (let i = 0; i < 3; i++) { P[(s * 4 + k) * 3 + i] = seg[a + q[0] + i]; O[(s * 4 + k) * 3 + i] = seg[a + q[1] + i]; } L[s * 4 + k] = q[2]; });
    idx.set([s * 4, s * 4 + 1, s * 4 + 2, s * 4 + 2, s * 4 + 1, s * 4 + 3], s * 6);
  }
  const g = new th.BufferGeometry(); g.setAttribute('position', new th.BufferAttribute(P, 3)); g.setAttribute('outro', new th.BufferAttribute(O, 3)); g.setAttribute('lado', new th.BufferAttribute(L, 1)); g.setIndex(new th.BufferAttribute(idx, 1));
  const m = new th.ShaderMaterial({
    uniforms: { res: { value: new th.Vector2(1000, 1000) }, larg: { value: LARG_LINHA }, perto: { value: 10 }, cor: { value: new th.Vector3(...hexRgb(cor || COR_LINHA).map(v => v / 255)) } },   // cor já em sRGB (o shader escreve direto)
    extensions: { fragDepth: true },
    vertexShader: 'uniform vec2 res; uniform float larg; uniform float perto; attribute vec3 outro; attribute float lado;\n#include <common>\n#include <logdepthbuf_pars_vertex>\n'
      + 'void main() { vec4 a = modelViewMatrix * vec4(position, 1.0); vec4 b = modelViewMatrix * vec4(outro, 1.0);\n'
      + ' if (a.z > -perto && b.z > -perto) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }\n'
      + ' if (a.z > -perto) a.xyz = mix(a.xyz, b.xyz, (-perto - a.z) / (b.z - a.z)); else if (b.z > -perto) b.xyz = mix(b.xyz, a.xyz, (-perto - b.z) / (a.z - b.z));\n'
      + ' vec4 ca = projectionMatrix * a, cb = projectionMatrix * b; vec2 sa = ca.xy / ca.w * res * 0.5, sb = cb.xy / cb.w * res * 0.5, d = sb - sa; float l = length(d); d = l > 1e-5 ? d / l : vec2(1.0, 0.0);\n'
      + ' vec2 off = (vec2(-d.y, d.x) * lado - d) * larg * 0.5; ca.xy += off / (res * 0.5) * ca.w; gl_Position = ca;\n'
      + '#include <logdepthbuf_vertex>\n#if defined( USE_LOGDEPTHBUF ) && !defined( USE_LOGDEPTHBUF_EXT )\n gl_Position.z -= 0.0004 * gl_Position.w;\n#endif\n}',
    fragmentShader: 'uniform vec3 cor;\n#include <common>\n#include <logdepthbuf_pars_fragment>\n'
      + 'void main() {\n#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )\n gl_FragDepthEXT = (vIsPerspective == 0.0 ? gl_FragCoord.z : log2(vFragDepth) * logDepthBufFC * 0.5) - 0.00006;\n#endif\n gl_FragColor = vec4(cor, 1.0); }',
    side: th.DoubleSide
  });
  const me = new th.Mesh(g, m); me.frustumCulled = false; me.userData.linha = true; return me;
}
Cena.prototype.montarGL = function () {
  const th = THREE, pos = [], nor = [], col = [], lin = [], TX = {}, mn = [1e12, 1e12, 1e12], mx = [-1e12, -1e12, -1e12], cc = {};
  // faces iguais e coladas (uma de costas para a outra, como a junção de dois trechos de parede) são internas: somem, e com elas as linhas
  const qk = (p) => Math.round(p[0] * 2) + ',' + Math.round(p[1] * 2) + ',' + Math.round(p[2] * 2), fk = new Map(), fora = new Set(), arestas = new Map(), bordas = [];
  this.orig.forEach((f, i) => { const k = f.p.map(qk).sort().join('|'); let l = fk.get(k); if (!l) fk.set(k, l = []); l.push(i); });
  fk.forEach(l => { for (let a = 0; a < l.length; a++) for (let b = a + 1; b < l.length; b++) if (!fora.has(l[a]) && !fora.has(l[b]) && dot(this.orig[l[a]].n, this.orig[l[b]].n) < -0.99) { fora.add(l[a]); fora.add(l[b]); } });
  this.orig.forEach((f, fi) => {
    const c = cc[f.cor] || (cc[f.cor] = new th.Color(f.cor)), P = f.p, n = P.length;
    P.forEach(p => { for (let i = 0; i < 3; i++) { mn[i] = Math.min(mn[i], p[i]); mx[i] = Math.max(mx[i], p[i]); } }); if (fora.has(fi)) return;
    const T = f.tex ? (TX[f.tex] || (TX[f.tex] = { pos: [], nor: [], uv: [] })) : null, ax = Math.abs(f.n[0]) > Math.abs(f.n[1]) && Math.abs(f.n[0]) > Math.abs(f.n[2]) ? 0 : (Math.abs(f.n[1]) > Math.abs(f.n[2]) ? 1 : 2);
    for (let i = 1; i + 1 < n; i++) {
      let a = P[0], b = P[i], d = P[i + 1]; const x = cr(sub(b, a), sub(d, a)); if (dot(x, f.n) < 0) { const t = b; b = d; d = t; }   // sentido anti-horário de frente (a face de trás é descartada)
      if (T) [a, b, d].forEach(p => { T.pos.push(p[0], p[1], p[2]); T.nor.push(f.n[0], f.n[1], f.n[2]); T.uv.push((ax === 0 ? p[1] : p[0]) / 600, (ax === 2 ? p[1] : p[2]) / 600); });   // 1 repetição da textura = 600 mm
      else [a, b, d].forEach(p => { pos.push(p[0], p[1], p[2]); nor.push(f.n[0], f.n[1], f.n[2]); col.push(c.r, c.g, c.b); });
    }
    for (let i = 0; i < n; i++) if (!f.e || f.e[i]) {   // linha só onde duas faces formam quina (ângulo > ~14°) ou onde a aresta é de uma face só; faces no mesmo plano não ganham linha
      bordas.push([P[i], P[(i + 1) % n], f.n, !!f.sol]);
    }
  });
  // ---- pilar fundido com a parede: perto de um pilar a linha não sai das faces e sim do volume ocupado em volta da aresta
  // (só há linha onde existe quina de verdade); e entram as linhas onde as faces do pilar cruzam as outras peças (o encontro vertical do pilar com a parede)
  const sols = [], visto = new Set(); this.orig.forEach(f => { if (f.sol && !visto.has(f.sol)) { visto.add(f.sol); sols.push(f.sol); } });
  sols.forEach(s => { const xs = s.pg.map(p => p[0]), ys = s.pg.map(p => p[1]); s.bb = [Math.min(...xs), Math.min(...ys), s.z0, Math.max(...xs), Math.max(...ys), s.z1]; });
  const fbb = (f) => f.bb || (f.bb = [0, 1, 2].map(i => Math.min(...f.p.map(p => p[i]))).concat([0, 1, 2].map(i => Math.max(...f.p.map(p => p[i])))));
  const perto = (bb, p, t) => p[0] >= bb[0] - t && p[0] <= bb[3] + t && p[1] >= bb[1] - t && p[1] <= bb[4] + t && p[2] >= bb[2] - t && p[2] <= bb[5] + t;
  const bbX = (a, b, t) => a[0] <= b[3] + t && b[0] <= a[3] + t && a[1] <= b[4] + t && b[1] <= a[4] + t && a[2] <= b[5] + t && b[2] <= a[5] + t;
  const pils = sols.filter(s => s.pil).map(s => { const viz = new Set(sols.filter(o => bbX(s.bb, o.bb, 6))); return { s: s, fs: this.orig.filter(f => f.sol && viz.has(f.sol)), own: this.orig.filter(f => f.sol === s) }; });
  const corta = (F, H) => {   // segmento onde a face F cruza a face H (as duas são convexas)
    const d0 = cr(F.n, H.n), dl = Math.hypot(d0[0], d0[1], d0[2]); if (dl < 0.02) return null;
    const d = [d0[0] / dl, d0[1] / dl, d0[2] / dl], h1 = dot(F.n, F.p[0]), h2 = dot(H.n, H.p[0]), c = dot(F.n, H.n), k = 1 - c * c;
    const x0 = [0, 1, 2].map(i => ((h1 - h2 * c) * F.n[i] + (h2 - h1 * c) * H.n[i]) / k); let t0 = -1e9, t1 = 1e9;
    for (const f of [F, H]) for (let i = 0; i < f.p.length; i++) {
      const a = f.p[i], b = f.p[(i + 1) % f.p.length]; let m = cr(f.n, sub(b, a)); if (dot(sub(f.c, a), m) < 0) m = [-m[0], -m[1], -m[2]];
      const ml = Math.hypot(m[0], m[1], m[2]) || 1, g = dot(sub(x0, a), m) / ml, h = dot(d, m) / ml;
      if (Math.abs(h) < 1e-9) { if (g < -0.5) return null; continue; }   // reta paralela à borda: vale se estiver em cima dela ou para dentro
      const t = -g / h; if (h > 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t);
    }
    return t1 - t0 >= 1 ? [lerp3(x0, [x0[0] + d[0], x0[1] + d[1], x0[2] + d[2]], t0), lerp3(x0, [x0[0] + d[0], x0[1] + d[1], x0[2] + d[2]], t1)] : null;
  };
  pils.forEach(P => P.own.forEach(F => P.fs.forEach(H => { if (H.sol === P.s) return; const sg = corta(F, H); if (sg) bordas.push([sg[0], sg[1], null, true, F.n]); })));
  const cortesPilar = (a, b, ts) => {   // a aresta é partida onde cruza os planos das faces em volta de um pilar
    if (!pils.length) return; const d = sub(b, a), ebb = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.max(a[2], b[2])];
    pils.forEach(P => { if (!bbX(ebb, P.s.bb, 3)) return; P.fs.forEach(f => { const den = dot(d, f.n); if (Math.abs(den) < 1e-9) return; const t = dot(sub(f.p[0], a), f.n) / den; if (t > 1e-4 && t < 1 - 1e-4 && perto(fbb(f), lerp3(a, b, t), 1)) ts.push(t); }); });
  };
  const naPlanta = (q, pg) => { let r = false; for (let i = 0, j = pg.length - 1; i < pg.length; j = i++) if ((pg[i][1] > q[1]) !== (pg[j][1] > q[1]) && q[0] < (pg[j][0] - pg[i][0]) * (q[1] - pg[i][1]) / (pg[j][1] - pg[i][1]) + pg[i][0]) r = !r; return r; };
  const quina = (e, m) => {   // 8 pontos a 2 mm em volta da aresta: tudo cheio, tudo vazio ou meia-volta contínua (plano) = sem linha
    const viz = sols.filter(s => perto(s.bb, m, 3)), dentro = (p) => viz.some(s => p[2] > s.z0 + 1e-6 && p[2] < s.z1 - 1e-6 && perto(s.bb, p, 0) && naPlanta(p, s.pg));
    const d = nrm(sub(e.b, e.a)); let u = e.fr || (Math.abs(d[2]) < 0.9 ? cr(d, [0, 0, 1]) : cr(d, [1, 0, 0])); const ud = dot(u, d); u = nrm([u[0] - d[0] * ud, u[1] - d[1] * ud, u[2] - d[2] * ud]);
    const v = cr(d, u); let bits = 0, n = 0;
    for (let k = 0; k < 8; k++) { const an = (k + 0.5) * Math.PI / 4, cs = Math.cos(an) * 2, sn = Math.sin(an) * 2; if (dentro([m[0] + u[0] * cs + v[0] * sn, m[1] + u[1] * cs + v[1] * sn, m[2] + u[2] * cs + v[2] * sn])) { bits |= 1 << k; n++; } }
    if (n === 0 || n === 8) return false;
    if (n === 4) for (let k = 0; k < 8; k++) if ((((bits >> k) | (bits << (8 - k))) & 255) === 15) return false;
    return true;
  };
  // junção em T (ex.: o pedaço de cima do vão encostado no pedaço inteiro da parede): a aresta é dividida nos pontos das outras peças que encostam nela,
  // assim cada trecho é comparado com as faces que estão de fato ali
  const vs = new Map(); this.orig.forEach((f, fi) => { if (!fora.has(fi)) f.p.forEach(p => vs.set(qk(p), p)); });
  const CEL = 250, ck = (i, j, k) => i + ',' + j + ',' + k, grd = new Map();
  vs.forEach(p => { const k = ck(Math.floor(p[0] / CEL), Math.floor(p[1] / CEL), Math.floor(p[2] / CEL)); let l = grd.get(k); if (!l) grd.set(k, l = []); l.push(p); });
  const partes = (a, b) => {
    const d = sub(b, a), L2 = dot(d, d), ts = [0, 1]; if (L2 < 1) return ts;
    cortesPilar(a, b, ts);
    const lo = [0, 1, 2].map(i => Math.floor((Math.min(a[i], b[i]) - 1) / CEL)), hi = [0, 1, 2].map(i => Math.floor((Math.max(a[i], b[i]) + 1) / CEL));
    if ((hi[0] - lo[0] + 1) * (hi[1] - lo[1] + 1) * (hi[2] - lo[2] + 1) > 4000) return ts.sort((x, y) => x - y);
    for (let i = lo[0]; i <= hi[0]; i++) for (let j = lo[1]; j <= hi[1]; j++) for (let k = lo[2]; k <= hi[2]; k++) {
      const l = grd.get(ck(i, j, k)); if (l) l.forEach(p => { const w = sub(p, a), t = dot(w, d) / L2; if (t <= 1e-4 || t >= 1 - 1e-4) return; const e = [w[0] - d[0] * t, w[1] - d[1] * t, w[2] - d[2] * t]; if (dot(e, e) < 0.25) ts.push(t); });
    }
    return ts.sort((x, y) => x - y);
  };
  bordas.forEach(([a, b, n, so, fr]) => {
    const ts = partes(a, b);
    for (let i = 0; i + 1 < ts.length; i++) {
      const p = lerp3(a, b, ts[i]), q = lerp3(a, b, ts[i + 1]), kp = qk(p), kq = qk(q); if (kp === kq) continue;
      const key = kp < kq ? kp + '|' + kq : kq + '|' + kp; let e = arestas.get(key); if (!e) arestas.set(key, e = { a: p, b: q, ns: [], ok: true, fr: null });
      if (n) e.ns.push(n); if (!so) e.ok = false; if (!e.fr) e.fr = n || fr;
    }
  });
  // faces de costas uma para a outra na mesma aresta são internas (encostadas) e não contam; sobra linha só onde há quina de verdade
  arestas.forEach(e => {
    if (pils.length && e.ok) { const m = lerp3(e.a, e.b, 0.5); if (pils.some(P => perto(P.s.bb, m, 3))) { if (quina(e, m)) lin.push(e.a[0], e.a[1], e.a[2], e.b[0], e.b[1], e.b[2]); return; } }   // perto do pilar: pelo volume
    const ns = e.ns.slice(); for (let i = 0; i < ns.length; i++) if (ns[i]) for (let j = i + 1; j < ns.length; j++) if (ns[j] && dot(ns[i], ns[j]) < -0.99) { ns[i] = ns[j] = null; break; }
    const r = ns.filter(Boolean); let vis = r.length === 1; for (let i = 0; !vis && i < r.length; i++) for (let j = i + 1; j < r.length; j++) if (dot(r[i], r[j]) < 0.97) { vis = true; break; }
    if (vis) lin.push(e.a[0], e.a[1], e.a[2], e.b[0], e.b[1], e.b[2]);
  });
  if (this._cena3) { this._cena3.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.isShaderMaterial) o.material.dispose(); }); }
  const sc = new th.Scene(), g = new th.BufferGeometry();
  g.setAttribute('position', new th.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new th.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new th.Float32BufferAttribute(col, 3));
  const mesh = new th.Mesh(g, new th.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }));
  mesh.castShadow = true; mesh.receiveShadow = true; sc.add(mesh); const malhas = [mesh];
  Object.keys(TX).forEach(k => {
    const T = TX[k], tg = new th.BufferGeometry(); tg.setAttribute('position', new th.Float32BufferAttribute(T.pos, 3)); tg.setAttribute('normal', new th.Float32BufferAttribute(T.nor, 3)); tg.setAttribute('uv', new th.Float32BufferAttribute(T.uv, 2));
    const tx = new th.CanvasTexture(texPedra(k)); tx.wrapS = tx.wrapT = th.RepeatWrapping; tx.colorSpace = th.SRGBColorSpace || tx.colorSpace; tx.anisotropy = 4;
    const m = new th.Mesh(tg, new th.MeshStandardMaterial({ map: tx, roughness: 0.4, metalness: 0.05, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 })); m.castShadow = true; m.receiveShadow = true; sc.add(m); malhas.push(m);
  });
  if (lin.length) sc.add(linhasGrossas(lin));   // v1.96: linhas de contorno grossas e escuras (antes 1 px cinza-claro, LineBasicMaterial 0x6b7280)
  (this.malhas || []).forEach(mb => {   /* v1.90: módulos da biblioteca: uma malha com um material por cor, linhas só nas quinas (> 28°) */
    for (let i = 0; i < 3; i++) { mn[i] = Math.min(mn[i], mb.bb[i]); mx[i] = Math.max(mx[i], mb.bb[3 + i]); }
    const gg = new th.BufferGeometry(); gg.setAttribute('position', new th.BufferAttribute(mb.pos, 3)); gg.setIndex(new th.BufferAttribute(mb.idx, 1));
    // v1.96: grupo com textura (4º número, suplemento 2.259+) sai daqui e vira triângulos soltos com UV de caixa nas coordenadas do módulo
    const texs = mb.texturas || [], comTex = mb.loc ? mb.grupos.filter(g => g[3] != null && texs[g[3]] && texs[g[3]].img) : [];
    const mats = []; mb.grupos.forEach(g => { if (comTex.indexOf(g) >= 0) return; gg.addGroup(g[1] * 3, g[2] * 3, mats.length); mats.push(new th.MeshStandardMaterial({ color: g[0], roughness: 0.8, metalness: 0.02, flatShading: true, side: ladoModulo(), polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 })); });
    if (mats.length) { const mm = new th.Mesh(gg, mats); mm.castShadow = true; mm.receiveShadow = true; sc.add(mm); malhas.push(mm); }
    comTex.forEach(g => {
      const T = texs[g[3]], P = mb.pos, Lc = mb.loc, I = mb.idx, pos = [], uv = [];
      for (let t = g[1]; t < g[1] + g[2]; t++) {
        const q = [I[t * 3] * 3, I[t * 3 + 1] * 3, I[t * 3 + 2] * 3];
        q.forEach(k => pos.push(P[k], P[k + 1], P[k + 2])); uvCaixa(...q.map(k => [Lc[k], Lc[k + 1], Lc[k + 2]]), T, uv);
      }
      const tg = new th.BufferGeometry(); tg.setAttribute('position', new th.Float32BufferAttribute(pos, 3)); tg.setAttribute('uv', new th.Float32BufferAttribute(uv, 2));
      const m = new th.Mesh(tg, new th.MeshStandardMaterial({ map: texModulo(T, this), roughness: 0.72, metalness: 0.02, flatShading: true, side: ladoModulo(), polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }));
      m.castShadow = true; m.receiveShadow = true; sc.add(m); malhas.push(m);
    });
    if (mb.idx.length / 3 < 120000) { const eg = new th.EdgesGeometry(gg, 28); sc.add(linhasGrossas(eg.attributes.position.array)); eg.dispose(); }
  });
  const ctr = mn[0] < 1e11 ? [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2] : [0, 0, 0], R = mn[0] < 1e11 ? Math.hypot(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]) / 2 : 1000;
  const amb = GL ? ambiente(GL) : null; if (amb) sc.environment = amb;   // v1.96: luz da sala inteira (mapa de ambiente); com ele a luz de céu/chão fica mais fraca
  sc.add(new th.HemisphereLight(0xffffff, 0xcfd3dc, amb ? 1.3 : 2.3));
  const sol = new th.DirectionalLight(0xffffff, amb ? 1.0 : 1.0); sol.position.set(ctr[0] + LUZ[0] * R * 2, ctr[1] + LUZ[1] * R * 2, ctr[2] + LUZ[2] * R * 2); sol.target.position.set(ctr[0], ctr[1], ctr[2]); sc.add(sol, sol.target);
  sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -R * 1.1, right: R * 1.1, top: R * 1.1, bottom: -R * 1.1, near: 1, far: R * 4.5 }); sol.shadow.bias = -0.0004; sol.shadow.normalBias = 3; sol.shadow.radius = 3;
  this._linhas = []; sc.traverse(o => { if (o.userData && o.userData.linha) this._linhas.push(o); });
  this._cena3 = sc; this._malha = mesh; this._malhas = malhas; this._geo = true; this._cam3 = this._cam3 || new th.PerspectiveCamera(45.24, 1, 10, 1e6);
};
Cena.prototype.desenharGL = function (gl) {
  this.rot.forEach(rt => { rt._s = null; });
  const th = THREE, cv = this.cv, r = cv.getBoundingClientRect(), cw = r.width, chh = r.height; if (cw < 4 || chh < 4) return true;
  const rs = this.ptrs.size > 0 ? 1 : Math.min(window.devicePixelRatio || 1, 2), W = Math.max(2, Math.round(cw * rs)), H = Math.max(2, Math.round(chh * rs));   // v1.96: parada = até 2x (antes 1,5x); mexendo = 1x (rápido)
  if (!this._geo) this.montarGL();
  gl.setPixelRatio(1); gl.setSize(W, H, false);
  const cam = this.cam(cw, chh), pc = this._cam3; pc.aspect = cw / chh; pc.near = Math.max(10, Math.min(2000, this.dist / 30)); /* v2.00: plano perto mais longe (antes dist/100) = profundidade 3x mais precisa no tablet */ pc.far = this.dist * 60 + 200000; pc.up.set(0, 0, 1);
  pc.position.set(cam.eye[0], cam.eye[1], cam.eye[2]); pc.lookAt(this.tgt[0], this.tgt[1], this.tgt[2]); pc.updateProjectionMatrix(); pc.updateMatrixWorld();
  (this._linhas || []).forEach(l => { const u = l.material.uniforms; u.res.value.set(W, H); u.perto.value = pc.near; u.larg.value = LARG_LINHA * rs; });   // v1.96: linhas grossas na escala da tela
  gl.render(this._cena3, pc);
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(gl.domElement, 0, 0, W, H); c.setTransform(rs, 0, 0, rs, 0, 0);
  const rc = new th.Raycaster(), eye = new th.Vector3(cam.eye[0], cam.eye[1], cam.eye[2]);
  this.rot.forEach(rt => {
    const p = new th.Vector3(rt.p[0], rt.p[1], rt.p[2]), d = p.clone().sub(eye), dist = d.length(); if (dist < 60) return;
    const q = p.clone().project(pc); if (q.z > 1 || q.z < -1) return; const sx = (q.x + 1) / 2 * cw, sy = (1 - q.y) / 2 * chh; if (sx < 0 || sy < 0 || sx > cw || sy > chh) return;
    rc.set(eye, d.clone().normalize()); rc.near = 0; rc.far = dist - 40; if (rc.intersectObjects(this._malhas, false).length) return;   // escondido atrás de uma parede
    rt._s = [sx, sy]; c.beginPath(); c.arc(sx, sy, 11, 0, 7); c.fillStyle = rt.on ? '#d97706' : '#2563eb'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke();
    c.fillStyle = '#fff'; c.font = '600 12px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(rt.t, sx, sy + 1);
  });
  return true;
};
Cena.prototype.desenhar = function () {
  const gl = glPronto();
  if (gl) { try { if (this.desenharGL(gl)) return; } catch (e) { GL = false; console.warn('WebGL falhou, usando desenho por software', e); } }
  this.desenharSoft();
};

// ---------------------------------------------------------------- montagem da cena
let COR_ALV = '#e5e7eb', COR_DIV = '#bfdbfe', COR_PISO = '#d1d5db', COR_MOV = null;   // o pilar usa a cor da parede (alvenaria ou divisória)
// v2.02: cores do 3D escolhidas na Prévia 3D (botão Cores, para mostrar ao cliente): S.cores3d = { paredes, piso, moveis } (vazio = original), ficam no projeto
function coresCena() { const c = (typeof S !== 'undefined' && S.cores3d) || {}; COR_ALV = c.paredes || '#e5e7eb'; COR_DIV = c.paredes || '#bfdbfe'; COR_PISO = c.piso || '#d1d5db'; COR_MOV = c.moveis || null; }
const lerp2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
function paredePecas(lista, pts, ops, z0, hw, cor) {
  // o corte do vão é perpendicular à parede (mesma posição ao longo do eixo na face de dentro e na de fora), sem ângulo no canto do vão
  const ux = pts[1][0] - pts[0][0], uy = pts[1][1] - pts[0][1], ul = Math.hypot(ux, uy) || 1, au = (p) => ((p[0] - pts[0][0]) * ux + (p[1] - pts[0][1]) * uy) / ul;
  const pin = (s) => lerp2(pts[0], pts[1], s), xo0 = au(pts[3]), xo1 = au(pts[2]);
  const pout = (s) => { if (s <= 0) return pts[3]; if (s >= 1) return pts[2]; return lerp2(pts[3], pts[2], Math.max(0, Math.min(1, (au(pin(s)) - xo0) / ((xo1 - xo0) || 1)))); };
  const peca = (s0, s1, za, zb) => { if (s1 - s0 < 1e-4 || zb - za < 1) return; addBox(lista, prisma([pin(s0), pin(s1), pout(s1), pout(s0)], za, zb), cor); };
  let cur = 0; ops.forEach(op => { const zi = Math.min(op.zi, hw), zf = Math.min(op.zf, hw); peca(cur, op.s0, z0, z0 + hw); if (zi > 0) peca(op.s0, op.s1, z0, z0 + zi); if (zf < hw) peca(op.s0, op.s1, z0 + zf, z0 + hw); cur = Math.max(cur, op.s1); });
  peca(cur, 1, z0, z0 + hw);
}
function abertDe(pv, ch, F, k, hw) {
  const Lp = F.Lp || F.L;   // po.t é medido na linha dos pontos
  return pv.portas.filter(po => po.chain === ch.id && po.seg === k).map(po => { const ab = G.abertura(po, hw, PH()); return { s0: Math.max(0, (po.t - po.larg / 2) / Lp), s1: Math.min(1, (po.t + po.larg / 2) / Lp), zi: ab.zi, zf: ab.zf }; }).sort((a, b) => a.s0 - b.s0);
}
function corItem(it) {
  if (it.tipo === 'PTO') return pontoCor(it.sub);
  if (COR_MOV && it.tipo !== 'BANCADA') return COR_MOV;   /* v2.02 */
  return it.tipo === 'BANCADA' ? '#d6d3d1' : (it.tipo === 'SUP' ? '#fdba74' : '#fb923c');
}
function itensDe(pv, z0, lista, rots, cont, so) {
  Object.keys(pv.vistas || {}).forEach(key => {
    const pr = key.split(':'), ch = pv.chains.find(c => c.id === +pr[0]); if (!ch || +pr[1] >= G.nseg(ch) || G.len(G.segA(ch, +pr[1]), G.segB(ch, +pr[1])) < 1) return;
    if (so && !(so.id === ch.id && so.seg === +pr[1])) return;
    const F = G.segFrame(ch, +pr[1], (pv.vistas[key] || {}).inv);
    (pv.vistas[key].itens || []).forEach((it, ix) => {
      const pg = G.itemPoly(F, it), c8 = prisma(pg, z0 + it.z, z0 + it.z + it.h); let zt = z0 + it.z + it.h;
      if (it.tipo === 'BANCADA') zt = bancada3D(lista, F, it, z0, pv.vistas[key], G.obstVista(pv, F)); else if (it.tipo === 'PTO') ponto3D(lista, F, it, z0, recuoPonto(F, it, pv)); else addBox(lista, c8, corItem(it), { max: 300 });
      if (rots && (so || it.tipo !== 'PTO')) { const cc = avg(c8); rots.push({ p: [cc[0], cc[1], zt + 70], t: String(so ? ix + 1 : ++cont.n) }); }
    });
  });
}
// piso do pavimento alinhado com as paredes: o contorno de FORA de cada cadeia fechada (em L, U... acompanha as paredes, sem sobrar piso no recorte);
// parede solta e pilar fora dos cômodos ganham piso só embaixo deles; sem nenhuma cadeia fechada = retângulo em volta de tudo (como antes)
function addPiso(lista, pv, z0, laje, xs, ys) {
  const fech = pv.chains.filter(ch => ch.closed && G.chainPolys(ch).length >= 3);
  if (!fech.length) { const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); addBox(lista, prisma([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z0 - laje, z0), COR_PISO, { capa: 0, semBase: true }); return; }
  const conts = fech.map(ch => G.chainPolys(ch).map(pg => G.ladoAuto(ch) ? pg.pts[0] : pg.pts[3]));   // espessura para dentro: a linha dos pontos é a face de fora; para fora: os pontos de fora (com esquadria)
  const dentro = (pts) => { const c = [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length]; return conts.some(pg => naPlanta2(c, pg)); };
  conts.forEach(pg => pisoPoly(lista, pg, z0 - laje, z0));
  pv.chains.filter(ch => !fech.includes(ch)).forEach(ch => G.chainPolys(ch).forEach(pg => { if (!dentro(pg.pts)) pisoPoly(lista, pg.pts, z0 - laje, z0); }));
  pv.pilares.forEach(p => { const pg = G.pilarPoly(p); if (!dentro(pg)) pisoPoly(lista, pg, z0 - laje, z0); });
}
function naPlanta2(q, pg) { let r = false; for (let i = 0, j = pg.length - 1; i < pg.length; j = i++) if ((pg[i][1] > q[1]) !== (pg[j][1] > q[1]) && q[0] < (pg[j][0] - pg[i][0]) * (q[1] - pg[i][1]) / (pg[j][1] - pg[i][1]) + pg[i][0]) r = !r; return r; }
// laje com contorno qualquer (também côncavo): tampo em triângulos (as emendas internas não ganham linha), lados em retângulos, sem a face de baixo
function pisoPoly(lista, pg0, zb, zt) {
  let pg = pg0.map(p => [p[0], p[1]]).filter((p, i, a) => Math.hypot(p[0] - a[(i + 1) % a.length][0], p[1] - a[(i + 1) % a.length][1]) > 0.5); if (pg.length < 3) return;
  let A = 0; pg.forEach((p, i) => { const q = pg[(i + 1) % pg.length]; A += p[0] * q[1] - q[0] * p[1]; }); if (A < 0) pg = pg.reverse();
  const n = pg.length, cor = COR_PISO, borda = (i, j) => (j === (i + 1) % n || i === (j + 1) % n) ? 1 : 0;
  triangular(pg).forEach(t => { const p = t.map(i => [pg[i][0], pg[i][1], zt]); lista.push({ p: p, c: avg(p), n: [0, 0, 1], cor: cor, e: [borda(t[0], t[1]), borda(t[1], t[2]), borda(t[2], t[0])], capa: 1 }); });
  for (let i = 0; i < n; i++) { const a = pg[i], b = pg[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); const p = [[a[0], a[1], zb], [b[0], b[1], zb], [b[0], b[1], zt], [a[0], a[1], zt]]; lista.push({ p: p, c: avg(p), n: [dy / L, -dx / L, 0], cor: cor, e: [1, 1, 1, 1], capa: 1 }); }
}
// triangulação por orelhas (contorno anti-horário, sem cruzar): trincas de índices
function triangular(pg) {
  const idx = pg.map((_, i) => i), tris = [], x = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); let voltas = 0;
  while (idx.length > 3 && voltas++ < 10000) {
    let ok = false;
    for (let k = 0; k < idx.length && !ok; k++) {
      const i0 = idx[(k - 1 + idx.length) % idx.length], i1 = idx[k], i2 = idx[(k + 1) % idx.length], a = pg[i0], b = pg[i1], c = pg[i2];
      if (x(a, b, c) <= 1e-9) continue;   // canto côncavo ou reto: não é orelha
      if (idx.some(j => j !== i0 && j !== i1 && j !== i2 && x(a, b, pg[j]) > 1e-9 && x(b, c, pg[j]) > 1e-9 && x(c, a, pg[j]) > 1e-9)) continue;
      tris.push([i0, i1, i2]); idx.splice(k, 1); ok = true;
    }
    if (!ok) { const k = idx.findIndex((_, k) => Math.abs(x(pg[idx[(k - 1 + idx.length) % idx.length]], pg[idx[k]], pg[idx[(k + 1) % idx.length]])) <= 1e-9); if (k < 0) break; idx.splice(k, 1); }   // sobrou ponto reto: tira
  }
  if (idx.length === 3) tris.push(idx.slice());
  return tris;
}
// dois contornos se tocam (encostados a até tol mm ou um entrando no outro)
function polisTocam(A, B, tol) {
  const dentro = (q, P) => { let d = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > q[1]) !== (b[1] > q[1]) && q[0] < (b[0] - a[0]) * (q[1] - a[1]) / (b[1] - a[1]) + a[0]) d = !d; } return d; };
  const dSeg = (q, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy, t = L2 ? Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / L2)) : 0; return Math.hypot(q[0] - a[0] - t * dx, q[1] - a[1] - t * dy); };
  const perto = (q, P) => dentro(q, P) || P.some((a, i) => dSeg(q, a, P[(i + 1) % P.length]) <= tol);
  return A.some(q => perto(q, B)) || B.some(q => perto(q, A));
}
// v1.50: altura do pilar na Prévia 3D = a da parede mais alta em que ele encosta (baixou a parede, o pilar baixa junto; pilar solto fica inteiro)
function alturaPilar(p, pgs) {
  const pp = G.pilarPoly(p); let h = 0;
  pgs.forEach(w => { if (polisTocam(pp, w.pts, 5)) h = Math.max(h, w.hp); });
  return h || S.pe;
}
// v1.90: módulo da biblioteca na planta: x, y = centro da pegada; ang = giro (°); W largura, D profundidade (a frente fica no lado -D/2)
const pegadaMod = (m) => { const a = (m.ang || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [m.x + u * m.W / 2 * c - v * m.D / 2 * s, m.y + u * m.W / 2 * s + v * m.D / 2 * c]); };
function construirPlanta(o) {
  coresCena();
  const lista = [], rots = [], cont = { n: 0, w: 0 }, malhas = [];
  o.pavs.forEach(pi => {
    const pv = S.pavs[pi], z0 = pavZ(pi), laje = LAJE(), hw = S.pe, xs = [], ys = [], pgs = [];
    pv.chains.forEach(ch => G.chainPolys(ch).forEach(pg => {
      const hp = Math.min(S.pe, (pv.baixas && pv.baixas[ch.id + ':' + pg.k]) || S.pe), php = Math.min(PH(), hp);
      pgs.push({ pts: pg.pts, hp: hp });
      if (o.rotParedes) { const a = G.segA(ch, pg.k), b = G.segB(ch, pg.k), sk = pi + '|' + ch.id + ':' + pg.k; rots.push({ p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z0 + hp + 120], t: 'P' + (++cont.w), sel: sk, on: !!(o.sel && o.sel.has(sk)) }); }   // botão da parede: tocar marca/desmarca
      pg.pts.forEach(p => { xs.push(p[0]); ys.push(p[1]); });
      paredePecas(lista, pg.pts, abertDe(pv, ch, G.segFrame(ch, pg.k), pg.k, hp), z0, hp, o.sel && o.sel.has(pi + '|' + ch.id + ':' + pg.k) ? '#fbbf24' : (ch.tipo === 'DIVISORIA' ? COR_DIV : COR_ALV));
    }));
    pv.pilares.forEach(p => { const pg = G.pilarPoly(p); pg.forEach(q => { xs.push(q[0]); ys.push(q[1]); }); addBox(lista, prisma(pg, z0, z0 + Math.min(hw, alturaPilar(p, pgs))), p.tipo === 'DIVISORIA' ? COR_DIV : COR_ALV, { pil: true }); });   // mesma cor da parede; baixa junto com a parede em que encosta
    if (xs.length) addPiso(lista, pv, z0, laje, xs, ys);
    if (o.modulos) itensDe(pv, z0, lista, o.numeros ? rots : null, cont);
    if (o.bib !== false) (pv.modBib || []).forEach(inst => {   /* v1.90: módulos da biblioteca (forma 3D do SolidWorks; sem ela, um bloco do tamanho) */
      const m = window.Biblioteca && Biblioteca.malhaMundo(inst, z0);
      if (m && COR_MOV) m.grupos = m.grupos.map(g => [COR_MOV, g[1], g[2]]);   /* v2.02: cor escolhida no lugar das cores e texturas do módulo */
      if (m) malhas.push(m); else addBox(lista, prisma(pegadaMod(inst), z0 + (inst.z || 0), z0 + (inst.z || 0) + (inst.H || 700)), '#c7d2fe');
    });
  });
  return { lista: lista, rots: rots, malhas: malhas };
}
function construirParede(id, seg) {
  const lista = [], rots = [], cont = { n: 0 }, pv = pav(), ch = pv.chains.find(c => c.id === id);
  if (!ch || seg >= G.nseg(ch)) return { lista: lista, rots: rots };
  const F = G.segFrame(ch, seg, (pv.vistas && pv.vistas[id + ':' + seg] || {}).inv), pg = G.chainPolys(ch).find(x => x.k === seg); if (!pg) return { lista: lista, rots: rots };
  const hw = S.pe, ph = Math.min(PH(), hw), v = pv.vistas && pv.vistas[id + ':' + seg], xs = [], ys = [];
  pg.pts.forEach(p => { xs.push(p[0]); ys.push(p[1]); });
  let prof = 700; ((v && v.itens) || []).forEach(it => { prof = Math.max(prof, it.p + 100); G.itemPoly(F, it).forEach(p => { xs.push(p[0]); ys.push(p[1]); }); });
  [G.paraMundo(F, 0, prof), G.paraMundo(F, F.L, prof)].forEach(p => { xs.push(p[0]); ys.push(p[1]); });
  const pils = pv.pilares.filter(p => G.obstVista({ pilares: [p] }, F).length); pils.forEach(p => G.pilarPoly(p).forEach(q => { xs.push(q[0]); ys.push(q[1]); }));   // pilares desta face
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  addBox(lista, prisma([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], -LAJE(), 0), COR_PISO, { capa: 0, semBase: true });
  paredePecas(lista, pg.pts, abertDe(pv, ch, F, seg, hw), 0, hw, ch.tipo === 'DIVISORIA' ? COR_DIV : COR_ALV);
  pils.forEach(p => addBox(lista, prisma(G.pilarPoly(p), 0, hw), p.tipo === 'DIVISORIA' ? COR_DIV : COR_ALV, { pil: true }));
  itensDe(pv, 0, lista, rots, cont, { id: id, seg: seg });
  return { lista: lista, rots: rots };
}


// ============================================================ bancada de pedra (mesmas regras da VistaParede.cs / PecasBancada do suplemento, com pilares desde a v1.40)
// Pedra sempre de 20 mm. it.z = base da pedra; altura do tampo = z + 20. Coordenadas locais: x da esquerda da bancada, y de -P (frente) a 0 (parede).
const PEDRAS = { ESCURA: { nome: 'Pedra escura', cor: '#303034', hach: '#9ca3af' }, BRANCA: { nome: 'Pedra branca', cor: '#f0f0f3', hach: '#374151' } };
const ACO = '#bcc2ca';
const TEXPEDRA = {};
function texPedra(tipo) {   // canvas repetível: ESCURA = granito com pintas, BRANCA = mármore com veios finos
  if (TEXPEDRA[tipo]) return TEXPEDRA[tipo];
  const N = 256, k = document.createElement('canvas'); k.width = k.height = N; const g = k.getContext('2d'), br = tipo === 'BRANCA'; let sd = br ? 7 : 3; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  g.fillStyle = br ? '#f1f1f4' : '#303034'; g.fillRect(0, 0, N, N);
  const todos = (fn) => { for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) fn(dx, dy); };   // desenha também nas bordas opostas: sem emenda quando repete
  for (let i = 0; i < (br ? 900 : 2600); i++) { const x = rnd() * N, y = rnd() * N, r = 0.5 + rnd() * (br ? 1.2 : 1.6), cl = rnd(); g.fillStyle = br ? 'rgba(150,150,165,' + (0.10 + cl * 0.22) + ')' : (cl < 0.5 ? 'rgba(10,10,12,' + (0.35 + cl) + ')' : 'rgba(165,165,175,' + (0.10 + cl * 0.30) + ')'); todos((dx, dy) => { g.beginPath(); g.arc(x + dx, y + dy, r, 0, 7); g.fill(); }); }
  if (br) for (let i = 0; i < 6; i++) { let x = rnd() * N, y = rnd() * N, a = rnd() * 6.28; const pts = [[x, y]]; for (let j = 0; j < 14; j++) { a += (rnd() - 0.5) * 1.1; x += Math.cos(a) * 16; y += Math.sin(a) * 16; pts.push([x, y]); } g.strokeStyle = 'rgba(120,120,140,' + (0.18 + rnd() * 0.2) + ')'; g.lineWidth = 0.6 + rnd() * 1.1; todos((dx, dy) => { g.beginPath(); pts.forEach((q, j) => j ? g.lineTo(q[0] + dx, q[1] + dy) : g.moveTo(q[0] + dx, q[1] + dy)); g.stroke(); }); }
  return (TEXPEDRA[tipo] = k);
}
function bancadaDef(it) {
  const d = { esp: 20, borda: 60, espelho: 100, sobF: 20, sobE: 0, sobD: 0, bordaTipo: 'RETA', pedra: 'ESCURA', cuba: 'NENHUMA', cubaX: 0, cubaY: 0, cubaL: 500, cubaP: 400, cubaH: 200 };
  for (const k in d) if (it[k] === undefined) it[k] = d[k];
  it.h = it.esp; return it;
}
function ajustarCuba(b) {
  if (b.cuba === 'NENHUMA') return;
  b.cubaL = Math.max(200, Math.min(b.cubaL, b.w - 80)); b.cubaP = Math.max(200, Math.min(b.cubaP, b.p - 100));
  b.cubaX = Math.max(20, Math.min(b.cubaX, b.w - b.cubaL - 20)); b.cubaY = Math.max(20, Math.min(b.cubaY, b.p - b.cubaP - 40));
}
function desenharTopoCuba(b) {
  const cv = q('#vpCubaTopo'); if (!cv || !b || b.cuba === 'NENHUMA' || !(b.w >= 1) || !(b.p >= 1)) return;
  const A = prep(cv), c = A.c, m = 22, s = Math.min((A.w - 2 * m) / b.w, (A.h - 2 * m) / b.p), w = b.w * s, h = b.p * s, x0 = (A.w - w) / 2, y0 = m - 6, br = b.pedra === 'BRANCA';
  c.fillStyle = (PEDRAS[b.pedra] || PEDRAS.ESCURA).cor; c.fillRect(x0, y0, w, h); c.fillStyle = c.createPattern(texPedra(br ? 'BRANCA' : 'ESCURA'), 'repeat'); c.fillRect(x0, y0, w, h);
  c.strokeStyle = br ? '#6b7280' : '#9ca3af'; c.lineWidth = 1.4; c.strokeRect(x0, y0, w, h);
  c.fillStyle = '#464650'; c.font = '11px system-ui,sans-serif'; c.textAlign = 'left'; c.textBaseline = 'top'; c.fillText('parede', x0 + 2, y0 - 15); c.fillText('frente ▼', x0 + 2, y0 + h + 3);
  const cx = x0 + b.cubaX * s, cy = y0 + h - (b.cubaY + b.cubaP) * s, cw = b.cubaL * s, ch = b.cubaP * s, r1 = (n) => String(Math.round(n * 10) / 10);
  c.fillStyle = 'rgba(214,220,228,.78)'; c.fillRect(cx, cy, cw, ch); c.strokeStyle = '#3c424e'; c.lineWidth = 1.4; c.strokeRect(cx, cy, cw, ch);
  c.strokeStyle = '#e27818'; c.lineWidth = 1; c.beginPath(); c.moveTo(x0, cy + ch / 2); c.lineTo(cx, cy + ch / 2); c.moveTo(cx + cw / 2, cy + ch); c.lineTo(cx + cw / 2, y0 + h); c.stroke();
  c.fillStyle = '#c8640a'; c.textBaseline = 'top'; c.fillText(r1(b.cubaX), x0 + (cx - x0) / 2 - 8, cy + ch / 2 - 15); c.fillText(r1(b.cubaY), cx + cw / 2 + 3, cy + ch + (y0 + h - cy - ch) / 2 - 7);
}
function cubaNova(b) { b.cubaX = (b.w - b.cubaL) / 2; b.cubaY = (b.p - b.cubaP) / 2; ajustarCuba(b); }
function ladosLivres(v, F, b) {
  const top = b.z + b.h, toca = (x) => x <= 1 || x >= F.L - 1 || v.itens.some(o => o !== b && o.tipo === 'ALTO' && (Math.abs(o.x + o.w - x) < 2 || Math.abs(o.x - x) < 2) && o.z < top && o.z + o.h > top);
  return [!toca(b.x), !toca(b.x + b.w)];
}
// largura nova da bancada: a ponta encostada (na parede ou num armário alto) fica parada e ela cresce para o lado livre; nunca passa das pontas da parede
function larguraLivre(v, F, it, n) {
  const L = F.L, ini = Math.max(0, it.x), fim = Math.min(L, it.x + it.w), lv = ladosLivres(v, F, Object.assign({}, it, { x: ini, w: Math.max(0, fim - ini) }));
  n = Math.max(20, Math.min(n, L));
  it.x = (lv[0] && lv[1]) ? Math.max(0, ini - (n - (fim - ini)) / 2) : (lv[0] && !lv[1]) ? Math.max(0, fim - n) : ini;   // v1.91: as duas pontas livres = centralizado (pedido); encostada só à direita: cresce para a esquerda
  it.w = n; if (it.x + it.w > L) it.x = Math.max(0, L - it.w);   // passou da ponta: o que sobra vai para o outro lado
  it.w = Math.round(Math.min(it.w, L - it.x) * 10) / 10; it.x = Math.round(it.x * 10) / 10; ajustarCuba(it);
}
// v1.91: largura pela COTA DO MEIO = centralizada (pedido do usuário); ponta encostada (na ponta da parede ou num armário vizinho) fica parada e aí cresce pelo lado livre;
// as duas encostadas = cresce para a direita, como antes. Bancada segue a larguraLivre (mesma ideia, com a regra da v1.44).
function larguraCentro(v, F, it, n) {
  if (it.tipo === 'BANCADA') { larguraLivre(v, F, it, n); return; }
  const z0 = it.z, z1 = it.z + it.h, viz = v.itens.filter(o => o !== it && o.tipo !== 'PTO' && o.z < z1 && o.z + o.h > z0), dentro = it.x >= -0.5 && it.x + it.w <= F.L + 0.5;
  const le = !(it.x <= 1 || viz.some(o => Math.abs(o.x + o.w - it.x) < 2)), ld = !(it.x + it.w >= F.L - 1 || viz.some(o => Math.abs(o.x - it.x - it.w) < 2)), dl = n - it.w;
  if (le && ld) it.x -= dl / 2; else if (le) it.x -= dl;
  it.w = n; if (dentro) { if (it.x < 0) it.x = 0; if (it.x + it.w > F.L) it.x = Math.max(0, F.L - it.w); }   // não passa da ponta da parede: o que sobra vai para o outro lado
  it.x = Math.round(it.x * 10) / 10;
}
// v1.91: toque numa seta azul (sem arrastar) = calculadora vazia para SOMAR àquele lado: + cresce para o lado da seta, − diminui; o outro lado fica parado
function deltaItem(x, y, it, lado) {
  const F = F_(), z = { wl: ['Largura', 'para a esquerda', 'w'], w: ['Largura', 'para a direita', 'w'], h: ['Altura', 'para cima', 'h'], p: ['Profundidade', 'para a frente', 'p'] }[lado]; if (!F || !z) return;
  const cur = it[z[2]];
  Calc.abrir(x, y, z[0] + ' ' + Math.round(cur * 10) / 10 + ' mm · + cresce ' + z[1] + ', − diminui', '', [{ txt: 'OK', cor: '#2563eb', cb: (n) => {
    if (!n) return; let alvo = cur + n; const min = lado === 'h' ? 10 : 20; if (alvo < min) { toast('Medida mínima: ' + min + ' mm'); return; } antes();
    if (lado === 'wl') { const dir = it.x + it.w; if (it.tipo === 'BANCADA') alvo = Math.min(alvo, dir); it.x = Math.round((dir - alvo) * 10) / 10; it.w = Math.round(alvo * 10) / 10; }   // a pedra não passa da ponta da parede
    else if (lado === 'w') { if (it.tipo === 'BANCADA') alvo = Math.min(alvo, F.L - it.x); it.w = Math.round(alvo * 10) / 10; }
    else it[z[2]] = Math.round(alvo * 10) / 10;
    if (it.tipo === 'BANCADA') ajustarCuba(it); salvarV();
    toast(z[0] + ' com ' + Math.round(it[z[2]] * 10) / 10 + ' mm' + (Math.abs(it[z[2]] - cur - n) > 0.5 ? ' (chegou na ponta da parede)' : ''), 2600);
  } }]);
}
// bancada que ficou passando da ponta da parede (feita antes desta regra) volta para dentro, com a mesma largura, pelo lado livre
function arrumarBancadas() {
  S.pavs.forEach(pv => Object.keys(pv.vistas || {}).forEach(key => {
    const pr = key.split(':'), ch = pv.chains.find(c => c.id === +pr[0]), v = pv.vistas[key]; if (!ch || +pr[1] >= G.nseg(ch) || G.len(G.segA(ch, +pr[1]), G.segB(ch, +pr[1])) < 1) return;
    const F = G.segFrame(ch, +pr[1], v.inv); (v.itens || []).forEach(it => { if (it.tipo === 'BANCADA' && (it.x < -0.5 || it.x + it.w > F.L + 0.5)) { bancadaDef(it); larguraLivre(v, F, it, it.w); } });
  }));
}
// devolve peças: caixas {x0,y0,x1,y1,z0,z1} ou perfis {perfil:[[h,z]..], eixo:'X'|'Y', a0, a1}; z relativo ao TOPO da pedra
// obst = pilares em x da VISTA {x0, x1, profundidade} (G.obstVista). A bancada contorna como a PecasBancada do suplemento (2.162/2.183/2.198):
// o tampo ganha recorte em degrau atrás de cada pilar, pilar mais fundo que a bancada separa o tampo em pedaços (cada um com a sua borda),
// a borda da ponta livre vai só até a face da parede NAQUELA ponta e o espelho (rodabanca) dá a volta no pilar.
function pecasBancada(b, lE, lD, obst) {
  bancadaDef(b);
  const r = [], L = b.w, P = b.p, e = b.esp, bh = Math.max(b.borda, e), reta = b.bordaTipo === 'RETA', cor = (PEDRAS[b.pedra] || PEDRAS.ESCURA).cor;
  const xl = lE ? e : 0, xr = lD ? L - e : L, yl = -P + e;
  const box = (nome, c, x0, y0, x1, y1, z0, z1) => { if (x1 - x0 > 0.01 && y1 - y0 > 0.01) r.push({ nome: nome, cor: c, x0: x0, y0: y0, x1: x1, y1: y1, z0: z0, z1: z1 }); };
  const anel = (nome, c, o, i, z0, z1) => { box(nome, c, o[0], o[1], o[2], i[1], z0, z1); box(nome, c, o[0], i[3], o[2], o[3], z0, z1); box(nome, c, o[0], i[1], i[0], i[3], z0, z1); box(nome, c, i[2], i[1], o[2], i[3], z0, z1); };
  // pilares dentro do vão do tampo, em x relativo à bancada
  const ob = (obst || []).map(o => [Math.max(o[0] - b.x, xl), Math.min(o[1] - b.x, xr), o[2]]).filter(o => o[1] - o[0] > 5 && o[2] > 5).sort((a, c) => a[0] - c[0]);
  const fundos = ob.filter(o => o[2] >= -yl - 5);   // pilar que atravessa a bancada toda
  const trechos = []; let ini = xl; fundos.forEach(o => { if (o[0] - ini > 20) trechos.push([ini, o[0]]); ini = Math.max(ini, o[1]); }); if (xr - ini > 20) trechos.push([ini, xr]); if (!trechos.length) trechos.push([xl, xr]);
  // tampo de cada trecho: frente reta e fundo em degraus (a profundidade do pilar vira o fundo naquele pedaço), em retângulos
  const rets = [];
  trechos.forEach(t => {
    const rec = ob.filter(o => o[2] < -yl - 5 && o[1] > t[0] + 0.1 && o[0] < t[1] - 0.1), xs = [t[0], t[1]];
    rec.forEach(o => xs.push(Math.max(t[0], o[0]), Math.min(t[1], o[1])));
    const u = [...new Set(xs.map(x => Math.round(x * 100) / 100))].sort((a, c) => a - c);
    for (let i = 0; i + 1 < u.length; i++) { const xm = (u[i] + u[i + 1]) / 2; let d = 0; rec.forEach(o => { if (xm > o[0] && xm < o[1]) d = Math.max(d, o[2]); }); const ul = rets[rets.length - 1]; if (ul && Math.abs(ul[2] - u[i]) < 0.01 && Math.abs(ul[3] + d) < 0.01) ul[2] = u[i + 1]; else rets.push([u[i], yl, u[i + 1], -d]); }
  });
  let furo = null; const emb = b.cuba === 'EMBUTIDA';
  if (b.cuba !== 'NENHUMA') {
    const f = emb ? 0 : 30, cx0 = b.cubaX, cy0 = -P + b.cubaY, cw = b.cubaL, ch = b.cubaP; furo = [cx0 + f, cy0 + f, cx0 + cw - f, cy0 + ch - f];
    const livre = trechos.some(t => furo[0] > t[0] + 5 && furo[2] < t[1] - 5) && furo[1] > yl + 5 && furo[3] < -5 && !ob.some(o => furo[2] > o[0] - 5 && furo[0] < o[1] + 5 && furo[3] > -o[2] - 5);
    if (!livre) furo = null;
    else {
      const R = (k) => [cx0 + k, cy0 + k, cx0 + cw - k, cy0 + ch - k];
      if (emb) { const fundo = -e - b.cubaH; anel('CUBA PAREDES', ACO, R(-10), R(2), fundo, -e); box('CUBA FUNDO', ACO, cx0, cy0, cx0 + cw, cy0 + ch, fundo - 3, fundo); }
      else { anel('CUBA BORDA', ACO, R(0), R(34), 0, 4); anel('CUBA PAREDES', ACO, R(28), R(32), -b.cubaH, 0); box('CUBA FUNDO', ACO, cx0 + 28, cy0 + 28, cx0 + cw - 28, cy0 + ch - 28, -b.cubaH - 3, -b.cubaH); }
    }
  }
  const menos = (q, f) => {   // retângulo q sem o furo f
    if (!f || f[0] >= q[2] || f[2] <= q[0] || f[1] >= q[3] || f[3] <= q[1]) return [q];
    const y0 = Math.max(q[1], f[1]), y1 = Math.min(q[3], f[3]); return [[q[0], q[1], q[2], y0], [q[0], y1, q[2], q[3]], [q[0], y0, Math.max(q[0], f[0]), y1], [Math.min(q[2], f[2]), y0, q[2], y1]];
  };
  rets.forEach(q => menos(q, furo).forEach(z => box('TAMPO', cor, z[0], z[1], z[2], z[3], -e, 0)));
  // perfil da parede atrás da bancada, de 0 a L: {xa, xb, profundidade da face}; profundidade >= P - e = sem pedra (o pilar atravessa)
  const perfil = [], obP = (obst || []).map(o => [Math.max(o[0] - b.x, 0), Math.min(o[1] - b.x, L), o[2]]).filter(o => o[1] - o[0] > 5 && o[2] > 5);
  const cx = [...new Set([0, L].concat(...obP.map(o => [o[0], o[1]])))].sort((a, c) => a - c);
  for (let i = 0; i + 1 < cx.length; i++) { if (cx[i + 1] - cx[i] < 0.5) continue; const xm = (cx[i] + cx[i + 1]) / 2; let dd = 0; obP.forEach(o => { if (xm > o[0] && xm < o[1]) dd = Math.max(dd, o[2]); });
    if (perfil.length && Math.abs(perfil[perfil.length - 1][2] - dd) < 0.5) perfil[perfil.length - 1][1] = cx[i + 1]; else perfil.push([cx[i], cx[i + 1], dd]); }
  if (!perfil.length) perfil.push([0, L, 0]);
  const semPedra = P - e - 5, dE = perfil[0][2], dD = perfil[perfil.length - 1][2];
  const zb0 = reta ? -(bh - 10) : -bh, zb1 = reta ? 10 : 0, ye = b.espelho > 0 ? e : 0, yF = -P, yi = -P + e;
  trechos.forEach(t => {   // a borda acompanha CADA pedaço; só as pontas livres ganham borda de lado
    const livE = lE && t[0] <= xl + 0.5, livD = lD && t[1] >= xr - 0.5, lo = livE ? 0 : t[0], hi = livD ? L : t[1];
    if (reta) {
      box('BORDA FRENTE', cor, lo, -P, hi, -P + e, zb0, zb1);
      if (livE && dE < semPedra) { box('BORDA ESQUERDA', cor, 0, -P + e, e, -dE - ye, zb0, zb1); if (ye > 0) box('BORDA ESQUERDA FUNDO', cor, 0, -dE - e, e, -dE, zb0, 0); }
      if (livD && dD < semPedra) { box('BORDA DIREITA', cor, L - e, -P + e, L, -dD - ye, zb0, zb1); if (ye > 0) box('BORDA DIREITA FUNDO', cor, L - e, -dD - e, L, -dD, zb0, 0); }
    } else {
      r.push({ nome: 'BORDA FRENTE', cor: cor, perfil: [[yF, 0], [yF, -bh], [yi, -bh], [yi, -e]], eixo: 'X', a0: lo, a1: hi });
      r.push({ nome: 'TAMPO CUNHA FRENTE', cor: cor, perfil: [[yF, 0], [yi, 0], [yi, -e]], eixo: 'X', a0: lo, a1: hi });
      if (livE && dE < semPedra) { r.push({ nome: 'BORDA ESQUERDA', cor: cor, perfil: [[0, 0], [0, -bh], [e, -bh], [e, -e]], eixo: 'Y', a0: yi, a1: -dE }); r.push({ nome: 'TAMPO CUNHA ESQUERDA', cor: cor, perfil: [[0, 0], [e, 0], [e, -e]], eixo: 'Y', a0: yi, a1: -dE }); }
      if (livD && dD < semPedra) { r.push({ nome: 'BORDA DIREITA', cor: cor, perfil: [[L, 0], [L, -bh], [L - e, -bh], [L - e, -e]], eixo: 'Y', a0: yi, a1: -dD }); r.push({ nome: 'TAMPO CUNHA DIREITA', cor: cor, perfil: [[L, 0], [L - e, 0], [L - e, -e]], eixo: 'Y', a0: yi, a1: -dD }); }
    }
  });
  if (b.espelho > 0) {   // espelho: faixas de 20 mm que seguem o perfil (parede, pilar) e se encaixam sem sobrepor; o canto de fora fica com quem avança
    const h = b.espelho, np = perfil.length;
    for (let i = 0; i < np; i++) {
      let xa = perfil[i][0], xb = perfil[i][1]; const dd = perfil[i][2]; if (dd >= semPedra) continue;
      if (i > 0) xa += perfil[i - 1][2] < dd ? -e : e; if (i < np - 1) xb += perfil[i + 1][2] < dd ? e : -e;
      box('RODABANCA', cor, Math.max(0, xa), -dd - e, Math.min(L, xb), -dd, 0, h);
    }
    for (let i = 0; i + 1 < np; i++) {   // degrau: faixa de lado na face lateral do pilar
      const s0 = perfil[i][1], d1 = perfil[i][2], d2 = perfil[i + 1][2]; if (Math.abs(d1 - d2) < 0.5) continue;
      const dmx = Math.min(Math.max(d1, d2), P - e), dmn = Math.min(d1, d2); if (dmx - dmn < 1) continue;
      if (d2 > d1) box('RODABANCA DEGRAU', cor, s0 - e, -dmx, s0, -dmn, 0, h); else box('RODABANCA DEGRAU', cor, s0, -dmx, s0 + e, -dmn, 0, h);
    }
  }
  return r;
}
// laço 3D genérico (prisma entre dois contornos de mesmo tamanho)
function addPrismaGen(lista, A, B, cor, tex) {
  const n = A.length, cen = avg(A.concat(B)), fs = [A, B];
  for (let i = 0; i < n; i++) fs.push([A[i], A[(i + 1) % n], B[(i + 1) % n], B[i]]);
  fs.forEach(p => {
    let nx = 0, ny = 0, nz = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]); }
    let nn = nrm([nx, ny, nz]); const c = avg(p); if (dot(nn, sub(c, cen)) < 0) nn = [-nn[0], -nn[1], -nn[2]];
    lista.push({ p: p, c: c, n: nn, cor: cor, e: null, capa: 1, tex: tex });
  });
}
function bancada3D(lista, F, it, z0, v, ob) {
  const lv = ladosLivres(v, F, it), top = z0 + it.z + it.h, W = (x, y, z) => { const m = G.paraMundo(F, it.x + x, -y); return [m[0], m[1], top + z]; };
  pecasBancada(it, lv[0], lv[1], ob).forEach(pc => {
    if (pc.perfil) { const f = (a) => pc.perfil.map(q => pc.eixo === 'X' ? W(a, q[0], q[1]) : W(q[0], a, q[1])); addPrismaGen(lista, f(pc.a0), f(pc.a1), pc.cor, pc.cor === ACO ? null : (it.pedra === 'BRANCA' ? 'BRANCA' : 'ESCURA')); }
    else addPrismaGen(lista, [[pc.x0, pc.y0], [pc.x1, pc.y0], [pc.x1, pc.y1], [pc.x0, pc.y1]].map(q => W(q[0], q[1], pc.z0)), [[pc.x0, pc.y0], [pc.x1, pc.y0], [pc.x1, pc.y1], [pc.x0, pc.y1]].map(q => W(q[0], q[1], pc.z1)), pc.cor, pc.cor === ACO ? null : (it.pedra === 'BRANCA' ? 'BRANCA' : 'ESCURA'));
  });
  return top + (it.espelho || 0);
}
// pegada em planta de uma peça: [x0,y0,x1,y1] local
const pegada = (pc) => pc.perfil ? (pc.eixo === 'X' ? [pc.a0, Math.min(...pc.perfil.map(q => q[0])), pc.a1, Math.max(...pc.perfil.map(q => q[0]))] : [Math.min(...pc.perfil.map(q => q[0])), pc.a0, Math.max(...pc.perfil.map(q => q[0])), pc.a1]) : [pc.x0, pc.y0, pc.x1, pc.y1];
function desBancadaFrontal(c, X, Y, s, it, v, F, sl) {
  const top = it.z + it.h, lv = ladosLivres(v, F, it), pcs = pecasBancada(it, lv[0], lv[1], G.obstVista(pav(), F)).slice().sort((a, b) => (b.perfil ? b.perfil[0][0] : b.y1) - (a.perfil ? a.perfil[0][0] : a.y1));
  const sx = (x) => X(it.x + x);
  pcs.forEach(pc => {
    if (/^CUBA/.test(pc.nome)) return; c.beginPath();
    if (pc.perfil) { if (pc.eixo === 'X') { const zs = pc.perfil.map(q => q[1]); c.rect(sx(pc.a0), Y(top + Math.max(...zs)), (pc.a1 - pc.a0) * s, (Math.max(...zs) - Math.min(...zs)) * s); } else pc.perfil.forEach((q, i) => i ? c.lineTo(sx(q[0]), Y(top + q[1])) : c.moveTo(sx(q[0]), Y(top + q[1]))); }
    else c.rect(sx(pc.x0), Y(top + pc.z1), (pc.x1 - pc.x0) * s, (pc.z1 - pc.z0) * s);
    c.fillStyle = pc.cor; c.fill(); if (pc.cor !== ACO) { c.fillStyle = c.createPattern(texPedra(it.pedra === 'BRANCA' ? 'BRANCA' : 'ESCURA'), 'repeat'); c.fill(); } c.strokeStyle = pc.cor === '#f0f0f3' ? '#6b7280' : '#e5e7eb'; c.lineWidth = 1; c.stroke();
  });
  const x = X(it.x), y = Y(top + (it.espelho || 0)), w = it.w * s, h = ((it.espelho || 0) + Math.max(it.borda, 20)) * s;
  if (sl) { c.strokeStyle = '#2563eb'; c.lineWidth = 3; c.strokeRect(x, y, w, Math.max(h, 8)); }
}
function desBancadaPlanta(c, X, Y, s, it, v, F, sl) {
  const lv = ladosLivres(v, F, it), pcs = pecasBancada(it, lv[0], lv[1], G.obstVista(pav(), F)).filter(pc => !/^CUBA/.test(pc.nome));
  const z1 = (pc) => pc.perfil ? Math.max(...pc.perfil.map(q => q[1])) : pc.z1, ord = pcs.slice().sort((a, b) => z1(a) - z1(b));
  ord.forEach(pc => {
    const g = pegada(pc), x = X(it.x + g[0]), yy = Y(-g[3]), w = (g[2] - g[0]) * s, h = (g[3] - g[1]) * s;
    c.fillStyle = pc.cor; c.fillRect(x, yy, w, h); if (pc.cor !== ACO) { c.fillStyle = c.createPattern(texPedra(it.pedra === 'BRANCA' ? 'BRANCA' : 'ESCURA'), 'repeat'); c.fillRect(x, yy, w, h); } c.strokeStyle = pc.cor === '#f0f0f3' ? '#6b7280' : '#e5e7eb'; c.lineWidth = 1; c.strokeRect(x, yy, w, h);
  });
  if (it.cuba && it.cuba !== 'NENHUMA') {   // cuba: contorno de cantos arredondados, borda interna e ralo (como a vista superior do suplemento)
    const cx = X(it.x + it.cubaX), cy = Y(it.p - it.cubaY - it.cubaP), cw = it.cubaL * s, ch = it.cubaP * s, rr = Math.min(60, Math.min(it.cubaL, it.cubaP) / 4) * s;
    const rq = (x, y, w, h, r) => { r = Math.max(1, Math.min(r, w / 2 - 0.1, h / 2 - 0.1)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
    rq(cx, cy, cw, ch, rr); c.fillStyle = '#f0f4f8'; c.fill(); c.strokeStyle = '#3c424e'; c.lineWidth = 1.5; c.stroke();
    const i2 = Math.min(cw, ch) * 0.12; rq(cx + i2, cy + i2, cw - 2 * i2, ch - 2 * i2, Math.max(1, rr - i2)); c.lineWidth = 1; c.stroke();
    const rx = cx + cw / 2, ry = cy + ch / 2, rd = Math.max(4, Math.min(cw, ch) * 0.06); c.beginPath(); c.arc(rx, ry, rd, 0, 7); c.fillStyle = '#cbd5e1'; c.fill(); c.stroke(); c.beginPath(); c.arc(rx, ry, rd * 0.35, 0, 7); c.fillStyle = '#3c424e'; c.fill();
  }
  if (sl) { c.strokeStyle = '#2563eb'; c.lineWidth = 3; c.strokeRect(X(it.x), Y(0), it.w * s, it.p * s); }
}
// corte A–A da bancada no plano x (mm da esquerda da vista): hachura em cada peça cortada
function desBancadaCorte(c, X, Y, it, xc, v, F, patPedra, patAco) {
  const top = it.z + it.h, lv = ladosLivres(v, F, it), xl = xc - it.x;
  pecasBancada(it, lv[0], lv[1], G.obstVista(pav(), F)).forEach(pc => {
    let poly = null;
    if (pc.perfil) { if (pc.eixo !== 'X' || xl < pc.a0 || xl > pc.a1) return; poly = pc.perfil.map(q => [-q[0], q[1]]); }
    else { if (xl < pc.x0 || xl > pc.x1) return; poly = [[-pc.y1, pc.z0], [-pc.y0, pc.z0], [-pc.y0, pc.z1], [-pc.y1, pc.z1]]; }
    c.beginPath(); poly.forEach((q, i) => i ? c.lineTo(X(q[0]), Y(top + q[1])) : c.moveTo(X(q[0]), Y(top + q[1]))); c.closePath();
    c.fillStyle = pc.cor; c.fill(); c.fillStyle = /^CUBA/.test(pc.nome) ? patAco : patPedra[it.pedra === 'BRANCA' ? 1 : 0]; c.fill();
    c.strokeStyle = '#111827'; c.lineWidth = 1.2; c.stroke();
  });
}
// cartões "Frontal da bancada (corte do acabamento)", iguais ao CartaoBorda do suplemento: o corte da pedra modelada (rodabanca na parede, tampo, faixa da frente)
// reta = a faixa passa 10 mm acima do tampo e desce até completar a altura da borda; meia esquadria = tampo e borda se encontram a 45° (linha rosa tracejada)
function desenharCartoesBorda(it) {
  document.querySelectorAll('#vpForm canvas[data-cb]').forEach(cv => {
    const A = prep(cv), c = A.c, k0 = A.w / 166, i = cv.dataset.cb === 'RETA' ? 0 : 1, sel = it.bordaTipo === cv.dataset.cb, br = it.pedra === 'BRANCA'; c.save(); c.scale(k0, k0);
    const bh = Math.max(it.borda, it.esp), esp = it.esp, k = Math.min(1.25, 110 / Math.max(60, bh + 30)), xf = 166 - 26, yt = 50, ee = esp * k, hh = bh * k, xp = 14;
    const pat = c.createPattern(texPedra(br ? 'BRANCA' : 'ESCURA'), 'repeat'), cor = (PEDRAS[it.pedra] || PEDRAS.ESCURA).cor, lin = br ? '#6b7280' : '#9ca3af';
    const peca = (pts) => { c.beginPath(); pts.forEach((p, j) => j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = cor; c.fill(); c.fillStyle = pat; c.fill(); c.strokeStyle = lin; c.lineWidth = 1.4; c.stroke(); };
    const ret = (x, y, w, h) => peca([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
    ret(xp, yt - 30, ee, 30);   // rodabanca na parede
    if (i === 0) { ret(xp, yt, xf - xp, ee); const y0 = yt - 10 * k, y1 = yt + (bh - 10) * k; ret(xf - ee, y0, ee, y1 - y0); c.beginPath(); c.moveTo(xf - ee, yt); c.lineTo(xf - ee, yt + ee); c.strokeStyle = lin; c.lineWidth = 1.4; c.stroke(); }
    else { peca([[xp, yt], [xf, yt], [xf - ee, yt + ee], [xp, yt + ee]]); peca([[xf, yt], [xf, yt + hh], [xf - ee, yt + hh], [xf - ee, yt + ee]]); c.save(); c.setLineDash([4, 3]); c.strokeStyle = 'rgba(215,40,130,.86)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(xf, yt); c.lineTo(xf - ee, yt + ee); c.stroke(); c.restore(); }
    c.textAlign = 'left'; c.textBaseline = 'top'; c.font = '11px system-ui,sans-serif'; c.fillStyle = '#6b7280'; c.fillText('parede', 6, 6); c.fillText('frente', 166 - 48, 6); c.fillText(String(Math.round(it.borda * 10) / 10) + ' mm', 60, 174 - 44);
    c.font = '600 13px system-ui,sans-serif'; c.fillStyle = sel ? '#2563eb' : '#374151'; c.fillText(i === 0 ? 'Borda reta' : 'Meia esquadria', 10, 174 - 24);
    c.restore();
  });
}
function formBancada(it) {
  bancadaDef(it); const F = F_(), nm = (id, tit, val) => '<label class="l">' + tit + '<input data-f="' + id + '" type="number" inputmode="decimal" value="' + Math.round(val * 10) / 10 + '"></label>';
  let h = '<div class="vpF2"><div class="l" style="color:#374151;font-size:13px">A pedra é sempre de 20 mm.</div><label class="l">Nome<input data-f="nome" type="text" value="' + it.nome.replace(/"/g, '&quot;') + '"></label>';
  h += nm('w', 'Comprimento', it.w) + nm('p', 'Profundidade', it.p) + nm('x', 'Distância da esquerda', it.x) + nm('tampo', 'Altura do tampo', it.z + it.h) + nm('borda', 'Altura da borda (aparente)', it.borda) + nm('espelho', 'Altura do espelho (rodabanca)', it.espelho);
  h += '<label class="l">Pedra<select data-f="pedra">' + Object.keys(PEDRAS).map(k => '<option value="' + k + '"' + (it.pedra === k ? ' selected' : '') + '>' + PEDRAS[k].nome + '</option>').join('') + '</select></label>';
  h += '<h4 class="l" style="margin:8px 0 0">Frontal da bancada (corte do acabamento)</h4>';
  [['RETA', 'Borda reta'], ['ESQUADRIA', 'Meia esquadria']].forEach(o => { h += '<button type="button" class="vpCard' + (it.bordaTipo === o[0] ? ' on' : '') + '" data-bt="' + o[0] + '"><canvas data-cb="' + o[0] + '" style="position:static;width:100%;aspect-ratio:166/174;display:block;pointer-events:none;background:transparent"></canvas></button>'; });
  h += '<h4 class="l" style="margin:8px 0 0">Encaixe nos módulos inferiores</h4>' + nm('sobF', 'Sobra na frente', it.sobF) + nm('sobE', 'Sobra na esquerda', it.sobE) + nm('sobD', 'Sobra na direita', it.sobD);
  h += '<h4 class="l" style="margin:8px 0 0">Cuba</h4><label class="l">Tipo da cuba<select data-f="cuba">' + [['NENHUMA', 'Sem cuba'], ['EMBUTIDA', 'Embutida por baixo'], ['SOBREPOR', 'De sobrepor']].map(o => '<option value="' + o[0] + '"' + (it.cuba === o[0] ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select></label>';
  if (it.cuba !== 'NENHUMA') h += nm('cubaL', 'Largura da cuba', it.cubaL) + nm('cubaP', 'Profundidade da cuba', it.cubaP) + nm('cubaH', 'Altura (fundo) da cuba', it.cubaH) + nm('cubaX', 'Posição: distância da esquerda', it.cubaX) + nm('cubaY', 'Posição: distância da frente', it.cubaY)
    + '<button id="vpCubaC" type="button">Centralizar cuba</button><canvas id="vpCubaTopo" class="l" style="position:static;width:100%;height:150px;display:block"></canvas>';
  h += '<button id="vpEnc" type="button" class="pri">Encaixar nos inferiores</button><button id="vpDup" type="button">Duplicar</button><button id="vpDel" type="button" class="bad">Excluir</button></div>';
  return h;
}
function encaixarBancada(it) {
  const v = V_(), F = F_(), inf = v.itens.filter(i => i.tipo === 'INF'); if (!inf.length) { toast('Não há módulo inferior nesta parede'); return; }
  bancadaDef(it); const x0 = Math.min(...inf.map(i => i.x)) - it.sobE, x1 = Math.max(...inf.map(i => i.x + i.w)) + it.sobD;
  it.x = Math.max(0, x0); it.w = Math.min(F.L, x1) - it.x; it.p = Math.max(...inf.map(i => i.p)) + it.sobF; it.z = Math.max(...inf.map(i => i.z + i.h)); ajustarCuba(it);
}
function mudarBancada(it, f, e) {
  bancadaDef(it); const n = parseFloat(e.target.value);
  if (f === 'pedra') it.pedra = e.target.value;
  else if (f === 'cuba') { const nova = it.cuba === 'NENHUMA' && e.target.value !== 'NENHUMA'; it.cuba = e.target.value; if (nova) cubaNova(it); ajustarCuba(it); }
  else if (!isFinite(n)) return false;
  else if (f === 'w' && n >= 200) { if (it.tipo === 'BANCADA') larguraLivre(V_(), F_(), it, n); else it.w = n; ajustarCuba(it); } else if (f === 'p' && n >= 200) { it.p = n; ajustarCuba(it); } else if (f === 'x') it.x = n;
  else if (f === 'tampo' && n > it.h) it.z = n - it.h; else if (f === 'borda' && n >= 20) it.borda = n; else if (f === 'espelho' && n >= 0) it.espelho = n;
  else if (f === 'sobF' || f === 'sobE' || f === 'sobD') it[f] = Math.max(0, Math.min(300, n));
  else if (/^cuba[LPHXY]$/.test(f)) { it[f] = n; ajustarCuba(it); }
  else return false; return true;
}

// ============================================================ itens da vista (módulos, bancada, pontos)
const TIPOS = {
  INF: { nome: 'Armário Inferior', h: 700, p: 550, z: 0, w: 600, np: 2, cor: '#fdba74', brd: '#9a3412' },
  SUP: { nome: 'Armário Superior', h: 500, p: 350, z: 1500, w: 600, np: 2, cor: '#fed7aa', brd: '#c2410c' },
  ALTO: { nome: 'Armário Alto', h: 2000, p: 550, z: 0, w: 600, np: 2, cor: '#fb923c', brd: '#9a3412' },
  BANCADA: { nome: 'Bancada', h: 20, p: 600, z: 850, w: 1800, np: 0, cor: '#d6d3d1', brd: '#57534e' },
  PTO: { nome: 'Ponto', h: 60, p: 40, z: 1100, w: 60, np: 0, cor: '#eab308', brd: '#92400e' }
};
// ============================================================ pontos elétricos / hidráulicos (v1.56: iguais aos da Vista de parede do suplemento, VistaGeo.Pontos 2.157-2.162)
// código, rótulo, grupo (E elétrico / H hidráulico / G gás e outros), altura padrão do CENTRO (mm), cor, letra.
// No item: x / z = canto de baixo à esquerda da placa (como os outros itens), w / h = tamanho da placa; as cotas e o formulário usam o CENTRO, como no suplemento.
const PONTOS = [
  ['TOMADA_BAIXA', 'Tomada baixa', 'E', 300, '#c8cad0', 'T'], ['TOMADA_MEDIA', 'Tomada média (bancada)', 'E', 1100, '#c8cad0', 'T'], ['TOMADA_ALTA', 'Tomada alta', 'E', 2100, '#c8cad0', 'T'],
  ['TOMADA_220', 'Tomada 220 V', 'E', 600, '#aaacb4', '2'], ['TOMADA_DUPLA', 'Tomada dupla', 'E', 300, '#c8cad0', 'T'], ['TOMADA_TRIPLA', 'Tomada tripla', 'E', 300, '#c8cad0', 'T'],
  ['INTERRUPTOR', 'Interruptor simples', 'E', 1200, '#d6d8de', 'I'], ['INT_TOMADA', 'Interruptor simples + tomada', 'E', 1100, '#d6d8de', 'I'],
  ['INT_DUPLO_TOMADA', 'Interruptor duplo + tomada (2 fileiras)', 'E', 1100, '#d6d8de', 'I'], ['INT_TRIPLO', 'Interruptor triplo (2 fileiras)', 'E', 1200, '#d6d8de', 'I'],
  ['QUADRO_ELETRICO', 'Quadro elétrico', 'E', 1500, '#9698a0', 'QD'], ['PONTO_LUZ', 'Ponto de luz', 'E', 2400, '#e4e6ea', 'L'],
  ['AGUA_FRIA', 'Água fria', 'H', 550, '#2e7ede', 'F'], ['AGUA_QUENTE', 'Água quente', 'H', 550, '#de4034', 'Q'], ['ESGOTO', 'Esgoto', 'H', 500, '#805c3e', 'E'],
  ['GAS', 'Gás', 'G', 500, '#f0841e', 'G'], ['REDE_TV', 'Rede / TV', 'G', 1200, '#8656be', 'R'], ['AR_COND', 'Ar-condicionado', 'G', 2300, '#28a070', 'A']];
const ponto = (cod) => PONTOS.find(p => p[0] === cod) || PONTOS[0];
const pontoNome = (cod) => ponto(cod)[1], pontoGrupo = (cod) => ponto(cod)[2], pontoCor = (cod) => ponto(cod)[4], pontoLetra = (cod) => ponto(cod)[5];
// placa 4x2 (80 x 120) com 1 fileira de módulos ou 4x4 (132 x 124) com 2; T = tomada, K = tecla, B = cego (empilham de cima para baixo)
function layoutPonto(cod) {
  switch (cod) {
    case 'TOMADA_BAIXA': case 'TOMADA_MEDIA': case 'TOMADA_ALTA': case 'TOMADA_220': return ['T'];
    case 'TOMADA_DUPLA': return ['TT']; case 'TOMADA_TRIPLA': return ['TTT'];
    case 'INTERRUPTOR': return ['K']; case 'INT_TOMADA': return ['TBK'];
    case 'INT_DUPLO_TOMADA': return ['TKK', 'TKK']; case 'INT_TRIPLO': return ['KKK', 'KKK'];
    default: return null;
  }
}
const ehPlaca = (cod) => layoutPonto(cod) !== null || cod === 'QUADRO_ELETRICO';
function tamPonto(cod) {
  if (cod === 'QUADRO_ELETRICO') return [379, 355];
  const l = layoutPonto(cod); if (l) return l.length > 1 ? [132, 124] : [80, 120];
  return pontoGrupo(cod) === 'E' ? [80, 80] : [50, 50];
}
const profPonto = (cod) => cod === 'QUADRO_ELETRICO' ? 99 : layoutPonto(cod) ? 13.5 : (tamPonto(cod)[0] > 60 ? 12 : 30);
const temModulo = (cod, m) => (layoutPonto(cod) || []).some(x => x.indexOf(m) >= 0);
const teclasPonto = (cod) => (layoutPonto(cod) || []).reduce((n, x) => n + x.split('').filter(ch => ch === 'K').length, 0);
// peças do ponto: contorno (x, y em mm, origem no centro da placa), de z0 a z1 contados da parede para a sala (cópia da PecasPonto do suplemento)
function pecasPonto(cod) {
  const r = [], t = tamPonto(cod), R = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
  if (cod === 'QUADRO_ELETRICO') { r.push({ nome: 'CAIXA', cor: '#bec0c6', z0: 0, z1: 90, pol: R(-t[0] / 2, -t[1] / 2, t[0] / 2, t[1] / 2) }); r.push({ nome: 'TAMPA', cor: '#e2e4e8', z0: 90, z1: 99, pol: R(-t[0] / 2 + 14, -t[1] / 2 + 14, t[0] / 2 - 14, t[1] / 2 - 14) }); return r; }
  const l = layoutPonto(cod);
  if (!l) { const h = t[0] / 2; r.push({ nome: 'PONTO', cor: pontoCor(cod), z0: 0, z1: t[0] > 60 ? 12 : 30, pol: R(-h, -h, h, h) }); return r; }
  const RR = (x0, y0, x1, y1, rr) => { const q = []; [[x1 - rr, y1 - rr, 0], [x0 + rr, y1 - rr, 90], [x0 + rr, y0 + rr, 180], [x1 - rr, y0 + rr, 270]].forEach(c => { for (let k = 0; k <= 5; k++) { const an = (c[2] + k * 18) * Math.PI / 180; q.push([c[0] + rr * Math.cos(an), c[1] + rr * Math.sin(an)]); } }); return q; };
  const Circ = (cx, cy, rad, n) => { const q = []; for (let k = 0; k < n; k++) { const an = 2 * Math.PI * k / n; q.push([cx + rad * Math.cos(an), cy + rad * Math.sin(an)]); } return q; };
  r.push({ nome: 'PLACA', cor: '#f4f4f6', z0: 0, z1: 8, pol: RR(-t[0] / 2, -t[1] / 2, t[0] / 2, t[1] / 2, 7) });
  r.push({ nome: 'MOLDURA', cor: '#fafafc', z0: 8, z1: 10, pol: RR(-t[0] / 2 + 5, -t[1] / 2 + 5, t[0] / 2 - 5, t[1] / 2 - 5, 4) });
  const CW = 50, PASSO = 38, CH = 34;
  for (let i = 0; i < l.length; i++) for (let j = 0; j < l[i].length; j++) {
    const c = l[i][j]; if (c === 'B') continue;
    const xc = l.length === 1 ? 0 : (i === 0 ? -31 : 31), yc = ((l[i].length - 1) / 2 - j) * PASSO, x0 = xc - CW / 2 + 2, x1 = xc + CW / 2 - 2, y0 = yc - CH / 2, y1 = yc + CH / 2;
    if (c === 'K') { r.push({ nome: 'BASE TECLA', cor: '#ececf0', z0: 10, z1: 11, pol: RR(x0, y0, x1, y1, 3) }); r.push({ nome: 'TECLA', cor: '#e2e2e5', z0: 11, z1: 13.5, pol: RR(x0 + 3, y0 + 3, x1 - 3, y1 - 3, 3) }); }
    else {
      r.push({ nome: 'TOMADA', cor: '#ececee', z0: 10, z1: 11, pol: RR(x0, y0, x1, y1, 3) }); r.push({ nome: 'ABERTURA', cor: '#ceced4', z0: 11, z1: 11.8, pol: Circ(xc, yc, 14.5, 6) });
      [[xc - 6.5, yc + 4], [xc + 6.5, yc + 4], [xc, yc - 6]].forEach(f => r.push({ nome: 'FURO', cor: '#34343a', z0: 11.8, z1: 12.4, pol: Circ(f[0], f[1], 2.2, 10) }));
    }
  }
  return r;
}
// desenho de frente (vista frontal e prévias): placa com os módulos; ponto simples = quadrado (elétrico) ou círculo (hidráulico / gás) com a letra
function desenharPonto(c, cod, cx, cy, s, redondo) {
  if (ehPlaca(cod)) { pecasPonto(cod).forEach(pc => { c.beginPath(); pc.pol.forEach((q, i) => { const X = cx + q[0] * s, Y = cy - q[1] * s; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.closePath(); c.fillStyle = pc.cor; c.fill(); c.strokeStyle = pc.nome === 'PLACA' ? 'rgba(70,70,76,.59)' : 'rgba(70,70,76,.43)'; c.lineWidth = 1; c.stroke(); }); return; }
  const t = tamPonto(cod), w = Math.max(12, t[0] * s), h = Math.max(12, t[1] * s), el = pontoGrupo(cod) === 'E' && !redondo;
  c.beginPath(); if (el) c.rect(cx - w / 2, cy - h / 2, w, h); else c.ellipse(cx, cy, w / 2, h / 2, 0, 0, 7); c.fillStyle = pontoCor(cod); c.fill(); c.strokeStyle = '#3c2814'; c.lineWidth = 1.2; c.stroke();
  if (!redondo) { c.fillStyle = '#281e14'; c.font = '600 ' + Math.round(Math.max(9, Math.min(13, h * 0.5))) + 'px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(pontoLetra(cod), cx, cy + 0.5); }
}
// vista de cima: círculo encostado na parede; elétrico branco com a letra, hidráulico / gás na cor com a letra branca
function simboloPontoTopo(c, cod, cx, cy, d, sl) {
  const el = pontoGrupo(cod) === 'E'; c.beginPath(); c.arc(cx, cy, d / 2, 0, 7); c.fillStyle = el ? '#fff' : pontoCor(cod); c.fill(); c.lineWidth = sl ? 3 : 1.2; c.strokeStyle = sl ? '#2563eb' : '#28282e'; c.stroke();
  c.fillStyle = el ? '#28282e' : '#fff'; c.font = '600 ' + Math.round(Math.max(8, Math.min(12, d * 0.55))) + 'px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(pontoLetra(cod), cx, cy + 0.5);
}
function desenharPreviaPonto(cv, cod) {   // como a PreviaPonto do suplemento: desenho de frente + nome e tamanho
  if (!cv) return; const A = prep(cv), c = A.c, t = tamPonto(cod), s = Math.min((A.w - 40) / t[0], (A.h - 52) / t[1]), cx = A.w / 2, cy = (A.h - 24) / 2 + 4;
  desenharPonto(c, cod, cx, cy, s, !ehPlaca(cod));
  c.fillStyle = '#6b7280'; c.font = '12px system-ui,sans-serif'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(pontoNome(cod) + ' · ' + t[0] + ' x ' + t[1] + ' mm', 10, A.h - 9);
}
// ponto na frente de um pilar fica na face do pilar (como o Recuo do suplemento)
function recuoPonto(F, it, pv) { const cx = it.x + it.w / 2; let d = 0; G.obstVista(pv || pav(), F).forEach(o => { if (cx >= o[0] - 0.5 && cx <= o[1] + 0.5) d = Math.max(d, o[2]); }); return d; }
function ponto3D(lista, F, it, z0, rec) {   // peças como caixas (igual à cena do suplemento); ponto simples redondo
  const cx = it.x + it.w / 2, cz = z0 + it.z + it.h / 2;
  if (ehPlaca(it.sub)) { pecasPonto(it.sub).forEach(pc => { const xs = pc.pol.map(q => q[0]), ys = pc.pol.map(q => q[1]), x0 = cx + Math.min(...xs), x1 = cx + Math.max(...xs); addBox(lista, prisma([G.paraMundo(F, x0, rec + pc.z0), G.paraMundo(F, x1, rec + pc.z0), G.paraMundo(F, x1, rec + pc.z1), G.paraMundo(F, x0, rec + pc.z1)], cz + Math.min(...ys), cz + Math.max(...ys)), pc.cor, { max: 300 }); }); return; }
  const r = it.w / 2, pr = profPonto(it.sub), A = [], B = [];
  for (let k = 0; k < 12; k++) { const an = 2 * Math.PI * k / 12, x = cx + r * Math.cos(an), z = cz + r * Math.sin(an), a = G.paraMundo(F, x, rec), b = G.paraMundo(F, x, rec + pr); A.push([a[0], a[1], z]); B.push([b[0], b[1], z]); }
  addPrismaGen(lista, A, B, pontoCor(it.sub), null);
}
// nomes como no suplemento (2.162 #41): nome completo em maiúsculas com número por tipo na planta toda (TOMADA BAIXA 01, ÁGUA FRIA 02…)
function nomeNumerado(base) {
  base = base.toUpperCase(); let m = 0;
  S.pavs.forEach(pv => Object.keys(pv.vistas || {}).forEach(k => ((pv.vistas[k] || {}).itens || []).forEach(i => { const nm = (i.nome || '').toUpperCase(); if (nm.indexOf(base + ' ') !== 0) return; const resto = nm.slice(base.length + 1).trim(); if (/^\d+$/.test(resto)) m = Math.max(m, +resto); })));
  return base + ' ' + String(m + 1).padStart(2, '0');
}
function trocarPonto(it, cod) {   // troca o tipo sem sair do lugar (o centro fica)
  const cx = it.x + it.w / 2, cz = it.z + it.h / 2, t = tamPonto(cod); it.sub = cod; it.w = t[0]; it.h = t[1]; it.p = profPonto(cod); it.x = cx - it.w / 2; it.z = cz - it.h / 2; it.nome = nomeNumerado(pontoNome(cod));
}
// pontos feitos antes da v1.56 (60 x 60, 7 tipos): viram os do suplemento no MESMO lugar (o centro fica); nome padrão antigo ganha o nome numerado
const PONTO_ANTIGO = { TOMADA: 'TOMADA_BAIXA', TOMADA_BANCADA: 'TOMADA_MEDIA' }, NOMES_ANTIGOS = ['Tomada baixa', 'Tomada de bancada', 'Interruptor', 'Água fria', 'Água quente', 'Esgoto', 'Gás', 'Ponto'];
function migrarPontos(S) {
  if (!S || !S.pavs) return; const renomear = [];
  S.pavs.forEach(pv => Object.keys(pv.vistas || {}).forEach(key => ((pv.vistas[key] || {}).itens || []).forEach(it => {
    if (it.tipo !== 'PTO' || it.pv === 2) return;
    const cx = it.x + (it.w || 60) / 2, cz = it.z + (it.h || 60) / 2; it.sub = PONTO_ANTIGO[it.sub] || (PONTOS.some(p => p[0] === it.sub) ? it.sub : 'TOMADA_BAIXA');
    const t = tamPonto(it.sub); it.w = t[0]; it.h = t[1]; it.p = profPonto(it.sub); it.x = Math.round((cx - it.w / 2) * 10) / 10; it.z = Math.round((cz - it.h / 2) * 10) / 10; it.pv = 2;
    if (!it.nome || NOMES_ANTIGOS.indexOf(it.nome) >= 0) { it.nome = ''; renomear.push(it); }
  })));
  renomear.forEach(it => { it.nome = nomeNumerado(pontoNome(it.sub)); });
}
// janela de escolha (EscolherPonto do suplemento): por categoria em duas colunas, desenho embaixo; toque escolhe, dois toques (ou Adicionar) põe
function escolherPonto(el, atual, cb) {
  let cod = atual && PONTOS.some(p => p[0] === atual) ? atual : 'TOMADA_BAIXA', ultimo = 0;
  const fundo = document.createElement('div'); fundo.className = 'ptoFundo';
  fundo.innerHTML = '<div class="ptoDlg"><div class="ptoTit">Ponto elétrico / hidráulico</div><div class="ptoGrupos">' + [['E', 'ELÉTRICO'], ['H', 'HIDRÁULICO'], ['G', 'GÁS E OUTROS']].map(g => '<h4>' + g[1] + '</h4><div class="ptoGr">' + PONTOS.filter(p => p[2] === g[0]).map(p => '<button type="button" data-c="' + p[0] + '">' + p[1] + '</button>').join('') + '</div>').join('')
    + '</div><canvas id="ptoPrev" style="position:static;display:block;width:100%;height:170px;background:#f7f6f2;border:1px solid #e5e7eb;border-radius:8px"></canvas><div class="ptoPe"><button type="button" data-x="1">Cancelar</button><button type="button" data-ok="1" class="pri">Adicionar</button></div></div>';
  el.appendChild(fundo);
  const marcar = () => { fundo.querySelectorAll('[data-c]').forEach(b => b.classList.toggle('on', b.dataset.c === cod)); desenharPreviaPonto(fundo.querySelector('#ptoPrev'), cod); };
  fundo.addEventListener('click', (e) => {
    if (e.target === fundo || e.target.dataset.x) { fundo.remove(); return; }
    if (e.target.dataset.ok) { fundo.remove(); cb(cod); return; }
    const b = e.target.closest && e.target.closest('[data-c]'); if (!b) return;
    const agora = Date.now(); if (b.dataset.c === cod && agora - ultimo < 450) { fundo.remove(); cb(cod); return; } ultimo = agora; cod = b.dataset.c; marcar();
  });
  requestAnimationFrame(marcar); marcar();
}
// pontos na planta (EditorPlanta 2.157 #21 do suplemento): posição na face da parede (ou do pilar) e o que desenhar
function pontosPlanta(pv) {
  migrarPontos(S); const r = [];
  Object.keys(pv.vistas || {}).forEach(key => {
    const pr = key.split(':'), ch = pv.chains.find(c => c.id === +pr[0]), v = pv.vistas[key]; if (!ch || !v || +pr[1] >= G.nseg(ch) || G.len(G.segA(ch, +pr[1]), G.segB(ch, +pr[1])) < 1) return;
    const F = G.segFrame(ch, +pr[1], v.inv);
    (v.itens || []).forEach(it => {
      if (it.tipo !== 'PTO') return; const cod = it.sub, l = layoutPonto(cod);
      r.push({ cod: cod, p: G.paraMundo(F, it.x + it.w / 2, recuoPonto(F, it, pv)), n: [F.rx, F.ry], z: it.z + it.h / 2, tom: temModulo(cod, 'T') || cod.indexOf('TOMADA') === 0, key: temModulo(cod, 'K'), quadro: cod === 'QUADRO_ELETRICO',
        nt: l ? l.reduce((n, x) => n + x.split('').filter(c => c === 'T').length, 0) : 0, nk: teclasPonto(cod), letra: pontoLetra(cod), cor: pontoGrupo(cod) === 'E' ? null : pontoCor(cod), va: it.va, circ: it.circ });
    });
  });
  return r;
}
const ORDEM = ['ALTO', 'INF', 'BANCADA', 'SUP', 'PTO'];
const chD = (id) => pav().chains.find(c => c.id === id);
function vistaDe(id, seg) { const pv = pav(); pv.vistas = pv.vistas || {}; const k = id + ':' + seg; return pv.vistas[k] || (pv.vistas[k] = { itens: [], ref: 'face' }); }
function nomeItem(v, tipo, sub) {
  if (tipo === 'PTO') return nomeNumerado(pontoNome(sub));
  const n = v.itens.filter(i => i.tipo === tipo).length + 1; return TIPOS[tipo].nome + ' ' + (n < 10 ? '0' : '') + n;
}
const linhaDe = (it) => (it.tipo === 'SUP' ? 'SUP' : (it.tipo === 'INF' || it.tipo === 'ALTO') ? 'CHAO' : null);
function proximoX(v, tipo, w, L) {
  const ln = linhaDe({ tipo: tipo }); if (!ln) return Math.max(0, Math.min(L - w, tipo === 'PTO' ? L / 2 : 0));
  const row = v.itens.filter(i => linhaDe(i) === ln).sort((a, b) => a.x - b.x); let cur = 0;
  for (const i of row) { if (i.x - cur >= w - 0.5) return cur; cur = Math.max(cur, i.x + i.w); }
  return L - cur >= w - 0.5 ? cur : Math.max(0, L - w);   // sem vão livre: encosta no fim da parede
}

// ============================================================ prévia 3D (aba da planta)
const P3 = { cena: null, pavs: null, painel: false, modulos: true, numeros: true, pronto: false, selB: new Set(), alt: (+localStorage.getItem('p3Alt')) || 1000 };   // selB: paredes marcadas no painel ('pav|cadeia:trecho'); alt: altura para baixar
function montarPrevia(el) {
  el.innerHTML = '<div class="barra" id="p3Bar"><button id="p3B">Paredes baixas ▾</button><button data-v="padrao">Vista padrão</button><button data-v="frontal">Frontal</button><button data-v="superior">Superior</button><button data-v="direita">Direita</button><button data-v="iso">Isométrica</button><button id="p3Cores">Cores ▾</button><button id="p3Img">📷 Imagem</button>'   // Paredes baixas primeiro (pedido do usuário); v2.02: Cores e Imagem (para o cliente)
    + '<label class="ck"><input type="checkbox" id="p3M" checked> Módulos</label><label class="ck"><input type="checkbox" id="p3N" checked> Números</label><span id="p3Pavs" style="display:flex;gap:6px"></span>'
    + '<span class="dica">1 dedo ou botão esquerdo gira · 2 dedos (ou botão do meio/direito) movem e dão zoom · dois toques no vazio saem dos comandos · Vista padrão enquadra</span></div>'
    + '<div class="cvbox"><canvas id="p3C"></canvas><div id="p3CP" style="display:none;position:absolute;right:8px;top:8px;background:#fff;border:1px solid #d1d5db;border-radius:10px;padding:10px 12px;box-shadow:0 4px 14px #0003;z-index:7;min-width:250px"></div><div id="p3PB" style="display:none;position:absolute;left:8px;top:8px;max-height:calc(100% - 16px);overflow:auto;background:#fff;border:1px solid #d1d5db;border-radius:8px;padding:8px 10px;box-shadow:0 4px 14px #0003;z-index:6;min-width:260px"></div></div>'
    + '<div class="leg"><span><i style="background:#e5e7eb;border:1px solid #9ca3af"></i>Alvenaria</span><span><i style="background:#bfdbfe"></i>Divisória</span><span><i style="background:#d1d5db"></i>Laje / piso</span><span><i style="background:#fb923c"></i>Módulo</span><span><i style="background:#d6d3d1;border:1px solid #78716c"></i>Bancada</span></div>';
  P3.cena = new Cena(q('#p3C', el));
  P3.cena.aoTocar = (rt) => {   // botão P1, P2...: marca/desmarca a parede (como na lista) e ela fica selecionada na planta (o botão Vista de parede abre ela)
    if (!rt.sel) return; const k = rt.sel, i = k.indexOf('|'), pi = +k.slice(0, i), pr = k.slice(i + 1).split(':');
    if (P3.selB.has(k)) P3.selB.delete(k); else { P3.selB.add(k); if (pi === S.pav) sel = { kind: 'chain', id: +pr[0], seg: +pr[1] }; }
    montarCenaPrevia(false);
  };
  el.addEventListener('click', (e) => { const v = e.target.dataset && e.target.dataset.v; if (v) P3.cena.vista(v); });
  const ch = () => { P3.modulos = q('#p3M').checked; P3.numeros = q('#p3N').checked; montarCenaPrevia(false); };
  ['#p3M', '#p3N'].forEach(s => q(s, el).addEventListener('change', ch));
  q('#p3B', el).addEventListener('click', () => { P3.painel = !P3.painel; montarCenaPrevia(false); });
  q('#p3Cores', el).addEventListener('click', () => { const p = q('#p3CP', el); p.style.display = p.style.display === 'none' ? 'block' : 'none'; painelCores(p); });
  q('#p3CP', el).addEventListener('click', (e) => { const b = e.target.closest('[data-cor]'); if (!b) return; const k = b.dataset.cor; S.cores3d = S.cores3d || {};
    if (b.dataset.orig) { delete S.cores3d[k]; guardar(); painelCores(q('#p3CP', el)); montarCenaPrevia(false); return; }
    if (!window.CorPicker) return; const c0 = S.cores3d[k] || null;
    CorPicker.abrir({ titulo: { paredes: 'Cor das paredes no 3D', piso: 'Cor do piso no 3D', moveis: 'Cor dos móveis no 3D' }[k], cor: c0 || { paredes: '#E5E7EB', piso: '#D1D5DB', moveis: '#B08A5A' }[k], aoMudar: (hx) => { S.cores3d[k] = hx; montarCenaPrevia(false); }, aoAplicar: (hx) => { S.cores3d[k] = hx; guardar(); painelCores(q('#p3CP', el)); montarCenaPrevia(false); }, aoCancelar: () => { if (c0) S.cores3d[k] = c0; else delete S.cores3d[k]; montarCenaPrevia(false); } }); });
  q('#p3Img', el).addEventListener('click', () => imagem3D(q('#p3C', el)));
  const pb = q('#p3PB', el);
  const paredesDe = (pi) => { const pv = S.pavs[pi], l = []; pv.chains.forEach(ch => { for (let k = 0; k < G.nseg(ch); k++) if (G.len(G.segA(ch, k), G.segB(ch, k)) > 1) l.push(ch.id + ':' + k); }); return l; };
  const visiveis = () => S.pavs.map((p, i) => i).filter(i => P3.pavs[i]);
  const altura = (pi, k, h) => { const pv = S.pavs[pi]; if (!pv) return; pv.baixas = pv.baixas || {}; if (h) pv.baixas[k] = h; else delete pv.baixas[k]; };
  pb.addEventListener('change', (e) => {
    const t = e.target;
    if (t.id === 'p3Alt') { P3.alt = +t.value; localStorage.setItem('p3Alt', P3.alt); return; }
    if (t.dataset.sel) { if (t.checked) P3.selB.add(t.dataset.sel); else P3.selB.delete(t.dataset.sel); montarCenaPrevia(false); return; }
    if (t.dataset.marcar) { visiveis().forEach(pi => paredesDe(pi).forEach(k => { if (t.checked) P3.selB.add(pi + '|' + k); else P3.selB.delete(pi + '|' + k); })); montarCenaPrevia(false); return; }
    if (t.dataset.k) { altura(+t.dataset.pv, t.dataset.k, +t.value); guardar(); montarCenaPrevia(false); }
  });
  pb.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-acao]'); if (!b) return; const ac = b.dataset.acao;
    if (ac === 'baixarTodas' || ac === 'levantarTodas') visiveis().forEach(pi => paredesDe(pi).forEach(k => altura(pi, k, ac === 'baixarTodas' ? P3.alt : 0)));
    else { if (!P3.selB.size) { toast('Marque as paredes na lista primeiro'); return; } P3.selB.forEach(s => { const i = s.indexOf('|'); altura(+s.slice(0, i), s.slice(i + 1), ac === 'baixarSel' ? P3.alt : 0); }); }
    guardar(); montarCenaPrevia(false);
  });
  q('#p3Pavs', el).addEventListener('change', (e) => { if (e.target.dataset.p !== undefined) { const k = +e.target.dataset.p; P3.pavs[k] = e.target.checked; montarCenaPrevia(false); } });
}
const ALT_OPC = (v) => '<option value="0"' + (!v || v === -1 ? ' selected' : '') + '>' + (v === -1 ? 'Escolher…' : 'Normal') + '</option>' + Array.from({ length: 24 }, (_, i) => (i + 1) * 100).map(h => '<option value="' + h + '"' + (v === h ? ' selected' : '') + '>' + (h / 1000).toFixed(2).replace('.', ',') + ' m</option>').join('');
function montarPainelBaixas() {
  const d = q('#p3PB'), b = q('#p3B'); d.style.display = P3.painel ? 'block' : 'none'; b.classList.toggle('on', P3.painel); if (!P3.painel) return;
  const lin = 'display:flex;gap:8px;align-items:center;margin:4px 0', bt = 'flex:1;height:38px;padding:0 8px';
  const alts = Array.from({ length: 24 }, (_, i) => (i + 1) * 100).map(a => '<option value="' + a + '"' + (a === P3.alt ? ' selected' : '') + '>' + (a / 1000).toFixed(2).replace('.', ',') + ' m</option>').join('');
  let h = '<div style="font-weight:600;margin-bottom:6px">Altura das paredes</div>'
    + '<div style="' + lin + '"><span style="flex:1">Altura para baixar</span><select id="p3Alt" style="height:36px">' + alts + '</select></div>'
    + '<div style="' + lin + '"><button type="button" data-acao="baixarTodas" style="' + bt + '">Baixar todas</button><button type="button" data-acao="levantarTodas" style="' + bt + '">Levantar todas</button></div>'
    + '<div style="' + lin + '"><button type="button" data-acao="baixarSel" class="pri" style="' + bt + '">Baixar marcadas</button><button type="button" data-acao="levantarSel" style="' + bt + '">Levantar marcadas</button></div>';
  let n = 0, tot = 0, mar = 0; const linhas = [];
  S.pavs.forEach((pv, pi) => {
    if (!P3.pavs[pi]) return; if (S.pavs.length > 1) linhas.push('<div style="font-weight:600;margin-top:6px">' + pv.nome + '</div>');
    pv.chains.forEach(ch => { for (let k = 0; k < G.nseg(ch); k++) { const L = G.len(G.segA(ch, k), G.segB(ch, k)); if (L <= 1) continue; n++; tot++;
      const key = ch.id + ':' + k, sk = pi + '|' + key, ok = P3.selB.has(sk); if (ok) mar++;
      linhas.push('<div style="' + lin + (ok ? ';background:#fef3c7;border-radius:6px' : '') + '"><label style="flex:1;display:flex;gap:8px;align-items:center;min-height:36px;cursor:pointer"><input type="checkbox" data-sel="' + sk + '"' + (ok ? ' checked' : '') + ' style="width:22px;height:22px">P' + n + ' · ' + (L / 1000).toFixed(2).replace('.', ',') + ' m</label><select data-pv="' + pi + '" data-k="' + key + '" style="height:36px">' + ALT_OPC((pv.baixas && pv.baixas[key]) || 0) + '</select></div>'); } });
  });
  h += '<label style="' + lin + ';border-top:1px solid #e5e7eb;padding-top:6px;cursor:pointer"><input type="checkbox" data-marcar="1"' + (tot && mar === tot ? ' checked' : '') + ' style="width:22px;height:22px"><span style="flex:1">Marcar todas</span><span style="color:#6b7280;font-size:13px">' + mar + ' marcada(s)</span></label>' + linhas.join('');
  d.innerHTML = h;
}
// v2.02: painel Cores da Prévia 3D (paredes, piso, móveis: cor escolhida ou original) e imagem do 3D para mandar ao cliente (WhatsApp pelo Compartilhar)
function painelCores(p) {
  const c = S.cores3d || {}, lin = (k, nome) => '<div style="display:flex;align-items:center;gap:8px;margin:6px 0"><b style="flex:1;font-size:14px">' + nome + '</b><button data-cor="' + k + '" style="display:flex;align-items:center;gap:6px"><i style="width:20px;height:20px;border-radius:5px;box-shadow:0 0 0 1px #9ca3af;background:' + (c[k] || 'repeating-linear-gradient(45deg,#e5e7eb 0 4px,#fff 4px 8px)') + '"></i>' + (c[k] || 'Original') + '</button>' + (c[k] ? '<button data-cor="' + k + '" data-orig="1">Original</button>' : '') + '</div>';
  p.innerHTML = '<div style="font-weight:700;margin-bottom:4px">Cores do 3D</div>' + lin('paredes', 'Paredes') + lin('piso', 'Piso') + lin('moveis', 'Móveis') + '<small style="color:#6b7280">Ficam guardadas no projeto. Original = cores e texturas que vieram do SolidWorks.</small>';
}
function imagem3D(cv) {
  if (!cv || !cv.width) { toast('Abra a Prévia 3D primeiro'); return; }
  cv.toBlob((b) => { if (!b) { toast('Não deu para gerar a imagem'); return; } const nome = (S.nome || 'projeto').trim().replace(/[^\p{L}\p{N}\- ]+/gu, '_') + ' - 3D.png'; if (typeof entregarArquivo === 'function') entregarArquivo(b, nome, 'image/png', 'imagem'); }, 'image/png');
}
function montarCenaPrevia(enquadrar) {
  if (!P3.pavs || P3.pavs.length !== S.pavs.length) P3.pavs = S.pavs.map(() => true);
  q('#p3Pavs').innerHTML = S.pavs.length > 1 ? S.pavs.map((p, i) => '<label class="ck"><input type="checkbox" data-p="' + i + '"' + (P3.pavs[i] ? ' checked' : '') + '> ' + p.nome + '</label>').join('') : '';
  montarPainelBaixas();
  const sc = construirPlanta({ pavs: S.pavs.map((p, i) => i).filter(i => P3.pavs[i]), rotParedes: P3.painel, modulos: P3.modulos, numeros: P3.numeros, sel: P3.painel ? P3.selB : null });
  P3.cena.set(sc.lista, sc.rots, sc.malhas); if (enquadrar) P3.cena.vista('padrao'); else P3.cena.pedir();
}

// ============================================================ cortes da planta (longitudinal A-A / transversal B-B)
const CT = { eixo: 'L', pl: null, cv: null, cotas: [], div: Math.max(15, Math.min(85, +localStorage.getItem('ctDiv') || 42)) };   // div = % da tela para a planta
function bboxPv(pv) {
  const xs = [], ys = [];
  pv.chains.forEach(ch => G.chainPolys(ch).forEach(pg => pg.pts.forEach(p => { xs.push(p[0]); ys.push(p[1]); })));
  pv.pilares.forEach(p => G.pilarPoly(p).forEach(q => { xs.push(q[0]); ys.push(q[1]); }));
  return xs.length ? { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) } : null;
}
function posCorte(pv, eixo) {
  const k = eixo === 'L' ? 'cL' : 'cT'; if (typeof pv[k] === 'number') return pv[k];
  const b = bboxPv(pv); if (!b) return 0; return eixo === 'L' ? Math.round((b.y0 + b.y1) / 2 / 10) * 10 : Math.round((b.x0 + b.x1) / 2 / 10) * 10;
}
const uvDe = (eixo) => eixo === 'L' ? (p) => [p[0], p[1]] : (p) => [-p[1], p[0]];
function interv(pg, c, UV) {
  const ps = pg.map(UV), us = [];
  for (let i = 0; i < ps.length; i++) { const a = ps[i], b = ps[(i + 1) % ps.length]; if ((a[1] <= c && b[1] > c) || (b[1] <= c && a[1] > c)) us.push(a[0] + (c - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
  return us.length >= 2 ? [Math.min(...us), Math.max(...us)] : null;
}
function atras(pg, c, UV) { const ps = pg.map(UV); if (ps.every(p => p[1] > c)) { const us = ps.map(p => p[0]); return [Math.min(...us), Math.max(...us)]; } return null; }
// fatia de um prisma convexo (contorno A embaixo, B em cima, pontos [x,y,z]) pelo plano vertical v = c: devolve o polígono [u,z] do corte
function cortarPrisma(A, B, c, UV) {
  const n = A.length, P = A.concat(B), pts = [];
  for (let i = 0; i < n; i++) [[i, (i + 1) % n], [n + i, n + (i + 1) % n], [i, n + i]].forEach(e => {
    const a = P[e[0]], b = P[e[1]], ua = UV(a), ub = UV(b);
    if ((ua[1] <= c && ub[1] > c) || (ub[1] <= c && ua[1] > c)) { const t = (c - ua[1]) / (ub[1] - ua[1]); pts.push([ua[0] + t * (ub[0] - ua[0]), a[2] + t * (b[2] - a[2])]); }
  });
  if (pts.length < 3) return null;
  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cz = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  return pts.sort((p, q) => Math.atan2(p[1] - cz, p[0] - cx) - Math.atan2(q[1] - cz, q[0] - cx));
}
// contorno convexo de pontos [u,z] (vista de uma peça que fica atrás do plano do corte)
function casco(pts) {
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), x = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], hi = [];
  p.forEach(q => { while (lo.length >= 2 && x(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); });
  for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (hi.length >= 2 && x(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop(); hi.push(q); }
  return lo.slice(0, -1).concat(hi.slice(0, -1));
}
function fatias(pv, eixo, c) {
  const UV = uvDe(eixo), pe = S.pe, ph = Math.min(PH(), pe), R = { cut: [], atras: [], vaosAtras: [], vaosCorte: [], pontosAtras: [], pontosCorte: [], mods: [], modsAtras: [], pedra: [], pedraAtras: [], cotasB: [], cotasAlt: [] };
  pv.chains.forEach(ch => G.chainPolys(ch).forEach(pg => {
    const iv = interv(pg.pts, c, UV), cor = ch.tipo === 'DIVISORIA' ? 'div' : 'alv';
    if (!iv) {
      const at = atras(pg.pts, c, UV); if (!at) return; R.atras.push({ u0: at[0], u1: at[1], z0: 0, z1: pe });
      const a = G.segA(ch, pg.k), b = G.segB(ch, pg.k), dv = UV([b[0] - a[0], b[1] - a[1]]), dl = Math.hypot(dv[0], dv[1]) || 1;
      if (Math.abs(dv[1]) / dl < 0.7) pv.portas.filter(po => po.chain === ch.id && po.seg === pg.k).forEach(po => {   // vão na parede do fundo (de frente para quem olha o corte)
        const pp = G.portaPoly(ch, po), ab = pp && G.abertura(po, pe, ph), au = pp && atras(pp, c, UV); if (au && au[1] - au[0] > 20) R.vaosAtras.push({ u0: au[0], u1: au[1], z0: ab.zi, z1: ab.zf, jan: ab.janela, larg: po.larg });
      });
      return;
    }
    let pedacos = [[iv[0], iv[1]]]; const aberts = [];
    pv.portas.filter(po => po.chain === ch.id && po.seg === pg.k).forEach(po => {
      const dv = interv(G.portaPoly(ch, po), c, UV); if (!dv) return; aberts.push({ u0: dv[0], u1: dv[1], ab: G.abertura(po, pe, ph), po: po });
      const novo = []; pedacos.forEach(p => { if (dv[1] <= p[0] || dv[0] >= p[1]) novo.push(p); else { if (dv[0] > p[0]) novo.push([p[0], dv[0]]); if (dv[1] < p[1]) novo.push([dv[1], p[1]]); } }); pedacos = novo;
    });
    pedacos.forEach(p => R.cut.push({ u0: p[0], u1: p[1], z0: 0, z1: pe, k: cor }));
    aberts.forEach(a => { const u0 = Math.max(a.u0, iv[0]), u1 = Math.min(a.u1, iv[1]); if (u1 > u0) R.vaosCorte.push({ u0: u0, u1: u1, ab: a.ab, po: a.po }); if (a.ab.zi > 0) R.cut.push({ u0: u0, u1: u1, z0: 0, z1: a.ab.zi, k: cor }); if (a.ab.zf < pe) R.cut.push({ u0: u0, u1: u1, z0: a.ab.zf, z1: pe, k: cor }); });
  }));
  pv.pilares.forEach(p => { const pg = G.pilarPoly(p), iv = interv(pg, c, UV); if (iv) R.cut.push({ u0: iv[0], u1: iv[1], z0: 0, z1: pe, k: 'pil' }); else { const at = atras(pg, c, UV); if (at) R.atras.push({ u0: at[0], u1: at[1], z0: 0, z1: pe }); } });
  Object.keys(pv.vistas || {}).forEach(key => {
    const pr = key.split(':'), ch = pv.chains.find(x => x.id === +pr[0]); if (!ch || +pr[1] >= G.nseg(ch) || G.len(G.segA(ch, +pr[1]), G.segB(ch, +pr[1])) < 1) return;
    const F = G.segFrame(ch, +pr[1], (pv.vistas[key] || {}).inv);
    (pv.vistas[key].itens || []).forEach(it => {
      if (it.tipo === 'PTO') {   // v1.59: pontos no corte. Cortado pela linha = perfil da placa; na parede do fundo virada para quem olha = desenho de frente
        const rec = recuoPonto(F, it, pv), pr = profPonto(it.sub), pc = [G.paraMundo(F, it.x, rec), G.paraMundo(F, it.x + it.w, rec), G.paraMundo(F, it.x + it.w, rec + pr), G.paraMundo(F, it.x, rec + pr)], ivp = interv(pc, c, UV);
        if (ivp) { R.pontosCorte.push({ u0: ivp[0], u1: ivp[1], z0: it.z, z1: it.z + it.h, cod: it.sub }); return; }
        const rv = UV([F.rx, F.ry]), cen = UV(G.paraMundo(F, it.x + it.w / 2, rec));
        if (rv[1] < -0.3 && cen[1] > c) R.pontosAtras.push({ u: cen[0], z: it.z + it.h / 2, cod: it.sub, dist: cen[1] });
        return;
      }
      const pg = G.itemPoly(F, it), iv = interv(pg, c, UV);
      if (it.tipo === 'BANCADA') {   // pedra peça por peça: cortada = seção com hachura; atrás do plano = vista (contorno real); na frente do plano = não aparece
        const lv = ladosLivres(pv.vistas[key], F, it), top = it.z + it.h, W = (x, y, z) => { const m = G.paraMundo(F, it.x + x, -y); return [m[0], m[1], top + z]; };
        let corta = false, ve = false;
        pecasBancada(it, lv[0], lv[1], G.obstVista(pv, F)).forEach(pc => {
          let A, B;
          if (pc.perfil) { const f = (a) => pc.perfil.map(q => pc.eixo === 'X' ? W(a, q[0], q[1]) : W(q[0], a, q[1])); A = f(pc.a0); B = f(pc.a1); }
          else { const ring = (z) => [[pc.x0, pc.y0], [pc.x1, pc.y0], [pc.x1, pc.y1], [pc.x0, pc.y1]].map(q => W(q[0], q[1], z)); A = ring(pc.z0); B = ring(pc.z1); }
          const P = A.concat(B), vs = P.map(p => UV(p)[1]), vmin = Math.min(...vs), vmax = Math.max(...vs), base = { cor: pc.cor, aco: pc.cor === ACO, br: it.pedra === 'BRANCA' };
          if (vmin > c) { R.pedraAtras.push(Object.assign({ poly: casco(P.map(p => [UV(p)[0], p[2]])), dist: vmin }, base)); ve = true; }
          else if (vmax > c) { const poly = cortarPrisma(A, B, c, UV); if (poly) { R.pedra.push(Object.assign({ poly: poly }, base)); corta = true; } }
        });
        // cotas da bancada no corte: largura geral quando ela aparece de frente; profundidade quando o corte a atravessa
        const gv = UV([F.gx, F.gy]), rv = UV([F.rx, F.ry]), zt = top + (it.espelho || 0), ref = (f) => { antes(); f(); ajustarCuba(it); guardar(); desenharCortes(); };   // antes() guarda o estado para o Desfazer ANTES de mudar
        if ((corta || ve) && Math.abs(gv[1]) < 0.02) { const u0 = UV(G.paraMundo(F, it.x, 0))[0], u1 = UV(G.paraMundo(F, it.x + it.w, 0))[0]; R.cotasB.push({ u0: Math.min(u0, u1), u1: Math.max(u0, u1), z: zt, val: it.w, tit: 'Largura geral da bancada (mm)', cb: (n) => { if (n >= 100) ref(() => larguraLivre(pv.vistas[key], F, it, n)); } }); }
        if (corta || ve) { const us = [[0, 0], [it.w, 0], [0, it.p], [it.w, it.p]].map(q => UV(G.paraMundo(F, it.x + q[0], q[1]))[0]); R.cotasAlt.push({ u: Math.min(...us), val: top, tit: 'Altura do tampo de pedra: do piso ao topo (mm)', cb: (n) => { if (n > it.h && n + (it.espelho || 0) <= S.pe) ref(() => { it.z = n - it.h; }); } }); }
        if (corta && Math.abs(rv[1]) < 0.02) { const xm = it.x + it.w / 2, u0 = UV(G.paraMundo(F, xm, 0))[0], u1 = UV(G.paraMundo(F, xm, it.p))[0]; R.cotasB.push({ u0: Math.min(u0, u1), u1: Math.max(u0, u1), z: zt, val: it.p, tit: 'Profundidade da bancada (mm)', cb: (n) => { if (n >= 100) ref(() => { it.p = n; }); } }); }
      } else if (iv) R.mods.push({ u0: iv[0], u1: iv[1], z0: it.z, z1: it.z + it.h, t: it.tipo }); else { const at = atras(pg, c, UV); if (at) R.modsAtras.push({ u0: at[0], u1: at[1], z0: it.z, z1: it.z + it.h, t: it.tipo }); }
    });
  });
  return R;
}
function montarCortes(el) {
  el.innerHTML = '<div class="barra"><b>Corte:</b><button data-e="L" class="on">Longitudinal</button><button data-e="T">Transversal</button><span class="dica" id="ctDica"></span></div>'
    + '<div class="cols" id="ctCols"><div class="col cvbox" id="ctColP" style="flex:0 0 ' + CT.div + '%"><canvas id="ctP"></canvas></div><div class="divisor" id="ctDiv" title="Arraste para mudar o tamanho da planta e do corte"><span></span></div><div class="col cvbox" style="flex:1"><canvas id="ctC"></canvas></div></div>';
  // v1.54: divisão entre a planta e o corte arrastável (de lado; em pé, quando ficam um em cima do outro, para cima/baixo); os desenhos se ajustam ao novo tamanho
  { const dv = q('#ctDiv', el), colP = q('#ctColP', el), cols = q('#ctCols', el); let arrD = false, pend = false;
    dv.addEventListener('pointerdown', (e) => { arrD = true; dv.classList.add('on'); try { dv.setPointerCapture(e.pointerId); } catch (_) {} e.preventDefault(); });
    dv.addEventListener('pointermove', (e) => {
      if (!arrD) return; const r = cols.getBoundingClientRect(), emPe = getComputedStyle(cols).flexDirection === 'column', f = emPe ? (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width;
      CT.div = Math.round(Math.max(15, Math.min(85, f * 100)) * 10) / 10; colP.style.flex = '0 0 ' + CT.div + '%';
      if (!pend) { pend = true; requestAnimationFrame(() => { pend = false; desenharCortes(); }); }
    });
    const fimD = () => { if (!arrD) return; arrD = false; dv.classList.remove('on'); try { localStorage.setItem('ctDiv', String(CT.div)); } catch (_) {} desenharCortes(); };
    dv.addEventListener('pointerup', fimD); dv.addEventListener('pointercancel', fimD); }
  const ativar = (x) => { CT.eixo = x; el.querySelectorAll('[data-e]').forEach(b => b.classList.toggle('on', b.dataset.e === x)); desenharCortes(); };
  el.addEventListener('click', (e) => { const x = e.target.dataset && e.target.dataset.e; if (x) ativar(x); });
  const cp = q('#ctP', el); let arr = false;
  const mover = (e) => { const g = CT.g; if (!g) return; const pv = pav(), r = cp.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; antesCorte(); if (CT.eixo === 'L') pv.cL = r10((g.oy - y) / g.s); else pv.cT = r10((x - g.ox) / g.s); desenharCortes(); };
  let mudouC = false; const antesCorte = () => { if (!mudouC) { antes(); mudouC = true; } };
  // v1.72: dois toques no vazio saem dos comandos. Na planta pequena todo toque muda a linha de lugar: no 2º toque a linha volta para onde estava antes do 1º
  const dpP = window.criarDuplo ? criarDuplo() : null, dpC = window.criarDuplo ? criarDuplo() : null; let tP = null, tC = null;
  cp.addEventListener('pointerdown', (e) => {
    arr = true; mudouC = false; try { cp.setPointerCapture(e.pointerId); } catch (_) {}
    const r = cp.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, mk = (CT.marcas || []).find(m => Math.hypot(m.x - x, m.y - y) <= 24), pv = pav();
    tP = { x: e.clientX, y: e.clientY, mk: !!mk, cL: pv.cL, cT: pv.cT, n: undo.length, mov: false };
    if (mk) { if (mk.e !== CT.eixo) ativar(mk.e); return; }   // v1.52: toque no círculo A/B ativa aquele corte (sem mudar a linha de lugar); arrastar a partir dele move a linha
    mover(e);
  });
  cp.addEventListener('pointermove', (e) => { if (!arr) return; if (tP && Math.hypot(e.clientX - tP.x, e.clientY - tP.y) >= 6) tP.mov = true; mover(e); });
  cp.addEventListener('pointerup', (e) => {
    arr = false; guardar(); const t = tP; tP = null; if (!t || !dpP) return;
    if (t.mov) { dpP(0, 0, false); return; }
    const u = dpP(e.clientX, e.clientY, !t.mk, e.pointerType === 'pen', { cL: t.cL, cT: t.cT, n: t.n }); if (!u) return;
    const pv = pav(); ['cL', 'cT'].forEach(k => { if (typeof u[k] === 'number') pv[k] = u[k]; else delete pv[k]; }); while (undo.length > u.n) undo.pop();
    guardar(); desenharCortes(); sairComandos();
  });
  cp.addEventListener('pointercancel', () => { arr = false; tP = null; });
  const cc = q('#ctC', el);
  cc.addEventListener('pointerdown', (e) => { tC = { x: e.clientX, y: e.clientY }; });
  cc.addEventListener('pointerup', (e) => {
    const t = tC; tC = null; if (t && Math.hypot(e.clientX - t.x, e.clientY - t.y) >= 6) { if (dpC) dpC(0, 0, false); return; }
    const tocou = tocarCotas(CT.cotas, e, cc); if (dpC && dpC(e.clientX, e.clientY, !tocou, e.pointerType === 'pen') && !tocou) sairComandos();
  });
}
function desenharCortes() {
  if (!q('#ctP')) return;
  const pv = pav(), b = bboxPv(pv), eixo = CT.eixo;
  // ---- planta pequena com a linha do corte
  const A = prep(q('#ctP')), c = A.c;
  q('#ctDica').textContent = (eixo === 'L' ? 'Toque ou arraste na planta: a linha A–A muda de lugar (olhando para cima).' : 'Toque ou arraste na planta: a linha B–B muda de lugar (olhando para a direita).') + ' Toque no círculo ' + (eixo === 'L' ? 'B' : 'A') + ' para trocar de corte. Toque numa medida do corte para mudar.';
  if (b) {
    const m = 46, s = Math.min((A.w - 2 * m) / Math.max(b.x1 - b.x0, 500), (A.h - 2 * m) / Math.max(b.y1 - b.y0, 500)), ox = (A.w - (b.x1 - b.x0) * s) / 2 - b.x0 * s, oy = (A.h + (b.y1 - b.y0) * s) / 2 + b.y0 * s;
    CT.g = { s: s, ox: ox, oy: oy }; const W = (p) => [p[0] * s + ox, oy - p[1] * s];
    // v1.80: o MESMO desenho da tela Planta (paredes, portas com folha e arco, janelas, pilares, pedra recortada no pilar com a cuba), sem cotas,
    // textos, pontos nem seleção (pedido); por cima só as linhas dos cortes
    if (s > 0) plantaLimpa(c, { s: s, ox: ox, oy: oy }, pv);   // canvas ainda sem tamanho (tela escondida): escala negativa, não desenha
    const lin = (e, cor, trac) => {
      const pos = posCorte(pv, e), nome = e === 'L' ? 'A' : 'B';
      // v1.56: as duas linhas passam só um pouco da planta (34 px), as duas iguais, e acompanham o tamanho do desenho
      if (e === 'L') { const y = oy - pos * s, xa = Math.max(22, b.x0 * s + ox - 34), xb = Math.min(A.w - 22, b.x1 * s + ox + 34); linha(c, xa - 8, y, xb + 8, y, cor, 1.6, trac); marc(c, xa, y, nome, cor, 'cima'); marc(c, xb, y, nome, cor, 'cima'); CT.marcas.push({ x: xa, y: y, e: e }, { x: xb, y: y, e: e }); }
      else { const x = pos * s + ox, ya = Math.max(22, oy - b.y1 * s - 34), yb = Math.min(A.h - 22, oy - b.y0 * s + 34); linha(c, x, ya - 8, x, yb + 8, cor, 1.6, trac); marc(c, x, ya, nome, cor, 'dir'); marc(c, x, yb, nome, cor, 'dir'); CT.marcas.push({ x: x, y: ya, e: e }, { x: x, y: yb, e: e }); }
    };
    CT.marcas = []; lin(eixo === 'L' ? 'T' : 'L', '#9ca3af', [6, 5]); lin(eixo, '#dc2626', [6, 4]);
  } else { c.fillStyle = '#6b7280'; c.font = '14px system-ui'; c.textAlign = 'center'; c.fillText('Desenhe a planta primeiro.', A.w / 2, A.h / 2); }
  // ---- o corte
  const B = prep(q('#ctC')), d = B.c; CT.cotas = [];
  const faixas = S.pavs.map((p, i) => ({ pv: p, i: i, z0: pavZ(i), c: posCorte(p, eixo) }));
  const fs = faixas.map(f => Object.assign(f, { r: fatias(f.pv, eixo, f.c) }));
  const UV = uvDe(eixo), us = [];
  S.pavs.forEach(p => { const bb = bboxPv(p); if (bb) [[bb.x0, bb.y0], [bb.x1, bb.y0], [bb.x0, bb.y1], [bb.x1, bb.y1]].forEach(t => us.push(UV(t)[0])); });
  if (!us.length) return;
  const umin = Math.min(...us), umax = Math.max(...us), zMax = pavZ(S.pavs.length - 1) + S.pe, zMin = -LAJE();
  const vaoDir = fs.some(f => f.r.vaosCorte.some(a => (a.u0 + a.u1) / 2 > (umin + umax) / 2));   // v1.78: cota de vão à direita empurra PÉ-DIREITO/TOTAL uma faixa para fora
  const ml = 120, mr = 140 + (vaoDir ? 56 : 0), mt = 54, mb = 84, s = Math.min((B.w - ml - mr) / (umax - umin), (B.h - mt - mb) / (zMax - zMin)), x0 = ml + (B.w - ml - mr - (umax - umin) * s) / 2, yB = mt + (B.h - mt - mb + (zMax - zMin) * s) / 2 - LAJE() * s;
  const X = (u) => x0 + (u - umin) * s, Y = (z) => yB - z * s;
  const pat = hachura(d, '#9a3412'), patPiso = hachura(d, '#374151'), patPE = hachura(d, PEDRAS.ESCURA.hach), patPB = hachura(d, PEDRAS.BRANCA.hach);
  d.font = '600 16px system-ui,sans-serif'; d.fillStyle = '#111827'; d.textAlign = 'left'; d.textBaseline = 'middle';
  d.fillText('Corte ' + (eixo === 'L' ? 'longitudinal (A–A)' : 'transversal (B–B)') + '  ·  altura total ' + (zMax + LAJE()) + ' mm', 14, 24);
  fs.forEach(f => {
    const z0 = f.z0, r = f.r;
    // piso (laje)
    d.fillStyle = patPiso; d.fillRect(X(umin), Y(z0), (umax - umin) * s, LAJE() * s); d.strokeStyle = '#374151'; d.lineWidth = 1; d.strokeRect(X(umin), Y(z0), (umax - umin) * s, LAJE() * s);
    // o que fica atrás do plano
    r.atras.forEach(a => { d.fillStyle = '#eef0f3'; d.fillRect(X(a.u0), Y(z0 + a.z1), (a.u1 - a.u0) * s, (a.z1 - a.z0) * s); d.strokeStyle = '#cbd5e1'; d.strokeRect(X(a.u0), Y(z0 + a.z1), (a.u1 - a.u0) * s, (a.z1 - a.z0) * s); });
    r.vaosAtras.forEach(a => {   // porta / janela na parede do fundo: como na vista frontal da parede
      const cor = a.jan ? '#0891b2' : '#2563eb', x = X(a.u0), y = Y(z0 + a.z1), w = (a.u1 - a.u0) * s, h = (a.z1 - a.z0) * s;
      d.fillStyle = a.jan ? 'rgba(8,145,178,.12)' : 'rgba(37,99,235,.08)'; d.fillRect(x, y, w, h); d.save(); d.setLineDash([6, 4]); d.strokeStyle = cor; d.lineWidth = 1.5; d.strokeRect(x, y, w, h); d.restore();
      d.fillStyle = cor; d.font = '11px system-ui'; d.textAlign = 'center'; d.textBaseline = 'alphabetic'; d.fillText((a.jan ? 'JANELA ' : 'PORTA ') + Math.round(a.larg) + ' × ' + Math.round(a.z1 - a.z0) + (a.jan ? ' · peitoril ' + Math.round(a.z0) : ''), x + w / 2, y + 14);
    });
    r.pontosAtras.sort((a, b) => b.dist - a.dist).forEach(a => desenharPonto(d, a.cod, X(a.u), Y(z0 + a.z), s));   // pontos da parede do fundo, de frente (os módulos na frente cobrem)
    r.modsAtras.forEach(a => { d.fillStyle = '#ffedd5'; d.fillRect(X(a.u0), Y(z0 + a.z1), (a.u1 - a.u0) * s, (a.z1 - a.z0) * s); d.strokeStyle = '#fdba74'; d.strokeRect(X(a.u0), Y(z0 + a.z1), (a.u1 - a.u0) * s, (a.z1 - a.z0) * s); });
    r.pedraAtras.sort((a, b) => b.dist - a.dist).forEach(a => {
      d.beginPath(); a.poly.forEach((p, i) => i ? d.lineTo(X(p[0]), Y(z0 + p[1])) : d.moveTo(X(p[0]), Y(z0 + p[1]))); d.closePath();
      d.fillStyle = a.cor; d.fill(); if (!a.aco) { d.fillStyle = d.createPattern(texPedra(a.br ? 'BRANCA' : 'ESCURA'), 'repeat'); d.fill(); }
      d.strokeStyle = a.br || a.aco ? '#6b7280' : '#9ca3af'; d.lineWidth = 1; d.stroke();
    });
    r.cut.forEach(a => { d.fillStyle = a.k === 'div' ? '#60a5fa' : (a.k === 'pil' ? '#374151' : '#4b5563'); d.fillRect(X(a.u0), Y(z0 + a.z1), Math.max(1.5, (a.u1 - a.u0) * s), (a.z1 - a.z0) * s); });
    r.pontosCorte.forEach(a => { const x = X(a.u0), w = Math.max(3, (a.u1 - a.u0) * s); d.fillStyle = ehPlaca(a.cod) ? '#f4f4f6' : pontoCor(a.cod); d.fillRect(x, Y(z0 + a.z1), w, (a.z1 - a.z0) * s); d.strokeStyle = '#374151'; d.lineWidth = 1; d.strokeRect(x, Y(z0 + a.z1), w, (a.z1 - a.z0) * s); });   // placa cortada: perfil
    r.mods.forEach(a => { d.fillStyle = a.t === 'BANCADA' ? '#d6d3d1' : '#fdba74'; d.fillRect(X(a.u0), Y(z0 + a.z1), (a.u1 - a.u0) * s, Math.max(2, (a.z1 - a.z0) * s)); d.fillStyle = pat; d.fillRect(X(a.u0), Y(z0 + a.z1), (a.u1 - a.u0) * s, Math.max(2, (a.z1 - a.z0) * s)); d.strokeStyle = '#9a3412'; d.lineWidth = 1.5; d.strokeRect(X(a.u0), Y(z0 + a.z1), (a.u1 - a.u0) * s, Math.max(2, (a.z1 - a.z0) * s)); });
    r.pedra.forEach(a => {
      d.beginPath(); a.poly.forEach((p, i) => i ? d.lineTo(X(p[0]), Y(z0 + p[1])) : d.moveTo(X(p[0]), Y(z0 + p[1]))); d.closePath();
      d.fillStyle = a.cor; d.fill(); d.fillStyle = a.aco ? patPiso : (a.br ? patPB : patPE); d.fill(); d.strokeStyle = '#111827'; d.lineWidth = 1.2; d.stroke();
    });
    r.cotasB.forEach(b => cotaH(d, X(b.u0), X(b.u1), Y(z0 + b.z) - 22, Math.round(b.val), '#ea580c', CT.cotas, b.cb, b.tit));
    r.cotasAlt.forEach(b => cotaV(d, X(b.u) + 34, Y(z0), Y(z0 + b.val), Math.round(b.val), null, '#ea580c', CT.cotas, b.cb, b.tit));   // altura do tampo, do piso ao topo da pedra
    d.fillStyle = '#2563eb'; d.font = '600 14px system-ui'; d.textAlign = 'left'; d.fillText(f.pv.nome, X(umin), Y(z0 + S.pe) - 10);
    // cotas verticais azuis
    // v1.78: em FAIXAS, sem sobrepor (pedido: no corte pela porta a cota PORTA caía em cima do PÉ-DIREITO): cotas dos vãos primeiro, perto do vão;
    // duas cotas de vão do mesmo lado ficam a 56 px uma da outra; PÉ-DIREITO vai para depois da última cota de vão da direita
    const PASSO = 56, xd = [], xe = [], vaos = r.vaosCorte.map(a => { const esq = (a.u0 + a.u1) / 2 <= (umin + umax) / 2; return { a: a, esq: esq, x: esq ? X(a.u0) - 40 : X(a.u1) + 40 }; });
    vaos.filter(v => !v.esq).sort((p, q) => p.x - q.x).forEach(v => { const ult = xd[xd.length - 1]; if (ult != null && v.x < ult + PASSO) v.x = ult + PASSO; xd.push(v.x); });
    vaos.filter(v => v.esq).sort((p, q) => q.x - p.x).forEach(v => { const ult = xe[xe.length - 1]; if (ult != null && v.x > ult - PASSO) v.x = ult - PASSO; xe.push(v.x); });
    const xr = Math.max(X(umax) + 36, xd.length ? xd[xd.length - 1] + PASSO : -Infinity), pe = S.pe, laje = LAJE();
    cotaV(d, xr, Y(z0), Y(z0 + pe), pe, 'PÉ-DIREITO', '#1d4ed8', CT.cotas, (n) => { if (n > 500) { antes(); S.pe = n; guardar(); desenharCortes(); } }, 'Pé-direito (mm)');
    // v1.81: sem a cota TOTAL e sem a do PISO (pedido do usuário)
    // v1.52: cotas do vão que a linha de corte atravessa (antes era uma cota fixa "PORTA" na esquerda, mesmo cortando janela):
    // janela = PEITORIL (piso até o vão) + JANELA (vão vertical); porta = PORTA (altura). Ao lado do vão, do lado de fora do desenho; toque = digitar
    const xl = X(umin) - 44;
    vaos.forEach(v => {
      const a = v.a, x = v.x, ab = a.ab, po = a.po;
      if (ab.janela) {
        if (ab.zi > 0) cotaV(d, x, Y(z0), Y(z0 + ab.zi), Math.round(ab.zi), 'PEITORIL', '#0891b2', CT.cotas, (n) => { if (n >= 0 && n < pe - 50) { antes(); po.peit = n; if (n + (po.alt == null ? 1200 : po.alt) > pe) po.alt = pe - n; guardar(); desenharCortes(); } }, 'Peitoril da janela (mm)');
        cotaV(d, x, Y(z0 + ab.zi), Y(z0 + ab.zf), Math.round(ab.zf - ab.zi), 'JANELA', '#0891b2', CT.cotas, (n) => { if (n >= 50) { antes(); po.alt = Math.min(n, pe - ab.zi); guardar(); desenharCortes(); } }, 'Altura da janela (vão vertical, mm)');
      } else cotaV(d, x, Y(z0), Y(z0 + ab.zf), Math.round(ab.zf), 'PORTA', '#1d4ed8', CT.cotas, (n) => { if (n > 300) { antes(); S.ph = n; guardar(); desenharCortes(); } }, 'Altura da porta (mm)');
    });
    d.fillStyle = '#111827'; d.font = '12px system-ui'; d.textAlign = 'right'; d.fillText((z0 >= 0 ? '+' : '') + (z0 / 1000).toFixed(2), xl - 8, Y(z0));
  });
  // cotas entre as paredes cortadas (vão interno) no primeiro pavimento
  const cut0 = fs[0].r.cut.slice().sort((a, b) => a.u0 - b.u0), fund = []; cut0.forEach(a => { const l = fund[fund.length - 1]; if (l && a.u0 <= l[1] + 1) l[1] = Math.max(l[1], a.u1); else fund.push([a.u0, a.u1]); });
  for (let i = 0; i + 1 < fund.length; i++) { const g = fund[i + 1][0] - fund[i][1]; if (g > 50) cotaH(d, X(fund[i][1]), X(fund[i + 1][0]), Y(zMin) + 40, Math.round(g), '#1d4ed8'); }
  if (fund.length) cotaH(d, X(umin), X(umax), Y(zMin) + 66, Math.round(umax - umin), '#6b7280');
  if (!cut0.length && !fs[0].r.mods.length) { d.fillStyle = '#6b7280'; d.font = '14px system-ui'; d.textAlign = 'center'; d.fillText('A linha de corte não passa por nenhuma parede.', B.w / 2, B.h / 2); }
}
function marc(c, x, y, t, cor, seta) {
  c.beginPath(); c.arc(x, y, 12, 0, 7); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = cor; c.lineWidth = 2; c.stroke(); c.fillStyle = cor; c.font = '600 13px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y + 1);
  c.beginPath(); if (seta === 'cima') { c.moveTo(x - 5, y - 15); c.lineTo(x + 5, y - 15); c.lineTo(x, y - 23); } else { c.moveTo(x + 15, y - 5); c.lineTo(x + 15, y + 5); c.lineTo(x + 23, y); } c.closePath(); c.fill();
}

// ============================================================ editor de vistas de parede
const VE = { id: 0, seg: 0, aba: 'frontal', sel: null, cena: null, cotas: [], g: null, drag: null };
function F_() { const ch = chD(VE.id); return ch && VE.seg < G.nseg(ch) ? G.segFrame(ch, VE.seg, V_().inv) : null; }
const V_ = () => vistaDe(VE.id, VE.seg);
const itemSel = () => V_().itens.find(i => i.id === VE.sel);
function xcDe(v, F) { if (typeof v.xc === 'number') return v.xc; const m = v.itens.find(i => i.tipo === 'INF' || i.tipo === 'ALTO' || i.tipo === 'SUP'); return m ? r10(m.x + m.w / 2) : r10(F.L / 2); }
function numeroDaParede() { let n = 0; for (const ch of pav().chains) for (let k = 0; k < G.nseg(ch); k++) { if (G.len(G.segA(ch, k), G.segB(ch, k)) <= 1) continue; n++; if (ch.id === VE.id && k === VE.seg) return n; } return 1; }
function montarVista(el) {
  el.innerHTML = '<div class="barra"><b id="vpTit" style="font-size:18px"></b><span class="dica" id="vpDica"></span><span style="flex:1"></span><button id="vpOk" class="pri">Concluir</button></div>'
    + '<div class="barra" style="padding-top:0;border-bottom:0" id="vpAbas"><button data-a="frontal" class="on">Vista frontal</button><button data-a="superior">Vista superior</button><button data-a="corte">Vista de corte</button><span style="flex:1"></span><button id="vpVirar">Virar o lado da sala</button></div>'
    + '<div class="cols"><div class="col cvbox" style="flex:1"><canvas id="vpC"></canvas></div>'
    + '<div class="vpAlca" id="vpAlca" title="Arraste para alargar ou estreitar o painel"></div>'
    + '<div class="vpR"><div class="g" id="vp3B"><button data-v="padrao">Vista padrão</button><button data-v="frontal">Frontal</button><button data-v="superior">Superior</button><button data-v="direita">Direita</button><button data-v="iso">Isométrica</button></div>'
    + '<div class="vp3"><canvas id="vp3C"></canvas></div>'
    + '<h4>Adicionar na parede</h4><div class="g"><button data-add="INF">+ Módulo inferior</button><button data-add="SUP">+ Módulo superior</button><button data-add="ALTO">+ Armário alto</button><button data-add="BANCADA">+ Bancada</button>'
    + '<button id="vpPto" type="button">+ Ponto elétrico / hidráulico ▾</button></div>'
    + '<h4>Itens da vista</h4><div class="vpL3" id="vpLista"></div><h4>Item escolhido</h4><div id="vpForm"></div></div></div>'
    + '<div class="leg" id="vpSt"></div>';
  (function () {
    const R = q('.vpR', el), A = q('#vpAlca', el), w0 = +localStorage.getItem('vpRw');
    const lim = (w) => Math.max(240, Math.min(w, Math.round(innerWidth * 0.7)));
    if (w0) R.style.width = lim(w0) + 'px';
    A.addEventListener('pointerdown', (e) => {
      e.preventDefault(); A.setPointerCapture(e.pointerId);
      const x0 = e.clientX, wi = R.getBoundingClientRect().width;
      const mv = (ev) => { R.style.width = lim(wi + x0 - ev.clientX) + 'px'; window.dispatchEvent(new Event('resize')); };
      const up = () => { A.removeEventListener('pointermove', mv); A.removeEventListener('pointerup', up); A.removeEventListener('pointercancel', up); localStorage.setItem('vpRw', parseInt(R.style.width)); };
      A.addEventListener('pointermove', mv); A.addEventListener('pointerup', up); A.addEventListener('pointercancel', up);
    });
  })();
  VE.cena = new Cena(q('#vp3C', el));
  el.addEventListener('click', (e) => {
    const t = e.target, d = t.dataset || {};
    if (d.a) { VE.aba = d.a; el.querySelectorAll('#vpAbas [data-a]').forEach(b => b.classList.toggle('on', b.dataset.a === d.a)); desenharVista(); }
    else if (d.v) VE.cena.vista(d.v);
    else if (d.add) adicionar(d.add);
    else if (t.id === 'vpOk') setTela('planta');
    else if (t.id === 'vpVirar') { const v = V_(), Fo = F_(); antes(); v.inv = !v.inv; const Fn = F_(), k = (Fo.P0[0] - Fn.P0[0]) * Fn.gx + (Fo.P0[1] - Fn.P0[1]) * Fn.gy; v.itens.forEach(it => { it.x = Math.round((k - it.x - (it.tipo === 'PTO' ? 0 : it.w)) * 10) / 10; }); if (typeof v.xc === 'number') v.xc = Math.max(0, Math.min(Fn.L, k - v.xc)); guardar(); renderLista(); renderForm(); desenharVista(); mini3D(true); toast('Lado da sala virado'); }
    else if (t.closest && t.closest('[data-it]')) { VE.sel = +t.closest('[data-it]').dataset.it; renderLista(); desenharVista(); }
    else if (t.closest && t.closest('[data-bt]')) { const it = itemSel(); if (it) { antes(); bancadaDef(it); it.bordaTipo = t.closest('[data-bt]').dataset.bt; salvarV(); } }
    else if (t.id === 'vpCubaC') { const it = itemSel(); if (it) { antes(); cubaNova(it); salvarV(); } }
    else if (t.id === 'vpEnc') { const it = itemSel(); if (it) { antes(); encaixarBancada(it); salvarV(); } }
    else if (t.id === 'vpDup') { const it = itemSel(); if (it) { antes(); const n = Object.assign({}, it, { id: S.nextId++, x: Math.min(Math.max(0, F_().L - it.w), it.x + it.w) }); V_().itens.push(n); n.nome = nomeItem(V_(), n.tipo, n.sub); VE.sel = n.id; salvarV(); } }
    else if (t.id === 'vpDel') { const it = itemSel(); if (it) { antes(); const v = V_(); v.itens = v.itens.filter(x => x.id !== it.id); VE.sel = null; salvarV(); } }
  });
  q('#vpPto', el).addEventListener('click', () => escolherPonto(el, null, (cod) => adicionar('PTO', cod)));
  q('#vpForm', el).addEventListener('change', (e) => {
    const it = itemSel(), f = e.target.dataset.f; if (!it || !f) return; const F = F_(), n = parseFloat(e.target.value); antes();
    if (it.tipo === 'BANCADA' && f !== 'nome') { if (!mudarBancada(it, f, e)) { renderForm(); return; } }
    else if (f === 'nome') it.nome = e.target.value; else if (f === 'sub') trocarPonto(it, e.target.value);
    else if (f === 'circ') { if (isFinite(n) && n > 0) it.circ = Math.round(n); else delete it.circ; }
    else if (f === 'va') { if (isFinite(n) && n >= 0) it.va = n; }
    else if (isFinite(n)) { if (f === 'w' && n >= 20) it.w = n; else if (f === 'h' && n >= 5) it.h = n; else if (f === 'p' && n >= 5) it.p = n; else if (f === 'cx') it.x = Math.max(0, Math.min(F.L, n)) - it.w / 2; else if (f === 'cz') it.z = Math.max(0, Math.min(S.pe, n)) - it.h / 2; else if (f === 'x') it.x = n; else if (f === 'z') it.z = n; else if (f === 'np') it.np = Math.max(0, Math.min(6, Math.round(n))); }
    salvarV();
  });
  const cv = q('#vpC', el);
  cv.addEventListener('pointerdown', vDown); cv.addEventListener('pointermove', vMove); cv.addEventListener('pointerup', vUp); cv.addEventListener('pointercancel', vUp);
}
function abrirParede(id, seg) {
  G.migrarVistas(S); migrarPontos(S);
  const ch = chD(id); if (!ch || seg >= G.nseg(ch) || G.len(G.segA(ch, seg), G.segB(ch, seg)) < 1) { toast('Escolha uma parede na planta (ferramenta Mover) primeiro'); return; }
  VE.id = id; VE.seg = seg; VE.sel = null; VE.aba = 'frontal'; document.querySelectorAll('#vpAbas [data-a]').forEach(b => b.classList.toggle('on', b.dataset.a === 'frontal'));
  setTela('vista');
}
function salvarV() { guardar(); renderLista(); renderForm(); desenharVista(); mini3D(false); }
function adicionar(tipo, sub) {
  const F = F_(), v = V_(), T = TIPOS[tipo]; antes();
  const it = { id: S.nextId++, tipo: tipo, w: Math.min(T.w, tipo === 'BANCADA' ? F.L : T.w), h: T.h, p: T.p, z: T.z, np: T.np };
  if (tipo === 'PTO') { it.sub = sub; const t = tamPonto(sub); it.w = t[0]; it.h = t[1]; it.p = profPonto(sub); it.pv = 2; it.z = ponto(sub)[3] - it.h / 2; it.x = Math.round(F.L / 2 / 10) * 10 - it.w / 2; }
  if (tipo === 'BANCADA') { const inf = v.itens.filter(i => i.tipo === 'INF'); if (inf.length) { it.x = Math.min(...inf.map(i => i.x)); it.w = Math.max(...inf.map(i => i.x + i.w)) - it.x; } it.z = 850; const a = v.itens.filter(i => i.tipo === 'INF'); if (a.length) it.z = Math.max(...a.map(i => i.z + i.h)); bancadaDef(it); }
  if (it.x === undefined) it.x = proximoX(v, tipo, it.w, F.L);
  it.nome = nomeItem(v, tipo, sub); v.itens.push(it); VE.sel = it.id; salvarV();
}
function renderLista() {
  const v = V_(), el = q('#vpLista'); if (!el) return;
  el.innerHTML = v.itens.length ? v.itens.map((it, i) => '<div data-it="' + it.id + '" class="' + (it.id === VE.sel ? 'on' : '') + '"><span>' + (i + 1) + ' · ' + it.nome + '</span><span style="color:#6b7280">' + Math.round(it.w) + '×' + Math.round(it.h) + '</span></div>').join('') : '<div style="color:#6b7280">Nenhum item. Use os botões acima.</div>';
  const n = (t) => v.itens.filter(i => i.tipo === t).length, st = q('#vpSt');
  if (st) st.textContent = (n('INF') + n('SUP') + n('ALTO')) + ' módulo(s) · ' + n('BANCADA') + ' bancada(s) · ' + n('PTO') + ' ponto(s)';
}
function renderForm() {
  const it = itemSel(), el = q('#vpForm'); if (!el) return;
  if (!it) { el.innerHTML = '<div class="dica">Nenhum item escolhido. Toque num item na vista ou na lista.</div>'; return; }
  if (it.tipo === 'BANCADA') { el.innerHTML = formBancada(it); desenharTopoCuba(it); desenharCartoesBorda(it); return; }
  const f = (id, tit, val, cls) => '<label class="' + (cls || '') + '">' + tit + '<input data-f="' + id + '" type="number" inputmode="decimal" value="' + Math.round(val * 10) / 10 + '"></label>';
  let h = '<div class="vpF2"><label class="l">Nome<input data-f="nome" type="text" value="' + it.nome.replace(/"/g, '&quot;') + '"></label>';
  if (it.tipo === 'PTO') h += '<label class="l">Tipo do ponto<select data-f="sub">' + [['E', 'Elétrico'], ['H', 'Hidráulico'], ['G', 'Gás e outros']].map(g => '<optgroup label="' + g[1] + '">' + PONTOS.filter(p => p[2] === g[0]).map(p => '<option value="' + p[0] + '"' + (p[0] === it.sub ? ' selected' : '') + '>' + p[1] + '</option>').join('') + '</optgroup>').join('') + '</select></label>'
    + '<div class="l"><canvas id="vpPtoPrev" style="position:static;display:block;width:100%;height:150px;background:#f7f6f2;border:1px solid #e5e7eb;border-radius:8px"></canvas></div>';
  h += it.tipo === 'PTO' ? f('cx', 'Distância da esquerda (centro)', it.x + it.w / 2) + f('cz', 'Altura do piso (centro)', it.z + it.h / 2) : f('x', 'Posição (da esquerda)', it.x) + f('z', 'Altura do piso', it.z);
  if (it.tipo === 'PTO' && (layoutPonto(it.sub) || []).join('').indexOf('T') >= 0) h += f('va', 'Potência (VA)', it.va == null ? 100 : it.va) + '<label>Circuito<input data-f="circ" type="number" inputmode="numeric" value="' + (it.circ == null ? '' : it.circ) + '"></label>';   // v1.66: vão no símbolo da planta (100VA = mínimo da NBR 5410 para tomada de uso geral)
  if (it.tipo !== 'PTO') h += f('w', 'Largura', it.w) + f('h', it.tipo === 'BANCADA' ? 'Espessura' : 'Altura', it.h) + f('p', 'Profundidade', it.p);
  if (TIPOS[it.tipo].np) h += f('np', 'Portas', it.np || 0);
  h += '<button id="vpDup" type="button">Duplicar</button><button id="vpDel" type="button" class="bad">Excluir item</button></div>';
  el.innerHTML = h; if (it.tipo === 'PTO') desenharPreviaPonto(q('#vpPtoPrev'), it.sub);
}
function mini3D(enq) { if (!VE.cena) return; const sc = construirParede(VE.id, VE.seg); VE.cena.set(sc.lista, sc.rots); if (enq) VE.cena.vista('padrao'); else VE.cena.pedir(); }
function desenharVista() {
  const F = F_(); if (!F) return; const ch = chD(VE.id);
  q('#vpTit').textContent = 'Parede ' + String(numeroDaParede()).padStart(2, '0') + ' — ' + S.nome + '  (' + Math.round(F.L) + ' × ' + S.pe + ' mm)';
  q('#vpDica').textContent = VE.aba === 'frontal' ? 'Arraste o item · alça da direita = largura · alça de cima = altura · toque num número azul para digitar' : VE.aba === 'superior' ? 'Arraste o item para os lados · alça de baixo = profundidade' : 'Mova a linha A–A na vista frontal · toque numa medida azul para digitar';
  const A = prep(q('#vpC')); VE.cotas = []; VE.g = null;
  if (VE.aba === 'frontal') desFrontal(A, F, ch); else if (VE.aba === 'superior') desSuperior(A, F, ch); else desCorteParede(A, F, ch);
}
const ordemItens = (v) => v.itens.slice().sort((a, b) => ORDEM.indexOf(a.tipo) - ORDEM.indexOf(b.tipo));
function badge(c, x, y, n, sel) { c.beginPath(); c.arc(x, y, 10, 0, 7); c.fillStyle = sel ? '#2563eb' : '#374151'; c.fill(); c.fillStyle = '#fff'; c.font = '600 11px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, x, y + 1); }
function alca(c, x, y, vert) { setas(c, [x, y], vert ? Math.PI / 2 : 0, '#2563eb'); }   // alça de dimensionar = setas duplas (as mesmas da planta), em azul

// ---- vista frontal (de dentro da sala)
function desFrontal(A, F, ch) {
  const c = A.c, v = V_(), pe = S.pe, ml = 90, mr = 30, mt = 104, mb = 124, s = Math.min((A.w - ml - mr) / F.L, (A.h - mt - mb) / pe);
  const x0 = ml + (A.w - ml - mr - F.L * s) / 2, yP = mt + (A.h - mt - mb + pe * s) / 2, X = (xv) => x0 + xv * s, Y = (z) => yP - z * s;
  VE.g = { s: s, X: X, Y: Y, x0: x0, yP: yP };
  c.fillStyle = '#fafafa'; c.fillRect(X(0), Y(pe), F.L * s, pe * s); c.strokeStyle = '#374151'; c.lineWidth = 2; c.strokeRect(X(0), Y(pe), F.L * s, pe * s);
  c.fillStyle = hachura(c, '#6b7280'); c.fillRect(X(-40 / s * 1), yP, F.L * s + 80, 10); linha(c, X(0) - 40, yP, X(F.L) + 40, yP, '#374151', 1.5);
  pav().portas.filter(po => po.chain === VE.id && po.seg === VE.seg).forEach(po => {
    const xr = G.xvPorta(F, po), ab = G.abertura(po, pe, PH()), alt = ab.zf - ab.zi, jn = ab.janela, cor = jn ? '#0891b2' : '#2563eb';
    c.fillStyle = jn ? 'rgba(8,145,178,.12)' : 'rgba(37,99,235,.08)'; c.fillRect(X(xr[0]), Y(ab.zf), (xr[1] - xr[0]) * s, alt * s);
    c.save(); c.setLineDash([6, 4]); c.strokeStyle = cor; c.lineWidth = 1.5; c.strokeRect(X(xr[0]), Y(ab.zf), (xr[1] - xr[0]) * s, alt * s); c.restore(); c.fillStyle = cor; c.font = '11px system-ui'; c.textAlign = 'center'; c.fillText((jn ? 'JANELA ' : 'PORTA ') + Math.round(po.larg) + (jn ? ' × ' + Math.round(alt) + ' · peitoril ' + Math.round(ab.zi) : ''), X((xr[0] + xr[1]) / 2), Y(ab.zf) + 14);
  });
  G.obstVista(pav(), F).forEach(o => {   // pilar na frente da parede: sombreado, com quanto avança na sala
    c.fillStyle = 'rgba(156,163,175,.35)'; c.fillRect(X(o[0]), Y(pe), (o[1] - o[0]) * s, pe * s); c.strokeStyle = '#6b7280'; c.lineWidth = 1.5; c.strokeRect(X(o[0]), Y(pe), (o[1] - o[0]) * s, pe * s);
    c.fillStyle = '#374151'; c.font = '11px system-ui'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText('PILAR · avança ' + Math.round(o[2]), X((o[0] + o[1]) / 2), Y(pe) + 14);
  });
  const todos = v.itens;
  ordemItens(v).forEach(it => {
    const i = todos.indexOf(it), sl = it.id === VE.sel, T = TIPOS[it.tipo];
    if (it.tipo === 'PTO') {
      const cx = X(it.x + it.w / 2), cy = Y(it.z + it.h / 2), hw = Math.max(6, it.w * s / 2) + 3, hh = Math.max(6, it.h * s / 2) + 3; desenharPonto(c, it.sub, cx, cy, s);
      if (sl) { c.save(); c.setLineDash([5, 3]); c.strokeStyle = '#2563eb'; c.lineWidth = 2.4; c.strokeRect(cx - hw, cy - hh, 2 * hw, 2 * hh); c.restore(); } badge(c, cx + hw + 9, cy - hh, i + 1, sl); return;
    }
    if (it.tipo === 'BANCADA') { desBancadaFrontal(c, X, Y, s, it, v, F, sl); return; }
    const x = X(it.x), y = Y(it.z + it.h), w = it.w * s, h = Math.max(it.h * s, 3);
    c.fillStyle = T.cor; c.fillRect(x, y, w, h);
    if (it.np > 0 && it.tipo !== 'BANCADA') for (let k = 0; k < it.np; k++) { const pw = w / it.np; c.strokeStyle = T.brd; c.lineWidth = 1; c.strokeRect(x + k * pw + 2.5, y + 2.5, pw - 5, h - 5); const hx = (k % 2 === 0 ? x + k * pw + pw - 9 : x + k * pw + 9); linha(c, hx, y + h / 2 - 10, hx, y + h / 2 + 10, T.brd, 2); }
    c.strokeStyle = sl ? '#2563eb' : T.brd; c.lineWidth = sl ? 3 : 1.5; c.strokeRect(x, y, w, h);
    if (it.tipo !== 'BANCADA') badge(c, x + 14, y + 14, i + 1, sl);
    if (w > 90 && h > 44) { c.fillStyle = '#7c2d12'; c.font = '11px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(Math.round(it.w) + ' × ' + Math.round(it.h), x + w / 2, y + h - 12); }
  });
  const it = itemSel(); if (it && it.tipo !== 'PTO') { alca(c, X(it.x), Y(it.z + it.h / 2)); alca(c, X(it.x + it.w), Y(it.z + it.h / 2)); if (it.tipo !== 'BANCADA') alca(c, X(it.x + it.w / 2), Y(it.z + it.h), true); }
  if (it && it.tipo === 'PTO') {   // como o suplemento: da esquerda e da direita até o CENTRO do ponto e do piso até o centro; toque = digitar
    const cx = it.x + it.w / 2, cz = it.z + it.h / 2, r1 = (n) => Math.round(n * 10) / 10, cor = '#ea580c';
    cotaH(c, X(0), X(cx), Y(cz), r1(cx), cor, VE.cotas, (n) => { if (n >= 0 && n <= F.L) { antes(); it.x = n - it.w / 2; salvarV(); } }, 'Da esquerda até o centro do ponto (mm)');
    cotaH(c, X(cx), X(F.L), Y(cz), r1(F.L - cx), cor, VE.cotas, (n) => { if (n >= 0 && n <= F.L) { antes(); it.x = F.L - n - it.w / 2; salvarV(); } }, 'Do centro do ponto até a direita (mm)');
    cotaV(c, X(cx), Y(0), Y(cz), r1(cz), null, cor, VE.cotas, (n) => { if (n >= 0 && n <= S.pe) { antes(); it.z = n - it.h / 2; salvarV(); } }, 'Do piso até o centro do ponto (mm)');
  }
  if (it && it.tipo === 'BANCADA') {   // cotas da pedra: medida geral, folgas laterais e alturas a partir do tampo
    bancadaDef(it); const top = it.z + it.h, yc = Y(top + it.espelho) - 26, r1 = (n) => Math.round(n * 10) / 10, dir = F.L - it.x - it.w;
    cotaH(c, X(it.x), X(it.x + it.w), yc, r1(it.w), '#ea580c', VE.cotas, (n) => { if (n >= 20) { antes(); larguraLivre(v, F, it, n); salvarV(); } }, 'Largura geral da pedra (mm)');
    if (it.x > 1) cotaH(c, X(0), X(it.x), yc, r1(it.x), '#ea580c', VE.cotas, (n) => { if (n >= 0) { antes(); it.x = n; salvarV(); } }, 'Folga da esquerda: parede até a pedra (mm)');
    if (dir > 1) cotaH(c, X(it.x + it.w), X(F.L), yc, r1(dir), '#ea580c', VE.cotas, (n) => { if (n >= 0 && F.L - n - it.x >= 20) { antes(); it.w = F.L - n - it.x; ajustarCuba(it); salvarV(); } }, 'Folga da direita: pedra até a parede (mm)');
    const xr = X(it.x + it.w) + 40 < A.w - 14 ? X(it.x + it.w) + 40 : X(it.x) - 40;
    cotaV(c, xr, Y(0), Y(top), r1(top), null, '#ea580c', VE.cotas, (n) => { if (n > it.h && n + it.espelho <= S.pe) { antes(); it.z = n - it.h; salvarV(); } }, 'Altura do tampo de pedra: do piso ao topo (mm)');
    v.itens.filter(o => o.tipo === 'SUP' && o.x < it.x + it.w && o.x + o.w > it.x && o.z > top).forEach(o => {   // do tampo até a base do superior
      const xm = X((Math.max(o.x, it.x) + Math.min(o.x + o.w, it.x + it.w)) / 2);
      cotaV(c, xm, Y(top), Y(o.z), r1(o.z - top), null, '#ea580c', VE.cotas, (n) => { if (n >= 0 && n + top + o.h <= S.pe) { antes(); o.z = top + n; salvarV(); } }, 'Do tampo até a base do superior (mm)');
    });
  }
  // cotas: fileira de baixo (módulos do chão) e de cima (superiores)
  const fileira = (lista, y, cima) => {
    if (!lista.length) return; const ord = lista.slice().sort((a, b) => a.x - b.x); let cur = 0; const seg = [];
    ord.forEach(it => { if (it.x > cur + 1) seg.push({ a: cur, b: it.x, gap: true, depois: it }); seg.push({ a: it.x, b: it.x + it.w, it: it }); cur = Math.max(cur, it.x + it.w); });
    if (F.L > cur + 1) seg.push({ a: cur, b: F.L, gap: true, depois: null });
    seg.forEach(sg => cotaH(c, X(sg.a), X(sg.b), y, Math.round((sg.b - sg.a) * 10) / 10, sg.gap ? '#b91c1c' : '#1d4ed8', VE.cotas, (n) => {
      if (n < 0) return; antes();
      if (sg.it) larguraCentro(v, F, sg.it, Math.max(20, n)); else if (sg.depois) { const dl = n - (sg.b - sg.a); lista.forEach(o => { if (o.x >= sg.b - 1) o.x += dl; }); } else { toast('O vão final muda sozinho quando você move os módulos'); undo.pop(); return; }
      salvarV();
    }, sg.it ? 'Largura (mm)' : 'Vão (mm)'));
  };
  fileira(v.itens.filter(i => i.tipo === 'INF' || i.tipo === 'ALTO'), yP + 34);
  fileira(v.itens.filter(i => i.tipo === 'SUP'), Y(pe) - 26);
  cotaH(c, X(0), X(F.L), Y(pe) - 56, Math.round(F.L * 10) / 10, '#374151');
  cotaV(c, X(0) - 44, Y(0), Y(pe), pe, null, '#1d4ed8', VE.cotas, (n) => { if (n > 500) { antes(); S.pe = n; guardar(); desenharVista(); } }, 'Pé-direito (mm)');
  // linha do corte A–A
  const xc = xcDe(v, F);
  linha(c, X(xc), Y(pe) - 70, X(xc), yP + 92, '#2563eb', 1.2, [6, 4]); marc(c, X(xc), Y(pe) - 80, 'A', '#2563eb', 'dir'); marc(c, X(xc), yP + 96, 'A', '#2563eb', 'dir');
  c.fillStyle = '#6b7280'; c.font = '13px system-ui'; c.textAlign = 'left'; c.fillText('Vista frontal (de dentro da sala)', X(0), yP + 118);
}
// ---- vista superior
function desSuperior(A, F, ch) {
  const c = A.c, v = V_(), D = Math.max(700, ...v.itens.map(i => (i.tipo === 'PTO' ? 40 : i.p) + 120)), ml = 90, mr = 30, mt = 56, mb = 100;
  const s = Math.min((A.w - ml - mr) / F.L, (A.h - mt - mb) / (D + F.esp)), x0 = ml + (A.w - ml - mr - F.L * s) / 2, X = (xv) => x0 + xv * s, yW = mt, Y = (d) => yW + F.esp * s + d * s;
  VE.g = { s: s, X: X, Y: Y, x0: x0 };
  c.fillStyle = '#9ca3af'; c.fillRect(X(0), yW, F.L * s, F.esp * s); c.strokeStyle = '#374151'; c.lineWidth = 1.5; c.strokeRect(X(0), yW, F.L * s, F.esp * s);
  c.fillStyle = '#fff'; c.fillRect(X(0), Y(0), F.L * s, D * s); linha(c, X(0), Y(0), X(0), Y(D), '#d1d5db', 1); linha(c, X(F.L), Y(0), X(F.L), Y(D), '#d1d5db', 1);
  const obs = G.obstVista(pav(), F), patP = hachura(c, '#a16207');
  obs.forEach(o => { c.fillStyle = '#fde047'; c.fillRect(X(o[0]), Y(0), (o[1] - o[0]) * s, o[2] * s); c.fillStyle = patP; c.fillRect(X(o[0]), Y(0), (o[1] - o[0]) * s, o[2] * s); c.strokeStyle = '#374151'; c.lineWidth = 1.5; c.strokeRect(X(o[0]), Y(0), (o[1] - o[0]) * s, o[2] * s); });
  const todos = v.itens, ord = ['ALTO', 'INF', 'BANCADA', 'SUP', 'PTO'];
  ord.forEach(t => v.itens.filter(i => i.tipo === t).forEach(it => {
    const i = todos.indexOf(it), sl = it.id === VE.sel, T = TIPOS[t];
    if (t === 'PTO') { const cx = X(it.x + it.w / 2), d = Math.max(9, Math.max(it.w, 30) * s), yy = Y(recuoPonto(F, it)) + 2 * s; simboloPontoTopo(c, it.sub, cx, yy + d / 2, d, sl); badge(c, cx, yy + d + 14, i + 1, sl); return; }
    const x = X(it.x), y = Y(0), w = it.w * s, h = it.p * s;
    if (t === 'SUP') { c.fillStyle = 'rgba(254,215,170,.45)'; c.fillRect(x, y, w, h); c.save(); c.setLineDash([7, 4]); c.strokeStyle = sl ? '#2563eb' : T.brd; c.lineWidth = sl ? 3 : 1.5; c.strokeRect(x, y, w, h); c.restore(); }
    else if (t === 'BANCADA') { desBancadaPlanta(c, X, Y, s, it, v, F, sl); }
    else { c.fillStyle = T.cor; c.fillRect(x, y, w, h); c.strokeStyle = sl ? '#2563eb' : T.brd; c.lineWidth = sl ? 3 : 1.5; c.strokeRect(x, y, w, h); }
    badge(c, x + 14, y + 14 + ({ BANCADA: 24, SUP: 48 }[t] || 0), i + 1, sl);
  }));
  obs.forEach(o => { c.save(); c.setLineDash([5, 4]); c.strokeStyle = '#374151'; c.lineWidth = 1.2; c.strokeRect(X(o[0]), Y(0), (o[1] - o[0]) * s, o[2] * s); c.restore(); });   // pilar por baixo de algum item continua à vista
  const it = itemSel();
  if (it && it.tipo !== 'PTO') {
    alca(c, X(it.x), Y(it.p / 2)); alca(c, X(it.x + it.w), Y(it.p / 2)); alca(c, X(it.x + it.w / 2), Y(it.p), true);
    cotaH(c, X(it.x), X(it.x + it.w), Y(it.p) + 36, Math.round(it.w), '#1d4ed8', VE.cotas, (n) => { if (n >= 20) { antes(); larguraCentro(v, F, it, n); if (it.tipo === 'BANCADA') ajustarCuba(it); salvarV(); } }, 'Largura (mm)');
    cotaV(c, X(it.x + it.w) + 40, Y(0), Y(it.p), Math.round(it.p), null, '#1d4ed8', VE.cotas, (n) => { if (n >= 5) { antes(); it.p = n; salvarV(); } }, 'Profundidade (mm)');
  }
  if (it && it.tipo === 'BANCADA' && it.cuba && it.cuba !== 'NENHUMA') {
    const yc = Y(it.p - it.cubaY - it.cubaP / 2), xc2 = X(it.x + it.cubaX + it.cubaL / 2);
    cotaH(c, X(it.x), X(it.x + it.cubaX), yc, Math.round(it.cubaX), '#ea580c', VE.cotas, (n) => { if (n >= 0) { antes(); it.cubaX = n; ajustarCuba(it); salvarV(); } }, 'Cuba: distância da esquerda (mm)');
    cotaV(c, xc2, Y(it.p - it.cubaY), Y(it.p), Math.round(it.cubaY), null, '#ea580c', VE.cotas, (n) => { if (n >= 0) { antes(); it.cubaY = n; ajustarCuba(it); salvarV(); } }, 'Cuba: distância da frente (mm)');
  }
  cotaH(c, X(0), X(F.L), yW - 16, Math.round(F.L * 10) / 10, '#374151');
  c.fillStyle = '#6b7280'; c.font = '13px system-ui'; c.textAlign = 'left'; c.fillText('Vista superior · parede em cima, sala embaixo', X(0), A.h - 14);
}
// ---- vista de corte da parede (A–A)
function desCorteParede(A, F, ch) {
  const c = A.c, v = V_(), pe = S.pe, xc = xcDe(v, F), D = Math.max(700, ...v.itens.map(i => (i.tipo === 'PTO' ? 40 : i.p) + 150));
  const ml = 70, mr = 110, mt = 50, mb = 60, s = Math.min((A.w - ml - mr) / (F.esp + D), (A.h - mt - mb) / (pe + LAJE())), x0 = ml + (A.w - ml - mr - (F.esp + D) * s) / 2, yP = mt + (A.h - mt - mb + (pe - LAJE()) * s) / 2;
  const X = (d) => x0 + (F.esp + d) * s, Y = (z) => yP - z * s;
  const pat = hachura(c, '#9a3412'), patG = hachura(c, '#374151');
  c.fillStyle = '#fff'; c.fillRect(x0 + F.esp * s, Y(pe), D * s, pe * s);
  // os que ficam à direita do corte e não foram cortados aparecem leves
  v.itens.forEach(it => { if (it.tipo === 'PTO' || (it.x <= xc && xc <= it.x + it.w) || it.x + it.w < xc) return; c.fillStyle = '#ffedd5'; c.fillRect(X(0), Y(it.z + it.h), it.p * s, Math.max(2, it.h * s)); c.strokeStyle = '#fdba74'; c.lineWidth = 1; c.strokeRect(X(0), Y(it.z + it.h), it.p * s, Math.max(2, it.h * s)); });
  v.itens.forEach(it => {   // v1.59: pontos vistos de lado (os que ficam no corte ou à direita dele): perfil da placa saindo da parede, com a letra
    if (it.tipo !== 'PTO' || it.x + it.w < xc) return; const rec = recuoPonto(F, it), pr = profPonto(it.sub), x = X(rec), w = Math.max(4, pr * s), y = Y(it.z + it.h), h = Math.max(4, it.h * s), cort = it.x <= xc;
    c.fillStyle = ehPlaca(it.sub) ? '#e5e7eb' : pontoCor(it.sub); c.fillRect(x, y, w, h); c.strokeStyle = it.id === VE.sel ? '#2563eb' : (cort ? '#111827' : '#6b7280'); c.lineWidth = it.id === VE.sel ? 2.4 : 1; c.strokeRect(x, y, w, h);
    c.fillStyle = '#374151'; c.font = '10px system-ui'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(pontoLetra(it.sub), x + w + 3, y + h / 2);
  });
  c.fillStyle = '#4b5563'; c.fillRect(x0, Y(pe), F.esp * s, pe * s);   // parede cortada
  G.obstVista(pav(), F).filter(o => o[0] <= xc && xc <= o[1]).forEach(o => { c.fillStyle = '#4b5563'; c.fillRect(X(0), Y(pe), o[2] * s, pe * s); });   // pilar cortado
  c.fillStyle = patG; c.fillRect(x0 - 30, yP, (F.esp + D) * s + 60, LAJE() * s + 6); linha(c, x0 - 30, yP, x0 + (F.esp + D) * s + 30, yP, '#374151', 1.5);
  const cortados = v.itens.filter(it => it.tipo !== 'PTO' && it.x <= xc && xc <= it.x + it.w);
  cortados.forEach(it => {
    const x = X(0), y = Y(it.z + it.h), w = it.p * s, h = Math.max(2, it.h * s); if (it.tipo === 'BANCADA') { desBancadaCorte(c, X, Y, it, xc, v, F, [hachura(c, PEDRAS.ESCURA.hach), hachura(c, PEDRAS.BRANCA.hach)], patG); if (it.id === VE.sel) { c.strokeStyle = '#2563eb'; c.lineWidth = 3; c.strokeRect(x - 3, Y(it.z + it.h + (it.espelho || 0)) - 3, w + 6, Y(it.z - Math.max(it.borda, 20) + it.h) - Y(it.z + it.h + (it.espelho || 0)) + 6); } }
    else { c.fillStyle = '#fdba74'; c.fillRect(x, y, w, h); c.fillStyle = pat; c.fillRect(x, y, w, h);
    c.strokeStyle = it.id === VE.sel ? '#2563eb' : '#9a3412'; c.lineWidth = it.id === VE.sel ? 3 : 1.5; c.strokeRect(x, y, w, h); }
    c.fillStyle = '#7c2d12'; c.font = '600 12px system-ui'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(it.nome, x + 6, y + Math.min(h / 2, 14));
    cotaH(c, X(0), X(it.p), Y(0) + 40 + (cortados.indexOf(it) % 3) * 24, Math.round(it.p), '#1d4ed8', VE.cotas, (n) => { if (n >= 5) { antes(); it.p = n; salvarV(); } }, 'Profundidade (mm)');
    if (it.tipo === 'BANCADA') cotaV(c, X(it.p) + 30 + (cortados.indexOf(it) % 3) * 36, Y(0), Y(it.z + it.h), Math.round(it.z + it.h), null, '#1d4ed8', VE.cotas, (n) => { if (n > it.h) { antes(); it.z = n - it.h; salvarV(); } }, 'Altura do tampo (mm)');
    else cotaV(c, X(it.p) + 30 + (cortados.indexOf(it) % 3) * 36, Y(it.z), Y(it.z + it.h), Math.round(it.h), null, '#1d4ed8', VE.cotas, (n) => { if (n >= 5) { antes(); it.h = n; salvarV(); } }, 'Altura (mm)');
  });
  cotaV(c, x0 - 34, Y(0), Y(pe), pe, null, '#1d4ed8', VE.cotas, (n) => { if (n > 500) { antes(); S.pe = n; guardar(); desenharVista(); } }, 'Pé-direito (mm)');
  const b = rot(c, A.w / 2, 24, 'Corte A–A em  x = ' + Math.round(xc) + ' mm  (toque para mudar)', { cor: '#1d4ed8', b: true, borda: '#93c5fd', fs: 14 });
  b.cb = (n) => { v.xc = Math.max(0, Math.min(F.L, r10(n))); guardar(); desenharVista(); }; b.tit = 'Posição do corte (mm da esquerda)'; b.val = xc; VE.cotas.push(b);
  if (!cortados.length) { c.fillStyle = '#6b7280'; c.font = '14px system-ui'; c.textAlign = 'center'; c.fillText('O corte não passa por nenhum item. Mude a posição (x).', A.w / 2, 64); }
}
// ---- toques na vista
function encX(it, x, F, g, ignorarId) {
  const tol = 14 / g.s, alvos = [0, F.L]; V_().itens.forEach(o => { if (o.id !== it.id && o.tipo !== 'PTO') alvos.push(o.x, o.x + o.w); }); G.obstVista(pav(), F).forEach(o => alvos.push(o[0], o[1]));
  pav().portas.filter(po => po.chain === VE.id && po.seg === VE.seg).forEach(po => { const r = G.xvPorta(F, po); alvos.push(r[0], r[1]); });
  let m = null; [[x, 0], [x + it.w, it.w]].forEach(e => alvos.forEach(a => { const d = Math.abs(e[0] - a); if (d < tol && (!m || d < m.d)) m = { d: d, x: a - e[1] }; }));
  return m ? m.x : r10(x);
}
function encZ(it, z, g) {
  const tol = 14 / g.s, alvos = [0, S.pe]; V_().itens.forEach(o => { if (o.id !== it.id && o.tipo !== 'PTO') alvos.push(o.z, o.z + o.h); });
  let m = null; [[z, 0], [z + it.h, it.h]].forEach(e => alvos.forEach(a => { const d = Math.abs(e[0] - a); if (d < tol && (!m || d < m.d)) m = { d: d, z: a - e[1] }; }));
  return m ? m.z : r10(z);
}
function caixa(it) {
  const g = VE.g; if (!g) return null;
  if (VE.aba === 'frontal') { if (it.tipo === 'PTO') { const cx = g.X(it.x + it.w / 2), cy = g.Y(it.z + it.h / 2), hw = Math.max(10, it.w * g.s / 2) + 4, hh = Math.max(10, it.h * g.s / 2) + 4; return [cx - hw, cy - hh, cx + hw, cy + hh]; } if (it.tipo === 'BANCADA') { bancadaDef(it); const ya = g.Y(it.z + it.h + it.espelho), yb = g.Y(it.z + it.h - Math.max(it.borda, 20)), mid = (ya + yb) / 2, mh = Math.max(yb - ya, 56) / 2; return [g.X(it.x) - 6, mid - mh, g.X(it.x + it.w) + 6, mid + mh]; }   // área de toque mínima de 56 px: a pedra é fina
      return [g.X(it.x), g.Y(it.z + it.h) - (it.h * g.s < 3 ? 2 : 0), g.X(it.x + it.w), g.Y(it.z) + (it.h * g.s < 3 ? 2 : 0)]; }
  if (it.tipo === 'PTO') { const cx = g.X(it.x + it.w / 2), d = Math.max(9, Math.max(it.w, 30) * g.s), r = Math.max(d / 2, 10) + 4, y0 = g.Y(recuoPonto(F_(), it)); return [cx - r, y0 - 4, cx + r, y0 + d + 12]; }
  return [g.X(it.x), g.Y(0), g.X(it.x + it.w), g.Y(it.p)];
}
function achar(px, py) {
  let m = null; V_().itens.forEach(it => { const b = caixa(it); if (!b) return; if (px >= b[0] && px <= b[2] && py >= b[1] && py <= b[3]) { const a = (b[2] - b[0]) * (b[3] - b[1]); if (!m || a < m.a) m = { it: it, a: a }; } });
  return m && m.it;
}
function pos(e) { const r = q('#vpC').getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
function vDown(e) {
  VE.toque = null;
  if (e.pointerType === 'touch' && (e.width > 60 || e.height > 60)) return;
  const [px, py] = pos(e), g = VE.g, F = F_(), v = V_(); if (!g || !F) return;
  const cv = q('#vpC'); try { cv.setPointerCapture(e.pointerId); } catch (_) {}
  const cb = noBox(VE.cotas, px, py); if (cb) { VE.drag = { cota: cb, x: e.clientX, y: e.clientY }; return; }
  const p0 = [px, py], ini = (d) => { d.p0 = p0; VE.drag = d; };
  if (VE.aba === 'frontal') {
    const xc = xcDe(v, F);
    if (Math.abs(px - g.X(xc)) < 24 && (Math.abs(py - (g.Y(S.pe) - 80)) < 24 || Math.abs(py - (g.yP + 96)) < 24)) { ini({ tipo: 'corte', mov: false }); return; }
  }
  const it = itemSel();
  if (it && it.tipo !== 'PTO' && VE.aba !== 'corte') {
    if (VE.aba === 'frontal') {
      if (Math.hypot(px - g.X(it.x), py - g.Y(it.z + it.h / 2)) < 20) { ini({ tipo: 'wl', it: it, mov: false }); return; }
      if (Math.hypot(px - g.X(it.x + it.w), py - g.Y(it.z + it.h / 2)) < 20) { ini({ tipo: 'w', it: it, mov: false }); return; }
      if (it.tipo !== 'BANCADA' && Math.hypot(px - g.X(it.x + it.w / 2), py - g.Y(it.z + it.h)) < 20) { ini({ tipo: 'h', it: it, mov: false }); return; }
    } else {
      if (Math.hypot(px - g.X(it.x), py - g.Y(it.p / 2)) < 20) { ini({ tipo: 'wl', it: it, mov: false }); return; }
      if (Math.hypot(px - g.X(it.x + it.w), py - g.Y(it.p / 2)) < 20) { ini({ tipo: 'w', it: it, mov: false }); return; }
      if (Math.hypot(px - g.X(it.x + it.w / 2), py - g.Y(it.p)) < 20) { ini({ tipo: 'p', it: it, mov: false }); return; }
    }
  }
  if (VE.aba === 'superior') for (const b of v.itens) {
    if (b.tipo !== 'BANCADA' || !b.cuba || b.cuba === 'NENHUMA') continue;
    const x0 = g.X(b.x + b.cubaX), y0 = g.Y(b.p - b.cubaY - b.cubaP), x1 = g.X(b.x + b.cubaX + b.cubaL), y1 = g.Y(b.p - b.cubaY);
    if (px >= x0 && px <= x1 && py >= y0 && py <= y1) { VE.sel = b.id; ini({ tipo: 'cuba', it: b, cx0: b.cubaX, cy0: b.cubaY, mov: false }); renderLista(); renderForm(); desenharVista(); return; }
  }
  const h = VE.aba === 'corte' ? null : achar(px, py);
  if (h) {
    VE.sel = h.id; const xv = (px - g.x0) / g.s; ini({ tipo: 'mover', it: h, dx: xv - h.x, dz: VE.aba === 'frontal' ? (g.yP - py) / g.s - h.z : 0, mov: false }); renderLista(); renderForm(); desenharVista();
  } else if (VE.aba === 'corte') { VE.drag = null; VE.toque = { x: e.clientX, y: e.clientY }; } else { VE.sel = null; VE.drag = null; VE.toque = { x: e.clientX, y: e.clientY }; renderLista(); renderForm(); desenharVista(); }   // VE.toque = toque no vazio (para os dois toques)
}
function vMove(e) {
  const d = VE.drag; if (!d || d.cota) return; const [px, py] = pos(e), g = VE.g, F = F_(); if (!g || !F) return;
  if (!d.mov) { if (Math.hypot(px - d.p0[0], py - d.p0[1]) < 5) return; antes(); d.mov = true; }
  const xv = (px - g.x0) / g.s, it = d.it, v = V_();
  if (d.tipo === 'corte') { v.xc = Math.max(0, Math.min(F.L, r10(xv))); }
  else if (d.tipo === 'mover') {
    if (it.tipo === 'PTO') {   // v1.56: pelo centro (de 10 em 10), sem sair da parede
      it.x = Math.max(0, Math.min(F.L, r10(xv - d.dx + it.w / 2))) - it.w / 2;
      if (VE.aba === 'frontal') it.z = Math.max(0, Math.min(S.pe, r10((g.yP - py) / g.s - d.dz + it.h / 2))) - it.h / 2;
      desenharVista(); mini3D(false); renderForm(); return;
    }
    let x = xv - d.dx; x = encX(it, x, F, g); it.x = it.tipo === 'BANCADA' ? Math.max(0, Math.min(F.L - it.w, x)) : Math.max(-it.w + 20, Math.min(F.L - 20, x));   // a pedra não entra na parede
    if (VE.aba === 'frontal' && (it.tipo === 'SUP' || it.tipo === 'BANCADA' || it.tipo === 'PTO')) { let z = (g.yP - py) / g.s - d.dz; it.z = Math.max(0, Math.min(S.pe - it.h, it.tipo === 'PTO' ? r10(z) : encZ(it, z, g))); }
  }
  else if (d.tipo === 'w') {
    let r = xv, grude = false; [F.L].concat(v.itens.filter(o => o.id !== it.id && o.tipo !== 'PTO').map(o => o.x)).forEach(a => { if (Math.abs(r - a) < 14 / g.s) { r = a; grude = true; } });
    it.w = Math.max(20, grude ? r - it.x : r10(r - it.x)); if (it.tipo === 'BANCADA') { it.w = Math.min(it.w, F.L - it.x); ajustarCuba(it); }
  }
  else if (d.tipo === 'cuba') {
    let nx = d.cx0 + (px - d.p0[0]) / g.s, ny = d.cy0 - (py - d.p0[1]) / g.s; nx = Math.round(nx / 10) * 10; ny = Math.round(ny / 10) * 10; const ctr = (it.w - it.cubaL) / 2; if (Math.abs(nx - ctr) <= 8 / g.s) nx = ctr;
    it.cubaX = nx; it.cubaY = ny; ajustarCuba(it);
  }
  else if (d.tipo === 'wl') {
    const dir = it.x + it.w; let l = xv, grude = false; [0].concat(v.itens.filter(o => o.id !== it.id && o.tipo !== 'PTO').map(o => o.x + o.w)).forEach(a => { if (Math.abs(l - a) < 14 / g.s) { l = a; grude = true; } });
    l = Math.min(grude ? l : r10(l), dir - 20); if (it.tipo === 'BANCADA') l = Math.max(0, l); it.x = l; it.w = dir - l; if (it.tipo === 'BANCADA') ajustarCuba(it);
  }
  else if (d.tipo === 'h') {
    let r = (g.yP - py) / g.s, grude = false; [S.pe].concat(v.itens.filter(o => o.id !== it.id && o.tipo !== 'PTO').map(o => o.z)).forEach(a => { if (Math.abs(r - a) < 14 / g.s) { r = a; grude = true; } });
    it.h = Math.max(10, grude ? r - it.z : r10(r - it.z));
  }
  else if (d.tipo === 'p') { const dd = (py - g.Y(0)) / g.s; it.p = Math.max(20, r10(dd)); }
  desenharVista(); mini3D(false); renderForm();
}
function vUp(e) {
  const t = VE.toque; VE.toque = null;
  if (e.type === 'pointerup' && window.criarDuplo) {   // v1.72: dois toques no vazio da vista saem dos comandos
    VE.duplo = VE.duplo || criarDuplo(); const vz = !!t && Math.hypot(e.clientX - t.x, e.clientY - t.y) < 6;
    if (VE.duplo(e.clientX, e.clientY, vz, e.pointerType === 'pen') && vz) { VE.drag = null; sairComandos(); return; }
  }
  const d = VE.drag; VE.drag = null; if (!d) return;
  if (d.cota) { if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 10) pedir(e.clientX, e.clientY, d.cota.tit, d.cota.val, d.cota.cb); return; }
  if (!d.mov && d.it && (d.tipo === 'wl' || d.tipo === 'w' || d.tipo === 'h' || d.tipo === 'p')) { deltaItem(e.clientX, e.clientY, d.it, d.tipo); return; }   // v1.91: toque na seta = somar àquele lado
  if (d.mov) { guardar(); renderLista(); renderForm(); desenharVista(); mini3D(false); }
}

// ============================================================ telas
const telas = {};
function criar(id, montar) { const el = document.createElement('div'); el.className = 'tela'; el.id = id; const wr = document.getElementById('wrap'); wr.parentNode.insertBefore(el, wr); /* v1.66: as telas ficam em #main (a coluna de botões fica à esquerda) */ montar(el); telas[id] = el; return el; }
function mostrar(t) {
  G.migrarVistas(S); migrarPontos(S); arrumarBancadas();
  if (!telas.previa) { criar('telaPrevia', montarPrevia); criar('telaCortes', montarCortes); criar('telaVista', montarVista); telas.previa = q('#telaPrevia'); telas.cortes = q('#telaCortes'); telas.vista = q('#telaVista'); }
  ['previa', 'cortes', 'vista'].forEach(k => { telas[k].style.display = k === t ? 'flex' : 'none'; });
  if (t === 'previa') montarCenaPrevia(true);
  else if (t === 'cortes') requestAnimationFrame(desenharCortes);
  else if (t === 'vista') requestAnimationFrame(() => { renderLista(); renderForm(); desenharVista(); mini3D(true); });
}
function atualizar() {
  G.migrarVistas(S); migrarPontos(S); arrumarBancadas(); if (!telas.previa) return;
  if (telas.previa.style.display === 'flex') montarCenaPrevia(false);
  else if (telas.cortes.style.display === 'flex') desenharCortes();
  else if (telas.vista.style.display === 'flex') { if (!F_()) { setTela('planta'); return; } if (VE.sel && !itemSel()) VE.sel = null; renderLista(); renderForm(); desenharVista(); mini3D(false); }
}
window.addEventListener('resize', () => { if (telas.previa) { atualizar(); if (P3.cena) P3.cena.pedir(); if (VE.cena) VE.cena.pedir(); } });
// v1.52: bancadas na PLANTA (pedido do usuário). Para cada bancada das vistas do pavimento: contorno de cada peça de pedra em planta
// (as mesmas peças do 3D: recorte no pilar, borda, rodabanca), cuba, pontos para as cotas (para dentro da sala) e o texto.
function bancadasPlanta(pv) {
  const r = [];
  Object.keys(pv.vistas || {}).forEach(key => {
    const pr = key.split(':'), ch = pv.chains.find(c => c.id === +pr[0]), v = pv.vistas[key]; if (!ch || !v || +pr[1] >= G.nseg(ch) || G.len(G.segA(ch, +pr[1]), G.segB(ch, +pr[1])) < 1) return;
    const F = G.segFrame(ch, +pr[1], v.inv);
    (v.itens || []).forEach(it => {
      if (it.tipo !== 'BANCADA') return; bancadaDef(it);
      const lv = ladosLivres(v, F, it), pcs = pecasBancada(it, lv[0], lv[1], G.obstVista(pv, F)), M = (x, d) => G.paraMundo(F, it.x + x, d);
      const pecas = pcs.filter(pc => !/^CUBA/.test(pc.nome)).map(pc => { const g = pegada(pc); return [M(g[0], -g[1]), M(g[2], -g[1]), M(g[2], -g[3]), M(g[0], -g[3])]; });
      // cuba: desenhada sempre que tem (cubaOk = false quando bate num pilar e a pedra fica sem o furo: aparece em vermelho)
      const cy = it.p - it.cubaY - it.cubaP, cuba = it.cuba !== 'NENHUMA' ? [M(it.cubaX, cy), M(it.cubaX + it.cubaL, cy), M(it.cubaX + it.cubaL, cy + it.cubaP), M(it.cubaX, cy + it.cubaP)] : null;
      r.push({ key: key, id: it.id, it: it, F: F, livres: lv, pecas: pecas, cuba: cuba, cubaOk: pcs.some(pc => /^CUBA/.test(pc.nome)), M: M, pedra: it.pedra === 'BRANCA' ? 'BRANCA' : 'ESCURA', cor: (PEDRAS[it.pedra] || PEDRAS.ESCURA).cor });
    });
  });
  return r;
}
// mudar largura (cresce para o lado livre, regra da v1.44) ou profundidade de uma bancada pela cota da planta
function mudarBancadaPlanta(pv, key, id, campo, n) {
  const v = pv.vistas && pv.vistas[key], it = v && (v.itens || []).find(o => o.id === id), pr = key.split(':'), ch = pv.chains.find(c => c.id === +pr[0]); if (!it || !ch) return false;
  bancadaDef(it); if (campo === 'w') { if (!(n >= 200)) return false; larguraLivre(v, G.segFrame(ch, +pr[1], v.inv), it, n); } else { if (!(n >= 200)) return false; it.p = n; ajustarCuba(it); }
  return true;
}
// v1.54: cuba pela planta. campo: esq / dir (da ponta da bancada até a cuba), frente (da frente da pedra), fundo (da parede), L / P (tamanho), x / y (cubaX / cubaY direto)
function mudarCuba(pv, key, id, campo, n) {
  const v = pv.vistas && pv.vistas[key], it = v && (v.itens || []).find(o => o.id === id); if (!it || isNaN(n)) return null; bancadaDef(it);
  if (campo === 'esq' || campo === 'x') it.cubaX = n; else if (campo === 'dir') it.cubaX = it.w - it.cubaL - n;
  else if (campo === 'frente' || campo === 'y') it.cubaY = n; else if (campo === 'fundo') it.cubaY = it.p - it.cubaP - n;
  else if (campo === 'L') { if (!(n >= 200)) return null; const c = it.cubaX + it.cubaL / 2; it.cubaL = n; it.cubaX = c - n / 2; }   // tamanho: muda em volta do centro
  else if (campo === 'P') { if (!(n >= 200)) return null; const c = it.cubaY + it.cubaP / 2; it.cubaP = n; it.cubaY = c - n / 2; }
  else if (campo === 'centro') cubaNova(it);
  ajustarCuba(it); it.cubaX = Math.round(it.cubaX * 10) / 10; it.cubaY = Math.round(it.cubaY * 10) / 10; return it;
}
// v1.72: "sair de todos os comandos" nas telas de vistas (chamado pelo sairComandos do index.html): fecha a escolha de ponto e o painel
// Paredes baixas, solta o item escolhido na Vista de parede. Devolve true se mudou algo na tela t (a que está à vista).
function sairComandosVistas(t) {
  let fez = false;
  document.querySelectorAll('.ptoFundo').forEach(f => { f.remove(); if (t === 'vista') fez = true; });
  if (P3.painel) { P3.painel = false; if (t === 'previa' && P3.cena) { fez = true; montarCenaPrevia(false); } }
  VE.drag = null;
  if (VE.sel != null) { VE.sel = null; if (t === 'vista') { fez = true; renderLista(); renderForm(); desenharVista(); mini3D(false); } }
  return fez;
}
window.Vistas = { mostrar: mostrar, atualizar: atualizar, abrirParede: abrirParede, bancadasPlanta: bancadasPlanta, mudarBancada: mudarBancadaPlanta, mudarCuba: mudarCuba, pontosPlanta: pontosPlanta, texPedra: texPedra, sairComandos: sairComandosVistas, pdfAux: { fatias: fatias, uvDe: uvDe, posCorte: posCorte, pavZ: pavZ, LAJE: LAJE, bboxPv: bboxPv, pontoNome: pontoNome, pontoGrupo: pontoGrupo, tamPonto: tamPonto }, _t: { P3, construirPlanta: construirPlanta, fatias: fatias, Cena: Cena, VE: VE, CT: CT }, pegadaMod: pegadaMod };
})();
