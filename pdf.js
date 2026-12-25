// Planta Tablet — PDF do DETALHAMENTO (v1.82; pedido do usuário com o "REFORMA COZINHA - DETALHAMENTO.pdf" dele como modelo):
// folhas A3 deitadas, moldura, carimbo em pé na faixa da direita (logo, contatos, projeto, observações, conteúdo, responsáveis, data,
// escala, revisão, prancha), desenho técnico preto e branco, cotas em metros, título "01 | PLANTA BAIXA ...   ESC: 1/25" e quadro embaixo.
// Folhas: planta baixa (+ quadro de esquadrias), planta de pontos (elétricos / hidráulicos e gás, + legenda), corte A–A e corte B–B.
// O PDF é escrito aqui mesmo (vetorial, sem biblioteca, funciona sem internet), com as fontes Helvetica do próprio PDF:
// as larguras das letras (tabelas WR/WB) são as da Helvetica (= Arial), para centralizar e quebrar os textos.
// Carimbo: os dados do escritório (logo, contatos, responsáveis, observações) ficam SÓ no aparelho (localStorage), nunca no código público.
(function () {
'use strict';
const PT = 72 / 25.4, PW = 420, PH = 297;   // pontos por mm; folha A3 deitada em mm
const WR = [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,0,556,0,222,556,333,1000,556,556,333,1000,667,333,1000,0,611,0,0,222,222,333,333,350,556,1000,333,1000,500,333,944,0,500,667,278,333,556,556,556,556,260,556,333,737,370,556,584,0,737,552,400,549,333,333,333,576,537,333,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,549,611,556,556,556,556,500,556,500], WB = [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,0,556,0,278,556,500,1000,556,556,333,1000,667,333,1000,0,611,0,0,278,278,500,500,350,556,1000,333,1000,556,333,944,0,500,667,278,333,556,556,556,556,280,556,333,737,370,556,584,0,737,552,400,549,333,333,333,576,556,333,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,549,611,611,611,611,611,556,611,556], U80 = [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,8364,0,8218,402,8222,8230,8224,8225,710,8240,352,8249,338,0,381,0,0,8216,8217,8220,8221,8226,8211,8212,732,8482,353,8250,339,0,382,376,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0];
const UNI = {}; for (let b = 32; b < 256; b++) { const u = b >= 128 && b < 160 ? U80[b] : b; if (u && (b < 127 || b >= 128)) UNI[u] = b; }
function bytesWin(s) { const out = []; for (const ch of String(s)) { const u = ch.codePointAt(0), b = u >= 32 && u < 127 ? u : UNI[u]; out.push(b == null ? 63 : b); } return out; }
function larg(s, tam, neg) { const W = neg ? WB : WR; let w = 0; bytesWin(s).forEach(b => { w += W[b] || 556; }); return w / 1000 * tam / PT; }   // mm
function strPdf(s) { return '(' + bytesWin(s).map(b => b === 40 || b === 41 || b === 92 ? '\\' + String.fromCharCode(b) : (b < 32 || b > 126 ? '\\' + b.toString(8).padStart(3, '0') : String.fromCharCode(b))).join('') + ')'; }
function quebrar(txt, max, tam, neg) {   // quebra em linhas de até max mm (palavras inteiras)
  const out = []; String(txt || '').split('\n').forEach(par => {
    let l = ''; par.split(/\s+/).filter(Boolean).forEach(w => { const t = l ? l + ' ' + w : w; if (l && larg(t, tam, neg) > max) { out.push(l); l = w; } else l = t; });
    out.push(l);
  });
  return out;
}
const f = (v) => { const s = (Math.round(v * 100) / 100).toFixed(2).replace(/\.?0+$/, ''); return s === '-0' ? '0' : s; };
const X = (x) => f(x * PT), Y = (y) => f((PH - y) * PT);   // papel em mm (x para a direita, y para baixo) -> pontos do PDF
function corPdf(c, maiusc) {
  if (c == null) return '';
  if (typeof c === 'number') return f(c) + (maiusc ? ' G' : ' g');
  if (typeof c === 'string') { const n = parseInt(c.slice(1), 16); c = [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }
  return c.map(f).join(' ') + (maiusc ? ' RG' : ' rg');
}

// ------------------------------------------------------------------ folha (conteúdo de uma página)
function Folha() { this.c = []; this.ims = {}; }
Folha.prototype.op = function (s) { this.c.push(s); };
Folha.prototype.est = function (o) {   // o.w em pontos; o.dash em mm; o.cor = traço; o.fill = preenchimento
  if (o.w != null) this.op(f(o.w) + ' w');
  this.op('[' + (o.dash || []).map(v => f(v * PT)).join(' ') + '] 0 d');
  if (o.cor != null) this.op(corPdf(o.cor, true));
  if (o.fill != null) this.op(corPdf(o.fill, false));
  this.op((o.cap == null ? 0 : o.cap) + ' J ' + (o.join == null ? 1 : o.join) + ' j');
};
Folha.prototype.cam = function (pts, fechar) { pts.forEach((p, i) => this.op(X(p[0]) + ' ' + Y(p[1]) + (i ? ' l' : ' m'))); if (fechar) this.op('h'); };
Folha.prototype.pintar = function (o) { const fi = o.fill != null, st = o.cor != null; this.op(fi && st ? (o.par ? 'B*' : 'B') : fi ? (o.par ? 'f*' : 'f') : st ? 'S' : 'n'); };
Folha.prototype.linha = function (a, b, o) { o = Object.assign({ w: 0.25, cor: 0 }, o || {}); this.op('q'); this.est(o); this.cam([a, b], false); this.op('S Q'); };
Folha.prototype.poli = function (pts, o) { if (!pts || pts.length < 2) return; o = o || {}; this.op('q'); this.est(o); this.cam(pts, o.fechar !== false); this.pintar(o); this.op('Q'); };
Folha.prototype.polis = function (lst, o) { lst = lst.filter(p => p && p.length > 1); if (!lst.length) return; o = o || {}; this.op('q'); this.est(o); lst.forEach(p => this.cam(p, true)); this.pintar(o); this.op('Q'); };
Folha.prototype.ret = function (x, y, w, h, o) { this.poli([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], o); };
function bez(cx, cy, r, a, b) {   // arco de a até b (rad, no papel) em curvas de Bézier de até 90°
  const n = Math.max(1, Math.ceil(Math.abs(b - a) / (Math.PI / 2))), d = (b - a) / n, k = 4 / 3 * Math.tan(d / 4), out = [];
  for (let i = 0; i < n; i++) {
    const a0 = a + d * i, a1 = a0 + d, p0 = [cx + r * Math.cos(a0), cy + r * Math.sin(a0)], p3 = [cx + r * Math.cos(a1), cy + r * Math.sin(a1)];
    out.push([p0, [p0[0] - k * r * Math.sin(a0), p0[1] + k * r * Math.cos(a0)], [p3[0] + k * r * Math.sin(a1), p3[1] - k * r * Math.cos(a1)], p3]);
  }
  return out;
}
Folha.prototype.arco = function (cx, cy, r, a, b, o) {
  const cs = bez(cx, cy, r, a, b); if (!cs.length) return; o = Object.assign({ w: 0.2, cor: 0 }, o || {}); this.op('q'); this.est(o);
  this.op(X(cs[0][0][0]) + ' ' + Y(cs[0][0][1]) + ' m'); cs.forEach(c => this.op([c[1], c[2], c[3]].map(p => X(p[0]) + ' ' + Y(p[1])).join(' ') + ' c')); this.op('S Q');
};
Folha.prototype.circulo = function (cx, cy, r, o) {
  const cs = bez(cx, cy, r, 0, Math.PI * 2); o = o || {}; this.op('q'); this.est(o);
  this.op(X(cs[0][0][0]) + ' ' + Y(cs[0][0][1]) + ' m'); cs.forEach(c => this.op([c[1], c[2], c[3]].map(p => X(p[0]) + ' ' + Y(p[1])).join(' ') + ' c')); this.op('h'); this.pintar(o); this.op('Q');
};
// hachura em linhas paralelas dentro dos polígonos (grade fixa no papel: as peças vizinhas continuam a mesma hachura)
Folha.prototype.hachura = function (lst, o) {
  o = Object.assign({ passo: 1, ang: 45, w: 0.12, cor: 0.45 }, o || {}); lst = lst.filter(p => p && p.length > 2);
  const a = o.ang * Math.PI / 180, d = [Math.cos(a), -Math.sin(a)], n = [-d[1], d[0]];
  lst.forEach(P => {
    const pn = P.map(p => p[0] * n[0] + p[1] * n[1]), pd = P.map(p => p[0] * d[0] + p[1] * d[1]), t0 = Math.min(...pd) - 1, t1 = Math.max(...pd) + 1;
    this.op('q'); this.cam(P, true); this.op('W n'); this.est({ w: o.w, cor: o.cor });
    for (let k = Math.floor(Math.min(...pn) / o.passo); k <= Math.ceil(Math.max(...pn) / o.passo); k++) { const s = k * o.passo; this.op(X(n[0] * s + d[0] * t0) + ' ' + Y(n[1] * s + d[1] * t0) + ' m ' + X(n[0] * s + d[0] * t1) + ' ' + Y(n[1] * s + d[1] * t1) + ' l'); }
    this.op('S Q');
  });
};
// texto: o.tam em pontos, o.ang em graus (no sentido anti-horário, como se vê), o.alin e/c/d, o.base b (linha de base) / m (meio) / t (topo)
Folha.prototype.texto = function (s, x, y, o) {
  s = String(s == null ? '' : s); if (!s) return 0; o = o || {}; const tam = o.tam || 7, w = larg(s, tam, o.neg), a = (o.ang || 0) * Math.PI / 180;
  const d = [Math.cos(a), -Math.sin(a)], up = [-Math.sin(a), -Math.cos(a)], em = tam / PT;
  const dx = -w * ({ e: 0, c: 0.5, d: 1 }[o.alin || 'e']), dy = { b: 0, m: -0.36 * em, t: -0.72 * em }[o.base || 'b'];
  const p = [x + d[0] * dx + up[0] * dy, y + d[1] * dx + up[1] * dy];
  this.op('BT ' + corPdf(o.cor == null ? 0 : o.cor, false) + ' /' + (o.neg ? 'F2' : 'F1') + ' ' + f(tam) + ' Tf ' + [Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a)].map(v => f(v)).join(' ') + ' ' + X(p[0]) + ' ' + Y(p[1]) + ' Tm ' + strPdf(s) + ' Tj ET');
  return w;
};
Folha.prototype.imagem = function (nome, x, y, w, h) { this.ims[nome] = 1; this.op('q ' + f(w * PT) + ' 0 0 ' + f(h * PT) + ' ' + X(x) + ' ' + Y(y + h) + ' cm /' + nome + ' Do Q'); };

// ------------------------------------------------------------------ montagem do arquivo PDF
const enc = (s) => { const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i) & 255; return u; };
async function deflate(u8) {
  if (typeof CompressionStream === 'undefined') return null;
  try { const st = new Blob([u8]).stream().pipeThrough(new CompressionStream('deflate')); return new Uint8Array(await new Response(st).arrayBuffer()); } catch (e) { return null; }
}
async function montarPdf(folhas, imagens) {
  const partes = [], offs = []; let pos = 0;
  const add = (x) => { const u = typeof x === 'string' ? enc(x) : x; partes.push(u); pos += u.length; };
  const obj = async (n, dic, dados) => {
    offs[n] = pos;
    if (!dados) { add(n + ' 0 obj\n' + dic + '\nendobj\n'); return; }
    const z = await deflate(dados), b = z || dados;
    add(n + ' 0 obj\n' + dic.replace(/>>\s*$/, '') + ' /Length ' + b.length + (z ? ' /Filter /FlateDecode' : '') + ' >>\nstream\n'); add(b); add('\nendstream\nendobj\n');
  };
  add('%PDF-1.4\n'); add(new Uint8Array([37, 226, 227, 207, 211, 10]));
  const nomes = Object.keys(imagens), nImg = {}; let prox = 5;
  nomes.forEach(k => { nImg[k] = prox++; });
  const nPag = folhas.map(() => { const p = prox; prox += 2; return p; });
  await obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  await obj(2, '<< /Type /Pages /Count ' + folhas.length + ' /Kids [' + nPag.map(n => n + ' 0 R').join(' ') + '] >>');
  await obj(3, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  await obj(4, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  for (const k of nomes) { const im = imagens[k]; offs[nImg[k]] = pos; add(nImg[k] + ' 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + im.w + ' /Height ' + im.h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + im.bytes.length + ' >>\nstream\n'); add(im.bytes); add('\nendstream\nendobj\n'); }
  for (let i = 0; i < folhas.length; i++) {
    const fl = folhas[i], xo = Object.keys(fl.ims).filter(k => nImg[k]).map(k => '/' + k + ' ' + nImg[k] + ' 0 R').join(' ');
    await obj(nPag[i], '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + f(PW * PT) + ' ' + f(PH * PT) + '] /Resources << /Font << /F1 3 0 R /F2 4 0 R >>' + (xo ? ' /XObject << ' + xo + ' >>' : '') + ' >> /Contents ' + (nPag[i] + 1) + ' 0 R >>');
    await obj(nPag[i] + 1, '<< >>', enc(fl.c.join('\n')));
  }
  const xref = pos; let t = 'xref\n0 ' + prox + '\n0000000000 65535 f \n'; for (let n = 1; n < prox; n++) t += String(offs[n] || 0).padStart(10, '0') + ' 00000 n \n';
  add(t + 'trailer\n<< /Size ' + prox + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n');
  return new Blob(partes, { type: 'application/pdf' });
}
function jpegDe(url) {   // imagem qualquer (data URL) -> JPEG em fundo branco, para o PDF (DCTDecode)
  return new Promise((ok) => {
    if (!url) { ok(null); return; } const im = new Image();
    im.onload = () => { const k = Math.min(1, 900 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k)); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); const b = atob(c.toDataURL('image/jpeg', 0.92).split(',')[1]); ok({ bytes: enc(b), w: c.width, h: c.height }); };
    im.onerror = () => ok(null); im.src = url;
  });
}

// ------------------------------------------------------------------ moldura e carimbo (posições do modelo do usuário, em pontos a partir do topo)
const M = (v) => v / PT;   // pontos do modelo -> mm
const AREA = { x0: M(57) + 8, x1: M(1086) - 8, y0: M(20) + 7, y1: M(822) - 6 };   // onde cabem desenho, título e quadro
function carimbo(fl, c, info) {
  const cin = 0.42, preto = 0.08, fina = { w: 0.1, cor: 0.5 };
  fl.polis([[[M(57), M(20)], [M(1171), M(20)], [M(1171), M(822)], [M(57), M(822)]]], { w: 0.25, cor: 0.4 });   // moldura
  fl.linha([M(1086), M(20)], [M(1086), M(822)], { w: 0.25, cor: 0.4 });
  [[1086, 106, 1171], [1090, 163, 1166], [1090, 336, 1166, 0.2], [1090, 521, 1166, 0.2], [1090, 652, 1166], [1090, 680, 1166], [1090, 709, 1166], [1086, 737, 1171]].forEach(l => fl.linha([M(l[0]), M(l[1])], [M(l[2]), M(l[1])], { w: l[3] || 0.1, cor: 0.5 }));
  if (info.logo) { const bx = [M(1090), M(24), M(1167) - M(1090), M(103) - M(24)], k = Math.min(bx[2] / info.logo.w, bx[3] / info.logo.h), w = info.logo.w * k, h = info.logo.h * k; fl.imagem('Logo', bx[0] + (bx[2] - w) / 2, bx[1] + (bx[3] - h) / 2, w, h); }
  const ct = String(c.contatos || '').split('\n').map(s => s.trim()).filter(Boolean), y0 = (106 + 163) / 2 - ct.length * 4.75 / 2 + 3.3;
  ct.forEach((s, i) => fl.texto(s, M(1128.5), M(y0 + i * 4.75), { tam: 4, alin: 'c', cor: preto }));
  // projeto (em pé, de baixo para cima, começando em 330,6 pt)
  const yb = M(330.6), vert = (s, xb, tam, o) => fl.texto(s, M(xb), yb, Object.assign({ tam: tam, ang: 90, cor: preto }, o || {}));
  vert(c.tipo, 1095.6, 5, { cor: cin }); let xb = 1104;
  quebrar(c.titulo, M(160), 10).slice(0, 3).forEach((s, i) => { vert(s, xb + i * 12, 10); }); xb += (Math.min(3, quebrar(c.titulo, M(160), 10).length) - 1) * 12 + 10.4;
  quebrar(c.endereco, M(160), 5).slice(0, 3).forEach((s, i) => vert(s, xb + i * 6, 5)); xb += (Math.max(1, Math.min(3, quebrar(c.endereco, M(160), 5).length)) - 1) * 6 + 12.9;
  if (xb < 1158) { vert('PROPRIETÁRIOS', xb, 5, { cor: cin }); quebrar(c.proprietarios, M(160), 5).slice(0, Math.max(1, Math.floor((1165 - xb - 10.9) / 6) + 1)).forEach((s, i) => vert(s, xb + 10.9 + i * 6, 5)); }
  // observações especiais
  fl.texto('OBSERVAÇÕES ESPECIAIS', M(1096.2), M(428.5), { tam: 6, ang: 90, alin: 'c', cor: cin });
  let xo = 1106.9; String(c.observacoes || '').split('\n').map(s => s.trim()).filter(Boolean).forEach(item => {
    quebrar(item, M(172), 3).forEach((s, i) => {
      if (xo > 1165) return; const m = i === 0 && /^(\d+[.)-]?)/.exec(s);
      if (m) { const w0 = fl.texto(m[1], M(xo), M(512.7), { tam: 3, ang: 90, neg: true, cor: preto }); fl.texto(s.slice(m[1].length), M(xo), M(512.7) - w0, { tam: 3, ang: 90, cor: preto }); }
      else fl.texto(s, M(xo), M(512.7), { tam: 3, ang: 90, cor: preto });
      xo += 3.6;
    });
  });
  // conteúdo da folha
  fl.texto('CONTEÚDO', M(1095.8), M(647.6), { tam: 5, ang: 90, cor: cin });
  let tc = 14, lc = quebrar(info.conteudo, M(122), tc); if (lc.length > 2) { tc = 10.5; lc = quebrar(info.conteudo, M(122), tc).slice(0, 3); }
  lc.forEach((s, i) => fl.texto(s, M(1110.7 + i * (tc + 2.9)), M(648.7), { tam: tc, ang: 90, cor: preto }));
  fl.texto(c.etapa, M(1162), M(647.9), { tam: 5, ang: 90, cor: cin });
  // responsáveis, data, escala, revisão e prancha
  const etq = (s, yy) => fl.texto(s, M(1091.9), M(yy), { tam: 5, cor: cin });
  etq('RESPONSÁVEIS TÉCNICOS', 660.4); String(c.responsaveis || '').split('\n').map(s => s.trim()).filter(Boolean).slice(0, 2).forEach((s, i) => fl.texto(s, M(1092.3), M(669.6 + i * 7.2), { tam: 6, cor: preto }));
  etq('DATA', 689.2); fl.texto(c.data, M(1126.7), M(703.6), { tam: 10, alin: 'c', cor: preto });
  etq('ESCALA', 716.6); fl.texto(info.escala, M(1126.7), M(729.3), { tam: 10, alin: 'c', cor: preto });
  etq('REVISÃO', 749.2); fl.texto(c.revisao, M(1091.3), M(765.5), { tam: 10, cor: preto });
  fl.texto('PRANCHA', M(1091.7), M(781), { tam: 6, cor: cin });
  fl.texto(String(info.n).padStart(2, '0') + '/' + String(info.total).padStart(2, '0'), M(1129), M(810.3), { tam: 22, alin: 'c', cor: preto });
}

// ------------------------------------------------------------------ cotas no papel (linha, risquinho a 45°, linhas de chamada, texto em metros)
const metros = (v, semM) => (v / 1000).toFixed(2).replace('.', ',') + (semM ? '' : ' m');
function normLeit(a) { while (a > 90 + 1e-6) a -= 180; while (a <= -90 + 1e-6) a += 180; return a; }
function cota(fl, A, B, val, o) {   // A, B no papel; o.de = [pA, pB] pontos da peça medida (linhas de chamada); o.tam
  o = o || {}; const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy); if (L < 0.3) return; const u = [dx / L, dy / L];
  fl.linha(A, B, { w: 0.2 });
  const t = [(u[0] - u[1]) * 0.75, (u[1] + u[0]) * 0.75]; [A, B].forEach(p => fl.linha([p[0] - t[0], p[1] - t[1]], [p[0] + t[0], p[1] + t[1]], { w: 0.45 }));
  if (o.de) o.de.forEach((q, i) => { const p = i ? B : A, v = [p[0] - q[0], p[1] - q[1]], l = Math.hypot(v[0], v[1]); if (l < 1.2) return; const e = [v[0] / l, v[1] / l]; fl.linha([q[0] + e[0] * 1, q[1] + e[1] * 1], [p[0] + e[0] * 1.5, p[1] + e[1] * 1.5], { w: 0.15, cor: 0.25 }); });
  const tam = o.tam || 6.5, ang = normLeit(-Math.atan2(dy, dx) * 180 / Math.PI), ar = ang * Math.PI / 180, up = [-Math.sin(ar), -Math.cos(ar)], dir = [Math.cos(ar), -Math.sin(ar)];
  let s = metros(val), w = larg(s, tam); if (w + 1 > L) { s = metros(val, true); w = larg(s, tam); }
  const sobe = w + 1 > L ? 3.7 : 0.9;   // peça curta: o número sobe uma "linha" (não fica em cima do número vizinho)
  const em = tam / PT, p = [(A[0] + B[0]) / 2 + up[0] * sobe, (A[1] + B[1]) / 2 + up[1] * sobe], hw = w / 2 + 0.35, h0 = -0.22 * em, h1 = 0.8 * em;
  fl.poli([[p[0] - dir[0] * hw + up[0] * h0, p[1] - dir[1] * hw + up[1] * h0], [p[0] + dir[0] * hw + up[0] * h0, p[1] + dir[1] * hw + up[1] * h0], [p[0] + dir[0] * hw + up[0] * h1, p[1] + dir[1] * hw + up[1] * h1], [p[0] - dir[0] * hw + up[0] * h1, p[1] - dir[1] * hw + up[1] * h1]], { fill: 1 });   // fundo branco: o número aparece em cima da hachura / parede cortada
  fl.texto(s, p[0], p[1], { tam: tam, ang: ang, alin: 'c', base: 'b' });
}

// ------------------------------------------------------------------ escala automática
const ESCALAS = [20, 25, 50, 75, 100, 125, 150, 200, 250, 500, 1000];
function escolherEscala(wMundo, hMundo, extraW, extraH, areaW, areaH) { for (const e of ESCALAS) if (wMundo / e + extraW <= areaW && hMundo / e + extraH <= areaH) return e; return ESCALAS[ESCALAS.length - 1]; }

// ------------------------------------------------------------------ título e quadros embaixo do desenho
function titulo(fl, x, y, txt) { fl.texto(txt, x, y, { tam: 11, neg: true }); }
function quadro(fl, x, y, cols, linhas) {   // cols: [{t, w}]; linhas: [[cel, ...]] (cel = texto ou função(x, y, w, h) que desenha)
  const hc = 7.5, hl = 7; let cx = x; const W = cols.reduce((s, c) => s + c.w, 0);
  fl.ret(x, y, W, hc + hl * linhas.length, { w: 0.35, cor: 0 });
  cols.forEach((c, i) => { fl.texto(c.t, cx + c.w / 2, y + hc / 2, { tam: 6.5, neg: true, alin: 'c', base: 'm' }); if (i) fl.linha([cx, y], [cx, y + hc + hl * linhas.length], { w: 0.25 }); cx += c.w; });
  linhas.forEach((ln, r) => {
    const yy = y + hc + hl * r; fl.linha([x, yy], [x + W, yy], { w: 0.25 }); let xx = x;
    ln.forEach((cel, i) => { const c = cols[i]; if (typeof cel === 'function') cel(xx, yy, c.w, hl); else fl.texto(cel, xx + c.w / 2, yy + hl / 2, { tam: i === 0 ? 8 : 6, alin: 'c', base: 'm' }); xx += c.w; });
  });
  return hc + hl * linhas.length;
}

// ------------------------------------------------------------------ planta (paredes, vãos, pilares, bancada) no estilo técnico
function base(fl, pv, T, esc, op) {
  const sPap = 1 / esc;
  pv.chains.forEach(ch => {   // paredes: fundo branco, hachura fina, contorno sem a linha das emendas de canto
    const pgs = G.chainPolys(ch), n = G.nseg(ch), P = pgs.map(pg => pg.pts.map(T)), div = ch.tipo === 'DIVISORIA';
    fl.polis(P, { fill: 1 });
    fl.hachura(P, div ? { passo: 0.8, ang: -45, w: 0.1, cor: 0.6 } : { passo: 1.1, ang: 45, w: 0.12, cor: 0.5 });
    pgs.forEach((pg, i) => { const q = P[i], k = pg.k, st = { w: div ? 0.3 : 0.45 }; fl.linha(q[0], q[1], st); fl.linha(q[3], q[2], st); if (!(ch.closed || k < n - 1)) fl.linha(q[1], q[2], st); if (!(ch.closed || k > 0)) fl.linha(q[3], q[0], st); });
  });
  const bancs = window.Vistas && Vistas.bancadasPlanta ? Vistas.bancadasPlanta(pv) : [];
  bancs.forEach(b => {   // pedra: só o contorno de fora (risca todas as peças e pinta de branco por cima)
    const P = b.pecas.map(pg => pg.map(T)); fl.polis(P, { w: 0.5, cor: 0 }); fl.polis(P, { fill: 1 });
    if (b.cuba) { fl.poli(b.cuba.map(T), { w: 0.25, cor: 0, fill: 1 }); const it = b.it, c = T(b.M(it.cubaX + it.cubaL / 2, it.p - it.cubaY - it.cubaP / 2)); fl.circulo(c[0], c[1], Math.max(0.7, 40 * sPap), { w: 0.2, cor: 0 }); }
  });
  pv.pilares.forEach(p => { fl.poli(G.pilarPoly(p).map(T), { fill: 0.62, cor: 0, w: 0.45 }); });
  pv.portas.forEach(po => {   // vãos como na planta de arquitetura (mesma regra da tela)
    const ch = pv.chains.find(c => c.id === po.chain); if (!ch) return; const pg = G.portaPoly(ch, po), E = eixosVao(ch, po); if (!pg || !E) return;
    fl.poli(pg.map(T), { fill: 1, cor: 1, w: 1.2 });
    const Pp = (t, off, ex) => T(E.P(t, off, ex)), s0 = po.t - po.larg / 2, s1 = po.t + po.larg / 2;
    if (po.tipo === 'JANELA') {
      const alta = G.abertura(po, S.pe, S.ph || 2100).zi >= CORTE_PLANTA, e = Math.abs(E.fo - E.oo), md = (E.fo + E.oo) / 2, g = Math.min(e * 0.6, Math.max(e * 0.24, 1.1 * esc));
      fl.linha(Pp(s0, E.fo, 0), Pp(s1, E.fo, 0), { w: alta ? 0.45 : 0.2 }); fl.linha(Pp(s0, E.oo, 0), Pp(s1, E.oo, 0), { w: alta ? 0.45 : 0.2 });
      [-1, 1].forEach(z => fl.linha(Pp(s0, md + z * g / 2, 0), Pp(s1, md + z * g / 2, 0), { w: 0.3, dash: alta ? [1.2, 0.8] : null }));
    } else if (po.folha !== 'NENHUMA') {
      const sw = po.abre === -1 ? -1 : 1, face = sw === 1 ? E.fo : E.oo, th = po.dob === 1 ? s1 : s0, to = po.dob === 1 ? s0 : s1, lf = 35, dr = th === s0 ? 1 : -1;
      fl.poli([Pp(th, face, 0), Pp(th + dr * lf, face, 0), Pp(th + dr * lf, face, sw * po.larg), Pp(th, face, sw * po.larg)], { w: 0.35, cor: 0, fill: 1 });
      const H = Pp(th, face, 0), Tt = Pp(th, face, sw * po.larg), O = Pp(to, face, 0), a1 = Math.atan2(Tt[1] - H[1], Tt[0] - H[0]), a2 = Math.atan2(O[1] - H[1], O[0] - H[0]);
      let d = a2 - a1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
      fl.arco(H[0], H[1], po.larg * sPap, a1, a1 + d, { w: 0.18 });
    }
    fl.linha(Pp(s0, E.fo, 0), Pp(s0, E.oo, 0), { w: 0.45 }); fl.linha(Pp(s1, E.fo, 0), Pp(s1, E.oo, 0), { w: 0.45 });
  });
  if (op.ambientes) {   // nome e área de cada ambiente fechado (face da sala)
    let i = 0; pv.chains.filter(ch => ch.closed).forEach(ch => {
      const pts = []; for (let k = 0; k < G.nseg(ch); k++) { const F = G.faceSeg(ch, k); if (F && F.a) pts.push(F.a); } if (pts.length < 3) return;
      let A = 0, cx = 0, cy = 0; pts.forEach((p, j) => { const q = pts[(j + 1) % pts.length], cr = p[0] * q[1] - q[0] * p[1]; A += cr; cx += (p[0] + q[0]) * cr; cy += (p[1] + q[1]) * cr; }); if (Math.abs(A) < 1) return;
      cx /= 3 * A; cy /= 3 * A; const c = T([cx, cy]), nome = (pv.amb && pv.amb[i]) || (i === 0 ? (S.nome || 'AMBIENTE') : 'AMBIENTE ' + (i + 1)); i++;
      fl.texto(String(nome).toUpperCase(), c[0], c[1] - 1, { tam: 10, alin: 'c' }); fl.texto('ÁREA = ' + (Math.abs(A) / 2 / 1e6).toFixed(2).replace('.', ',') + ' m²', c[0], c[1] + 4, { tam: 9, alin: 'c' });
    });
  }
}
function bboxMundo(pv) { const b = Vistas.pdfAux.bboxPv(pv); return b; }

// ------------------------------------------------------------------ folha: PLANTA BAIXA (cotas por fora, esquadrias numeradas, quadro de esquadrias, linhas dos cortes)
function esquadrias(pv) {   // agrupa vãos iguais (portas primeiro); ref de cada vão
  const grupos = [], ref = {};
  const desc = (po) => po.tipo === 'JANELA' ? 'JANELA' : (po.folha === 'NENHUMA' ? 'VÃO SEM PORTA' : 'PORTA DE GIRO');
  ['P', 'J'].forEach(tp => pv.portas.filter(po => (po.tipo === 'JANELA') === (tp === 'J')).forEach(po => {
    const ab = G.abertura(po, S.pe, S.ph || 2100), d = desc(po) + (po.tipo === 'JANELA' ? ' - PEITORIL ' + metros(ab.zi, true) + ' M' : ''), dim = metros(po.larg, true) + ' X ' + metros(ab.zf - ab.zi, true) + ' M';
    let g = grupos.find(x => x.tp === tp && x.d === d && x.dim === dim); if (!g) { g = { tp: tp, d: d, dim: dim, q: 0, ref: 0 }; grupos.push(g); }
    g.q++; ref[po.id] = g;
  }));
  grupos.forEach((g, i) => { g.ref = i + 1; });
  return { grupos: grupos, ref: ref };
}
function folhaPlanta(pv, cfg, nomeAmb) {
  const b = bboxMundo(pv); if (!b) return null;
  const eq = esquadrias(pv), linhas = Math.max(eq.grupos.filter(g => g.tp === 'P').length, eq.grupos.filter(g => g.tp === 'J').length);
  const hQ = linhas ? 7.5 + 7 * linhas + 3 : 0, aw = AREA.x1 - AREA.x0, ah = AREA.y1 - AREA.y0 - 10 - hQ, ext = 2 * 26;   // cotas por fora (8 e 15 mm) + linhas dos cortes (22 mm)
  const esc = escolherEscala(b.x1 - b.x0, b.y1 - b.y0, ext, ext, aw, ah), wP = (b.x1 - b.x0) / esc, hP = (b.y1 - b.y0) / esc;
  const ox = AREA.x0 + (aw - wP) / 2 - b.x0 / esc, oyTop = AREA.y0 + (ah - hP) / 2, T = (p) => [ox + p[0] / esc, oyTop + (b.y1 - p[1]) / esc];
  const fl = new Folha(); base(fl, pv, T, esc, { ambientes: true });
  if (window.Obra && Obra.pdfPlanta) Obra.pdfPlanta(fl, pv, T, esc);   /* v2.02: anotações, fotos (F01…) e avisos de prumo/nível */
  // cotas das paredes (como na tela: cadeia a 8 mm por fora quando tem vão/pilar, geral a 15 mm)
  pv.chains.forEach(ch => {
    const auto = G.ladoAuto(ch), oo = auto ? 0 : ch.esp;
    for (let k = 0; k < G.nseg(ch); k++) {
      const a = G.segA(ch, k), bb = G.segB(ch, k), Ls = G.len(a, bb), F = G.faceSeg(ch, k); if (Ls < 1 || !F || F.L < 1) continue;
      const ux = (bb[0] - a[0]) / Ls, uy = (bb[1] - a[1]) / Ls, nl = [uy * ch.lado, -ux * ch.lado], rn = [uy * F.dir, -ux * F.dir];
      const tA = (F.a[0] - a[0]) * ux + (F.a[1] - a[1]) * uy, tB = (F.b[0] - a[0]) * ux + (F.b[1] - a[1]) * uy;
      const W = (t, mm) => T([a[0] + ux * t + nl[0] * oo - rn[0] * mm * esc, a[1] + uy * t + nl[1] * oo - rn[1] * mm * esc]);
      const els = elementosFace(ch, k, null, pv), og = els.length ? 15 : 8;
      cota(fl, W(tA, og), W(tB, og), F.L, { de: [W(tA, 0), W(tB, 0)] });
      if (els.length) {
        const ff = faixaFace(ch, k), pc = []; let cur = ff[0];
        els.forEach(e => { const s0 = Math.max(ff[0], e.s0), s1 = Math.min(ff[1], e.s1); if (s0 - cur > 0.5) pc.push([cur, s0]); if (s1 - s0 > 0.5) pc.push([s0, s1]); cur = Math.max(cur, s1); });
        if (ff[1] - cur > 0.5) pc.push([cur, ff[1]]);
        pc.forEach(q => cota(fl, W(q[0], 8), W(q[1], 8), q[1] - q[0], { de: [W(q[0], 0), W(q[1], 0)] }));
      }
    }
  });
  // bancada: largura na frente e profundidade na ponta livre
  (Vistas.bancadasPlanta(pv) || []).forEach(bc => {
    const it = bc.it, Mm = bc.M, off = 6 * esc;
    cota(fl, T(Mm(0, it.p + off)), T(Mm(it.w, it.p + off)), it.w, { de: [T(Mm(0, it.p)), T(Mm(it.w, it.p))] });
    const xp = bc.livres[1] ? it.w + off : bc.livres[0] ? -off : it.w - 8 * esc, xe = xp > it.w ? it.w : xp < 0 ? 0 : xp;
    cota(fl, T(Mm(xp, 0)), T(Mm(xp, it.p)), it.p, { de: [T(Mm(xe, 0)), T(Mm(xe, it.p))] });
  });
  // número da esquadria (círculo do lado da sala, no meio do vão)
  pv.portas.forEach(po => { const ch = pv.chains.find(c => c.id === po.chain), E = ch && eixosVao(ch, po), g = eq.ref[po.id]; if (!E || !g) return; const c = T(E.P(po.t, E.fo, 6.5 * esc)); fl.circulo(c[0], c[1], 2.6, { w: 0.25, cor: 0, fill: 1 }); fl.texto(String(g.ref).padStart(2, '0'), c[0], c[1], { tam: 6.5, alin: 'c', base: 'm' }); });
  // linhas dos cortes A–A e B–B (traço e ponto) com a letra e a seta do lado para onde se olha
  const A = Vistas.pdfAux, mg = 22 * esc;
  [['L', 'A'], ['T', 'B']].forEach(([e, l]) => {
    const pos = A.posCorte(pv, e), p0 = e === 'L' ? [b.x0 - mg, pos] : [pos, b.y0 - mg], p1 = e === 'L' ? [b.x1 + mg, pos] : [pos, b.y1 + mg], P0 = T(p0), P1 = T(p1);
    fl.linha(P0, P1, { w: 0.25, dash: [6, 1.2, 0.8, 1.2] });
    const vis = e === 'L' ? [0, -1] : [1, 0];   // A–A olha para cima, B–B para a direita (no papel)
    [P0, P1].forEach(P => { fl.circulo(P[0], P[1], 3, { w: 0.3, cor: 0, fill: 1 }); fl.texto(l, P[0], P[1], { tam: 8, neg: true, alin: 'c', base: 'm' }); const t = [P[0] + vis[0] * 4.2, P[1] + vis[1] * 4.2], pr = [-vis[1], vis[0]]; fl.poli([[t[0] + vis[0] * 2, t[1] + vis[1] * 2], [t[0] + pr[0] * 1.3, t[1] + pr[1] * 1.3], [t[0] - pr[0] * 1.3, t[1] - pr[1] * 1.3]], { fill: 0 }); });
  });
  const yT = oyTop + hP + 30; titulo(fl, AREA.x0 + 4, Math.min(yT, AREA.y1 - hQ - 3), '01 | PLANTA BAIXA ' + nomeAmb + '   ESC: 1/' + esc);
  if (linhas) {
    const cols = [{ t: 'REF.', w: 15 }, { t: 'ESQUADRIAS', w: 76 }, { t: 'DIMENSÕES GERAIS', w: 54 }, { t: 'QTD.', w: 15 }], yq = Math.min(yT, AREA.y1 - hQ - 3) + 4;
    ['P', 'J'].forEach((tp, i) => { const gs = eq.grupos.filter(g => g.tp === tp); if (gs.length) quadro(fl, AREA.x0 + 4 + i * 166, yq, cols, gs.map(g => [String(g.ref).padStart(2, '0'), g.d, g.dim, String(g.q).padStart(2, '0')])); });
  }
  return { fl: fl, esc: esc, conteudo: 'PLANTA BAIXA ' + nomeAmb };
}

// ------------------------------------------------------------------ folha: PLANTA DE PONTOS (símbolos da legenda do usuário + quadro com quantidades)
function simbolo(fl, o, c0, n, r) {   // o: { tom, key, quadro, nt, nk, letra, z, va, circ }; c0 no papel, na face; n = para a sala (papel)
  const e = [-n[1], n[0]], off = (o.tom && o.key) ? r * 1.15 : 0, c = [c0[0] + n[0] * (r + 0.8), c0[1] + n[1] * (r + 0.8)], lado = (d) => [c[0] + e[0] * d, c[1] + e[1] * d], st = { w: 0.3, cor: 0, fill: 1 };
  if (o.tom) {
    const sh = o.key ? -off : 0, at = (dn, de) => [c0[0] + n[0] * dn + e[0] * (de + sh), c0[1] + n[1] * dn + e[1] * (de + sh)];
    const sq = r * 0.6, b0 = sq + r * 0.85, bw = r * 0.85, th = r * 1.5, A = at(b0, -bw), B = at(b0, bw), Tt = at(b0 + th, 0), Mm = at(b0, 0);
    fl.poli([at(0, -sq / 2), at(0, sq / 2), at(sq, sq / 2), at(sq, -sq / 2)], st); fl.linha(at(sq, 0), at(b0, 0), { w: 0.3 });
    fl.poli([A, B, Tt], { fill: 1 }); if (o.z > 1400) fl.poli([A, B, Tt], { fill: 0 }); else if (o.z > 600) fl.poli([A, Mm, Tt], { fill: 0 }); fl.poli([A, B, Tt], { w: 0.3, cor: 0 });
  }
  if (o.key) { const cc = lado(o.tom ? off : 0); fl.circulo(cc[0], cc[1], r * 0.8, st); if (o.nk >= 2) fl.linha([cc[0] - e[0] * r * 0.8, cc[1] - e[1] * r * 0.8], [cc[0] + e[0] * r * 0.8, cc[1] + e[1] * r * 0.8], { w: 0.3 }); if (o.nk >= 3) fl.linha([cc[0] - n[0] * r * 0.8, cc[1] - n[1] * r * 0.8], [cc[0] + n[0] * r * 0.8, cc[1] + n[1] * r * 0.8], { w: 0.3 }); }
  if (o.quadro) { const q = [[-0.6, -1], [0.6, -1], [0.6, 1], [-0.6, 1]].map(v => [c[0] + e[0] * r * v[0] + n[0] * r * v[1], c[1] + e[1] * r * v[0] + n[1] * r * v[1]]); fl.poli(q, st); fl.linha(q[0], q[2], { w: 0.3 }); }
  if (!o.tom && !o.key && !o.quadro) { fl.circulo(c[0], c[1], r * 0.8, st); fl.texto(o.letra, c[0], c[1], { tam: Math.max(4, r * 0.9 * PT), neg: true, alin: 'c', base: 'm' }); }
}
function folhaPontos(pv, cfg, nomeAmb, grupo) {
  const b = bboxMundo(pv); if (!b) return null; const A = Vistas.pdfAux;
  const lst = Vistas.pontosPlanta(pv).filter(o => grupo === 'E' ? A.pontoGrupo(o.cod) === 'E' : A.pontoGrupo(o.cod) !== 'E'); if (!lst.length) return null;
  const tipos = []; lst.forEach(o => { const z = Math.round(o.z / 10) * 10; let t = tipos.find(x => x.cod === o.cod && x.z === z); if (!t) { t = { cod: o.cod, z: z, o: o, q: 0 }; tipos.push(t); } t.q++; });
  const hQ = 7.5 + 7 * tipos.length + 3, aw = AREA.x1 - AREA.x0, ah = AREA.y1 - AREA.y0 - 10 - hQ, ext = 2 * 16;
  const esc = escolherEscala(b.x1 - b.x0, b.y1 - b.y0, ext, ext, aw, ah), wP = (b.x1 - b.x0) / esc, hP = (b.y1 - b.y0) / esc;
  const ox = AREA.x0 + (aw - wP) / 2 - b.x0 / esc, oyTop = AREA.y0 + (ah - hP) / 2, T = (p) => [ox + p[0] / esc, oyTop + (b.y1 - p[1]) / esc];
  const fl = new Folha(); base(fl, pv, T, esc, { ambientes: true });
  const r = 2.1;
  lst.forEach(o => {
    const c0 = T(o.p), n = [o.n[0], -o.n[1]]; simbolo(fl, o, c0, n, r);
    const e = [-n[1], n[0]], tx = [c0[0] + n[0] * (r * 3.6) , c0[1] + n[1] * (r * 3.6)];
    const lab = o.tom ? (o.nt > 1 ? o.nt + 'x' : '') + Math.round(o.va == null ? 100 : o.va) + 'VA' + (o.circ ? '  -' + o.circ + '-' : '') : 'H=' + metros(o.z, true) + 'm';
    fl.texto(lab, tx[0] + e[0] * 0, tx[1] + e[1] * 0, { tam: 4.5, alin: 'c', base: 'm' });
  });
  const titulo1 = grupo === 'E' ? 'PONTOS ELÉTRICOS' : 'PONTOS HIDRÁULICOS E GÁS', yT = Math.min(oyTop + hP + 16 + 4, AREA.y1 - hQ - 3);
  titulo(fl, AREA.x0 + 4, yT, '01 | PLANTA DE ' + titulo1 + ' ' + nomeAmb + '   ESC: 1/' + esc);
  const cols = [{ t: 'REF.', w: 18 }, { t: grupo === 'E' ? 'COMPONENTE ELÉTRICO' : 'PONTO', w: 92 }, { t: 'ALTURA (CENTRO)', w: 40 }, { t: 'QTD.', w: 15 }];
  quadro(fl, AREA.x0 + 4, yT + 4, cols, tipos.map(t => [(x, y, w, h) => simbolo(fl, t.o, [x + w / 2 - r * 1.6, y + h / 2], [1, 0], r * 0.85), A.pontoNome(t.cod).toUpperCase(), metros(t.z), String(t.q).padStart(2, '0')]));
  return { fl: fl, esc: esc, conteudo: titulo1 + ' ' + nomeAmb };
}

// ------------------------------------------------------------------ folha: CORTE (A–A longitudinal, B–B transversal)
function folhaCorte(eixo, cfg) {
  const A = Vistas.pdfAux, UV = A.uvDe(eixo), us = [];
  S.pavs.forEach(p => { const bb = A.bboxPv(p); if (bb) [[bb.x0, bb.y0], [bb.x1, bb.y0], [bb.x0, bb.y1], [bb.x1, bb.y1]].forEach(t => us.push(UV(t)[0])); }); if (!us.length) return null;
  const fs = S.pavs.map((p, i) => ({ pv: p, z0: A.pavZ(i), r: A.fatias(p, eixo, A.posCorte(p, eixo)) }));
  const umin = Math.min(...us), umax = Math.max(...us), LJ = A.LAJE(), zMax = A.pavZ(S.pavs.length - 1) + S.pe, zMin = -LJ;
  const aw = AREA.x1 - AREA.x0, ah = AREA.y1 - AREA.y0 - 10, exW = 14 + 18 + (fs.some(fx => fx.r.vaosCorte.length) ? 10 : 0), exH = 6 + 21;   // nível à esquerda; pé-direito (e cotas de vão) à direita; cotas embaixo
  const esc = escolherEscala(umax - umin, zMax - zMin, exW, exH, aw, ah), wP = (umax - umin) / esc, hP = (zMax - zMin) / esc;
  const x0 = AREA.x0 + 14 + (aw - exW - wP) / 2, yTop = AREA.y0 + 6 + (ah - exH - hP) / 2;
  const Xp = (u) => x0 + (u - umin) / esc, Yp = (z) => yTop + (zMax - z) / esc, R = (u0, u1, z0, z1) => [[Xp(u0), Yp(z1)], [Xp(u1), Yp(z1)], [Xp(u1), Yp(z0)], [Xp(u0), Yp(z0)]];
  const fl = new Folha();
  fs.forEach((fx, fi) => {
    const z0 = fx.z0, r = fx.r;
    const laje = R(umin, umax, z0 - LJ, z0); fl.poli(laje, { fill: 1 }); fl.hachura([laje], { passo: 0.7, ang: 45, w: 0.1, cor: 0.3 }); fl.poli(laje, { w: 0.35, cor: 0 });
    r.atras.forEach(a => fl.poli(R(a.u0, a.u1, z0 + a.z0, z0 + a.z1), { w: 0.18, cor: 0.35 }));
    r.vaosAtras.forEach(a => { const q = R(a.u0, a.u1, z0 + a.z0, z0 + a.z1); fl.poli(q, { fill: 1, w: 0.3, cor: 0 }); const i = 40 / esc; fl.poli([[q[0][0] + i, q[0][1] + i], [q[1][0] - i, q[1][1] + i], [q[2][0] - i, a.jan ? q[2][1] - i : q[2][1]], [q[3][0] + i, a.jan ? q[3][1] - i : q[3][1]]], { w: 0.15, cor: 0, fechar: a.jan }); });
    r.pontosAtras.forEach(a => { const t = A.tamPonto(a.cod), q = R(a.u - t[0] / 2, a.u + t[0] / 2, z0 + a.z - t[1] / 2, z0 + a.z + t[1] / 2); fl.poli(q, { fill: 1, w: 0.2, cor: 0 }); });
    r.modsAtras.forEach(a => fl.poli(R(a.u0, a.u1, z0 + a.z0, z0 + a.z1), { fill: 1, w: 0.25, cor: 0.2 }));
    r.pedraAtras.sort((p, q) => q.dist - p.dist).forEach(a => fl.poli(a.poly.map(p => [Xp(p[0]), Yp(z0 + p[1])]), { fill: 0.86, w: 0.25, cor: 0 }));
    r.cut.forEach(a => fl.poli(R(a.u0, a.u1, z0 + a.z0, z0 + a.z1), { fill: a.k === 'div' ? 0.55 : 0.05, cor: 0, w: 0.2 }));
    r.pontosCorte.forEach(a => fl.poli(R(a.u0, a.u1, z0 + a.z0, z0 + a.z1), { fill: 1, w: 0.2, cor: 0 }));
    r.mods.forEach(a => { const q = R(a.u0, a.u1, z0 + a.z0, z0 + a.z1); fl.poli(q, { fill: 1 }); fl.hachura([q], { passo: 1.5, ang: 45, w: 0.1, cor: 0.55 }); fl.poli(q, { w: 0.4, cor: 0 }); });
    r.pedra.forEach(a => fl.poli(a.poly.map(p => [Xp(p[0]), Yp(z0 + p[1])]), { fill: 0.3, w: 0.35, cor: 0 }));
    fl.texto((z0 >= 0 ? '+' : '') + (z0 / 1000).toFixed(2).replace('.', ','), Xp(umin) - 3, Yp(z0), { tam: 6.5, alin: 'd', base: 'm' });
    // cotas verticais em faixas: vãos perto do vão; pé-direito depois da última da direita
    const PASSO = 10, xd = [], xe = [], vaos = r.vaosCorte.map(a => { const esq = (a.u0 + a.u1) / 2 <= (umin + umax) / 2; return { a: a, esq: esq, x: esq ? Xp(a.u0) - 9 : Xp(a.u1) + 9 }; });
    vaos.filter(v => !v.esq).sort((p, q) => p.x - q.x).forEach(v => { const u = xd[xd.length - 1]; if (u != null && v.x < u + PASSO) v.x = u + PASSO; xd.push(v.x); });
    vaos.filter(v => v.esq).sort((p, q) => q.x - p.x).forEach(v => { const u = xe[xe.length - 1]; if (u != null && v.x > u - PASSO) v.x = u - PASSO; xe.push(v.x); });
    const xr = Math.max(Xp(umax) + 9, xd.length ? xd[xd.length - 1] + PASSO : -Infinity), cv = (x, za, zb, ref) => cota(fl, [x, Yp(za)], [x, Yp(zb)], zb - za, { de: ref ? [[ref, Yp(za)], [ref, Yp(zb)]] : null });
    cv(xr, z0, z0 + S.pe, Xp(umax));
    vaos.forEach(v => { const ab = v.a.ab, ref = v.esq ? Xp(v.a.u0) : Xp(v.a.u1); if (ab.janela) { if (ab.zi > 0) cv(v.x, z0, z0 + ab.zi, ref); cv(v.x, z0 + ab.zi, z0 + ab.zf, ref); } else cv(v.x, z0, z0 + ab.zf, ref); });
    r.cotasAlt.forEach(c => cv(Xp(c.u) + 7, z0, z0 + c.val, Xp(c.u)));
    r.cotasB.forEach(c => cota(fl, [Xp(c.u0), Yp(z0 + c.z) - 5], [Xp(c.u1), Yp(z0 + c.z) - 5], c.val, { de: [[Xp(c.u0), Yp(z0 + c.z)], [Xp(c.u1), Yp(z0 + c.z)]] }));
    if (fi === 0) {   // larguras internas entre as paredes cortadas e a total, embaixo
      const cut0 = r.cut.filter(a => a.z0 <= 1).slice().sort((p, q) => p.u0 - q.u0), fund = [];
      cut0.forEach(a => { const l = fund[fund.length - 1]; if (l && a.u0 <= l[1] + 1) l[1] = Math.max(l[1], a.u1); else fund.push([a.u0, a.u1]); });
      const yb = Yp(zMin);
      for (let i = 0; i + 1 < fund.length; i++) { const g = fund[i + 1][0] - fund[i][1]; if (g > 50) cota(fl, [Xp(fund[i][1]), yb + 8], [Xp(fund[i + 1][0]), yb + 8], g, { de: [[Xp(fund[i][1]), yb], [Xp(fund[i + 1][0]), yb]] }); }
      if (fund.length) cota(fl, [Xp(umin), yb + 15], [Xp(umax), yb + 15], umax - umin, { de: [[Xp(umin), yb], [Xp(umax), yb]] });
    }
  });
  const nome = eixo === 'L' ? 'CORTE A–A' : 'CORTE B–B';
  titulo(fl, AREA.x0 + 4, Math.min(yTop + hP + 24 + 4, AREA.y1 - 2), '01 | ' + nome + '   ESC: 1/' + esc);
  return { fl: fl, esc: esc, conteudo: nome };
}

// ------------------------------------------------------------------ v2.02: FOTOS DA OBRA (6 por folha, com o número da planta e a nota) e APROVAÇÃO DO CLIENTE (assinatura)
async function folhasFotos(imagens, n0) {
  const l = await Obra.fotosPdf(), out = []; if (!l.length) return out;
  const aw = AREA.x1 - AREA.x0, ah = AREA.y1 - AREA.y0 - 14, gx = 6, gy = 6, cw = (aw - 2 * gx) / 3, chh = (ah - gy) / 2, capH = 11;
  for (let i = 0; i < l.length; i += 6) {
    const fl = new Folha(), parte = l.slice(i, i + 6);
    for (let j = 0; j < parte.length; j++) {
      const f = parte[j], im = await jpegDe(f.url); const x = AREA.x0 + (j % 3) * (cw + gx), y = AREA.y0 + Math.floor(j / 3) * (chh + gy);
      fl.ret(x, y, cw, chh, { w: 0.25, cor: 0.6 });
      if (im) { const nome = 'Foto' + (i + j + 1); imagens[nome] = im; const bw = cw - 4, bh = chh - capH - 4, k = Math.min(bw / im.w, bh / im.h), w = im.w * k, hh = im.h * k; fl.imagem(nome, x + 2 + (bw - w) / 2, y + 2 + (bh - hh) / 2, w, hh); }
      fl.texto(f.rot + (f.pav && S.pavs.length > 1 ? ' · ' + f.pav : '') + ' · ' + new Date(f.data).toLocaleDateString('pt-BR'), x + 3, y + chh - capH + 4, { tam: 7, neg: true });
      quebrar(f.nota || '', cw - 6, 6.5).slice(0, 2).forEach((s, k) => fl.texto(s, x + 3, y + chh - capH + 7.5 + k * 3, { tam: 6.5 }));
    }
    titulo(fl, AREA.x0 + 4, AREA.y1 - 3, String(n0 + out.length + 1).padStart(2, '0') + ' | FOTOS DA OBRA' + (l.length > 6 ? ' (' + (i / 6 + 1) + '/' + Math.ceil(l.length / 6) + ')' : ''));
    out.push({ fl: fl, esc: null, conteudo: 'FOTOS DA OBRA' });
  }
  return out;
}
async function folhaAprovacao(cfg, op, fs, imagens) {
  const fl = new Folha(), x = AREA.x0 + 20; let y = AREA.y0 + 20;
  fl.texto('APROVAÇÃO DO PROJETO', x, y, { tam: 18, neg: true }); y += 14;
  [['PROJETO', cfg.titulo || S.nome || ''], ['TIPO', cfg.tipo || ''], ['ENDEREÇO DA OBRA', cfg.endereco || ''], ['PROPRIETÁRIOS', cfg.proprietarios || ''], ['ETAPA / REVISÃO', (cfg.etapa || '') + ' · ' + (cfg.revisao || '')]].forEach(([k, v]) => { fl.texto(k, x, y, { tam: 7, cor: 0.42 }); quebrar(v, 230, 11).slice(0, 2).forEach((s, i) => fl.texto(s, x, y + 5.5 + i * 5, { tam: 11 })); y += 15; });
  fl.texto('FOLHAS DESTE DOCUMENTO', x, y, { tam: 7, cor: 0.42 }); y += 5.5;
  fs.forEach((f, i) => { fl.texto(String(i + 1).padStart(2, '0') + ' – ' + f.conteudo, x + 2, y, { tam: 9 }); y += 4.6; });
  y += 8; quebrar('Declaro que conferi as medidas e as informações deste projeto e o aprovo para a execução.', 250, 11).forEach(s => { fl.texto(s, x, y, { tam: 11 }); y += 5.5; });
  const bx = x, by = Math.min(y + 8, AREA.y1 - 70), bw = 140, bh = 48;
  fl.ret(bx, by, bw, bh, { w: 0.25, cor: 0.7, dash: [1.5, 1] });
  const im = op.assinatura ? await jpegDe(op.assinatura) : null; if (im) { imagens.Assinatura = im; const k = Math.min((bw - 6) / im.w, (bh - 6) / im.h), w = im.w * k, hh = im.h * k; fl.imagem('Assinatura', bx + (bw - w) / 2, by + (bh - hh) / 2, w, hh); }
  fl.linha([bx, by + bh + 6], [bx + bw, by + bh + 6], { w: 0.4 });
  fl.texto(op.cliente || 'CLIENTE', bx + bw / 2, by + bh + 11, { tam: 10, alin: 'c', neg: true }); fl.texto('Assinatura do cliente' + (op.dataAssinatura ? ' · ' + op.dataAssinatura : ''), bx + bw / 2, by + bh + 16, { tam: 8, alin: 'c', cor: 0.4 });
  if (!im) fl.texto('(sem assinatura: assine na janela do PDF ou à mão no papel)', bx + bw / 2, by + bh / 2, { tam: 8, alin: 'c', base: 'm', cor: 0.6 });
  return { fl: fl, esc: null, conteudo: 'APROVAÇÃO DO CLIENTE' };
}

// ------------------------------------------------------------------ geração
async function gerar(op) {
  const cfg = Object.assign({}, op.escritorio || {}, op.projeto || {}), nomeAmb = String(S.nome || '').toUpperCase(), varios = S.pavs.length > 1, fs = [];
  S.pavs.forEach(pv => { if (!pv.chains.length && !pv.pilares.length) return; const nm = nomeAmb + (varios ? ' - ' + pv.nome : '');
    if (op.planta) { const x = folhaPlanta(pv, cfg, nm); if (x) fs.push(x); }
    if (op.pontos) ['E', 'H'].forEach(g => { const x = folhaPontos(pv, cfg, nm, g); if (x) fs.push(x); });
  });
  if (op.corteA) { const x = folhaCorte('L', cfg); if (x) fs.push(x); }
  if (op.corteB) { const x = folhaCorte('T', cfg); if (x) fs.push(x); }
  const logo = await jpegDe(cfg.logo), imagens = logo ? { Logo: logo } : {};
  if (op.fotos && window.Obra) (await folhasFotos(imagens, fs.length)).forEach(x => fs.push(x));   /* v2.02 */
  if (op.aprov) fs.push(await folhaAprovacao(cfg, op, fs, imagens));   /* v2.02 */
  if (!fs.length) throw new Error('nenhuma folha para gerar');
  fs.forEach((x, i) => carimbo(x.fl, cfg, { conteudo: x.conteudo, escala: x.esc ? '1/' + x.esc : 'SEM ESCALA', n: i + 1, total: fs.length, logo: logo }));
  return { blob: await montarPdf(fs.map(x => x.fl), imagens), folhas: fs.length };
}
window.PdfDet = { gerar: gerar, _t: { larg: larg, quebrar: quebrar, bytesWin: bytesWin } };
})();
