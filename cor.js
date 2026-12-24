// v1.93: janela de escolher cor, parecida com o editor do Seletor de Cores do PowerToys (pedido do usuário, com o GIF dele como modelo):
// à esquerda as cores recentes; em cima a faixa com a cor escolhida no meio e 2 tons mais escuros / 2 mais claros (toque escolhe o tom);
// embaixo o ajuste: espectro (saturação × brilho), controles Matiz / Saturação / Brilho com o degradê, HEX e R G B, e os formatos HEX / RGB / HSL com Copiar.
// CorPicker.abrir({ titulo, cor: '#RRGGBB', aoMudar(hex), aoAplicar(hex), aoCancelar() }): aoMudar = prévia ao vivo (a planta muda enquanto mexe).
(function () {
  // recentes ainda vazias: tons bons para fundo de planta (claros, papel, azul de planta)
  const SUGESTOES = ['#FFFFFF', '#F5F5F0', '#FDF6E3', '#EEF2F7', '#E8F0FE', '#DCE6F2', '#2B3A4A', '#1E3A5F'];
  const CSS = '#cpFundo{position:fixed;inset:0;z-index:2147482000;background:#0007;display:none;align-items:center;justify-content:center;touch-action:none}'
    + '#cpFundo .cp{background:#fff;border-radius:18px;box-shadow:0 14px 40px #0008;width:min(780px,96vw);max-height:94vh;display:flex;flex-direction:column;overflow:hidden;color:#1f2937}'
    + '#cpFundo .cpCab{display:flex;align-items:center;gap:8px;padding:10px 12px 10px 18px;background:#cadffb;color:#3e5f8a;font-size:16px}#cpFundo .cpCab b{flex:1}'
    + '#cpFundo .cpX{width:42px;height:42px;border:0;border-radius:21px;background:transparent;font-size:22px;color:#3e5f8a}'
    + '#cpFundo .cpCorpo{display:flex;min-height:0;overflow:auto;touch-action:pan-y}'
    + '#cpFundo .cpRec{flex:0 0 78px;background:#f3f6fb;border-right:1px solid #dbe3ee;padding:12px 0;display:flex;flex-direction:column;align-items:center;gap:9px;overflow-y:auto}'
    + '#cpFundo .cpRec small{font-size:11px;color:#3e5f8a;font-weight:700}'
    + '#cpFundo .cpRec button{width:48px;height:48px;flex:none;border-radius:10px;border:2px solid #fff;box-shadow:0 0 0 1px #9ca3af;padding:0}'
    + '#cpFundo .cpRec button.on{box-shadow:0 0 0 3px #3e5f8a}'
    + '#cpFundo .cpMain{flex:1;min-width:0;padding:14px 16px;display:flex;flex-direction:column;gap:14px}'
    + '#cpFundo .cpTons{display:flex;height:84px;flex:none;border-radius:12px;overflow:hidden;box-shadow:0 0 0 1px #cbd5e1}'
    + '#cpFundo .cpTons button{flex:1;border:0;padding:0;border-radius:0}'
    + '#cpFundo .cpAtual{flex:2.4;display:flex;align-items:flex-end;justify-content:center;padding-bottom:8px;font-weight:700;font-size:15px;letter-spacing:.5px}'
    + '#cpFundo .cpAj{display:flex;gap:16px;flex-wrap:wrap}'
    + '#cpFundo .cpEsp{position:relative;flex:1 1 240px;min-width:220px;height:220px;border-radius:12px;touch-action:none;cursor:crosshair;box-shadow:0 0 0 1px #cbd5e1}'
    + '#cpFundo .cpEsp i{position:absolute;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;border:3px solid #fff;box-sizing:border-box;box-shadow:0 0 0 1px #0008,0 2px 6px #0006;pointer-events:none}'
    + '#cpFundo .cpCt{flex:1 1 260px;display:flex;flex-direction:column;gap:12px;min-width:240px}'
    + '#cpFundo .cpSlL{display:flex;justify-content:space-between;font-size:13px;color:#374151;font-weight:600;margin-bottom:6px}'
    + '#cpFundo .cpSl{position:relative;height:26px;margin:0 13px;border-radius:13px;touch-action:none;cursor:pointer;box-shadow:inset 0 0 0 1px #0002}'
    + '#cpFundo .cpSl i{position:absolute;top:50%;width:28px;height:28px;margin:-14px 0 0 -14px;border-radius:50%;border:4px solid #fff;box-sizing:border-box;box-shadow:0 0 0 1px #0008,0 2px 5px #0005;pointer-events:none}'
    + '#cpFundo .cpNum{display:flex;gap:8px}#cpFundo .cpNum label{display:flex;flex-direction:column;gap:3px;font-size:11px;color:#6b7280;flex:1;min-width:0}'
    + '#cpFundo .cpNum label.hx{flex:1.8}'
    + '#cpFundo .cpNum input{height:40px;border:1px solid #9ca3af;border-radius:8px;padding:0 8px;font-size:16px;width:100%;box-sizing:border-box;min-width:0;user-select:text;-webkit-user-select:text}'
    + '#cpFundo .cpFmt{display:flex;flex-direction:column;gap:6px}#cpFundo .cpFmt div{display:flex;align-items:center;gap:10px;border:1px solid #e5e7eb;border-radius:10px;padding:4px 6px 4px 12px}'
    + '#cpFundo .cpFmt span{width:40px;font-size:12px;color:#6b7280;font-weight:700}#cpFundo .cpFmt code{flex:1;font:15px ui-monospace,Consolas,monospace;color:#111827}'
    + '#cpFundo .cpFmt button{height:34px;border:1px solid #a0c5f7;border-radius:8px;background:#fff;color:#3e5f8a;font-weight:600;padding:0 12px}'
    + '#cpFundo .cpRod{display:flex;justify-content:flex-end;gap:10px;padding:12px 16px;border-top:1px solid #e5e7eb}'
    + '#cpFundo .cpRod button{height:46px;min-width:130px;border-radius:12px;font-weight:700;font-size:15px;border:1px solid #a0c5f7;background:#fff;color:#3e5f8a}#cpFundo .cpRod button.pri{background:#3e5f8a;border-color:#3e5f8a;color:#fff}'
    + '@media (max-width:620px){#cpFundo .cpRec{flex-basis:62px}#cpFundo .cpRec button{width:40px;height:40px}}';
  let el = null, hsv = [0, 0, 1], op = null, raf = 0;
  const matiz = (r, g, b, mx, d) => { if (!d) return null; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; return h < 0 ? h + 360 : h; };
  const hsv2rgb = (h, s, v) => { const f = (n) => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); }; return [f(5), f(3), f(1)].map(x => Math.round(x * 255)); };
  const rgb2hsv = (c) => { const [r, g, b] = c.map(x => x / 255), mx = Math.max(r, g, b), d = mx - Math.min(r, g, b); return [matiz(r, g, b, mx, d), mx ? d / mx : 0, mx]; };
  const rgb2hsl = (c) => { const [r, g, b] = c.map(x => x / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, l = (mx + mn) / 2; return [matiz(r, g, b, mx, d) || 0, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l]; };
  const hsl2rgb = (h, s, l) => { const a = s * Math.min(l, 1 - l), f = (n) => { const k = (n + h / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return [f(0), f(8), f(4)].map(x => Math.round(x * 255)); };
  const hex = (c) => '#' + c.map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('').toUpperCase();
  const deHex = (t) => { const m = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(String(t || '').trim()); if (!m) return null; let s = m[1]; if (s.length === 3) s = s.replace(/./g, (x) => x + x); return [0, 2, 4].map(i => parseInt(s.slice(i, i + 2), 16)); };
  const lum = (c) => (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255;
  const atual = () => hsv2rgb(hsv[0], hsv[1], hsv[2]);
  // 2 tons mais escuros e 2 mais claros (mesma matiz e saturação, luminosidade 40% / 70% e +30% / +60% do que falta até o branco)
  const tons = (c) => { const [h, s, l] = rgb2hsl(c); return [l * 0.4, l * 0.7, l, l + (1 - l) * 0.3, l + (1 - l) * 0.6].map(x => hex(hsl2rgb(h, s, x))); };
  function recentes() { try { const a = JSON.parse(localStorage.getItem('coresRecentes')); if (Array.isArray(a) && a.length) return a.filter(deHex).map(x => x.toUpperCase()).slice(0, 14); } catch (e) {} return SUGESTOES.slice(); }
  function guardarRecente(hx) { const a = recentes().filter(x => x !== hx); a.unshift(hx); try { localStorage.setItem('coresRecentes', JSON.stringify(a.slice(0, 14))); } catch (e) {} }
  function pinta(origem) {   // origem 'hex' / 'rgb' = o campo que a pessoa está digitando (não é reescrito)
    const q = (s) => el.querySelector(s), c = atual(), hx = hex(c);
    const esp = q('.cpEsp'); esp.style.background = 'linear-gradient(to top,#000,rgba(0,0,0,0)),linear-gradient(to right,#fff,' + hex(hsv2rgb(hsv[0], 1, 1)) + ')';
    const mk = esp.querySelector('i'); mk.style.left = (hsv[1] * 100) + '%'; mk.style.top = ((1 - hsv[2]) * 100) + '%'; mk.style.background = hx;
    const sl = (k, bg, f) => { const e = q('.cpSl[data-s="' + k + '"]'), i = e.querySelector('i'); e.style.background = bg; i.style.left = (f * 100) + '%'; i.style.background = hx; };
    sl('h', 'linear-gradient(to right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)', hsv[0] / 360);
    sl('s', 'linear-gradient(to right,' + hex(hsv2rgb(hsv[0], 0, hsv[2])) + ',' + hex(hsv2rgb(hsv[0], 1, hsv[2])) + ')', hsv[1]);
    sl('v', 'linear-gradient(to right,#000,' + hex(hsv2rgb(hsv[0], hsv[1], 1)) + ')', hsv[2]);
    q('[data-v="h"]').textContent = Math.round(hsv[0]) + '°'; q('[data-v="s"]').textContent = Math.round(hsv[1] * 100) + '%'; q('[data-v="v"]').textContent = Math.round(hsv[2] * 100) + '%';
    const t = tons(c); el.querySelectorAll('.cpTons button').forEach(b => { const v = t[+b.dataset.t]; b.style.background = v; b.dataset.cor = v; b.title = v; });
    const at = q('.cpAtual'); at.style.background = hx; at.style.color = lum(c) > 0.55 ? '#111827' : '#fff'; at.textContent = hx;
    if (origem !== 'hex') q('[data-i="hex"]').value = hx;
    if (origem !== 'rgb') ['r', 'g', 'b'].forEach((k, i) => { q('[data-i="' + k + '"]').value = c[i]; });
    const hl = rgb2hsl(c);
    q('[data-f="hex"]').textContent = hx; q('[data-f="rgb"]').textContent = 'rgb(' + c.join(', ') + ')'; q('[data-f="hsl"]').textContent = 'hsl(' + Math.round(hl[0]) + ', ' + Math.round(hl[1] * 100) + '%, ' + Math.round(hl[2] * 100) + '%)';
    el.querySelectorAll('.cpRec button').forEach(b => b.classList.toggle('on', b.dataset.cor === hx));
    if (op && op.aoMudar && !raf) raf = requestAnimationFrame(() => { raf = 0; if (op && op.aoMudar) op.aoMudar(hex(atual())); });
  }
  function definir(t, origem) { const c = deHex(t); if (!c) return; const n = rgb2hsv(c); hsv = [n[0] == null ? hsv[0] : n[0], n[1], n[2]]; pinta(origem); }   // cinza/preto/branco: a matiz fica a de antes
  function arrasto(alvo, fn) {   // espectro e controles: segurar e arrastar com dedo, caneta ou mouse
    const mexe = (e) => { const r = alvo.getBoundingClientRect(); fn(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))); pinta(); };
    alvo.addEventListener('pointerdown', (e) => { e.preventDefault(); try { alvo.setPointerCapture(e.pointerId); } catch (_) {} alvo._on = true; mexe(e); });
    alvo.addEventListener('pointermove', (e) => { if (alvo._on) mexe(e); });
    const fim = () => { alvo._on = false; }; alvo.addEventListener('pointerup', fim); alvo.addEventListener('pointercancel', fim);
  }
  function copiar(t) {
    const av = (m) => { if (window.toast) window.toast(m); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(() => av('Copiado: ' + t), () => av('Não deu para copiar aqui')); else av('Não deu para copiar aqui');
  }
  function fechar(aplicar) {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    el.style.display = 'none'; const o = op; op = null; if (!o) return; const hx = hex(atual());
    if (aplicar) { guardarRecente(hx); if (o.aoAplicar) o.aoAplicar(hx); } else if (o.aoCancelar) o.aoCancelar();
  }
  function monta() {
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    el = document.createElement('div'); el.id = 'cpFundo';
    const sl = (k, nome) => '<div><div class="cpSlL"><span>' + nome + '</span><span data-v="' + k + '"></span></div><div class="cpSl" data-s="' + k + '"><i></i></div></div>';
    const fmt = (k, nome) => '<div><span>' + nome + '</span><code data-f="' + k + '"></code><button type="button" data-copia="' + k + '">Copiar</button></div>';
    el.innerHTML = '<div class="cp" role="dialog"><div class="cpCab"><b></b><button type="button" class="cpX" data-c title="Cancelar">✕</button></div>'
      + '<div class="cpCorpo"><div class="cpRec"></div><div class="cpMain">'
      + '<div class="cpTons"><button type="button" data-t="0"></button><button type="button" data-t="1"></button><div class="cpAtual"></div><button type="button" data-t="3"></button><button type="button" data-t="4"></button></div>'
      + '<div class="cpAj"><div class="cpEsp"><i></i></div><div class="cpCt">' + sl('h', 'Matiz') + sl('s', 'Saturação') + sl('v', 'Brilho')
      + '<div class="cpNum"><label class="hx">HEX<input data-i="hex" maxlength="7" spellcheck="false" autocomplete="off"></label><label>R<input data-i="r" type="number" min="0" max="255"></label><label>G<input data-i="g" type="number" min="0" max="255"></label><label>B<input data-i="b" type="number" min="0" max="255"></label></div></div></div>'
      + '<div class="cpFmt">' + fmt('hex', 'HEX') + fmt('rgb', 'RGB') + fmt('hsl', 'HSL') + '</div>'
      + '</div></div><div class="cpRod"><button type="button" data-c>Cancelar</button><button type="button" class="pri" data-ok>Aplicar</button></div></div>';
    document.body.appendChild(el);
    el.addEventListener('pointerdown', (e) => e.stopPropagation());
    arrasto(el.querySelector('.cpEsp'), (x, y) => { hsv[1] = x; hsv[2] = 1 - y; });
    arrasto(el.querySelector('[data-s="h"]'), (x) => { hsv[0] = Math.min(359.9, x * 360); });
    arrasto(el.querySelector('[data-s="s"]'), (x) => { hsv[1] = x; });
    arrasto(el.querySelector('[data-s="v"]'), (x) => { hsv[2] = x; });
    el.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.t !== undefined || b.dataset.rec !== undefined) definir(b.dataset.cor);
      else if (b.dataset.copia) copiar(el.querySelector('[data-f="' + b.dataset.copia + '"]').textContent);
      else if (b.hasAttribute('data-ok')) fechar(true); else if (b.hasAttribute('data-c')) fechar(false);
    });
    const hx = el.querySelector('[data-i="hex"]');
    hx.addEventListener('input', () => { if (hx.value.replace('#', '').length === 6 && deHex(hx.value)) definir(hx.value, 'hex'); });
    hx.addEventListener('change', () => { if (deHex(hx.value)) definir(hx.value); else pinta(); });
    // R G B: a calculadora do app abre ao tocar (campo numérico) e devolve o valor com "change"
    ['r', 'g', 'b'].forEach(k => el.querySelector('[data-i="' + k + '"]').addEventListener('change', () => definir(hex(['r', 'g', 'b'].map(z => +el.querySelector('[data-i="' + z + '"]').value || 0)))));
    document.addEventListener('keydown', (e) => {
      if (el.style.display !== 'flex') return; const cal = document.getElementById('calc'); if (cal && cal.style.display === 'flex') return;
      if (e.key === 'Escape') fechar(false); else if (e.key === 'Enter' && e.target !== hx) fechar(true);
    });
  }
  window.CorPicker = {
    abrir: function (o) {
      if (!el) monta(); if (op) fechar(false); op = o || {}; el.querySelector('.cpCab b').textContent = op.titulo || 'Escolher cor';
      el.querySelector('.cpRec').innerHTML = '<small>Recentes</small>' + recentes().map(c => '<button type="button" data-rec data-cor="' + c + '" title="' + c + '" style="background:' + c + '"></button>').join('');
      el.style.display = 'flex'; hsv = [0, 0, 1]; definir(op.cor || '#FFFFFF');
    },
    fechar: function () { if (el && op) fechar(false); },
    aberto: function () { return !!(el && el.style.display === 'flex'); },
    _t: { hex: hex, deHex: deHex, hsv2rgb: hsv2rgb, rgb2hsv: rgb2hsv, tons: tons, get hsv() { return hsv; } }
  };
})();
