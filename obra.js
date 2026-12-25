// v2.02 — funções de OBRA do ProJete MOB (pedido do usuário: "faça todas as sugestões"). Usa o estado e as funções do index.html (S, pav, sel, modo,
// antes, mudou, w2s, s2w, G, toast...), que ficam no escopo global dos scripts.
//  • FOTOS presas na planta (ferramenta Foto; câmera do tablet) — imagem no IndexedDB "projete-mob-obra" (chave uid:id), marcador F01… na planta e no PDF;
//    o arquivo salvo leva as fotos junto (app.fotos).
//  • ANOTAÇÕES à mão (ferramenta Anotar): traço da caneta, texto e borracha; ficam em pv.notas, aparecem na planta e no PDF.
//  • PRUMO E NÍVEL por trecho de parede (ch.obs[k] = { pr, nv } em mm): aviso na planta (laranja a partir de 5 mm, vermelho a partir de 10) e no PDF.
//  • ESQUADRO PELAS DIAGONAIS: lados + diagonais medidos refazem os ângulos do cômodo (cadeia fechada).
//  • TOQUE LONGO: menu ali mesmo (copiar, espelhar, girar, apagar, vista de parede, esquadro, ver no 3D / na câmera...).
//  • VERSÕES SALVAS (automático a cada 2 min com mudança, ao salvar, antes de abrir outro / do arquivo novo) e ABRIR RECENTE.
//  • ASSINATURA do cliente para a folha APROVAÇÃO do PDF.
(function () {
  'use strict';
  const $ = (s) => document.querySelector(s), esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const CSS = '#ctxFundo{position:fixed;inset:0;z-index:57;display:none;touch-action:none}#ctxFundo.on{display:block}'
    + '#ctxMenu{position:fixed;z-index:58;display:none;flex-direction:column;gap:2px;min-width:220px;max-width:300px;padding:6px;background:#fff;border:1px solid #d1d5db;border-radius:14px;box-shadow:0 12px 34px #0007;user-select:none}#ctxMenu.on{display:flex}'
    + '#ctxMenu .tit{font-size:12px;font-weight:700;color:#6b7280;padding:6px 12px 4px;letter-spacing:.04em;text-transform:uppercase}#ctxMenu button{min-height:46px;border:0;border-radius:9px;background:transparent;color:#1f2937;font-weight:700;font-size:15px;text-align:left;padding:0 16px;white-space:nowrap}'
    + '#ctxMenu button:active,#ctxMenu button:hover{background:#cadffb;color:#3e5f8a}#ctxMenu button.bad{color:#b91c1c}'
    + '.obDlg{border:0;border-radius:14px;padding:18px;width:min(560px,96vw);max-height:92vh;overflow:auto;touch-action:auto;user-select:auto}.obDlg h3{margin:0 0 8px}.obDlg .lst>div{display:flex;align-items:center;gap:10px;padding:10px 6px;border-bottom:1px solid #e5e7eb}.obDlg .lst>div>span{flex:1;min-width:0}.obDlg .lst small{color:#6b7280}'
    + '.obDlg .acoes{display:flex;gap:8px;justify-content:flex-end;margin-top:14px;flex-wrap:wrap}.obDlg button{height:42px;padding:0 16px;border-radius:8px;border:1px solid #9ca3af;background:#f9fafb;font-weight:600}.obDlg button.pri{background:#2563eb;border-color:#2563eb;color:#fff}.obDlg button.bad{color:#b91c1c;border-color:#b91c1c}'
    + '.obDlg label{display:block;margin:8px 0 2px;font-size:13px;color:#374151}.obDlg label input{display:block;margin-top:2px}.obDlg input{width:100%;height:42px;font-size:16px;border:1px solid #9ca3af;border-radius:6px;padding:0 8px}.obDlg .lin{display:flex;gap:8px;align-items:center}.obDlg .lin input{flex:1}'
    + '.obDlg canvas{position:static;display:block;width:100%;background:#fff;border:1px solid #e5e7eb;border-radius:10px}.obDlg .grade2{display:grid;grid-template-columns:1fr 1fr;gap:0 12px}.obDlg .ok{color:#15803d;font-weight:700}.obDlg .ruim{color:#b91c1c;font-weight:700}'
    + '#fotoVer{position:fixed;inset:0;z-index:70;background:#000e;display:none;flex-direction:column;touch-action:none}#fotoVer.on{display:flex}#fotoVer img{flex:1;min-height:0;object-fit:contain;width:100%}'
    + '#fotoVer .bar{display:flex;gap:8px;padding:10px;background:#111827;align-items:center;flex-wrap:wrap}#fotoVer .bar input{flex:1;min-width:160px;height:44px;font-size:16px;border-radius:8px;border:0;padding:0 10px}#fotoVer .bar button{height:44px;padding:0 16px;border-radius:8px;border:0;font-weight:700;background:#374151;color:#fff}#fotoVer .bar button.pri{background:#2563eb}#fotoVer .bar b{color:#fff}';
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

  // ================================================================ IndexedDB (fotos e versões)
  let dbp = null;
  function db() {
    return dbp || (dbp = new Promise((ok, er) => {
      try { const r = indexedDB.open('projete-mob-obra', 1); r.onupgradeneeded = () => { const d = r.result; if (!d.objectStoreNames.contains('fotos')) d.createObjectStore('fotos'); if (!d.objectStoreNames.contains('versoes')) d.createObjectStore('versoes', { autoIncrement: true }); }; r.onsuccess = () => ok(r.result); r.onerror = () => er(r.error); } catch (e) { er(e); }
    }));
  }
  function trans(loja, modoT, fn) {
    return db().then(d => new Promise((ok, er) => { const t = d.transaction(loja, modoT), s = t.objectStore(loja); let res; const r = fn(s); if (r) r.onsuccess = () => { res = r.result; }; t.oncomplete = () => ok(res); t.onerror = () => er(t.error); t.onabort = () => er(t.error); }));
  }
  const lerFoto = (k) => trans('fotos', 'readonly', s => s.get(k));
  const gravarFoto = (k, o) => trans('fotos', 'readwrite', s => s.put(o, k));
  const blobParaUrl = (b) => new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => ok(null); r.readAsDataURL(b); });
  const urlParaBlob = (u) => fetch(u).then(r => r.blob());

  // ================================================================ utilidades
  const todas = (k) => [].concat(...S.pavs.map(p => p[k] || []));
  const novoId = () => S.nextId++;
  const fotoPorId = (id) => (pav().fotos || []).find(f => f.id === id);
  const notaPorId = (id) => (pav().notas || []).find(n => n.id === id);
  function numFoto(f) { const l = todas('fotos').slice().sort((a, b) => a.id - b.id); return l.indexOf(f) + 1; }
  const rotFoto = (f) => 'F' + String(numFoto(f)).padStart(2, '0');
  const distSegS = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy, t = L2 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2)) : 0; return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };

  // ================================================================ desenho na planta
  const CORES = [['#dc2626', 'Vermelho'], ['#2563eb', 'Azul'], ['#111827', 'Preto'], ['#16a34a', 'Verde']];
  const AN = { cor: localStorage.getItem('anotarCor') || '#dc2626', fer: 'caneta' };   // ferramenta: caneta | texto | borracha
  function camera(c, s, ativo, txt) {   // marcador da foto: câmera com o número embaixo
    c.save(); c.translate(s[0], s[1]);
    c.fillStyle = ativo ? '#f59e0b' : '#0f766e'; c.strokeStyle = '#fff'; c.lineWidth = 2;
    c.beginPath(); if (c.roundRect) c.roundRect(-13, -10, 26, 19, 4); else c.rect(-13, -10, 26, 19); c.fill(); c.stroke();
    c.fillRect(-5, -13, 10, 4); c.beginPath(); c.arc(0, -0.5, 5.5, 0, 7); c.fillStyle = '#fff'; c.fill(); c.beginPath(); c.arc(0, -0.5, 3, 0, 7); c.fillStyle = ativo ? '#f59e0b' : '#0f766e'; c.fill();
    c.font = '700 11px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'top'; c.lineWidth = 3; c.strokeStyle = '#fff'; c.strokeText(txt, 0, 12); c.fillStyle = '#0f766e'; c.fillText(txt, 0, 12);
    c.restore();
  }
  function textoNota(c, s, n, ativo) {
    c.save(); c.font = '700 16px system-ui,sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.lineWidth = 4; c.strokeStyle = ativo ? '#fde68a' : 'rgba(255,255,255,.92)'; c.strokeText(n.txt, s[0], s[1]); c.fillStyle = n.cor || '#dc2626'; c.fillText(n.txt, s[0], s[1]);
    if (ativo) { const w = c.measureText(n.txt).width; c.strokeStyle = '#ea580c'; c.lineWidth = 1.5; c.setLineDash([4, 3]); c.strokeRect(s[0] - 4, s[1] - 12, w + 8, 24); }
    c.restore();
  }
  // aviso de prumo / nível no meio do trecho, para dentro da sala
  function textoObs(o) { const p = []; if (o && Math.abs(o.pr || 0) >= 1) p.push('PRUMO ' + Math.round(o.pr) + ' mm'); if (o && Math.abs(o.nv || 0) >= 1) p.push('NÍVEL ' + Math.round(o.nv) + ' mm'); return p.join(' · '); }
  const corObs = (o) => { const m = Math.max(Math.abs(o.pr || 0), Math.abs(o.nv || 0)); return m >= 10 ? '#b91c1c' : m >= 5 ? '#c2410c' : '#4b5563'; };
  function pontoObs(ch, k, dentro) {   // meio da face da sala, deslocado "dentro" mm para dentro da sala
    const F = G.faceSeg(ch, k), ux = (F.b[0] - F.a[0]) / (F.L || 1), uy = (F.b[1] - F.a[1]) / (F.L || 1), rn = [uy * F.dir, -ux * F.dir];
    return { p: [(F.a[0] + F.b[0]) / 2 + rn[0] * dentro, (F.a[1] + F.b[1]) / 2 + rn[1] * dentro], ang: Math.atan2(F.b[1] - F.a[1], F.b[0] - F.a[0]) };
  }
  function desenharPlanta(c, pv) {
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    (pv.notas || []).forEach(n => {
      if (n.t === 'traco' && n.pts && n.pts.length) { c.strokeStyle = n.cor || '#dc2626'; c.lineWidth = sel && sel.kind === 'nota' && sel.id === n.id ? 4.5 : 2.6; c.beginPath(); n.pts.forEach((p, i) => { const s = w2s(p); i ? c.lineTo(s[0], s[1]) : c.moveTo(s[0], s[1]); }); if (n.pts.length === 1) { const s = w2s(n.pts[0]); c.lineTo(s[0] + 0.1, s[1]); } c.stroke(); }
      else if (n.t === 'texto') textoNota(c, w2s([n.x, n.y]), n, sel && sel.kind === 'nota' && sel.id === n.id);
    });
    pv.chains.forEach(ch => Object.keys(ch.obs || {}).forEach(k => {
      const o = ch.obs[k], tx = textoObs(o); if (!tx || +k >= G.nseg(ch)) return; const po = pontoObs(ch, +k, 46 / V.s), s = w2s(po.p);
      let a = -po.ang; if (a > Math.PI / 2) a -= Math.PI; if (a < -Math.PI / 2) a += Math.PI;
      c.save(); c.translate(s[0], s[1]); c.rotate(a); c.font = '700 11px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      const w = c.measureText('⚠ ' + tx).width + 12; c.fillStyle = '#fff7ed'; c.strokeStyle = corObs(o); c.lineWidth = 1.3; c.beginPath(); if (c.roundRect) c.roundRect(-w / 2, -10, w, 20, 6); else c.rect(-w / 2, -10, w, 20); c.fill(); c.stroke();
      c.fillStyle = corObs(o); c.fillText('⚠ ' + tx, 0, 0.5); c.restore();
    }));
    (pv.fotos || []).forEach(f => camera(c, w2s([f.x, f.y]), sel && sel.kind === 'foto' && sel.id === f.id, rotFoto(f)));
    c.restore();
  }
  // toque: foto (câmera) e texto; traços só no Apagar e no toque longo (senão um risco em cima da parede atrapalharia pôr porta/janela)
  function hit(pv, q, tolPx, comTracos) {
    const s = w2s(q);
    for (const f of (pv.fotos || [])) { const m = w2s([f.x, f.y]); if (Math.abs(s[0] - m[0]) <= 15 + tolPx * 0.3 && s[1] - m[1] >= -16 - tolPx * 0.3 && s[1] - m[1] <= 26 + tolPx * 0.3) return { kind: 'foto', id: f.id }; }
    const c = medidor(); c.font = '700 16px system-ui,sans-serif';
    for (const n of (pv.notas || [])) if (n.t === 'texto') { const m = w2s([n.x, n.y]), w = c.measureText(n.txt).width; if (s[0] >= m[0] - 6 && s[0] <= m[0] + w + 6 && Math.abs(s[1] - m[1]) <= 14) return { kind: 'nota', id: n.id }; }
    return comTracos ? hitTraco(pv, q, tolPx) : null;
  }
  let med = null; const medidor = () => med || (med = document.createElement('canvas').getContext('2d'));
  function hitTraco(pv, q, tolPx) {
    const tol = (tolPx || 14) / V.s; let m = null;
    (pv.notas || []).forEach(n => { if (n.t !== 'traco') return; for (let i = 0; i < n.pts.length; i++) { const d = distSegS(q, n.pts[i], n.pts[Math.min(i + 1, n.pts.length - 1)]); if (d <= tol && (!m || d < m.d)) m = { d, id: n.id }; } });
    return m ? { kind: 'nota', id: m.id } : null;
  }
  function apagarItem(pv, h) {
    if (h.kind === 'foto') pv.fotos = (pv.fotos || []).filter(f => f.id !== h.id);   // a imagem fica guardada (as versões salvas podem precisar dela)
    else pv.notas = (pv.notas || []).filter(n => n.id !== h.id);
  }

  // ================================================================ ferramentas Anotar e Foto (barra de baixo e toques)
  function renderModo(m) {
    if (m === 'foto') return '<span class="msg">Toque na planta onde a foto foi tirada: a câmera do tablet abre e a foto fica presa ali (F01, F02…). Toque numa câmera (Mover) para ver a foto e escrever a nota.</span>';
    return CORES.map(c => '<button id="xCor' + c[0].slice(1) + '" style="' + (AN.cor === c[0] ? 'background:' + c[0] + ';color:#fff;border-color:' + c[0] : 'color:' + c[0] + ';border-color:' + c[0]) + '">' + c[1] + '</button>').join('')
      + ['caneta', 'texto', 'borracha'].map(f => '<button id="xFer' + f + '" class="' + (AN.fer === f ? 'on' : '') + '">' + { caneta: '✎ Caneta', texto: 'T Texto', borracha: '⌫ Borracha' }[f] + '</button>').join('')
      + '<button id="xLimpar" class="bad">Limpar anotações</button><span class="msg">' + (AN.fer === 'texto' ? 'Toque onde vai o texto.' : AN.fer === 'borracha' ? 'Passe por cima do traço para apagar.' : 'Escreva e risque com a caneta (o dedo move a tela quando a caneta está em uso).') + '</span>';
  }
  function inicioModo(m, a, q, x, y, e) {
    a.tipo = 'obra'; a.ob = { k: m === 'foto' ? 'foto' : AN.fer };
    if (m === 'anotar' && AN.fer === 'caneta') { antes(); const pv = pav(), n = { id: novoId(), t: 'traco', cor: AN.cor, pts: [[Math.round(q[0]), Math.round(q[1])]] }; (pv.notas || (pv.notas = [])).push(n); a.ob.n = n; a.ob.ult = [x, y]; redesenhar(); }
    else if (m === 'anotar' && AN.fer === 'borracha') { antes(); a.ob.apagou = apagarPerto(q); }
  }
  function apagarPerto(q) { const pv = pav(), h = hitTraco(pv, q, penAtual ? 10 : 18) || hit(pv, q, 14, false); if (h && h.kind === 'nota') { apagarItem(pv, h); redesenhar(); return true; } return false; }
  function mover(a, q, x, y) {
    const o = a.ob; if (!o) return;
    if (o.k === 'caneta' && o.n) { if (Math.hypot(x - o.ult[0], y - o.ult[1]) >= 2) { o.n.pts.push([Math.round(q[0] * 10) / 10, Math.round(q[1] * 10) / 10]); o.ult = [x, y]; redesenhar(); } }
    else if (o.k === 'borracha') { if (apagarPerto(q)) o.apagou = true; }
    else if (o.k === 'arrastar') { o.alvo.x = Math.round(q[0] - o.dx); o.alvo.y = Math.round(q[1] - o.dy); redesenhar(); }
  }
  function soltar(a, q, x, y) {
    const o = a.ob; if (!o) return;
    if (o.k === 'caneta') { mudou(); return; }
    if (o.k === 'borracha') { if (!o.apagou) undo.pop(); mudou(); return; }
    if (o.k === 'texto') { if (a.mov) return; pedirTexto('Texto da anotação', '', (t) => { if (!t) return; antes(); const pv = pav(), n = { id: novoId(), t: 'texto', cor: AN.cor, x: Math.round(q[0]), y: Math.round(q[1]), txt: t }; (pv.notas || (pv.notas = [])).push(n); mudou(); }); return; }
    if (o.k === 'foto') { if (a.mov) return; novaFoto(q); return; }
    if (o.k === 'arrastar') { if (!a.mov) { undo.pop(); if (o.foto) verFoto(o.alvo); else editarTexto(o.alvo); return; } mudou(); }
  }
  // Mover: arrastar a foto ou o texto já escolhido (toque sem arrastar = ver a foto / editar o texto)
  function inicio(a, q, x, y) {
    if (!sel || (sel.kind !== 'foto' && sel.kind !== 'nota')) return false;
    const h = hit(pav(), q, penAtual ? 8 : 16, false); if (!h || h.kind !== sel.kind || h.id !== sel.id) return false;
    const alvo = h.kind === 'foto' ? fotoPorId(h.id) : notaPorId(h.id); if (!alvo || alvo.t === 'traco') return false;
    antes(); a.tipo = 'obra'; a.ob = { k: 'arrastar', alvo, foto: h.kind === 'foto', dx: q[0] - alvo.x, dy: q[1] - alvo.y }; return true;
  }

  // ================================================================ fotos
  let inpFoto = null, fotoQ = null, trocarDe = null;
  function inputFoto() {
    if (inpFoto) return inpFoto;
    inpFoto = document.createElement('input'); inpFoto.type = 'file'; inpFoto.accept = 'image/*'; inpFoto.setAttribute('capture', 'environment'); inpFoto.hidden = true; document.body.appendChild(inpFoto);
    inpFoto.addEventListener('change', async () => {
      const fi = inpFoto.files[0]; inpFoto.value = ''; if (!fi) return;
      try {
        toast('Guardando a foto…', 3000); const r = await reduzir(fi);
        if (trocarDe) { const f = trocarDe; trocarDe = null; await gravarFoto(f.k, { blob: r.blob, w: r.w, h: r.h }); f.data = Date.now(); guardar(); toast('Foto trocada (' + rotFoto(f) + ')'); if ($('#fotoVer').classList.contains('on')) verFoto(f); return; }
        const q = fotoQ; fotoQ = null; if (!q) return; antes(); const pv = pav(), id = novoId(), f = { id, k: S.uid + ':' + id, x: Math.round(q[0]), y: Math.round(q[1]), data: Date.now(), nota: '' };
        await gravarFoto(f.k, { blob: r.blob, w: r.w, h: r.h });
        (pv.fotos || (pv.fotos = [])).push(f); sel = { kind: 'foto', id: f.id }; modo = 'mover'; document.querySelectorAll('[data-modo]').forEach(x => x.classList.toggle('on', x.dataset.modo === 'mover')); mudou();
        toast('Foto ' + rotFoto(f) + ' presa na planta: escreva a nota se quiser', 3500); verFoto(f);
      } catch (e) { console.error(e); toast('Não deu para guardar a foto: ' + e.message, 5000); }
    });
    return inpFoto;
  }
  function novaFoto(q) { fotoQ = q; trocarDe = null; inputFoto().click(); }
  function reduzir(fi) {   // até 1600 px no lado maior, JPEG 82% (o tablet tira fotos enormes)
    return new Promise((ok, er) => {
      const u = URL.createObjectURL(fi), im = new Image();
      im.onload = () => { const k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(b => b ? ok({ blob: b, w: c.width, h: c.height }) : er(new Error('a foto não converteu')), 'image/jpeg', 0.82); };
      im.onerror = () => { URL.revokeObjectURL(u); er(new Error('arquivo de imagem inválido')); }; im.src = u;
    });
  }
  let urlVer = null;
  async function verFoto(f) {
    let el = $('#fotoVer');
    if (!el) {
      el = document.createElement('div'); el.id = 'fotoVer'; el.innerHTML = '<img alt=""><div class="bar"><b id="fvTit"></b><input id="fvNota" placeholder="Nota da foto (o que mostra, medida, problema...)"><button id="fvMic" type="button">🎤</button><button id="fvTroca" type="button">Trocar foto</button><button id="fvFecha" type="button" class="pri">Fechar</button></div>';
      document.body.appendChild(el); el.addEventListener('pointerdown', (e) => e.stopPropagation());
      $('#fvFecha').onclick = () => fecharFoto();
      $('#fvMic').onclick = () => { if (window.Voz) Voz.ditarEm($('#fvNota')); };
      $('#fvTroca').onclick = () => { trocarDe = el._f; fotoQ = null; inputFoto().click(); };
      $('#fvNota').addEventListener('change', () => { const f2 = el._f; if (!f2) return; antes(); f2.nota = $('#fvNota').value.trim(); mudou(); });
    }
    el._f = f; $('#fvTit').textContent = rotFoto(f) + ' · ' + new Date(f.data).toLocaleString('pt-BR'); $('#fvNota').value = f.nota || ''; $('#fvMic').style.display = window.Voz && Voz.disponivel() ? '' : 'none';
    const img = el.querySelector('img'); if (urlVer) URL.revokeObjectURL(urlVer); urlVer = null; img.removeAttribute('src');
    try { const o = await lerFoto(f.k); if (o && o.blob) { urlVer = URL.createObjectURL(o.blob); img.src = urlVer; } else img.alt = 'Imagem não encontrada neste aparelho'; } catch (e) { img.alt = 'Não deu para ler a foto'; }
    el.classList.add('on');
  }
  function fecharFoto() { const el = $('#fotoVer'); if (!el || !el.classList.contains('on')) return false; const n = $('#fvNota'); if (el._f && n.value.trim() !== (el._f.nota || '')) { antes(); el._f.nota = n.value.trim(); mudou(); } el.classList.remove('on'); if (urlVer) { URL.revokeObjectURL(urlVer); urlVer = null; } return true; }
  // arquivo salvo: as fotos vão em app.fotos { chave: dataURL } — reabrir em outro aparelho traz as imagens
  async function anexarFotos(obj) {
    const l = todas('fotos'); if (!l.length) return; obj.app.fotos = {};
    for (const f of l) { try { const o = await lerFoto(f.k); if (o && o.blob) obj.app.fotos[f.k] = await blobParaUrl(o.blob); } catch (e) { console.warn('foto', f.k, e); } }
  }
  async function antesDeAbrir(j) {
    guardarVersao('antes de abrir outro projeto');
    const fs = j && j.app && j.app.fotos; if (!fs) return;
    for (const k of Object.keys(fs)) { try { const b = await urlParaBlob(fs[k]); await gravarFoto(k, { blob: b }); } catch (e) { console.warn('foto do arquivo', k, e); } }
  }
  async function fotosPdf() {   // [{ rot, nota, url, data, pav }] em ordem de número
    const l = todas('fotos').slice().sort((a, b) => a.id - b.id), r = [];
    for (const f of l) { try { const o = await lerFoto(f.k); if (o && o.blob) r.push({ rot: rotFoto(f), nota: f.nota || '', url: await blobParaUrl(o.blob), data: f.data, pav: (S.pavs.find(p => (p.fotos || []).includes(f)) || {}).nome }); } catch (e) {} }
    return r;
  }

  // ================================================================ textos (janela pequena com ditado)
  function pedirTexto(tit, val, cb) {
    let d = $('#dlgTexto');
    if (!d) { d = document.createElement('dialog'); d.id = 'dlgTexto'; d.className = 'obDlg'; d.innerHTML = '<h3 id="dtTit"></h3><div class="lin"><input id="dtIn" autocomplete="off"><button type="button" id="dtMic">🎤</button></div><div class="acoes"><button type="button" id="dtX">Cancelar</button><button type="button" class="pri" id="dtOk">OK</button></div>'; document.body.appendChild(d);
      $('#dtX').onclick = () => d.close(); $('#dtMic').onclick = () => { if (window.Voz) Voz.ditarEm($('#dtIn')); };
      $('#dtIn').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); $('#dtOk').click(); } }); }
    $('#dtTit').textContent = tit; $('#dtIn').value = val || ''; $('#dtMic').style.display = window.Voz && Voz.disponivel() ? '' : 'none';
    $('#dtOk').onclick = () => { d.close(); cb($('#dtIn').value.trim()); };
    d.showModal(); setTimeout(() => { $('#dtIn').focus(); }, 60);
  }
  function editarTexto(n) { pedirTexto('Texto da anotação', n.txt, (t) => { antes(); if (t) n.txt = t; else { pav().notas = pav().notas.filter(x => x !== n); sel = null; } mudou(); }); }

  // ================================================================ barra da seleção (foto / texto) e campos da parede
  function renderSel(s) {
    if (s.kind === 'foto') { const f = fotoPorId(s.id); if (!f) return ''; return '<span class="msg"><b>Foto ' + rotFoto(f) + '</b> · ' + new Date(f.data).toLocaleDateString('pt-BR') + (f.nota ? ' · ' + esc(f.nota) : '') + '</span><button id="xFVer" class="pri">Ver foto e nota</button><button id="xFTroca">Trocar foto</button><button id="xFDel" class="bad">Apagar</button>'; }
    const n = notaPorId(s.id); if (!n) return '';
    if (n.t === 'traco') return '<span class="msg"><b>Traço da anotação</b></span>' + CORES.map(c => '<button id="xNCor' + c[0].slice(1) + '" style="color:' + c[0] + ';border-color:' + c[0] + '">' + c[1] + '</button>').join('') + '<button id="xNDel" class="bad">Apagar traço</button>';
    return '<label>Texto<input id="xNTxt" value="' + esc(n.txt) + '"></label>' + (window.Voz && Voz.disponivel() ? '<button id="xNMic">🎤</button>' : '') + CORES.map(c => '<button id="xNCor' + c[0].slice(1) + '" style="color:' + c[0] + ';border-color:' + c[0] + '">' + c[1] + '</button>').join('') + '<button id="xNDel" class="bad">Apagar texto</button>';
  }
  function camposParede(ch, k) {
    const o = (ch.obs && ch.obs[k]) || {};
    return '<label title="Quanto o topo da parede sai do prumo (+ = topo para dentro da sala)">Fora de prumo (mm)<input id="sPr" type="number" inputmode="decimal" value="' + (o.pr || '') + '" placeholder="0"></label>'
      + '<label title="Diferença de nível do piso de uma ponta à outra deste trecho">Desnível do piso (mm)<input id="sNv" type="number" inputmode="decimal" value="' + (o.nv || '') + '" placeholder="0"></label>';
  }
  function barClick(id, e) {
    if (/^xCor/.test(id)) { AN.cor = '#' + id.slice(4); localStorage.setItem('anotarCor', AN.cor); renderBar(); return true; }
    if (/^xFer/.test(id)) { AN.fer = id.slice(4); renderBar(); return true; }
    if (id === 'xLimpar') { const pv = pav(); if (!(pv.notas || []).length) { toast('Não há anotações neste pavimento'); return true; } if (!confirm('Apagar todas as anotações (traços e textos) deste pavimento? O Desfazer recupera.')) return true; antes(); pv.notas = []; mudou(); return true; }
    if (id === 'xEsq' && sel && sel.kind === 'chain') { abrirEsquadro(chainById(sel.id)); return true; }
    if (id === 'xFVer' && sel && sel.kind === 'foto') { const f = fotoPorId(sel.id); if (f) verFoto(f); return true; }
    if (id === 'xFTroca' && sel && sel.kind === 'foto') { const f = fotoPorId(sel.id); if (f) { trocarDe = f; fotoQ = null; inputFoto().click(); } return true; }
    if ((id === 'xFDel' || id === 'xNDel') && sel) { apagar(sel); return true; }
    if (/^xNCor/.test(id) && sel && sel.kind === 'nota') { const n = notaPorId(sel.id); if (n) { antes(); n.cor = '#' + id.slice(5); mudou(); } return true; }
    if (id === 'xNMic' && sel && sel.kind === 'nota') { const inp = $('#xNTxt'); if (inp && window.Voz) Voz.ditarEm(inp); return true; }
    return false;
  }
  function barChange(id, v, n) {
    if ((id === 'sPr' || id === 'sNv') && sel && sel.kind === 'chain') {
      const ch = chainById(sel.id); if (!ch) return true; const k = sel.seg || 0; antes(); ch.obs = ch.obs || {}; const o = ch.obs[k] = ch.obs[k] || {};
      o[id === 'sPr' ? 'pr' : 'nv'] = isNaN(n) ? 0 : Math.round(n * 10) / 10; if (!o.pr && !o.nv) delete ch.obs[k]; mudou(); return true;
    }
    if (id === 'xNTxt' && sel && sel.kind === 'nota') { const nt = notaPorId(sel.id); if (nt) { antes(); if (v.trim()) nt.txt = v.trim(); mudou(); } return true; }
    return false;
  }

  // ================================================================ esquadro pelas diagonais
  // Cantos da FACE DA SALA (as medidas de dentro, as que a trena mede): A, B, C... Com os n lados e as n-3 diagonais saindo de A, o cômodo fica
  // determinado (triângulos em leque a partir de A). A outra diagonal do quadrilátero (B→D), se medida, só confere.
  function cantosFace(ch) { const n = ch.pts.length, r = []; for (let i = 0; i < n; i++) r.push(G.faceSeg(ch, i).a); return r; }
  const L2 = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const LETRA = (i) => String.fromCharCode(65 + i);
  function resolver(C, lados, diag) {   // C = cantos atuais (sentido de giro e a 1ª parede parada); devolve { P, erro }
    const n = C.length, P = [C[0].slice()], u0 = [(C[1][0] - C[0][0]) / L2(C[0], C[1]), (C[1][1] - C[0][1]) / L2(C[0], C[1])];
    P[1] = [C[0][0] + u0[0] * lados[0], C[0][1] + u0[1] * lados[0]];
    for (let i = 2; i < n; i++) {
      const r0 = i <= n - 2 ? diag[i] : lados[n - 1], r1 = lados[i - 1], A = P[0], B = P[i - 1], D = L2(A, B);
      if (!(r0 > 0) || !(r1 > 0) || D < 1e-6) return { erro: 'Falta medida (' + LETRA(0) + '→' + LETRA(i) + ' ou ' + LETRA(i - 1) + '→' + LETRA(i) + ')' };
      const a = (r0 * r0 - r1 * r1 + D * D) / (2 * D), h2 = r0 * r0 - a * a;
      if (h2 < -1e-6 * r0 * r0 - 1) return { erro: 'As medidas não fecham o triângulo ' + LETRA(0) + LETRA(i - 1) + LETRA(i) + ' (um lado maior que a soma dos outros dois): confira' };
      const h = Math.sqrt(Math.max(0, h2)), u = [(B[0] - A[0]) / D, (B[1] - A[1]) / D], pr = [-u[1], u[0]], sg = cruz(C[0], C[i - 1], C[i]) >= 0 ? 1 : -1;
      P[i] = [A[0] + u[0] * a + pr[0] * h * sg, A[1] + u[1] * a + pr[1] * h * sg];
    }
    return { P };
  }
  function angulos(P) { const n = P.length; return P.map((p, i) => { const a = P[(i - 1 + n) % n], b = P[(i + 1) % n], v1 = [a[0] - p[0], a[1] - p[1]], v2 = [b[0] - p[0], b[1] - p[1]]; return Math.acos(Math.max(-1, Math.min(1, (v1[0] * v2[0] + v1[1] * v2[1]) / (Math.hypot(...v1) * Math.hypot(...v2) || 1)))) * 180 / Math.PI; }); }
  // cantos da face -> pontos da cadeia (se a espessura foi desenhada para dentro, a linha dos pontos fica a "esp" para fora da face)
  function pontosDaFace(ch, P) {
    if (!G.ladoAuto(ch)) return P.map(p => [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10]);
    const n = P.length, t = ch.esp * ch.lado, lin = P.map((p, i) => { const q = P[(i + 1) % n], L = L2(p, q), nx = (q[1] - p[1]) / L, ny = -(q[0] - p[0]) / L; return [[p[0] - nx * t, p[1] - ny * t], [q[0] - nx * t, q[1] - ny * t]]; });
    const inter = (l1, l2) => { const [[x1, y1], [x2, y2]] = l1, [[x3, y3], [x4, y4]] = l2, d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4); if (Math.abs(d) < 1e-9) return l2[0]; const u = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / d; return [x1 + u * (x2 - x1), y1 + u * (y2 - y1)]; };
    return P.map((p, i) => { const r = inter(lin[(i - 1 + n) % n], lin[i]); return [Math.round(r[0] * 10) / 10, Math.round(r[1] * 10) / 10]; });
  }
  function abrirEsquadro(ch) {
    if (!ch || !ch.closed || ch.pts.length < 4) { toast('O esquadro pelas diagonais é para cômodo fechado (4 paredes ou mais)', 3500); return; }
    const C = cantosFace(ch), n = C.length, lados = C.map((p, i) => Math.round(L2(p, C[(i + 1) % n]) * 10) / 10), diag = {}; for (let i = 2; i <= n - 2; i++) diag[i] = Math.round(L2(C[0], C[i]) * 10) / 10;
    let d = $('#dlgEsq'); if (d) d.remove();
    d = document.createElement('dialog'); d.id = 'dlgEsq'; d.className = 'obDlg';
    d.innerHTML = '<h3>Esquadro pelas diagonais</h3><small style="color:#6b7280">Meça cada parede por dentro e as diagonais saindo do canto A (com a trena laser, toque no campo e meça). O app refaz os ângulos do cômodo; a parede A→B fica parada.</small>'
      + '<canvas id="esqCv" height="230"></canvas><div class="grade2">' + lados.map((v, i) => '<label>Parede ' + LETRA(i) + '→' + LETRA((i + 1) % n) + ' (mm)<input type="number" inputmode="decimal" data-l="' + i + '" value="' + v + '"></label>').join('')
      + Object.keys(diag).map(i => '<label>Diagonal A→' + LETRA(+i) + ' (mm)<input type="number" inputmode="decimal" data-d="' + i + '" value="' + diag[i] + '"></label>').join('')
      + (n === 4 ? '<label>Conferir: diagonal B→D (mm, se mediu)<input type="number" inputmode="decimal" id="esqBD" placeholder="opcional"></label>' : '') + '</div>'
      + '<div id="esqRes" style="margin-top:10px;font-size:14px"></div><div class="acoes"><button type="button" id="esqX" autofocus>Cancelar</button><button type="button" class="pri" id="esqOk">Aplicar no desenho</button></div>';
    document.body.appendChild(d);
    let res = null;
    const calc = () => {
      d.querySelectorAll('[data-l]').forEach(i => { lados[+i.dataset.l] = parseFloat(i.value); }); d.querySelectorAll('[data-d]').forEach(i => { diag[+i.dataset.d] = parseFloat(i.value); });
      res = resolver(C, lados, diag); const r = $('#esqRes'), cv = $('#esqCv'); desenharEsq(cv, C, res.P);
      if (res.erro) { r.innerHTML = '<span class="ruim">' + esc(res.erro) + '</span>'; return; }
      const ang = angulos(res.P); let t = 'Ângulos: ' + ang.map((a, i) => LETRA(i) + ' ' + a.toFixed(1).replace('.', ',') + '°').join(' · ');
      const bd = $('#esqBD') && parseFloat($('#esqBD').value); if (bd > 0) { const calcBD = L2(res.P[1], res.P[3]), df = bd - calcBD; t += '<br>Diagonal B→D pelas medidas: ' + Math.round(calcBD) + ' mm · medida ' + Math.round(bd) + ' mm · diferença <span class="' + (Math.abs(df) <= 10 ? 'ok' : 'ruim') + '">' + (df > 0 ? '+' : '') + Math.round(df) + ' mm</span>' + (Math.abs(df) > 10 ? ' (confira as medidas)' : ' ✔'); }
      const fora = ang.map((a, i) => [i, a - 90]).filter(x => Math.abs(x[1]) >= 0.3); if (n === 4) t += '<br>' + (fora.length ? 'Fora de esquadro: ' + fora.map(x => LETRA(x[0]) + ' ' + (x[1] > 0 ? '+' : '') + x[1].toFixed(1).replace('.', ',') + '°').join(' · ') : '<span class="ok">Cômodo no esquadro (90°) ✔</span>');
      r.innerHTML = t;
    };
    d.addEventListener('change', calc); d.addEventListener('input', (e) => { if (e.target.tagName === 'INPUT') calc(); });
    $('#esqX').onclick = () => d.close();
    $('#esqOk').onclick = () => {
      calc(); if (!res || res.erro) { toast(res && res.erro || 'Medidas incompletas', 4000); return; }
      antes(); ch.pts = pontosDaFace(ch, res.P); pav().portas.filter(po => po.chain === ch.id).forEach(po => encaixarVao(ch, po)); d.close(); mudou(); toast('Cômodo refeito pelas medidas e diagonais', 3000);
    };
    d.showModal(); requestAnimationFrame(calc);
  }
  function desenharEsq(cv, C, P) {
    const W = cv.clientWidth || 500, H = 230, dp = devicePixelRatio || 1; cv.width = W * dp; cv.height = H * dp; const c = cv.getContext('2d'); c.setTransform(dp, 0, 0, dp, 0, 0); c.clearRect(0, 0, W, H);
    const tudo = C.concat(P || []), xs = tudo.map(p => p[0]), ys = tudo.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const s = Math.min((W - 60) / Math.max(1, x1 - x0), (H - 50) / Math.max(1, y1 - y0)), T = (p) => [30 + (p[0] - x0) * s + ((W - 60) - (x1 - x0) * s) / 2, H - 25 - (p[1] - y0) * s];
    const pol = (L, cor, tr) => { c.beginPath(); L.forEach((p, i) => { const q = T(p); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.closePath(); c.strokeStyle = cor; c.lineWidth = 2; c.setLineDash(tr ? [6, 4] : []); c.stroke(); c.setLineDash([]); };
    pol(C, '#9ca3af', true); if (P) { pol(P, '#2563eb'); c.strokeStyle = '#f59e0b'; c.lineWidth = 1.2; for (let i = 2; i <= P.length - 2; i++) { const a = T(P[0]), b = T(P[i]); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } }
    (P || C).forEach((p, i) => { const q = T(p); c.fillStyle = '#111827'; c.font = '700 14px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(LETRA(i), q[0] + (q[0] < W / 2 ? -14 : 14), q[1] + (q[1] < H / 2 ? -10 : 10)); });
  }

  // ================================================================ toque longo: menu ali mesmo
  let ctxEl = null, ctxFundo = null;
  function montarCtx() {
    if (ctxEl) return; ctxFundo = document.createElement('div'); ctxFundo.id = 'ctxFundo'; ctxEl = document.createElement('div'); ctxEl.id = 'ctxMenu'; document.body.append(ctxFundo, ctxEl);
    ['pointerdown', 'pointermove', 'click'].forEach(t => ctxFundo.addEventListener(t, (e) => { e.preventDefault(); e.stopPropagation(); }));
    ctxFundo.addEventListener('pointerup', (e) => { e.preventDefault(); e.stopPropagation(); fecharMenus(); });
    ctxEl.addEventListener('pointerdown', (e) => e.stopPropagation());
    ctxEl.addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (!b) return; const f = ctxEl._acoes[+b.dataset.i]; fecharMenus(); if (f) f.fn(); });
  }
  function fecharMenus() { let f = false; if (ctxEl && ctxEl.classList.contains('on')) { ctxEl.classList.remove('on'); ctxFundo.classList.remove('on'); f = true; } if (fecharFoto()) f = true; return f; }
  function acoesDe(h, q) {
    const pv = pav(), A = [];
    if (!h) {
      A.push({ t: 'Foto aqui', fn: () => novaFoto(q) }, { t: 'Texto aqui', fn: () => pedirTexto('Texto da anotação', '', (t) => { if (!t) return; antes(); const n = { id: novoId(), t: 'texto', cor: AN.cor, x: Math.round(q[0]), y: Math.round(q[1]), txt: t }; (pv.notas || (pv.notas = [])).push(n); mudou(); }) });
      if (copiado) A.push({ t: 'Colar aqui', fn: () => colar(q) });
      return { tit: 'Aqui', A };
    }
    if (h.kind === 'chain') {
      const ch = chainById(h.id); if (!ch) return null;
      A.push({ t: 'Vista de parede', fn: () => vistaDaSelecao() });
      if (ch.closed && ch.pts.length >= 4) A.push({ t: 'Esquadro (diagonais)', fn: () => abrirEsquadro(ch) });
      A.push({ t: 'Prumo e nível…', fn: () => { renderBar(); setTimeout(() => { const i = document.getElementById('sPr'); if (i) i.focus(); }, 30); } });
      A.push({ t: 'Copiar parede (cadeia)', fn: () => copiar(h) }, { t: 'Espelhar (esquerda ↔ direita)', fn: () => espelhar(ch) }, { t: 'Apagar trecho', fn: () => apagar({ kind: 'chain', id: h.id, seg: h.seg || 0 }), bad: true });
      return { tit: 'Parede ' + ((h.seg || 0) + 1), A };
    }
    if (h.kind === 'pilar') { const p = pv.pilares.find(x => x.id === h.id); if (!p) return null; A.push({ t: 'Copiar', fn: () => copiar(h) }, { t: 'Girar 90°', fn: () => { antes(); p.ang = ((p.ang || 0) + 90) % 360; mudou(); } }, { t: 'Apagar', fn: () => apagar(h), bad: true }); return { tit: 'Pilar', A }; }
    if (h.kind === 'porta') {
      const po = pv.portas.find(x => x.id === h.id); if (!po) return null; const jan = po.tipo === 'JANELA';
      if (!jan && po.folha !== 'NENHUMA') A.push({ t: 'Trocar lado da dobradiça', fn: () => { antes(); po.dob = po.dob === 1 ? -1 : 1; mudou(); } }, { t: 'Abrir para o outro lado', fn: () => { antes(); po.abre = po.abre === -1 ? 1 : -1; mudou(); } });
      A.push({ t: 'Copiar ao lado', fn: () => copiar(h) }, { t: 'Vista de parede', fn: () => { sel = { kind: 'chain', id: po.chain, seg: po.seg }; vistaDaSelecao(); } }, { t: 'Apagar', fn: () => apagar(h), bad: true });
      return { tit: jan ? 'Janela' : 'Porta', A };
    }
    if (h.kind === 'modbib') {
      const m = (pv.modBib || []).find(x => x.id === h.id); if (!m) return null;
      A.push({ t: 'Copiar ao lado', fn: () => copiar(h) }, { t: 'Girar 90°', fn: () => { antes(); m.ang = ((m.ang || 0) + 90) % 360; mudou(); } }, { t: 'Ver no 3D', fn: () => setTela('previa') });
      if (window.AR && AR.disponivel()) A.push({ t: 'Ver na parede (câmera)', fn: () => AR.abrir(m) });
      if (m.cm && typeof editarModuloConstrutor === 'function') A.push({ t: 'Editar módulo', fn: () => editarModuloConstrutor(m) });
      A.push({ t: 'Tirar da planta', fn: () => apagar(h), bad: true });
      return { tit: m.nome || 'Módulo', A };
    }
    if (h.kind === 'cuba') { A.push({ t: 'Centralizar cuba', fn: () => { antes(); Vistas.mudarCuba(pav(), h.key, h.id, 'centro', 0); mudou(); } }, { t: 'Vista de parede', fn: () => vistaDaSelecao() }, { t: 'Tirar cuba', fn: () => apagar(h), bad: true }); return { tit: 'Cuba', A }; }
    if (h.kind === 'foto') { const f = fotoPorId(h.id); if (!f) return null; A.push({ t: 'Ver foto e nota', fn: () => verFoto(f) }, { t: 'Trocar foto', fn: () => { trocarDe = f; fotoQ = null; inputFoto().click(); } }, { t: 'Apagar', fn: () => apagar(h), bad: true }); return { tit: 'Foto ' + rotFoto(f), A }; }
    if (h.kind === 'nota') { const n = notaPorId(h.id); if (!n) return null; if (n.t === 'texto') A.push({ t: 'Editar texto', fn: () => editarTexto(n) }); A.push({ t: 'Apagar', fn: () => apagar(h), bad: true }); return { tit: n.t === 'texto' ? 'Texto' : 'Traço', A }; }
    return null;
  }
  function menuContexto(h, cx, cy, q) {
    const m = acoesDe(h, q); if (!m || !m.A.length) return; montarCtx();
    ctxEl._acoes = m.A; ctxEl.innerHTML = '<div class="tit">' + esc(m.tit) + '</div>' + m.A.map((a, i) => '<button type="button" data-i="' + i + '"' + (a.bad ? ' class="bad"' : '') + '>' + esc(a.t) + '</button>').join('');
    ctxEl.classList.add('on'); ctxFundo.classList.add('on');
    const w = ctxEl.offsetWidth, hh = ctxEl.offsetHeight, F = 8; let x = cx + 24, y = cy - hh / 2; if (x + w > innerWidth - F) x = cx - 24 - w;   // ao lado do dedo (o dedo não cobre o menu)
    ctxEl.style.left = Math.round(Math.max(F, Math.min(innerWidth - w - F, x))) + 'px'; ctxEl.style.top = Math.round(Math.max(F, Math.min(innerHeight - hh - F, y))) + 'px';
  }
  // copiar: pilar e módulo ao lado; vão na mesma parede; cadeia inteira (com os vãos) ao lado do desenho
  let copiado = null;
  function copiar(h) {
    const pv = pav(); antes();
    if (h.kind === 'pilar') { const p = pv.pilares.find(x => x.id === h.id), n = JSON.parse(JSON.stringify(p)); n.id = novoId(); const a = (p.ang || 0) * Math.PI / 180; n.c = [p.c[0] + Math.cos(a) * (p.w + 300), p.c[1] + Math.sin(a) * (p.w + 300)]; pv.pilares.push(n); sel = { kind: 'pilar', id: n.id }; copiado = { kind: 'pilar', o: n }; }
    else if (h.kind === 'modbib') { const m = pv.modBib.find(x => x.id === h.id), n = JSON.parse(JSON.stringify(m)); n.id = novoId(); const a = (m.ang || 0) * Math.PI / 180; n.x = Math.round(m.x + Math.cos(a) * m.W); n.y = Math.round(m.y + Math.sin(a) * m.W); pv.modBib.push(n); sel = { kind: 'modbib', id: n.id }; copiado = { kind: 'modbib', o: n }; }
    else if (h.kind === 'porta') {
      const po = pv.portas.find(x => x.id === h.id), ch = chainById(po.chain), lv = limitesVao(ch, po.seg), n = JSON.parse(JSON.stringify(po)); n.id = novoId();
      const livre = (t) => t - n.larg / 2 >= lv[0] && t + n.larg / 2 <= lv[1] && !pv.portas.some(o => o.chain === po.chain && o.seg === po.seg && Math.abs(o.t - t) < (o.larg + n.larg) / 2 + 1);
      const t = [po.t + po.larg + 200, po.t - po.larg - 200].find(livre); if (t == null) { undo.pop(); toast('Não cabe outro vão igual nesta parede', 3000); return; }
      n.t = t; pv.portas.push(n); sel = { kind: 'porta', id: n.id }; copiado = null;
    }
    else if (h.kind === 'chain') {
      const ch = chainById(h.id), xs = ch.pts.map(p => p[0]), dx = Math.max(...xs) - Math.min(...xs) + 600, n = JSON.parse(JSON.stringify(ch)); n.id = novoId(); n.pts = ch.pts.map(p => [p[0] + dx, p[1]]); delete n.obs; pv.chains.push(n);
      pv.portas.filter(o => o.chain === ch.id).forEach(o => { const c = JSON.parse(JSON.stringify(o)); c.id = novoId(); c.chain = n.id; pv.portas.push(c); });
      sel = { kind: 'chain', id: n.id, seg: 0 }; copiado = null;
    }
    mudou(); toast('Copiado' + (copiado ? ' (toque longo no vazio: Colar aqui)' : ''), 2500);
  }
  function colar(q) {
    if (!copiado) return; const pv = pav(), n = JSON.parse(JSON.stringify(copiado.o)); n.id = novoId(); antes();
    if (copiado.kind === 'pilar') { n.c = [Math.round(q[0]), Math.round(q[1])]; pv.pilares.push(n); sel = { kind: 'pilar', id: n.id }; }
    else { n.x = Math.round(q[0]); n.y = Math.round(q[1]); pv.modBib.push(n); sel = { kind: 'modbib', id: n.id }; }
    mudou();
  }
  // espelhar a cadeia (esquerda <-> direita, pelo meio dela): os vãos acompanham; os itens das vistas de parede trocam de lado
  function espelhar(ch) {
    const pv = pav(), xs = ch.pts.map(p => p[0]), cx = (Math.min(...xs) + Math.max(...xs)) / 2; antes();
    ch.pts = ch.pts.map(p => [Math.round((2 * cx - p[0]) * 10) / 10, p[1]]); ch.lado = -ch.lado;
    pv.portas.filter(po => po.chain === ch.id).forEach(po => { if (po.dob) po.dob = -po.dob; });
    Object.keys(pv.vistas || {}).forEach(key => { if (+key.split(':')[0] !== ch.id) return; const k = +key.split(':')[1], F = G.segFrame(ch, k, (pv.vistas[key] || {}).inv); (pv.vistas[key].itens || []).forEach(it => { if (it.x != null && it.w != null) it.x = Math.max(0, Math.round((F.L - it.x - it.w) * 10) / 10); }); });
    mudou(); toast('Espelhado', 2000);
  }

  // ================================================================ versões salvas e Abrir recente
  let ultimoEstado = '';
  const vazia = (s) => s.pavs.every(p => !p.chains.length && !p.pilares.length);
  async function guardarVersao(motivo) {
    try {
      if (!S || vazia(S)) return; const est = JSON.stringify(S); if (est === ultimoEstado && motivo === 'automático') return; ultimoEstado = est;
      const paredes = S.pavs.reduce((n, p) => n + p.chains.length, 0);
      await trans('versoes', 'readwrite', s => s.add({ uid: S.uid, nome: S.nome || 'AMBIENTE', data: Date.now(), motivo: motivo || '', paredes, estado: est }));
      await limpar();
    } catch (e) { console.warn('versão', e); }
  }
  async function listar() { const d = await db(); return new Promise((ok) => { const r = [], t = d.transaction('versoes').objectStore('versoes').openCursor(); t.onsuccess = () => { const c = t.result; if (c) { r.push(Object.assign({ chave: c.key }, c.value)); c.continue(); } else ok(r); }; t.onerror = () => ok(r); }); }
  async function limpar() {   // 30 por projeto e 200 no total (as mais antigas saem)
    const l = (await listar()).sort((a, b) => b.data - a.data), fora = [], porUid = {};
    l.forEach((v, i) => { porUid[v.uid] = (porUid[v.uid] || 0) + 1; if (porUid[v.uid] > 30 || i >= 200) fora.push(v.chave); });
    if (fora.length) await trans('versoes', 'readwrite', s => { fora.forEach(k => s.delete(k)); return null; });
  }
  function carregarEstado(v, msg) {
    const e = JSON.parse(v.estado); antes(); S = e; if (!S.uid) S.uid = novoUid(); sel = null; drawing = null; ultimoEstado = v.estado;
    if (typeof Calc !== 'undefined') Calc.fechar(); setTela('planta'); atualizarPavs(); mudou(); ajustar(); toast(msg, 3000);
  }
  function dlgLista(id, tit, info, linhas, vazioTxt) {
    let d = $('#' + id); if (d) d.remove(); d = document.createElement('dialog'); d.id = id; d.className = 'obDlg';
    d.innerHTML = '<h3>' + esc(tit) + '</h3><small style="color:#6b7280">' + esc(info) + '</small><div class="lst">' + (linhas.length ? linhas.join('') : '<div><span>' + esc(vazioTxt) + '</span></div>') + '</div><div class="acoes"><button type="button" data-fechar="1">Fechar</button></div>';
    document.body.appendChild(d); d.addEventListener('click', (e) => { if (e.target.dataset.fechar) d.close(); }); d.showModal(); return d;
  }
  const dataBr = (t) => new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  async function abrirVersoes() {
    await guardarVersao('automático');
    const l = (await listar()).filter(v => v.uid === S.uid).sort((a, b) => b.data - a.data);
    const d = dlgLista('dlgVersoes', 'Versões salvas · ' + (S.nome || 'AMBIENTE'), 'Guardadas sozinhas neste aparelho (a cada 2 minutos com mudança, ao salvar e antes de abrir outro projeto). Voltar para uma delas não apaga as outras.',
      l.map((v, i) => '<div><span><b>' + dataBr(v.data) + '</b>' + (i === 0 ? ' (a mais nova)' : '') + '<br><small>' + esc(v.motivo) + ' · ' + v.paredes + ' parede(s)</small></span><button type="button" data-v="' + v.chave + '">Voltar para esta</button></div>'), 'Ainda não há versões guardadas deste projeto.');
    d.addEventListener('click', async (e) => { const k = e.target.dataset.v; if (!k) return; const v = l.find(x => String(x.chave) === k); if (!v || !confirm('Voltar o desenho para a versão de ' + dataBr(v.data) + '? O desenho de agora fica guardado como versão.')) return; await guardarVersao('antes de voltar para outra versão'); d.close(); carregarEstado(v, 'Desenho de ' + dataBr(v.data)); });
  }
  async function abrirRecentes() {
    await guardarVersao('automático');
    const ult = {}; (await listar()).forEach(v => { if (!ult[v.uid] || v.data > ult[v.uid].data) ult[v.uid] = v; });
    const l = Object.values(ult).filter(v => v.uid !== S.uid).sort((a, b) => b.data - a.data).slice(0, 15);
    const d = dlgLista('dlgRecentes', 'Abrir recente', 'Projetos abertos neste aparelho (a última versão de cada um). O projeto de agora fica guardado.',
      l.map(v => '<div><span><b>' + esc(v.nome) + '</b><br><small>' + dataBr(v.data) + ' · ' + v.paredes + ' parede(s)</small></span><button type="button" class="pri" data-v="' + v.chave + '">Abrir</button></div>'), 'Nenhum outro projeto guardado ainda.');
    d.addEventListener('click', async (e) => { const k = e.target.dataset.v; if (!k) return; const v = l.find(x => String(x.chave) === k); if (!v) return; await guardarVersao('antes de abrir outro projeto'); d.close(); carregarEstado(v, 'Aberto: ' + v.nome); });
  }
  setInterval(() => guardarVersao('automático'), 120000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') guardarVersao('automático'); });

  // ================================================================ assinatura do cliente (janela do PDF)
  let assinou = false;
  function prepararAssinatura() {
    const cv = $('#cAssin'), ck = $('#fAprov'), box = $('#cAprovBox'); if (!cv) return;
    const c0 = S.carimbo || {}; $('#cCliente').value = c0.cliente || ''; ck.checked = !!c0.assinatura;
    const mostra = () => { box.classList.toggle('on', ck.checked); if (ck.checked) ajusta(); };
    const ajusta = () => { const w = cv.clientWidth || 500, dp = devicePixelRatio || 1; if (cv.width === Math.round(w * dp)) return; cv.width = Math.round(w * dp); cv.height = Math.round(170 * dp); const g = cv.getContext('2d'); g.setTransform(dp, 0, 0, dp, 0, 0); g.fillStyle = '#fff'; g.fillRect(0, 0, w, 170); assinou = false;
      if (c0.assinatura) { const im = new Image(); im.onload = () => { g.drawImage(im, 0, 0, w, 170); assinou = true; $('#cAssinDica').style.display = 'none'; }; im.src = c0.assinatura; } else $('#cAssinDica').style.display = ''; };
    if (!cv._ok) {
      cv._ok = true; let tr = null; const g = () => cv.getContext('2d'), P = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      cv.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch' && (e.width > 40 || e.height > 40)) return; cv.setPointerCapture(e.pointerId); tr = P(e); const c = g(); c.strokeStyle = '#0f172a'; c.lineWidth = e.pointerType === 'pen' ? 2.2 : 2.6; c.lineCap = c.lineJoin = 'round'; assinou = true; $('#cAssinDica').style.display = 'none'; e.preventDefault(); });
      cv.addEventListener('pointermove', (e) => { if (!tr) return; const p = P(e), c = g(); c.beginPath(); c.moveTo(tr[0], tr[1]); c.lineTo(p[0], p[1]); c.stroke(); tr = p; });
      const fimT = () => { tr = null; }; cv.addEventListener('pointerup', fimT); cv.addEventListener('pointercancel', fimT);
      $('#cAssinLimpa').addEventListener('click', () => { const c = g(), w = cv.clientWidth, dp = devicePixelRatio || 1; c.setTransform(dp, 0, 0, dp, 0, 0); c.fillStyle = '#fff'; c.fillRect(0, 0, w, 170); assinou = false; $('#cAssinDica').style.display = ''; if (S.carimbo) delete S.carimbo.assinatura; });
      ck.addEventListener('change', mostra);
    }
    cv.width = 0; mostra();
  }
  function lerAssinatura() {
    const cv = $('#cAssin'), nome = ($('#cCliente').value || '').trim(); S.carimbo = S.carimbo || {}; S.carimbo.cliente = nome;
    if (assinou && cv && cv.width) { S.carimbo.assinatura = cv.toDataURL('image/png'); S.carimbo.dataAssinatura = new Date().toLocaleDateString('pt-BR'); }
    guardar(); return { assinatura: S.carimbo.assinatura || '', cliente: nome, dataAssinatura: S.carimbo.dataAssinatura || '' };
  }

  // ================================================================ PDF: anotações, fotos e prumo/nível na PLANTA BAIXA
  function pdfPlanta(fl, pv, T, escala) {
    (pv.notas || []).forEach(n => {
      if (n.t === 'traco' && n.pts.length > 1) { const P = n.pts.map(T); for (let i = 0; i + 1 < P.length; i++) fl.linha(P[i], P[i + 1], { w: 0.35, cor: n.cor || '#dc2626' }); }
      else if (n.t === 'texto') { const p = T([n.x, n.y]); fl.texto(n.txt, p[0], p[1], { tam: 8, base: 'm', cor: n.cor || '#dc2626', neg: true }); }
    });
    pv.chains.forEach(ch => Object.keys(ch.obs || {}).forEach(k => {
      const o = ch.obs[k], tx = textoObs(o); if (!tx || +k >= G.nseg(ch)) return; const po = pontoObs(ch, +k, 9 * escala), p = T(po.p);
      let a = po.ang * 180 / Math.PI; while (a > 90) a -= 180; while (a <= -90) a += 180;
      fl.texto('ATENÇÃO: ' + tx, p[0], p[1], { tam: 6, alin: 'c', base: 'm', ang: a, cor: corObs(o), neg: true });
    }));
    (pv.fotos || []).forEach(f => { const p = T([f.x, f.y]); fl.circulo(p[0], p[1], 2.4, { w: 0.25, cor: '#0f766e', fill: 1 }); fl.texto(rotFoto(f), p[0], p[1], { tam: 5, alin: 'c', base: 'm', neg: true, cor: '#0f766e' }); });
  }

  window.Obra = { desenharPlanta, hit, hitTraco, apagar: apagarItem, renderModo, renderSel, camposParede, barClick, barChange, inicio, inicioModo, mover, soltar, menuContexto, fecharMenus,
    novaFoto, verFoto, anexarFotos, antesDeAbrir, fotosPdf, guardarVersao, abrirVersoes, abrirRecentes, prepararAssinatura, lerAssinatura, pdfPlanta, abrirEsquadro,
    _t: { resolver, angulos, pontosDaFace, cantosFace, listar, gravarFoto, lerFoto, copiar, espelhar, falta: () => copiado } };
  if (typeof renderBar === 'function') { renderBar(); redesenhar(); }
})();
