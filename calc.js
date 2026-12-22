// Calculadora para digitar medidas: aceita + − × ÷ e parênteses. Usada por todas as cotas (planta e vista de parede).
// Calc.abrir(x, y, titulo, valor, acoes) — acoes: [{ txt, cb(n), pri }]; sem acoes = só "OK".
(function () {
  let el = null, expr = '', cbs = [], vivo = false;
  const CSS = '#calc{position:fixed;z-index:2147483000;display:none;background:#fff;border:3px solid #ff9f0a;border-radius:26px;padding:14px;box-shadow:0 10px 32px #0007;width:300px;flex-direction:column;gap:10px;touch-action:manipulation;user-select:none;-webkit-user-select:none}'
    + '#calc small{text-align:center;color:#6b7280;font-size:12px}#calc .vis{background:#555;color:#fff;border-radius:12px;padding:8px 14px;text-align:right;min-height:68px;display:flex;flex-direction:column;justify-content:center}'
    + '#calc .vis i{font-style:normal;font-size:14px;color:#d1d5db;min-height:17px;overflow:hidden;white-space:nowrap}#calc .vis b{font-size:34px;font-weight:500;overflow:hidden;white-space:nowrap}'
    + '#calc .ops{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}#calc .ops button{height:50px;border:0;border-radius:25px;font-size:26px;font-weight:700;background:#8e8e93;color:#fff}'
    + '#calc .num{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}#calc .num button{height:54px;border:0;border-radius:27px;font-size:24px;font-weight:600;background:#d1d1d6;color:#111}'
    + '#calc .num button.eq{grid-column:4;grid-row:1 / span 4;height:auto;background:#ff9f0a;color:#fff;font-size:34px}#calc .num button.z{grid-column:span 2}#calc .num button.u{height:40px;font-size:18px;background:#e5e5ea}'
    + '#calc .ac{display:flex;gap:8px}#calc .ac button{flex:1;height:46px;border:1px solid #9ca3af;border-radius:12px;background:#f9fafb;font-weight:600;font-size:14px}#calc .ac button.pri{background:#2563eb;border-color:#2563eb;color:#fff}';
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
    if (k === 'C') expr = ''; else if (k === '⌫') expr = expr.slice(0, -1);
    else if (k === '=') { const r = avaliar(expr); if (!isNaN(r)) expr = String(r); }
    else { if (/[+\-×÷]/.test(k) && !expr && k !== '−') return; expr += k; }
    pinta();
  }
  function fecha() { el.style.display = 'none'; vivo = false; }
  function aplica(i) { const n = avaliar(expr); if (isNaN(n)) { const b = el.querySelector('b'); b.textContent = 'Conta inválida'; return; } const cb = cbs[i]; fecha(); if (cb) cb(n); }
  function monta() {
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    el = document.createElement('div'); el.id = 'calc';
    const bt = (k, cls) => '<button type="button" data-k="' + k + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + k + '</button>';
    el.innerHTML = '<small></small><div class="vis"><i></i><b>0</b></div>'
      + '<div class="ops">' + ['÷', '×', '−', '+'].map(k => bt(k)).join('') + '</div>'
      + '<div class="num">' + bt('=', 'eq') + ['7', '8', '9', '4', '5', '6', '1', '2', '3'].map(k => bt(k)).join('') + bt('0', 'z') + bt('.') + bt('C', 'u') + bt('⌫', 'u') + bt('(', 'u') + bt(')', 'u') + '</div><div class="ac"></div>';
    document.body.appendChild(el);
    el.addEventListener('pointerdown', (e) => e.stopPropagation());
    el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) entra(b.dataset.k); else if (b.dataset.a !== undefined) { if (b.dataset.a === 'x') fecha(); else aplica(+b.dataset.a); } });
    document.addEventListener('keydown', (e) => {
      if (!vivo) return; const k = e.key;
      if (/^[0-9.(),]$/.test(k)) entra(k === ',' ? '.' : k); else if (k === '+') entra('+'); else if (k === '-') entra('−'); else if (k === '*') entra('×'); else if (k === '/') { e.preventDefault(); entra('÷'); }
      else if (k === 'Backspace') entra('⌫'); else if (k === 'Enter') { if (/[+\-×÷]/.test(expr.replace(/^-/, ''))) entra('='); else aplica(0); e.preventDefault(); } else if (k === 'Escape') fecha();
    });
  }
  document.addEventListener('focusin', (e) => {
    const t = e.target; if (!t || t.tagName !== 'INPUT' || t.type !== 'number' || (el && el.contains(t))) return;
    const r = t.getBoundingClientRect(), lb = t.closest('label'), tit = (lb && lb.textContent.trim()) || t.getAttribute('aria-label') || 'Medida';
    t.blur(); window.Calc.abrir(r.left + r.width / 2, r.bottom, tit.replace(/s+/g, ' ').slice(0, 60), parseFloat(t.value) || 0, [{ txt: 'OK', cb: (n) => { t.value = String(n); t.dispatchEvent(new Event('input', { bubbles: true })); t.dispatchEvent(new Event('change', { bubbles: true })); } }]);
  });
  window.Calc = {
    abrir: function (x, y, titulo, valor, acoes) {
      if (!el) monta(); acoes = acoes && acoes.length ? acoes : [{ txt: 'OK' }]; cbs = acoes.map(a => a.cb);
      el.querySelector('small').textContent = titulo || 'Medida (mm)'; expr = String(Math.round(valor * 10) / 10); pinta();
      el.querySelector('.ac').innerHTML = '<button type="button" data-a="x">Cancelar</button>' + acoes.map((a, i) => '<button type="button" data-a="' + i + '"' + (i === acoes.length - 1 || a.pri ? ' class="pri"' : '') + '>' + a.txt + '</button>').join('');
      const dlg = document.querySelector('dialog[open]'); (dlg || document.body).appendChild(el); el.style.display = 'flex'; vivo = true; const w = 300, h = 470;
      el.style.left = Math.max(8, Math.min(innerWidth - w - 8, x - w / 2)) + 'px'; el.style.top = Math.max(8, Math.min(innerHeight - h - 8, y + 18)) + 'px';
    },
    fechar: function () { if (el) fecha(); }
  };
})();
