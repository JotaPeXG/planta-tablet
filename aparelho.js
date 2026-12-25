// v2.02 — recursos do APARELHO (pedido do usuário: "faça todas as sugestões"):
//  1) TRENA LASER POR BLUETOOTH (Web Bluetooth do Chrome do Android): Leica DISTO (serviço 3ab10100-…) e Bosch GLM com Bluetooth
//     de baixo consumo (serviço 02a6c0d0-…). A medida que chega vai direto para a calculadora aberta (cota tocada); com ela fechada,
//     fica guardada 2 minutos e aparece como botão "📏" na próxima calculadora. Os últimos dados crus ficam em Configurações (diagnóstico:
//     se o modelo do usuário mandar num formato diferente, o print deles mostra o que ajustar).
//  2) DITADO POR VOZ (reconhecimento de fala do Chrome, pt-BR): "três mil e duzentos", "3 metros e 20", "um metro e cinco" -> mm;
//     também para textos (nota da foto, texto da anotação, nome do cliente).
//  3) TELA SEMPRE LIGADA (Screen Wake Lock) enquanto o app está aberto — Configurações liga/desliga (padrão: ligada).
(function () {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const avisar = (t, ms) => { if (typeof toast === 'function') toast(t, ms); };

  // ================================================================ números falados (pt-BR) -> mm
  const UN = { zero: 0, um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, treze: 13, quatorze: 14, catorze: 14, quinze: 15,
    dezesseis: 16, dezessete: 17, dezoito: 18, dezenove: 19, vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70, oitenta: 80, noventa: 90,
    cem: 100, cento: 100, duzentos: 200, duzentas: 200, trezentos: 300, trezentas: 300, quatrocentos: 400, quinhentos: 500, seiscentos: 600, setecentos: 700, oitocentos: 800, novecentos: 900, meio: 0.5, meia: 0.5 };
  const semAcento = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
  // palavras -> números ("tres mil e duzentos e cinquenta" -> "3250"); algarismos ficam como estão ("3.200" = 3200, "3,25" = 3,25)
  function palavrasParaNumeros(t) {
    const tk = t.split(/\s+/), out = []; let acc = null, grupo = 0;
    const fecha = () => { if (acc != null || grupo) { out.push(String((acc || 0) + grupo)); } acc = null; grupo = 0; };
    for (let i = 0; i < tk.length; i++) {
      const w = tk[i];
      if (w === 'e' && (acc != null || grupo) && i + 1 < tk.length && (UN[tk[i + 1]] != null)) continue;   // "mil e duzentos"
      if (UN[w] != null) { grupo += UN[w]; continue; }
      if (w === 'mil') { acc = (acc || 0) + (grupo || 1) * 1000; grupo = 0; continue; }
      fecha(); out.push(w);
    }
    fecha(); return out.join(' ');
  }
  function numeroDe(s) {   // "3.200" -> 3200; "3,25" -> 3.25; "1.250,5" -> 1250.5
    s = s.trim(); if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) return parseFloat(s.replace(/\./g, '').replace(',', '.'));
    return parseFloat(s.replace(',', '.'));
  }
  // texto falado -> mm (null = não entendeu). Metros: "3 metros e 20" = 3,20 m; "3,25 metros" = 3,25 m; centímetros x10; sem unidade = mm
  function falaParaMm(txt) {
    let t = semAcento(String(txt || '').toLowerCase()).replace(/(\d)\s+(\d{3})\b/g, '$1$2').replace(/[^a-z0-9.,\s]/g, ' ').replace(/\s+/g, ' ').trim();
    t = palavrasParaNumeros(t).replace(/(\d+) virgula (\d+)/g, '$1,$2');
    const m = /([\d.,]+)\s*(metros?|m)\b(?:\s*e\s*([\d.,]+)\s*(centimetros?|cm)?)?/.exec(t);
    if (m && !/milimetro/.test(m[2])) { let v = numeroDe(m[1]) * 1000; if (m[3]) { const r = numeroDe(m[3]); v += r < 1 ? r * 1000 : r * 10; }   /* "e meio" = 0,5 m; "e cinco" / "e vinte" = centímetros */ return isFinite(v) ? Math.round(v * 10) / 10 : null; }
    const c = /([\d.,]+)\s*(centimetros?|cm)\b/.exec(t); if (c) { const v = numeroDe(c[1]) * 10; return isFinite(v) ? v : null; }
    const n = /([\d.,]+)/.exec(t); if (n) { const v = numeroDe(n[1]); return isFinite(v) ? v : null; }
    return null;
  }

  // ================================================================ voz
  const RecVoz = window.SpeechRecognition || window.webkitSpeechRecognition;
  const Voz = {
    disponivel: () => !!RecVoz,
    // ouvir({ numero: true }) -> Promise<mm | null>; ouvir({}) -> Promise<texto>
    ouvir(op) {
      op = op || {};
      return new Promise((ok, erro) => {
        if (!RecVoz) { erro(new Error('Este navegador não reconhece fala (use o Chrome do Android)')); return; }
        const r = new RecVoz(); r.lang = 'pt-BR'; r.interimResults = false; r.maxAlternatives = 4; let feito = false;
        avisar(op.numero ? '🎤 Fale a medida (ex.: "três mil e duzentos" ou "3 metros e 20")' : '🎤 Pode falar…', 6000);
        r.onresult = (e) => {
          feito = true; const alts = Array.from(e.results[0]).map(a => a.transcript);
          if (!op.numero) { ok(alts[0] || ''); return; }
          for (const a of alts) { const v = falaParaMm(a); if (v != null) { avisar('🎤 "' + a + '" = ' + v + ' mm', 2500); ok(v); return; } }
          avisar('🎤 Não entendi um número em "' + (alts[0] || '') + '"', 3500); ok(null);
        };
        r.onerror = (e) => { if (!feito) { feito = true; erro(new Error(e.error === 'not-allowed' ? 'O microfone não foi liberado para o app' : e.error === 'no-speech' ? 'Não ouvi nada' : 'Reconhecimento de fala: ' + e.error)); } };
        r.onend = () => { if (!feito) { feito = true; ok(op.numero ? null : ''); } };
        try { r.start(); } catch (e) { erro(e); }
      });
    },
    // botão 🎤 ao lado de um campo de texto: o que for falado entra no campo (acrescenta se já tem texto)
    ditarEm(inp) { Voz.ouvir({}).then(t => { if (!t) return; inp.value = inp.value ? inp.value.replace(/\s*$/, ' ') + t : t; inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); }).catch(e => avisar(e.message, 3500)); },
    falaParaMm: falaParaMm
  };

  // ================================================================ trena Bluetooth
  const LEICA = { srv: '3ab10100-f831-4395-b29d-570977d5bf94', dist: '3ab10101-f831-4395-b29d-570977d5bf94', un: '3ab10102-f831-4395-b29d-570977d5bf94' };
  const BOSCH = { srv: '02a6c0d0-0451-4000-b000-fb3210111989', ch: '02a6c0d1-0451-4000-b000-fb3210111989', ligar: [0xC0, 0x55, 0x02, 0x01, 0x00, 0x1A] };
  const T = { dev: null, nome: '', tipo: '', ultima: null, quando: 0, crus: [], estado: 'desligada' };
  const hex = (dv) => Array.from(new Uint8Array(dv.buffer, dv.byteOffset, dv.byteLength)).map(b => b.toString(16).padStart(2, '0')).join(' ');
  function guardarCru(dv) { T.crus.unshift(new Date().toLocaleTimeString('pt-BR') + '  ' + hex(dv)); T.crus = T.crus.slice(0, 6); renderTrena(); }
  // medida nova (mm): vai para a calculadora aberta; senão fica guardada para o botão 📏 da próxima
  function medida(mm, origem) {
    if (!(mm > 0) || mm > 300000) return;
    mm = Math.round(mm * 10) / 10; T.ultima = mm; T.quando = Date.now(); renderTrena();
    if (window.Calc && Calc.aberta && Calc.aberta()) { Calc.definir(mm); avisar('📏 Trena: ' + mm + ' mm (confira e toque em OK)', 2500); }
    else avisar('📏 Trena: ' + mm + ' mm — toque numa medida para usar', 3500);
    if (origem) console.log('trena', origem, mm);
  }
  function lerLeica(dv) { guardarCru(dv); if (dv.byteLength >= 4) { const m = dv.getFloat32(0, true); if (isFinite(m)) medida(m * 1000, 'leica'); } }
  // Bosch GLM (protocolo das trenas com app Bosch MeasureOn): pacote "c0 55 10 06 …" com a distância em metros (float, 4 bytes) a partir do byte 7
  function lerBosch(dv) {
    guardarCru(dv);
    if (dv.byteLength >= 11 && dv.getUint8(0) === 0xC0 && dv.getUint8(1) === 0x55 && dv.getUint8(2) === 0x10) { const m = dv.getFloat32(7, true); if (isFinite(m) && m > 0) medida(m * 1000, 'bosch'); }
  }
  async function conectar() {
    if (!navigator.bluetooth) throw new Error('Este navegador não tem Bluetooth para páginas (use o Chrome do Android, com o Bluetooth e a localização ligados)');
    const dev = await navigator.bluetooth.requestDevice({ filters: [{ services: [LEICA.srv] }, { services: [BOSCH.srv] }, { namePrefix: 'DISTO' }, { namePrefix: 'GLM' }, { namePrefix: 'Bosch' }], optionalServices: [LEICA.srv, BOSCH.srv] });
    T.estado = 'conectando'; T.nome = dev.name || 'trena'; renderTrena();
    dev.addEventListener('gattserverdisconnected', () => { T.estado = 'desligada'; renderTrena(); avisar('📏 Trena desligada (' + T.nome + ')', 3000); });
    const g = await dev.gatt.connect(); T.dev = dev;
    try {
      const s = await g.getPrimaryService(LEICA.srv), c = await s.getCharacteristic(LEICA.dist);
      c.addEventListener('characteristicvaluechanged', (e) => lerLeica(e.target.value)); await c.startNotifications(); T.tipo = 'Leica DISTO';
    } catch (e1) {
      const s = await g.getPrimaryService(BOSCH.srv), c = await s.getCharacteristic(BOSCH.ch);
      c.addEventListener('characteristicvaluechanged', (e) => lerBosch(e.target.value)); await c.startNotifications();
      try { await c.writeValue(new Uint8Array(BOSCH.ligar)); } catch (e2) { console.warn('trena Bosch: comando de envio automático', e2); }
      T.tipo = 'Bosch GLM';
    }
    T.estado = 'ligada'; renderTrena(); avisar('📏 Trena ligada: ' + T.nome + ' (' + T.tipo + '). Toque numa medida e meça.', 4000);
  }
  function desconectar() { try { if (T.dev && T.dev.gatt.connected) T.dev.gatt.disconnect(); } catch (e) {} T.estado = 'desligada'; renderTrena(); }
  const Trena = {
    conectar: () => conectar().catch(e => { T.estado = 'desligada'; renderTrena(); if (e && e.name === 'NotFoundError') return; avisar('Trena: ' + e.message, 5000); }),
    desconectar, ligada: () => T.estado === 'ligada',
    recente: () => (T.ultima && Date.now() - T.quando < 120000) ? T.ultima : null,   // 📏 na calculadora: medida dos últimos 2 minutos
    usada() { T.quando = 0; },
    simular: (mm) => medida(mm, 'teste'), _t: { lerLeica, lerBosch, T }
  };

  // ================================================================ tela sempre ligada
  let trava = null; const telaLigadaPref = () => localStorage.getItem('telaLigada') !== '0';
  async function pedirTrava() {
    if (!telaLigadaPref() || !('wakeLock' in navigator) || document.visibilityState !== 'visible' || trava) return;
    try { trava = await navigator.wakeLock.request('screen'); trava.addEventListener('release', () => { trava = null; renderTela(); }); } catch (e) { trava = null; }
    renderTela();
  }
  function soltarTrava() { try { if (trava) trava.release(); } catch (e) {} trava = null; renderTela(); }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') pedirTrava(); });
  document.addEventListener('pointerdown', () => { if (!trava) pedirTrava(); }, { capture: true, passive: true });   // alguns aparelhos só liberam depois de um toque
  const TelaLigada = { ativa: () => !!trava, pedir: pedirTrava, soltar: soltarTrava };

  // ================================================================ Configurações: trena e tela ligada (entram antes do "Atualizar app")
  function montarConfig() {
    const box = $('#cfgBox'), at = $('#cfgAtualizar'); if (!box || !at || $('#cfgTrena')) return;
    const d = document.createElement('div'); d.id = 'cfgAparelho'; d.style.cssText = 'display:flex;flex-direction:column;gap:8px';
    d.innerHTML = '<label>Tela<select id="cfgTela"><option value="1">Sempre ligada com o app aberto</option><option value="0">Apaga normalmente</option></select></label><small id="cfgTelaSt"></small>'
      + '<label>Trena laser (Bluetooth)</label><button id="cfgTrena" class="sec" type="button">Conectar trena</button><small id="cfgTrenaSt"></small><small id="cfgTrenaCru" style="font-family:monospace;white-space:pre-wrap;word-break:break-all"></small>';
    box.insertBefore(d, at);
    $('#cfgTela').addEventListener('change', (e) => { localStorage.setItem('telaLigada', e.target.value); if (e.target.value === '1') pedirTrava(); else soltarTrava(); });
    $('#cfgTrena').addEventListener('click', () => { if (Trena.ligada()) desconectar(); else Trena.conectar(); });
  }
  function renderTela() { const s = $('#cfgTelaSt'); if (!s) return; $('#cfgTela').value = telaLigadaPref() ? '1' : '0'; s.textContent = !('wakeLock' in navigator) ? 'Este navegador não deixa manter a tela ligada.' : trava ? 'Tela ligada ✔ (não apaga enquanto o app estiver aberto)' : telaLigadaPref() ? 'Vai ligar no próximo toque.' : ''; }
  function renderTrena() {
    const b = $('#cfgTrena'), s = $('#cfgTrenaSt'), c = $('#cfgTrenaCru'); if (!b) return;
    b.textContent = T.estado === 'ligada' ? 'Desconectar ' + T.nome : T.estado === 'conectando' ? 'Conectando…' : 'Conectar trena';
    s.textContent = !navigator.bluetooth ? 'Bluetooth para páginas só no Chrome do Android (Leica DISTO ou Bosch GLM com Bluetooth).'
      : T.estado === 'ligada' ? T.tipo + ' ligada' + (T.ultima ? ' · última medida ' + T.ultima + ' mm' : '') + '. Toque numa medida e meça: o número cai na calculadora.'
      : 'Leica DISTO e Bosch GLM com Bluetooth. Ligue o Bluetooth da trena antes.';
    c.textContent = T.crus.length ? 'Últimos dados recebidos:\n' + T.crus.join('\n') : '';
  }
  window.Aparelho = { renderConfig() { montarConfig(); renderTela(); renderTrena(); } };
  window.Voz = Voz; window.Trena = Trena; window.TelaLigada = TelaLigada;
  montarConfig(); pedirTrava();
})();
