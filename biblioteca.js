/* biblioteca.js — v1.90: BIBLIOTECA DE MÓDULOS no tablet, paralela à do suplemento do SolidWorks (Modulos.cs / ModulosForm).
   O suplemento grava biblioteca-tablet.json (Biblioteca de módulos > Enviar biblioteca ao tablet, ou o botão "Enviar ao tablet" da janela)
   na pasta do Drive do app; aqui "Atualizar biblioteca" escolhe esse arquivo e ele fica guardado no aparelho (IndexedDB).
   Cada módulo traz a foto e a forma 3D simplificada (malha do SolidWorks com a cor de cada face): só representação.
   Módulo inserido na planta: pav.modBib = [{ id, ref, nome, arquivo, x, y, ang, z, W, D, H }]
     x, y = centro da pegada (mm); ang = giro (°); z = altura do piso; W largura, D profundidade, H altura; a FRENTE fica do lado -D/2
     (no SolidWorks a frente do módulo olha para +Z). Perto de uma parede ou pilar ele encosta as costas nela (ímã). */
'use strict';
const Biblioteca = (() => {
  let BIB = null;                         // { categorias, abertas, modulos }
  const malhas = new Map();               // id do módulo -> malha decodificada (coordenadas do SolidWorks, mm)
  const LARG = [90, 110, 130, 160, 200, 250];   // largura dos cartões (igual ao suplemento, 2.123)
  const SEP = '\\', SEM = 'Sem categoria';
  const sem = (s) => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------------------------------------------------------------- guardar no aparelho (IndexedDB; sem ele, fica só nesta sessão)
  function base() { return new Promise((ok, erro) => { try { const r = indexedDB.open('projete-mob', 1); r.onupgradeneeded = () => r.result.createObjectStore('dados'); r.onsuccess = () => ok(r.result); r.onerror = () => erro(r.error); } catch (e) { erro(e); } }); }
  async function lerGuardada() { const d = await base(); return new Promise((ok) => { const t = d.transaction('dados').objectStore('dados').get('biblioteca'); t.onsuccess = () => ok(t.result || null); t.onerror = () => ok(null); }); }
  async function guardarBib(o) { const d = await base(); return new Promise((ok, erro) => { const t = d.transaction('dados', 'readwrite'); t.objectStore('dados').put(o, 'biblioteca'); t.oncomplete = () => ok(); t.onerror = () => erro(t.error); }); }
  const pronto = lerGuardada().then(b => { if (b && b.modulos) BIB = b; }).catch(() => {}).then(() => { if (window.Vistas && Vistas.atualizar) try { Vistas.atualizar(); } catch (e) {} });

  // ---------------------------------------------------------------- malha: vértices Uint16 (o + q·s), índices Uint16/Uint32, grupos de cor
  const b64 = (s) => { const t = atob(s), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u; };
  function malha(m) {
    if (!m || !m.malha) return null; if (malhas.has(m.id)) return malhas.get(m.id);
    let r = null;
    try {
      const mm = m.malha, q = new Uint16Array(b64(mm.v).buffer), pos = new Float32Array(q.length);
      for (let i = 0; i < q.length; i++) pos[i] = mm.o[i % 3] + q[i] * mm.s[i % 3];
      const ib = b64(mm.i), idx = mm.i32 ? new Uint32Array(ib.buffer) : Uint32Array.from(new Uint16Array(ib.buffer));
      r = semColadas({ pos: pos, idx: idx, grupos: mm.g, bb: mm.caixa });
    } catch (e) { console.warn('malha de ' + m.nome, e); }
    malhas.set(m.id, r); return r;
  }
  // v2.00 (listras no tablet em peça fina): FACES COLADAS saem — triângulo no mesmo plano de outro virado ao contrário e por cima dele (verso da fórmica
  // contra o MDF, ponta de tubo contra a chapa) fica escondido dentro do móvel. Sem ele, o MDF 0,8 mm abaixo da fórmica não briga com ela na placa de vídeo.
  // Só sai o triângulo cujo centro cai dentro do outro e que não é bem maior que ele (a face grande de um painel não some por causa de um pé pequeno encostado).
  function semColadas(mh) {
    const P = mh.pos, I = mh.idx, nt = I.length / 3, nor = new Float32Array(nt * 4), area = new Float32Array(nt), cen = new Float32Array(nt * 3), balde = new Map();
    const chave = (nx, ny, nz, d) => Math.round(nx * 40) + ',' + Math.round(ny * 40) + ',' + Math.round(nz * 40) + ',' + Math.round(d * 4);
    for (let t = 0; t < nt; t++) {
      const a = I[t * 3] * 3, b = I[t * 3 + 1] * 3, c = I[t * 3 + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const L = Math.hypot(nx, ny, nz); area[t] = L / 2; if (L < 1e-9) continue; nx /= L; ny /= L; nz /= L;
      const d = nx * P[a] + ny * P[a + 1] + nz * P[a + 2]; nor.set([nx, ny, nz, d], t * 4); cen.set([(P[a] + P[b] + P[c]) / 3, (P[a + 1] + P[b + 1] + P[c + 1]) / 3, (P[a + 2] + P[b + 2] + P[c + 2]) / 3], t * 3);
      const k = chave(nx, ny, nz, d); let l = balde.get(k); if (!l) balde.set(k, l = []); l.push(t);
    }
    const dentro = (t, u) => {   // centro de t dentro do triângulo u (projetado no eixo dominante da normal de u)
      const ax = Math.abs(nor[u * 4]), ay = Math.abs(nor[u * 4 + 1]), az = Math.abs(nor[u * 4 + 2]), i0 = ax >= ay && ax >= az ? 1 : 0, i1 = ax >= ay && ax >= az ? 2 : ay >= az ? 2 : 1;
      const q = [I[u * 3] * 3, I[u * 3 + 1] * 3, I[u * 3 + 2] * 3], px = cen[t * 3 + i0], py = cen[t * 3 + i1]; let s = 0;
      for (let j = 0; j < 3; j++) { const A = q[j], B = q[(j + 1) % 3], cr = (P[B + i0] - P[A + i0]) * (py - P[A + i1]) - (P[B + i1] - P[A + i1]) * (px - P[A + i0]); s += cr > 0.01 ? 1 : cr < -0.01 ? -1 : 0; }
      return Math.abs(s) === 3 || (s !== 0 && Math.abs(s) >= 2);
    };
    const fora = new Uint8Array(nt); let n = 0;
    for (let t = 0; t < nt; t++) {
      if (area[t] < 1e-6) continue; const nx = nor[t * 4], ny = nor[t * 4 + 1], nz = nor[t * 4 + 2], d = nor[t * 4 + 3];
      outer: for (let dd = -1; dd <= 1; dd++) {
        const l = balde.get(chave(-nx, -ny, -nz, -d + dd * 0.25)); if (!l) continue;
        for (const u of l) if (area[u] * 2 >= area[t] && Math.abs(nor[u * 4 + 3] + d) < 0.3 && dentro(t, u)) { fora[t] = 1; n++; break outer; }
      }
    }
    if (!n) return mh;
    const nI = [], ng = [];
    mh.grupos.forEach(g => { const t0 = nI.length / 3; for (let t = g[1]; t < g[1] + g[2]; t++) if (!fora[t]) nI.push(I[t * 3], I[t * 3 + 1], I[t * 3 + 2]); const q = g.slice(); q[1] = t0; q[2] = nI.length / 3 - t0; if (q[2] > 0) ng.push(q); });
    return { pos: P, idx: new Uint32Array(nI), grupos: ng, bb: mh.bb, coladas: n };
  }
  // medidas do módulo: da malha (X largura, Y altura, Z profundidade no SolidWorks) ou do texto "L x A x P mm"
  function medidas(m) {
    const mh = malha(m); if (mh) return { W: mh.bb[3] - mh.bb[0], H: mh.bb[4] - mh.bb[1], D: mh.bb[5] - mh.bb[2] };
    const n = String(m.medidas || '').match(/[\d.,]+/g) || []; const v = n.map(x => parseFloat(x.replace(',', '.')) || 0);
    return { W: v[0] || 600, H: v[1] || 700, D: v[2] || 500 };
  }
  const porId = (id) => BIB && BIB.modulos.find(m => m.id === id);
  // malha de um módulo posto na planta, no espaço da planta (x, y no chão, z para cima), para a Prévia 3D
  function malhaMundo(inst, z0) {
    // v1.98: módulo do construtor (inst.cm = parâmetros no formato do suplemento): a malha sai do gerador de peças (construtor.js), nas mesmas coordenadas
    const m = inst.cm ? null : porId(inst.ref), mh = inst.cm ? (window.Construtor && Construtor.malha ? Construtor.malha(inst.cm) : null) : m && malha(m); if (!mh) return null;
    const a = (inst.ang || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), cx = (mh.bb[0] + mh.bb[3]) / 2, cz = (mh.bb[2] + mh.bb[5]) / 2, y0 = mh.bb[1];
    const P = mh.pos, out = new Float32Array(P.length), bb = [1e12, 1e12, 1e12, -1e12, -1e12, -1e12], zb = z0 + (inst.z || 0);
    for (let i = 0; i < P.length; i += 3) {
      const lu = P[i] - cx, lv = cz - P[i + 2], x = inst.x + lu * c - lv * s, y = inst.y + lu * s + lv * c, z = zb + P[i + 1] - y0;
      out[i] = x; out[i + 1] = y; out[i + 2] = z;
      if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (z < bb[2]) bb[2] = z; if (x > bb[3]) bb[3] = x; if (y > bb[4]) bb[4] = y; if (z > bb[5]) bb[5] = z;
    }
    // v1.96: loc = coordenadas do próprio módulo (SolidWorks, Y para cima) para a textura acompanhar o módulo; grupo com 4º número = textura (suplemento 2.259+)
    return { pos: out, idx: mh.idx, grupos: mh.grupos, bb: bb, loc: mh.pos, texturas: (BIB && BIB.texturas) || [] };
  }
  const pegada = (m) => { const a = (m.ang || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [m.x + u * m.W / 2 * c - v * m.D / 2 * s, m.y + u * m.W / 2 * s + v * m.D / 2 * c]); };

  // ---------------------------------------------------------------- importar o arquivo do suplemento
  function escolherArquivo() {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
    inp.onchange = () => {
      const f = inp.files && inp.files[0]; if (!f) return; status('Lendo ' + f.name + '…');
      const rd = new FileReader();
      rd.onload = async () => {
        let o; try { o = JSON.parse(rd.result); } catch (e) { status(''); aviso('Esse arquivo não é a biblioteca do tablet (JSON inválido).'); return; }
        if (!o || o.formato !== 'biblioteca-tablet' || !Array.isArray(o.modulos)) { status(''); aviso('Esse arquivo não é a biblioteca do tablet. No SolidWorks: Biblioteca de módulos > Enviar biblioteca ao tablet.'); return; }
        BIB = o; malhas.clear();
        try { await guardarBib(o); } catch (e) { aviso('A biblioteca abriu, mas o aparelho não deixou guardar: vale só até fechar o app.'); }
        status(''); cat = null; abertas = new Set(o.abertas || []); escolhido = null; montar();
        const nt = (o.texturas || []).length;   /* v1.97: a contagem de texturas mostra se veio o arquivo do suplemento 2.259+ (com texturas) */
        aviso('Biblioteca atualizada: ' + o.modulos.length + ' módulos, ' + (nt ? nt + ' textura' + (nt > 1 ? 's' : '') : 'sem texturas (arquivo antigo: instale a 2.259 no SolidWorks e envie de novo)') + ' (gerada em ' + (o.gerado || '?') + ')');
        if (window.Vistas && Vistas.atualizar) Vistas.atualizar();
      };
      rd.readAsText(f);
    };
    inp.click();
  }

  // ---------------------------------------------------------------- janela (igual à do suplemento: cabeçalho, categorias, cartões, detalhe, rodapé)
  const ICO = {
    moveis: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><rect x="3" y="4" width="15" height="24" rx="1"/><line x1="10.5" y1="4" x2="10.5" y2="28"/><line x1="8" y1="15" x2="8" y2="18"/><line x1="13" y1="15" x2="13" y2="18"/><rect x="20" y="14" width="9" height="11" rx="1"/><line x1="20" y1="19.5" x2="29" y2="19.5"/><line x1="23.5" y1="17" x2="25.5" y2="17"/><line x1="23.5" y1="22.5" x2="25.5" y2="22.5"/><line x1="21" y1="25" x2="21" y2="28"/><line x1="28" y1="25" x2="28" y2="28"/></svg>',
    grade: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2.5" y="2.5" width="6" height="6" rx="1"/><rect x="11.5" y="2.5" width="6" height="6" rx="1"/><rect x="2.5" y="11.5" width="6" height="6" rx="1"/><rect x="11.5" y="11.5" width="6" height="6" rx="1"/></svg>',
    pasta: '<svg viewBox="0 0 22 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M1.5 3.5h6l2 2h11v10.5h-19z"/></svg>',
    pastaAb: '<svg viewBox="0 0 22 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M1.5 3.5h6l2 2h9v2.5"/><path d="M1.5 3.5v12.5h16l3-8.5h-16l-3 8.5"/></svg>',
    vazio: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="10" cy="10" r="6"/><line x1="4" y1="17" x2="16" y2="3"/></svg>',
    lupa: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="8.5" cy="8.5" r="5.5"/><line x1="12.6" y1="12.6" x2="17.5" y2="17.5"/></svg>',
    atualizar: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M16 10a6 6 0 1 1-1.8-4.3"/><path d="M16.5 3.5v3.5h-3.5"/></svg>',
    gradeP: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="3" y="3" width="5.5" height="5.5"/><rect x="11.5" y="3" width="5.5" height="5.5"/><rect x="3" y="11.5" width="5.5" height="5.5"/><rect x="11.5" y="11.5" width="5.5" height="5.5"/></svg>',
    gradeG: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="2" y="2" width="9" height="9"/><rect x="13" y="2" width="9" height="9"/><rect x="2" y="13" width="9" height="9"/><rect x="13" y="13" width="9" height="9"/></svg>',
  };
  const CSS = `
  #bibFundo { position:fixed; inset:0; background:rgba(17,24,39,.35); z-index:300; display:none; align-items:center; justify-content:center; touch-action:auto; }
  #bibFundo.on { display:flex; }
  #bibJan { width:min(1180px,97vw); height:min(830px,95vh); background:#fff; border-radius:10px; box-shadow:0 18px 50px rgba(0,0,0,.35); display:flex; flex-direction:column; overflow:hidden; font-family:'Segoe UI',Roboto,system-ui,sans-serif; color:#1f2937; }
  #bibJan button { font-family:inherit; cursor:pointer; }
  .bjCab { height:84px; flex:0 0 84px; display:flex; align-items:center; gap:14px; padding:0 12px 0 20px; border-bottom:1px solid #e5e7eb; }
  .bjCab .ic { width:34px; height:34px; color:#2563eb; flex:0 0 34px; }
  .bjTit b { display:block; font-size:22px; font-weight:700; line-height:1.15; } .bjTit span { font-size:13px; color:#6b7280; }
  .bjBusca { flex:1; margin-left:24px; height:42px; border:1px solid #c8ced8; border-radius:6px; display:flex; align-items:center; gap:8px; padding:0 12px; min-width:120px; }
  .bjBusca:focus-within { border-color:#2563eb; box-shadow:0 0 0 1px #2563eb; }
  .bjBusca svg { width:20px; height:20px; color:#374151; flex:0 0 20px; }
  .bjBusca input { border:0; outline:0; flex:1; font-size:15px; background:transparent; min-width:0; color:#1f2937; }
  .bjBt { height:42px; border:1px solid #d1d5db; border-radius:6px; background:#fff; font-size:15px; padding:0 16px; display:flex; align-items:center; gap:8px; color:#1f2937; white-space:nowrap; }
  .bjBt svg { width:18px; height:18px; }
  .bjBt:active { background:#eef2f7; }
  .bjFechar { width:46px; height:42px; border:0; background:transparent; font-size:26px; line-height:1; color:#374151; }
  .bjCorpo { flex:1; display:flex; min-height:0; }
  .bjLat { width:255px; flex:0 0 255px; background:#f1f4f9; border-right:1px solid #e5e7eb; overflow:auto; padding:8px 0 12px; touch-action:pan-y; }
  .bjLatTit { font-size:13px; font-weight:700; color:#374151; letter-spacing:.04em; padding:12px 18px 10px 26px; }
  .bjItem { display:flex; align-items:center; gap:8px; min-height:44px; margin:2px 8px; padding:0 8px; border-radius:6px; font-size:15px; color:#1f2937; cursor:pointer; position:relative; }
  .bjItem.on { background:#dbe7fb; } .bjItem.on::before { content:''; position:absolute; left:-2px; top:5px; bottom:5px; width:3px; border-radius:2px; background:#2563eb; }
  .bjItem .seta { width:16px; flex:0 0 16px; font-size:10px; color:#374151; text-align:center; padding:12px 0; }
  .bjItem svg { width:20px; height:20px; flex:0 0 20px; color:#374151; }
  .bjItem.on svg { color:#2563eb; }
  .bjItem .nm { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .bjItem .qt { color:#6b7280; margin-left:4px; }
  .bjCentro { flex:1; min-width:0; display:flex; flex-direction:column; padding:6px 4px 0 22px; }
  .bjCentro h2 { font-size:21px; margin:16px 0 14px; font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .bjGrade { flex:1; overflow:auto; display:grid; grid-template-columns:repeat(auto-fill, minmax(var(--cw,160px),1fr)); gap:14px; align-content:start; padding:2px 14px 16px 2px; touch-action:pan-y; }
  .bjCard { border:1px solid #e3e7ee; border-radius:6px; background:#fff; padding:8px 9px 10px; cursor:pointer; min-width:0; }
  .bjCard.on { border-color:#2563eb; box-shadow:0 0 0 2px rgba(37,99,235,.25); }
  .bjCard .ft { height:calc(var(--cw,160px) * .66); display:flex; align-items:center; justify-content:center; }
  .bjCard img { max-width:100%; max-height:100%; object-fit:contain; pointer-events:none; }
  .bjCard .sf { color:#9ca3af; font-size:12px; }
  .bjCard b { display:block; font-size:14px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; margin-top:8px; }
  .bjCard span { display:block; font-size:12.5px; color:#6b7280; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; margin-top:2px; }
  .bjDet { width:300px; flex:0 0 300px; border-left:1px solid #e5e7eb; display:none; flex-direction:column; padding:16px 16px 12px; gap:8px; overflow:auto; touch-action:pan-y; }
  .bjDet.on { display:flex; }
  .bjDet .v3 { position:relative; height:250px; flex:0 0 250px; border:1px solid #eef0f4; border-radius:6px; overflow:hidden; background:#f6f7fb; touch-action:none; }
  .bjDet .v3 canvas { position:absolute; inset:0; width:100%; height:100%; background:transparent; }
  .bjDet .v3 small { position:absolute; left:8px; bottom:6px; font-size:11px; color:#6b7280; pointer-events:none; }
  .bjDet h3 { margin:6px 0 0; font-size:18px; word-break:break-word; }
  .bjDet .ln { font-size:14px; line-height:1.6; } .bjDet .ln i { color:#6b7280; font-style:normal; }
  .bjRod { height:66px; flex:0 0 66px; border-top:1px solid #e5e7eb; display:flex; align-items:center; gap:14px; padding:0 22px; }
  .bjRod .tot { font-size:14px; min-width:120px; }
  .bjTam { display:flex; align-items:center; gap:10px; color:#374151; } .bjTam svg { width:20px; height:20px; } .bjTam input { width:150px; accent-color:#2563eb; }
  .bjRod .esp { flex:1; } .bjRod .st { font-size:13px; color:#6b7280; }
  .bjRod .pri { background:#2563eb; border-color:#2563eb; color:#fff; font-weight:600; } .bjRod .pri:disabled { background:#9dbcf3; border-color:#9dbcf3; cursor:default; }
  .bjVazio { grid-column:1/-1; color:#4b5563; font-size:15px; padding:30px 10px; line-height:1.6; }
  .bjVazio b { color:#1f2937; }`;
  let fundo = null, cat = null, abertas = new Set(), escolhido = null, busca = '', cena = null, tam = Math.max(0, Math.min(LARG.length - 1, +localStorage.getItem('bibTamanho') || 3));
  const $b = (s) => fundo.querySelector(s);
  function criar() {
    if (fundo) return;
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    fundo = document.createElement('div'); fundo.id = 'bibFundo';
    fundo.innerHTML = '<div id="bibJan">' +
      '<div class="bjCab"><span class="ic">' + ICO.moveis + '</span><div class="bjTit"><b>Módulos</b><span>Biblioteca de marcenaria</span></div>' +
      '<label class="bjBusca">' + ICO.lupa + '<input id="bjBusca" placeholder="Buscar módulo, categoria ou medida…" autocomplete="off"></label>' +
      '<button class="bjBt" id="bjAtualizar" title="Escolha o arquivo biblioteca-tablet.json que o SolidWorks gravou no Drive">' + ICO.atualizar + 'Atualizar biblioteca</button>' +
      '<button class="bjFechar" id="bjFechar" aria-label="Fechar">✕</button></div>' +
      '<div class="bjCorpo"><div class="bjLat" id="bjLat"></div><div class="bjCentro"><h2 id="bjTitulo">Todos os módulos</h2><div class="bjGrade" id="bjGrade"></div></div>' +
      '<div class="bjDet" id="bjDet"><div class="v3"><canvas id="bjV3"></canvas><small>1 dedo gira · 2 dedos movem e dão zoom</small></div><h3 id="bjNome"></h3><div class="ln" id="bjLinhas"></div></div></div>' +
      '<div class="bjRod"><span class="tot" id="bjTotal"></span><span class="bjTam">' + ICO.gradeP + '<input type="range" id="bjTam" min="0" max="' + (LARG.length - 1) + '" step="1">' + ICO.gradeG + '</span>' +
      '<span class="st" id="bjSt"></span><span class="esp"></span><button class="bjBt" id="bjCancelar">Cancelar</button><button class="bjBt pri" id="bjInserir" disabled>Inserir no projeto</button></div></div>';
    document.body.appendChild(fundo);
    $b('#bjFechar').onclick = $b('#bjCancelar').onclick = fechar;
    fundo.addEventListener('pointerdown', (e) => { if (e.target === fundo) fechar(); });
    $b('#bjAtualizar').onclick = escolherArquivo;
    $b('#bjBusca').addEventListener('input', (e) => { busca = e.target.value; montarGrade(); });
    const tm = $b('#bjTam'); tm.value = tam; tm.addEventListener('input', () => { tam = +tm.value; try { localStorage.setItem('bibTamanho', tam); } catch (e) {} $b('#bjGrade').style.setProperty('--cw', LARG[tam] + 'px'); });
    $b('#bjGrade').style.setProperty('--cw', LARG[tam] + 'px');
    $b('#bjInserir').onclick = () => { if (escolhido) inserir(escolhido); };
    addEventListener('keydown', (e) => { if (fundo.classList.contains('on') && e.key === 'Escape') { e.stopPropagation(); fechar(); } }, true);
  }
  function abrir() { criar(); pronto.then(() => { if (BIB) abertas = new Set((BIB && BIB.abertas) || []); montar(); fundo.classList.add('on'); }); }
  function fechar() { if (fundo) fundo.classList.remove('on'); }
  function status(t) { if (fundo) $b('#bjSt').textContent = t; }
  function aviso(t) { if (typeof toast === 'function') toast(t, 3500); else alert(t); }

  // categorias: contagem com as subcategorias; "Sem categoria" = módulo sem categoria ou com uma que não existe na lista
  const dentro = (c, raiz) => !!c && !!raiz && (sem(c) === sem(raiz) || sem(c).startsWith(sem(raiz) + SEP));
  const pai = (c) => { const i = c.lastIndexOf(SEP); return i < 0 ? '' : c.slice(0, i); };
  const nomeCat = (c) => { const i = c.lastIndexOf(SEP); return i < 0 ? c : c.slice(i + 1); };
  function semCat(m) { return !m.categoria || sem(m.categoria) === sem(SEM) || !BIB.categorias.some(c => sem(c) === sem(m.categoria)); }
  function montar() {
    if (!fundo) return;
    montarLateral(); montarGrade(); mostrarDetalhe();
  }
  function montarLateral() {
    const lat = $b('#bjLat'); if (!BIB) { lat.innerHTML = '<div class="bjLatTit">CATEGORIAS</div>'; return; }
    const cats = BIB.categorias, conta = (c) => BIB.modulos.filter(m => dentro(m.categoria, c)).length;
    let h = '<div class="bjLatTit">CATEGORIAS</div>';
    h += '<div class="bjItem' + (cat === null ? ' on' : '') + '" data-c=""><span class="seta"></span>' + ICO.grade + '<span class="nm">Todos <span class="qt">(' + BIB.modulos.length + ')</span></span></div>';
    const visivel = (c) => { for (let p = pai(c); p; p = pai(p)) if (!abertas.has(p)) return false; return true; };
    cats.forEach(c => {
      if (!visivel(c)) return;
      const nv = c.split(SEP).length - 1, filhos = cats.some(x => pai(x) === c), ab = abertas.has(c);
      h += '<div class="bjItem' + (cat === c ? ' on' : '') + '" data-c="' + esc(c) + '" style="padding-left:' + (8 + nv * 22) + 'px"><span class="seta" data-seta="' + esc(c) + '">' + (filhos ? (ab ? '▼' : '▶') : '') + '</span>' +
        (nv === 0 ? ICO.pasta : ICO.pastaAb) + '<span class="nm">' + esc(nomeCat(c)) + ' <span class="qt">(' + conta(c) + ')</span></span></div>';
    });
    const ns = BIB.modulos.filter(semCat).length;
    h += '<div class="bjItem' + (cat === SEM ? ' on' : '') + '" data-c="' + SEM + '"><span class="seta"></span>' + ICO.vazio + '<span class="nm">Sem categoria <span class="qt">(' + ns + ')</span></span></div>';
    lat.innerHTML = h;
    lat.querySelectorAll('.bjItem').forEach(el => el.addEventListener('click', (e) => {
      const c = el.dataset.c, seta = e.target.closest('[data-seta]');
      if (seta && seta.dataset.seta) { alternar(seta.dataset.seta); montarLateral(); return; }   // a setinha só abre e fecha
      if (c === '') { cat = null; abertas.clear(); }   // Todos fecha as subpastas (2.124)
      else if (c === SEM) cat = SEM;
      else { if (cat === c) alternar(c); else { cat = c; abrirCat(c); } }   // clicar no nome escolhe e abre (sanfona: fecha as irmãs)
      escolhido = null; montar();
    }));
  }
  function abrirCat(c) { [...abertas].forEach(x => { if (pai(x) === pai(c) && x !== c) [...abertas].forEach(y => { if (dentro(y, x)) abertas.delete(y); }); }); abertas.add(c); }
  function alternar(c) { if (abertas.has(c)) [...abertas].forEach(y => { if (dentro(y, c)) abertas.delete(y); }); else abrirCat(c); }
  function lista() {
    if (!BIB) return [];
    let l = BIB.modulos.filter(m => cat === null || (cat === SEM ? semCat(m) : dentro(m.categoria, cat)));
    const b = sem(busca).trim(); if (b) l = BIB.modulos.filter(m => sem(m.nome + ' ' + m.categoria + ' ' + m.medidas + ' ' + (m.descricao || '')).includes(b));
    return l;
  }
  function montarGrade() {
    const gr = $b('#bjGrade'), l = lista();
    $b('#bjTitulo').textContent = busca.trim() ? 'Busca: ' + busca.trim() : cat === null ? 'Todos os módulos' : cat === SEM ? 'Sem categoria' : nomeCat(cat);
    const nt = (BIB && BIB.texturas || []).length;   /* v1.97: rodapé com a data do arquivo e as texturas (confere se o tablet pegou o arquivo novo) */
    $b('#bjTotal').textContent = l.length + (l.length === 1 ? ' módulo' : ' módulos') + (BIB ? ' · ' + nt + ' textura' + (nt === 1 ? '' : 's') + (BIB.gerado ? ' · gerada em ' + BIB.gerado.slice(8, 10) + '/' + BIB.gerado.slice(5, 7) + ' ' + BIB.gerado.slice(11, 16) : '') : '');
    if (!BIB) {
      gr.innerHTML = '<div class="bjVazio"><b>A biblioteca ainda não está neste aparelho.</b><br>1. No SolidWorks: aba Marcenaria &gt; Biblioteca de módulos &gt; <b>Enviar biblioteca ao tablet</b> (ou o botão "Enviar ao tablet" na janela de Módulos).<br>2. Aqui: <b>Atualizar biblioteca</b> e escolha o arquivo <b>biblioteca-tablet.json</b> na pasta do Drive MEUS APP &gt; PLANTA TABLET &gt; BIBLIOTECA.</div>';
      return;
    }
    if (!l.length) { gr.innerHTML = '<div class="bjVazio">Nenhum módulo aqui.</div>'; return; }
    gr.innerHTML = l.map(m => '<div class="bjCard' + (escolhido === m.id ? ' on' : '') + '" data-id="' + esc(m.id) + '"><div class="ft">' + (m.foto ? '<img src="' + m.foto + '" alt="">' : '<span class="sf">sem foto</span>') + '</div><b>' + esc(m.nome) + '</b><span>' + esc(nomeCat(m.categoria || SEM)) + ' · ' + esc(m.medidas) + '</span></div>').join('');
    let ult = { id: null, t: 0 };
    gr.querySelectorAll('.bjCard').forEach(el => el.addEventListener('click', () => {
      const id = el.dataset.id, agora = Date.now();
      if (ult.id === id && agora - ult.t < 450) { const m = porId(id); if (m) inserir(m.id); return; }   // dois toques = inserir (como o duplo clique do suplemento)
      ult = { id: id, t: agora }; escolhido = id;
      gr.querySelectorAll('.bjCard').forEach(c => c.classList.toggle('on', c.dataset.id === id)); mostrarDetalhe();
    }));
  }
  function mostrarDetalhe() {
    const det = $b('#bjDet'), m = escolhido && porId(escolhido);
    $b('#bjInserir').disabled = !m; det.classList.toggle('on', !!m); if (!m) return;
    const md = medidas(m), r = (v) => Math.round(v);
    $b('#bjNome').textContent = m.nome;
    $b('#bjLinhas').innerHTML = [['Categoria', (m.categoria || SEM).split(SEP).join(' › ')], ['Medidas', m.medidas || (r(md.W) + ' x ' + r(md.H) + ' x ' + r(md.D) + ' mm')], ['Peças', m.pecas], ['Tipo', m.tipo === 'ACESSORIO' ? 'Acessório' : 'Módulo'], ['Guardado em', m.data], ['Descrição', m.descricao]]
      .filter(x => x[1]).map(x => '<i>' + x[0] + ':</i> ' + esc(x[1])).join('<br>');
    // forma 3D no motor da Prévia 3D (só representação)
    const cv = $b('#bjV3');
    if (!cena && window.Vistas && Vistas._t && Vistas._t.Cena) cena = new Vistas._t.Cena(cv);
    if (cena) {
      const mm = malhaMundo({ ref: m.id, x: 0, y: 0, ang: 0, z: 0 }, 0);
      requestAnimationFrame(() => { if (mm) cena.set([], [], [mm]); else cena.set([], []); cena.vista('padrao'); });
    }
  }
  // ---------------------------------------------------------------- inserir na planta: a pegada anda com o dedo/caneta e encosta na parede
  let colocando = null;   // { ref, nome, arquivo, W, D, H, ang, z, x, y, face }
  function inserir(id) {
    const m = porId(id); if (!m) return; const md = medidas(m);
    colocando = { ref: m.id, nome: m.nome, arquivo: m.arquivo, W: Math.round(md.W), D: Math.round(md.D), H: Math.round(md.H), ang: 0, z: 0, x: null, y: null, face: null };
    fechar(); if (typeof window.colocarModuloBiblioteca === 'function') window.colocarModuloBiblioteca(m);
  }
  // v1.98: módulo feito no construtor (o = { cm, nome, W, D, H }): entra na planta pelo mesmo caminho (encosta na parede, arrasta, gira, Prévia 3D)
  function colocarConstruido(o) {
    colocando = { ref: null, cm: o.cm, nome: o.nome, arquivo: '', W: Math.round(o.W), D: Math.round(o.D), H: Math.round(o.H), ang: 0, z: 0, x: null, y: null, face: null };
    if (typeof window.colocarModuloBiblioteca === 'function') window.colocarModuloBiblioteca({ nome: o.nome });
  }
  // faces onde o módulo pode encostar: [a, b, centro do corpo dono da face] (parede, pilar ou outro módulo). O centro diz de que lado fica o corpo:
  // o módulo só encosta pelo lado de FORA dele (a face de fora da parede não puxa um módulo que está dentro da sala)
  const centroDe = (pg) => [pg.reduce((s, p) => s + p[0], 0) / pg.length, pg.reduce((s, p) => s + p[1], 0) / pg.length];
  function faces(pv, excl) {
    const l = [], todas = (pg) => { const c = centroDe(pg); for (let i = 0; i < pg.length; i++) l.push([pg[i], pg[(i + 1) % pg.length], c]); };
    pv.chains.forEach(ch => G.chainPolys(ch).forEach(pg => { const p = pg.pts, c = centroDe(p); l.push([p[0], p[1], c], [p[3], p[2], c]); }));
    pv.pilares.forEach(pl => todas(G.pilarPoly(pl)));
    (pv.modBib || []).forEach(o => { if (o !== excl) todas(pegada(o)); });   // encosta também em outro módulo
    return l;
  }
  const norm = (a) => { a = a % 360; if (a < 0) a += 360; return Math.round(a * 100) / 100; };
  // m (com W, D, ang) com o centro desejado c: procura a face mais perto das costas e encosta nela; perto da ponta da face, encosta na ponta
  function encostar(m, c, tol, pv, excl) {
    let melhor = null;
    faces(pv, excl).forEach(([a, b, dono]) => {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 30) return;
      const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, t = (c[0] - a[0]) * ux + (c[1] - a[1]) * uy;
      if (t < -m.W / 2 + 20 || t > L + m.W / 2 - 20) return;
      let nx = -uy, ny = ux, d = (c[0] - a[0]) * nx + (c[1] - a[1]) * ny; if (d < 0) { nx = -nx; ny = -ny; d = -d; }   // n aponta para o lado onde está o módulo
      if ((dono[0] - a[0]) * nx + (dono[1] - a[1]) * ny > 0) return;   // o corpo da parede/pilar fica desse lado: é a face de trás, não serve
      const gap = Math.abs(d - m.D / 2); if (gap > tol) return;
      if (!melhor || gap < melhor.gap) melhor = { a: a, b: b, L: L, ux: ux, uy: uy, nx: nx, ny: ny, t: t, gap: gap };
    });
    if (!melhor) return null;
    const f = melhor; let t = f.t;
    if (f.L >= m.W) { t = Math.max(m.W / 2, Math.min(f.L - m.W / 2, t)); if (t - m.W / 2 < tol) t = m.W / 2; if (f.L - m.W / 2 - t < tol) t = f.L - m.W / 2; }
    const Vx = -f.nx, Vy = -f.ny;   // as costas olham para a face
    return { x: f.a[0] + f.ux * t + f.nx * m.D / 2, y: f.a[1] + f.uy * t + f.ny * m.D / 2, ang: norm(Math.atan2(-Vx, Vy) * 180 / Math.PI), face: [f.a, f.b] };
  }
  // ao lado de outro módulo no mesmo alinhamento: gruda lado a lado
  function aoLado(m, pv, tol, excl) {
    (pv.modBib || []).forEach(o => {
      if (o === excl || Math.abs(norm((o.ang || 0) - (m.ang || 0))) > 1 && Math.abs(norm((o.ang || 0) - (m.ang || 0)) - 360) > 1) return;
      const a = (m.ang || 0) * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux, dx = m.x - o.x, dy = m.y - o.y, du = dx * ux + dy * uy, dv = dx * vx + dy * vy;
      if (Math.abs(dv + (m.D - o.D) / 2) > tol) return;   // costas no mesmo alinhamento
      const lado = (m.W + o.W) / 2; if (Math.abs(Math.abs(du) - lado) > tol) return;
      const nd = Math.sign(du || 1) * lado; m.x += (nd - du) * ux; m.y += (nd - du) * uy;
    });
  }
  function posicionar(m, q, tolMm, pv, excl) {
    const e = encostar(m, q, tolMm, pv, excl);
    if (e) { m.x = e.x; m.y = e.y; m.ang = e.ang; m.face = e.face; } else { m.x = q[0]; m.y = q[1]; m.face = null; }
    aoLado(m, pv, tolMm, excl);
  }
  // ---------------------------------------------------------------- desenho na planta (index.html chama com o ctx e o w2s dela)
  function desenharUm(ctx, w2s, m, o) {
    const pg = pegada(m).map(w2s); ctx.save();
    ctx.beginPath(); pg.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
    if (o.fantasma) { ctx.strokeStyle = '#9ca3af'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore(); return; }
    ctx.fillStyle = o.sel ? 'rgba(234,88,12,0.16)' : o.prev ? 'rgba(37,99,235,0.14)' : 'rgba(59,112,162,0.12)'; ctx.fill();
    ctx.strokeStyle = o.sel ? '#ea580c' : '#3b70a2'; ctx.lineWidth = o.sel ? 2.5 : 1.5; if (o.prev) ctx.setLineDash([7, 5]); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(pg[0][0], pg[0][1]); ctx.lineTo(pg[1][0], pg[1][1]); ctx.lineWidth = o.sel ? 4 : 3.5; ctx.stroke();   // a frente (linha grossa)
    const cx = (pg[0][0] + pg[2][0]) / 2, cy = (pg[0][1] + pg[2][1]) / 2, larg = Math.hypot(pg[1][0] - pg[0][0], pg[1][1] - pg[0][1]);
    if (larg > 40) {
      let an = Math.atan2(pg[1][1] - pg[0][1], pg[1][0] - pg[0][0]); if (an > Math.PI / 2) an -= Math.PI; if (an < -Math.PI / 2) an += Math.PI;
      ctx.translate(cx, cy); ctx.rotate(an); ctx.fillStyle = o.sel ? '#9a3412' : '#1e3a5f'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      let fs = Math.max(9, Math.min(13, larg / 12)); ctx.font = '600 ' + fs + 'px system-ui,sans-serif'; let t = m.nome || 'Módulo';
      while (ctx.measureText(t).width > larg - 8 && t.length > 4) t = t.slice(0, -2) + '…'.slice(0, 1);
      ctx.fillText(t, 0, -fs * 0.55); ctx.font = (fs - 1.5) + 'px system-ui,sans-serif'; ctx.fillStyle = '#4b5563'; ctx.fillText(Math.round(m.W) + ' × ' + Math.round(m.D), 0, fs * 0.75);
    }
    ctx.restore();
  }
  function desenharPlanta(ctx, w2s, pv, fantasma, sel) {
    (pv.modBib || []).forEach(m => desenharUm(ctx, w2s, m, { fantasma: fantasma, sel: !fantasma && sel && sel.kind === 'modbib' && sel.id === m.id }));
  }
  function desenharPrevia(ctx, w2s) {
    if (!colocando || colocando.x == null) return;
    if (colocando.face) { const a = w2s(colocando.face[0]), b = w2s(colocando.face[1]); ctx.save(); ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.restore(); }
    desenharUm(ctx, w2s, colocando, { prev: true });
  }
  const dentroPg = (q, pg) => { let r = false; for (let i = 0, j = pg.length - 1; i < pg.length; j = i++) if ((pg[i][1] > q[1]) !== (pg[j][1] > q[1]) && q[0] < (pg[j][0] - pg[i][0]) * (q[1] - pg[i][1]) / (pg[j][1] - pg[i][1]) + pg[i][0]) r = !r; return r; };
  function hit(pv, q) { const l = pv.modBib || []; for (let i = l.length - 1; i >= 0; i--) if (dentroPg(q, pegada(l[i]))) return { kind: 'modbib', id: l[i].id }; return null; }
  return {
    pronto: pronto, abrir: abrir, fechar: fechar, malhaMundo: malhaMundo, pegada: pegada, hit: hit, desenharPlanta: desenharPlanta, desenharPrevia: desenharPrevia, posicionar: posicionar,
    get colocando() { return colocando; }, cancelar: () => { colocando = null; }, get dados() { return BIB; }, medidas: medidas, porId: porId, colocarConstruido: colocarConstruido,
    _t: { carregar: (o) => { BIB = o; malhas.clear(); }, inserir: inserir, encostar: encostar, abrirAgora: () => { criar(); abertas = new Set((BIB && BIB.abertas) || []); montar(); fundo.classList.add('on'); } },
  };
})();
window.Biblioteca = Biblioteca;
