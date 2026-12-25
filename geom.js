// Geometria da planta do tablet (mm, Y para cima). Sem DOM: roda no navegador e no Node (teste).
// Convenção igual à Planta do DWG do suplemento: cada parede é um polígono [ponto de dentro A, dentro B, fora B, fora A].
// lado = +1: a espessura fica à DIREITA do sentido de desenho (contorno anti-horário = parede para fora); -1 = à esquerda.
(function (root) {
  'use strict';
  var G = {};

  function offLine(a, b, t) {
    var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
    var nx = dy / L, ny = -dx / L;
    return [[a[0] + nx * t, a[1] + ny * t], [b[0] + nx * t, b[1] + ny * t]];
  }
  function cross(l1, l2) {
    var x1 = l1[0][0], y1 = l1[0][1], x2 = l1[1][0], y2 = l1[1][1];
    var x3 = l2[0][0], y3 = l2[0][1], x4 = l2[1][0], y4 = l2[1][1];
    var den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
    if (Math.abs(den) < 1e-9) return null;
    var u = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den;
    return [x1 + u * (x2 - x1), y1 + u * (y2 - y1)];
  }
  function len(a, b) { return Math.hypot(b[0] - a[0], b[1] - a[1]); }
  function nseg(ch) { var n = ch.pts.length; return ch.closed ? n : n - 1; }
  function segA(ch, k) { return ch.pts[k]; }
  function segB(ch, k) { return ch.pts[(k + 1) % ch.pts.length]; }

  // ponto de fora no vértice i (esquadria de 45° com o vizinho; só um lado = deslocamento simples)
  function extPoint(ch, i) {
    var n = ch.pts.length, m = nseg(ch), t = ch.esp * ch.lado;
    var kp = ch.closed ? (i - 1 + n) % n : i - 1;     // segmento que chega
    var kn = i;                                       // segmento que sai
    var temP = kp >= 0 && kp < m && len(segA(ch, kp), segB(ch, kp)) > 1;
    var temN = kn < m && len(segA(ch, kn), segB(ch, kn)) > 1;
    var P = ch.pts[i];
    if (temP && temN) {
      var lp = offLine(segA(ch, kp), segB(ch, kp), t), ln = offLine(segA(ch, kn), segB(ch, kn), t);
      var x = cross(lp, ln);
      if (x && Math.hypot(x[0] - P[0], x[1] - P[1]) <= Math.abs(t) * 4) return x;   // ângulo muito fechado: sem esquadria
      return ln[0];
    }
    if (temN) return offLine(segA(ch, kn), segB(ch, kn), t)[0];
    if (temP) return offLine(segA(ch, kp), segB(ch, kp), t)[1];
    return [P[0], P[1]];
  }
  // polígonos das paredes de uma cadeia: [{k, pts}] (segmentos de comprimento ~0 ficam de fora)
  G.chainPolys = function (ch) {
    var out = [], m = nseg(ch), n = ch.pts.length;
    for (var k = 0; k < m; k++) {
      var a = segA(ch, k), b = segB(ch, k);
      if (len(a, b) <= 1) continue;
      var ia = k, ib = (k + 1) % n;
      out.push({ k: k, pts: [[a[0], a[1]], [b[0], b[1]], extPoint(ch, ib), extPoint(ch, ia)] });
    }
    return out;
  };
  // vão de porta sobre o segmento seg da cadeia, a t mm do início do segmento
  G.portaPoly = function (ch, po) {
    var m = nseg(ch); if (po.seg < 0 || po.seg >= m) return null;
    var a = segA(ch, po.seg), b = segB(ch, po.seg), L = len(a, b); if (L <= 1) return null;
    var ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, nx = uy * ch.lado, ny = -ux * ch.lado;
    var h = po.larg / 2, c = [a[0] + ux * po.t, a[1] + uy * po.t], e = ch.esp;
    return [[c[0] - ux * h, c[1] - uy * h], [c[0] + ux * h, c[1] + uy * h],
            [c[0] + ux * h + nx * e, c[1] + uy * h + ny * e], [c[0] - ux * h + nx * e, c[1] - uy * h + ny * e]];
  };
  G.pilarPoly = function (p) {
    var r = (p.ang || 0) * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), hw = p.w / 2, hd = p.d / 2;
    return [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]].map(function (q) { return [p.c[0] + q[0] * c - q[1] * s, p.c[1] + q[0] * s + q[1] * c]; });
  };
  // abertura (zi = início do vão acima do piso, zf = topo): porta = do piso até a altura da porta (parede por cima); janela = peitoril até peitoril + altura
  G.abertura = function (po, pe, ph) {
    if (po.tipo === 'JANELA') { var zi = Math.max(0, po.peit == null ? 1000 : po.peit), zf = Math.min(pe, zi + (po.alt == null ? 1200 : po.alt)); return { zi: Math.min(zi, pe), zf: zf, janela: true }; }
    return { zi: 0, zf: Math.min(ph || 2100, pe), janela: false };
  };
  G.len = len; G.nseg = nseg; G.segA = segA; G.segB = segB;

  // ---- vista de parede: quadro de referência de um trecho (igual à Vista de parede do suplemento)
  // xv = distância a partir da ESQUERDA de quem olha a parede de dentro da sala; d = profundidade a partir da face de dentro (para dentro da sala).
  // Lado da sala: em cadeia fechada a sala é o interior do contorno (se a espessura foi desenhada para dentro, a face de dentro é a face deslocada);
  // em cadeia aberta a sala fica do lado oposto à espessura. "inv" (botão Virar lado, por vista) troca o lado.
  G.ladoAuto = function (ch) {
    if (!ch.closed) return false;
    var A = 0, n = ch.pts.length; for (var i = 0; i < n; i++) { var p = ch.pts[i], q = ch.pts[(i + 1) % n]; A += p[0] * q[1] - q[0] * p[1]; }
    return ch.lado * (A >= 0 ? 1 : -1) < 0;   // espessura para dentro do contorno
  };
  // v1.40: a vista mede pela FACE DA SALA com a esquadria dos cantos (a mesma medida interna da planta). Antes, com a sala do lado da
  // espessura, usava a linha dos pontos deslocada sem esquadria = medida de fora (a bancada entrava na parede do canto).
  // L = comprimento da face da sala; Lp = comprimento da linha dos pontos (as portas e as peças da parede no 3D usam esse); a0 = início da linha dos pontos.
  G.segFrame = function (ch, k, inv) {
    var a = segA(ch, k), b = segB(ch, k), L = len(a, b), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, nx = uy * ch.lado, ny = -ux * ch.lado;
    var flip = G.ladoAuto(ch) !== !!inv, rx = flip ? nx : -nx, ry = flip ? ny : -ny, A = a, B = b;
    if (flip) {   // pontas da face com esquadria, projetadas na linha da face (vale também quando o canto é fechado demais e não tem esquadria)
      var ea = extPoint(ch, k), eb = extPoint(ch, (k + 1) % ch.pts.length), sa = (ea[0] - a[0]) * ux + (ea[1] - a[1]) * uy, sb = (eb[0] - a[0]) * ux + (eb[1] - a[1]) * uy;
      A = [a[0] + ux * sa + nx * ch.esp, a[1] + uy * sa + ny * ch.esp]; B = [a[0] + ux * sb + nx * ch.esp, a[1] + uy * sb + ny * ch.esp];
    }
    var rgx = -ry, rgy = rx, P0 = ((B[0] - A[0]) * rgx + (B[1] - A[1]) * rgy) >= 0 ? A : B;   // direita de quem olha a parede
    return { a: A, b: B, a0: a, L: len(A, B), Lp: L, ux: ux, uy: uy, nx: nx, ny: ny, lado: ch.lado, esp: ch.esp, rx: rx, ry: ry, gx: rgx, gy: rgy, P0: P0 };
  };
  function segFrameV1(ch, k, inv) {   // como era até a v1.39 (só para converter as vistas antigas)
    var a = segA(ch, k), b = segB(ch, k), L = len(a, b), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, nx = uy * ch.lado, ny = -ux * ch.lado;
    var flip = G.ladoAuto(ch) !== !!inv, rx = flip ? nx : -nx, ry = flip ? ny : -ny;
    if (flip) { a = [a[0] + nx * ch.esp, a[1] + ny * ch.esp]; b = [b[0] + nx * ch.esp, b[1] + ny * ch.esp]; }
    var rgx = -ry, rgy = rx; return { L: L, gx: rgx, gy: rgy, P0: ((b[0] - a[0]) * rgx + (b[1] - a[1]) * rgy) >= 0 ? a : b };
  }
  // vistas feitas antes da v1.40: os itens não mudam de lugar na obra, mas o que estava encostado numa ponta da parede (sozinho ou numa
  // fileira de módulos encostados) continua encostado na ponta certa, e nada passa das pontas. Roda uma vez por vista (ref = 'face').
  G.migrarVistas = function (S) {
    if (!S || !S.pavs) return;
    var r1 = function (n) { return Math.round(n * 10) / 10; };
    S.pavs.forEach(function (pv) {
      Object.keys(pv.vistas || {}).forEach(function (key) {
        var v = pv.vistas[key]; if (!v || v.ref === 'face') return; v.ref = 'face';
        var pr = key.split(':'), ch = pv.chains.filter(function (c) { return c.id === +pr[0]; })[0], k = +pr[1];
        if (!ch || k >= nseg(ch) || len(segA(ch, k), segB(ch, k)) <= 1) return;
        var Fo = segFrameV1(ch, k, v.inv), Fn = G.segFrame(ch, k, v.inv), Lo = Fo.L, Ln = Fn.L;
        var dx = (Fo.P0[0] - Fn.P0[0]) * Fn.gx + (Fo.P0[1] - Fn.P0[1]) * Fn.gy; if (Math.abs(dx) < 0.05 && Math.abs(Lo - Ln) < 0.05) return;
        var its = v.itens || [], mods = its.filter(function (i) { return i.tipo === 'INF' || i.tipo === 'ALTO' || i.tipo === 'SUP'; }), grupo = mods.map(function (_, i) { return i; });
        var raiz = function (i) { while (grupo[i] !== i) i = grupo[i]; return i; }, linha = function (i) { return i.tipo === 'SUP' ? 1 : 0; };
        mods.forEach(function (p, i) { mods.forEach(function (q, j) { if (j > i && linha(p) === linha(q) && (Math.abs(p.x + p.w - q.x) < 1 || Math.abs(q.x + q.w - p.x) < 1)) grupo[raiz(j)] = raiz(i); }); });
        var desl = {}; mods.forEach(function (p, i) { var g = raiz(i), d = desl[g] || { e: false, d: false }; if (p.x < 1) d.e = true; if (p.x + p.w > Lo - 1) d.d = true; desl[g] = d; });
        mods.forEach(function (p, i) { var d = desl[raiz(i)]; p.x = r1(p.x + (d.e ? 0 : d.d ? Ln - Lo : dx)); if (p.x + p.w > Ln) p.x = r1(Ln - p.w); if (p.x < 0) p.x = 0; });
        its.forEach(function (it) {
          if (it.tipo === 'BANCADA') {
            var x0 = it.x < 1 ? 0 : it.x + dx, x1 = it.x + it.w > Lo - 1 ? Ln : it.x + it.w + dx; x0 = Math.max(0, x0); x1 = Math.min(Ln, x1);
            if (typeof it.cubaX === 'number') it.cubaX = r1(it.cubaX - (x0 - it.x - dx));   // a cuba fica onde estava na obra
            it.x = r1(x0); it.w = r1(Math.max(200, x1 - x0));
          } else if (it.tipo === 'PTO') it.x = r1(Math.max(0, Math.min(Ln - (it.w || 0), it.x + dx)));
        });
        if (typeof v.xc === 'number') v.xc = r1(Math.max(0, Math.min(Ln, v.xc + dx)));
      });
    });
  };
  // pilares que encostam na face da sala e avançam na sala: {x0, x1, d} em x da vista (mm da esquerda) e profundidade a partir da face
  G.obstVista = function (pv, F) {
    var r = []; if (!pv || !F) return r;
    (pv.pilares || []).forEach(function (p) {
      var pg = G.pilarPoly(p), xs = [], ds = [];
      pg.forEach(function (q) { var dx = q[0] - F.P0[0], dy = q[1] - F.P0[1]; xs.push(dx * F.gx + dy * F.gy); ds.push(dx * F.rx + dy * F.ry); });
      var x0 = Math.max(0, Math.min.apply(null, xs)), x1 = Math.min(F.L, Math.max.apply(null, xs)), d0 = Math.min.apply(null, ds), d1 = Math.max.apply(null, ds);
      if (x1 - x0 > 5 && d0 <= 2 && d1 > 5) r.push([Math.round(x0 * 10) / 10, Math.round(x1 * 10) / 10, Math.round(d1 * 10) / 10]);   // encosta (ou entra) na face e avança
    });
    return r.sort(function (a, b) { return a[0] - b[0]; });
  };
  G.paraMundo = function (F, xv, d) { return [F.P0[0] + F.gx * xv + F.rx * d, F.P0[1] + F.gy * xv + F.ry * d]; };
  G.itemPoly = function (F, it) {
    var p = it.tipo === 'PTO' ? 40 : it.p;
    return [G.paraMundo(F, it.x, 0), G.paraMundo(F, it.x + it.w, 0), G.paraMundo(F, it.x + it.w, p), G.paraMundo(F, it.x, p)];
  };
  G.xvPorta = function (F, po) { var a = F.a0 || F.a, c = (a[0] + F.ux * po.t - F.P0[0]) * F.gx + (a[1] + F.uy * po.t - F.P0[1]) * F.gy; return [c - po.larg / 2, c + po.larg / 2]; };   // po.t é medido na linha dos pontos

  // face da parede que dá para a SALA (é a medida certa da parede): se a espessura foi desenhada para dentro do contorno, é a linha deslocada (pontos de fora com esquadria); senão, a própria linha dos pontos
  G.faceSeg = function (ch, k) {
    var a = segA(ch, k), b = segB(ch, k);
    if (!G.ladoAuto(ch)) return { a: a, b: b, L: len(a, b), dir: -ch.lado };
    var n = ch.pts.length, A = extPoint(ch, k), B = extPoint(ch, (k + 1) % n);
    return { a: A, b: B, L: len(A, B), dir: ch.lado };
  };

  function r1(q) { return [Math.round(q[0] * 10) / 10, Math.round(q[1] * 10) / 10]; }

  // arquivo que o suplemento lê (Planta do DWG > Planta do tablet) + o estado inteiro do app para continuar a editar
  G.exportar = function (S) {
    G.migrarVistas(S);
    return {
      formato: 'planta-tablet', versao: 1, nome: S.nome, unidade: 'mm', peDireito: S.pe, alturaPorta: S.ph || 2100, laje: S.laje || 20,
      pavimentos: S.pavs.map(function (pv) {
        var paredes = [], portas = [];
        pv.chains.forEach(function (ch) {
          G.chainPolys(ch).forEach(function (pg) { paredes.push({ tipo: ch.tipo, cad: 1000 + ch.id, pts: pg.pts.map(r1) }); });
        });
        pv.pilares.forEach(function (p) { paredes.push({ tipo: p.tipo || 'ALVENARIA', cad: 1000 + p.id, pts: G.pilarPoly(p).map(r1) }); });
        pv.portas.forEach(function (po) {
          var ch = pv.chains.filter(function (c) { return c.id === po.chain; })[0]; if (!ch) return;
          var pg = G.portaPoly(ch, po); if (!pg) return;
          portas.push({ tipo: po.tipo === 'JANELA' ? 'JANELA' : 'VERGA', larg: po.larg, esp: ch.esp, pts: pg.map(r1), altura: po.tipo === 'JANELA' ? (po.alt == null ? 1200 : po.alt) : (S.ph || 2100), peitoril: po.tipo === 'JANELA' ? (po.peit == null ? 1000 : po.peit) : 0 });
        });
        var modulos = [];
        Object.keys(pv.vistas || {}).forEach(function (key) {
          var pr = key.split(':'), ch = pv.chains.filter(function (c) { return c.id === +pr[0]; })[0]; if (!ch || +pr[1] >= nseg(ch)) return;
          var F = G.segFrame(ch, +pr[1], pv.vistas[key].inv);
          (pv.vistas[key].itens || []).forEach(function (it) {
            modulos.push({ tipo: it.tipo, sub: it.sub || null, nome: it.nome, larg: it.w, alt: it.h, prof: it.tipo === 'PTO' ? 0 : it.p, z: it.z, portas: it.np || 0, bancada: it.tipo === 'BANCADA' ? { esp: it.esp || 20, borda: it.borda, espelho: it.espelho, bordaTipo: it.bordaTipo, pedra: it.pedra, sobF: it.sobF, sobE: it.sobE, sobD: it.sobD, cuba: it.cuba, cubaX: it.cubaX, cubaY: it.cubaY, cubaL: it.cubaL, cubaP: it.cubaP, cubaH: it.cubaH } : undefined, parede: { cad: 1000 + ch.id, trecho: +pr[1], x: it.x }, pts: G.itemPoly(F, it).map(r1), frente: [Math.round(F.rx * 1e4) / 1e4, Math.round(F.ry * 1e4) / 1e4] });   // v2.02: frente = para a sala (o suplemento põe a frente da caixa para lá)
          });
        });
        // v1.90: módulos da biblioteca postos na planta (o arquivo é o caminho dentro de BIBLIOTECA SOLIDWORKS\MODULOS)
        // v2.02: + contorno (pts), frente (lado -D/2 girado) e cm (parâmetros do construtor no formato do suplemento) para o SolidWorks montar
        var biblioteca = (pv.modBib || []).map(function (m) { var a = (m.ang || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function (q) { return r1([m.x + q[0] * m.W / 2 * c - q[1] * m.D / 2 * s, m.y + q[0] * m.W / 2 * s + q[1] * m.D / 2 * c]); });
          return { ref: m.ref, nome: m.nome, arquivo: m.arquivo, x: m.x, y: m.y, angulo: m.ang || 0, z: m.z || 0, larg: m.W, prof: m.D, alt: m.H, pts: pts, frente: [Math.round(s * 1e4) / 1e4, Math.round(-c * 1e4) / 1e4], cm: m.cm || null }; });
        return { nome: pv.nome, ambientes: pv.amb, paredes: paredes, portas: portas, modulos: modulos, biblioteca: biblioteca };
      }),
      app: { versao: 1, estado: S }
    };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = G; else root.G = G;
})(typeof window !== 'undefined' ? window : this);
