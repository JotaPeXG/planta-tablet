// Cores (v1.63, paleta do usuário): #3e5f8a visor/=/OK, #5783bc operações, #6a9cde borda, #a0c5f7 C/⌫, #cadffb números e cabeçalho; botões de sentido ficam na cor da seta.
// Calculadora para digitar medidas: aceita + − × ÷ (sem botões de parênteses: pedido do usuário; o teclado físico ainda aceita). Usada por todas as cotas (planta e vista de parede).
// Calc.abrir(x, y, titulo, valor, acoes) — acoes: [{ txt, cb(n), pri, cor }]; sem acoes = só "OK"; cor = fundo do botão (a cor da seta que ele mexe).
(function () {
  let el = null, expr = '', cbs = [], vivo = false, fresh = false;   // fresh: valor inicial ainda não mexido; o 1º número digitado o substitui
  const CSS = '#calc{position:fixed;z-index:2147483000;display:none;background:#fff;border:3px solid #6a9cde;border-radius:26px;padding:14px;box-shadow:0 10px 32px #0007;width:300px;flex-direction:column;gap:10px;touch-action:manipulation;user-select:none;-webkit-user-select:none}'
    + '#calc small{text-align:center;color:#3e5f8a;font-size:12px;flex:1}#calc .cab{display:flex;align-items:center;gap:6px;cursor:grab;touch-action:none;margin:-6px -6px 0;padding:6px;border-radius:12px;background:#cadffb}#calc .cab:active{cursor:grabbing}#calc .cab span{font-size:20px;color:#5783bc;line-height:1}#calc .vis{background:#3e5f8a;color:#fff;border-radius:12px;padding:8px 14px;text-align:right;min-height:68px;display:flex;flex-direction:column;justify-content:center}'
    + '#calc .vis i{font-style:normal;font-size:14px;color:#cadffb;min-height:17px;overflow:hidden;white-space:nowrap}#calc .vis b{font-size:34px;font-weight:500;overflow:hidden;white-space:nowrap}'
    + '#calc .ops{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}#calc .ops button{height:50px;border:0;border-radius:25px;font-size:26px;font-weight:700;background:#5783bc;color:#fff}'
    + '#calc .num{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}#calc .num button{height:54px;border:0;border-radius:27px;font-size:24px;font-weight:600;background:#cadffb;color:#3e5f8a}'
    + '#calc .num button.eq{grid-column:4;grid-row:3 / span 2;height:auto;background:#3e5f8a;color:#fff;font-size:34px}#calc .num button.z{grid-column:span 2}#calc .num button.u{background:#a0c5f7;font-size:20px}#calc .num button.c1{grid-column:4;grid-row:1}#calc .num button.c2{grid-column:4;grid-row:2}'
    + '#calc .ext{display:flex;gap:8px}#calc .ext:empty{display:none}#calc .ext button{flex:1;height:40px;border:1px solid #a0c5f7;border-radius:12px;background:#fff;color:#3e5f8a;font-weight:700;font-size:14px}'
    + '#calc .ac{display:flex;flex-wrap:wrap;gap:8px}#calc .ac button.lg{order:-1;flex:1 1 calc(50% - 4px);font-size:13px}#calc .ac button{flex:1;height:46px;border:1px solid #a0c5f7;border-radius:12px;background:#fff;color:#3e5f8a;font-weight:600;font-size:14px}#calc .ac button.pri{background:#3e5f8a;border-color:#3e5f8a;color:#fff}';
  function avaliar(t) {
    const s = t.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/,/g, '.');
    if (!s.trim() || /[^0-9+\-*/.() ]/.test(s)) return NaN;
    try { const r = Function('"use strict";return (' + s + ')')(); return typeof r === 'number' && isFinite(r) ? Math.round(r * 100) / 100 : NaN; } catch (e) { return NaN; }
  }
  function pinta() {
    const r = avaliar(expr); el.querySelector('i').textContent = expr && /[+\-×÷*/]/.test(expr.replace(/^-/, '')) ? expr : '';
    el.querySelector('b').textContent = expr ? (isNaN(r) ? expr : String(r)) : '0';
  }
  function entra(k) {
    if (k === 'C') { expr = ''; fresh = false; } else if (k === '⌫') { expr = fresh ? '' : expr.slice(0, -1); fresh = false; }
    else if (k === '=') { const r = avaliar(expr); if (!isNaN(r)) { expr = String(r); fresh = true; } }   // "=" só faz a conta; quem grava na cota é o OK (o próximo número digitado começa outro valor)
    else { if (/[+\-×÷]/.test(k) && !expr && k !== '−') return; if (fresh && /[0-9.(]/.test(k)) expr = k === '.' ? '0.' : k; else expr += k; fresh = false; }
    pinta();
  }
  function fecha() { el.style.display = 'none'; vivo = false; }
  function aplica(i) { const n = avaliar(expr); if (isNaN(n)) { const b = el.querySelector('b'); b.textContent = 'Conta inválida'; return; } const cb = cbs[i]; fecha(); if (cb) cb(n); }
  // v2.02: linha de cima com 🎤 (falar a medida) e 📏 (medida da trena dos últimos 2 minutos), só quando o aparelho tem
  function definir(n) { expr = String(Math.round(n * 10) / 10); fresh = true; pinta(); }
  function extra(k) {
    if (k === 'voz' && window.Voz) Voz.ouvir({ numero: true }).then(v => { if (v != null && vivo) definir(v); }).catch(e => { if (typeof toast === 'function') toast(e.message, 3500); });
    if (k === 'trena' && window.Trena) { const v = Trena.recente(); if (v) { definir(v); Trena.usada(); montarExt(); } else Trena.conectar(); }
  }
  function montarExt() {
    const x = el.querySelector('.ext'), tr = window.Trena && (Trena.recente() || Trena.ligada()), vz = window.Voz && Voz.disponivel();
    x.innerHTML = (vz ? '<button type="button" data-x="voz">🎤 Falar</button>' : '') + (tr ? '<button type="button" data-x="trena">📏 ' + (Trena.recente() ? Trena.recente() + ' mm' : 'Trena ligada') + '</button>' : '');
  }
  function monta() {
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    el = document.createElement('div'); el.id = 'calc';
    const bt = (k, cls) => '<button type="button" data-k="' + k + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + k + '</button>';
    el.innerHTML = '<div class="cab" title="Segure aqui para mover"><span>⠿</span><small></small><span>⠿</span></div><div class="vis"><i></i><b>0</b></div>'
      + '<div class="ext"></div><div class="ops">' + ['÷', '×', '−', '+'].map(k => bt(k)).join('') + '</div>'
      + '<div class="num">' + bt('=', 'eq') + ['7', '8', '9', '4', '5', '6', '1', '2', '3'].map(k => bt(k)).join('') + bt('0', 'z') + bt('.') + bt('C', 'u c1') + bt('⌫', 'u c2') + '</div><div class="ac"></div>';
    document.body.appendChild(el);
    el.addEventListener('pointerdown', (e) => e.stopPropagation());
    const cab = el.querySelector('.cab');
    cab.addEventListener('pointerdown', (e) => { cab.setPointerCapture(e.pointerId); const r = el.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top; cab._d = { dx, dy }; });
    cab.addEventListener('pointermove', (e) => { const d = cab._d; if (!d) return; const r = el.getBoundingClientRect(); el.style.left = Math.max(0, Math.min(innerWidth - 60, e.clientX - d.dx)) + 'px'; el.style.top = Math.max(0, Math.min(innerHeight - 40, e.clientY - d.dy)) + 'px'; });
    const solta = () => { if (cab._d) { try { localStorage.setItem('calcPos', JSON.stringify([parseFloat(el.style.left), parseFloat(el.style.top)])); } catch (e) {} } cab._d = null; }; cab.addEventListener('pointerup', solta); cab.addEventListener('pointercancel', solta);
    el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) entra(b.dataset.k); else if (b.dataset.x) extra(b.dataset.x); else if (b.dataset.a !== undefined) { if (b.dataset.a === 'x') fecha(); else aplica(+b.dataset.a); } });
    document.addEventListener('keydown', (e) => {
      if (!vivo) return; const k = e.key;
      if (/^[0-9.(),]$/.test(k)) entra(k === ',' ? '.' : k); else if (k === '+') entra('+'); else if (k === '-') entra('−'); else if (k === '*') entra('×'); else if (k === '/') { e.preventDefault(); entra('÷'); }
      else if (k === 'Backspace') entra('⌫'); else if (k === 'Enter') { if (/[+\-×÷]/.test(expr.replace(/^-/, ''))) entra('='); else aplica(0); e.preventDefault(); } else if (k === 'Escape') fecha();
    });
  }
  document.addEventListener('focusin', (e) => {
    const t = e.target; if (!t || t.tagName !== 'INPUT' || t.type !== 'number' || (el && el.contains(t))) return;
    const r = t.getBoundingClientRect(), lb = t.closest('label'), tit = (lb && lb.textContent.trim()) || t.getAttribute('aria-label') || 'Medida';
    t.blur(); window.Calc.abrir(r.left + r.width / 2, r.bottom, tit.replace(/\s+/g, ' ').slice(0, 60), parseFloat(t.value) || 0, [{ txt: 'OK', cb: (n) => { t.value = String(n); t.dispatchEvent(new Event('input', { bubbles: true })); t.dispatchEvent(new Event('change', { bubbles: true })); } }]);
  });
  window.Calc = {
    abrir: function (x, y, titulo, valor, acoes) {
      if (!el) monta(); acoes = acoes && acoes.length ? acoes : [{ txt: 'OK' }]; cbs = acoes.map(a => a.cb);
      const vazio = valor === '' || valor == null;   /* v1.91: valor '' = abre vazia (seta: digitar +100 ou −100 para somar àquele lado) */
      el.querySelector('small').textContent = titulo || 'Medida (mm)'; montarExt(); expr = vazio ? '' : String(Math.round(valor * 10) / 10); fresh = !vazio; pinta();
      el.querySelector('.ac').innerHTML = '<button type="button" data-a="x">Cancelar</button>' + acoes.map((a, i) => { const cl = [!a.cor && (i === acoes.length - 1 || a.pri) ? 'pri' : '', a.lg || a.txt.length > 10 ? 'lg' : ''].filter(Boolean).join(' '); return '<button type="button" data-a="' + i + '"' + (cl ? ' class="' + cl + '"' : '') + (a.cor ? ' style="background:' + a.cor + ';border-color:' + a.cor + ';color:#fff"' : '') + '>' + a.txt + '</button>'; }).join('');   // cor = a da seta (alça) que esse botão mexe; texto comprido ou lg (PARA CIMA / PARA A DIREITA…) = meia linha em cima, Cancelar/Centro embaixo
      const dlg = document.querySelector('dialog[open]'); (dlg || document.body).appendChild(el); el.style.display = 'flex'; vivo = true; const w = 300, h = Math.max(470, el.offsetHeight || 0); /* altura de verdade: com 2 linhas de botões passa de 470 e saía da tela */ const k = Math.min(1, (innerHeight - 16) / h); el.style.transformOrigin = 'top left'; el.style.transform = 'scale(' + k + ')';
      let sp = null; try { sp = JSON.parse(localStorage.getItem('calcPos')); } catch (e) {}
      if (sp && isFinite(sp[0]) && isFinite(sp[1])) { el.style.left = Math.max(0, Math.min(innerWidth - w * k, sp[0])) + 'px'; el.style.top = Math.max(0, Math.min(innerHeight - h * k, sp[1])) + 'px'; }   // lembra onde o usuário deixou
      else { el.style.left = Math.max(8, Math.min(innerWidth - w * k - 8, x - w * k / 2)) + 'px'; el.style.top = Math.max(8, Math.min(innerHeight - h * k - 8, y + 18)) + 'px'; }
    },
    fechar: function () { if (el) fecha(); },
    aberta: function () { return vivo; },   /* v2.02: a trena manda a medida para a calculadora aberta */
    definir: function (n) { if (el && vivo) { definir(n); montarExt(); } }
  };
})();
