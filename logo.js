/* logo.js — logo ProJete MOB em vetor: desenho, animação, ABERTURA e ÍCONES do app (v1.88).
   O mesmo arquivo serve o app (Projetos\planta-tablet) e a LOGO ANIMADA.html (Drive\MEUS APP\LOGO).
   Medidas da LOGO.png (3600 × 3050 px); ordem do PDF "SEQUENCIA DA ANIMAÇÃO" do usuário. */
'use strict';

// ======================= FONTE DO NOME NA LOGO — para trocar a fonte, mude só este bloco =======================
const LOGO_FONTE = {
  familia: 'Arial',   // nome da fonte: uma instalada no aparelho (Arial, Roboto...) ou o nome que quiser dar ao arquivo abaixo
  arquivo: '',        // arquivo da fonte na mesma pasta deste logo.js (ex.: 'LouisGeorgeCafe-Bold.ttf'; .ttf, .otf ou .woff2). Vazio = fonte instalada
  peso: 'normal',     // 'normal', 'bold' ou um número de 100 a 900
  altura: 1,          // tamanho: 1 = altura das maiúsculas da logo de hoje; 1.1 = 10% maior
  espaco: 0,          // espaço extra entre as letras, em % da altura das maiúsculas (ex.: 3)
  cor: '#606062',     // cor do nome
};
// ================================================================================================================

const Logo = (() => {
  const W0 = 3600, H0 = 3050, AZUL = '#3b70a2', CINZA = '#727376', CARTAO = '#efeff0';
  const CX = 1733.5, CY = 1451.5;   // centro do CARTÃO (sem a sombra): é ele que fica no meio da tela (v1.87)
  const NOME = 'ProJete MOB', IP = 0, IJ = 3, CAP = 252.93,   /* CAP = altura das maiúsculas pela medida do navegador (Arial: 718,75/1000 × 351,9 px = tamanho da logo original) */
    CENTRO_X = 1771, BASE = 2565, P_ARIAL = 736, J_ARIAL = 1267;
  // tempos (s) de cada passo. COMPLETA = vídeos e 1ª abertura do dia; RAPIDA = outras aberturas do app (os passos se encostam)
  const TEMPOS = {
    completa: { cartao: [0.2, 1.5], sombra: [0.6, 1.95], nome: [1.35, 0.06, 0.8], azul: [2.95, 3.45], P: [3.65, 4.85], J: [5.0, 6.2], telhado: [6.35, 7.35], regua: [7.3, 8.3], volta: [8.35, 8.9], fim: 8.9 },
    rapida:   { cartao: [0, 0.55], sombra: [0.2, 0.8], nome: [0.3, 0.025, 0.45], azul: [0.95, 1.2], P: [1.1, 1.95], J: [1.65, 2.5], telhado: [2.3, 2.95], regua: [2.75, 3.4], volta: [3.3, 3.65], fim: 3.65 },
  };
  const BRILHO = [0.25, 1.15];   // depois do fim: faixa de luz passando pelo cartão (vídeos)
  const duracao = (nome) => TEMPOS[nome || 'completa'].fim + BRILHO[1] + 0.45;

  // letras azuis pequenas (medidas da "LOGO COM AS LETRAS P J.png" na escala da logo, ao lado do P e do J em Arial)
  const L = (x, y) => [967 + (x - 228) * 0.9989, 2236 + y * 0.997];
  const P_PEQ = { ext: [L(0, 0), L(157, 133), L(157, 181), L(24, 181), L(24, 326), L(0, 326)], furo: [L(24, 52), L(133, 144.5), L(133, 157), L(24, 157)] };
  const P_GRD = { ext: [[1611, 350], [2379, 1000.6], [2379, 1236], [1730, 1236], [1730, 1944], [1611, 1944]], furo: [[1730, 602.5], [2260, 1051.6], [2260, 1118], [1730, 1118]] };
  const J_PEQ = [L(531, 195), L(550, 195), L(550, 305), L(641, 305), L(641, 75.6), L(660, 91.7), L(660, 324), L(531, 324)];
  const J_GRD = [[903, 1118], [1021, 1118], [1021, 1826], [1611, 1826], [1611, 350], [1730, 450.8], [1730, 1944], [903, 1944]];   // a perna alta do J fica sob a haste do P
  const TELHADO = [[903, 1118], [1611, 410], [1611, 527], [1020, 1118]], LINHAS_Y = [645.5, 763.5, 881.5, 999.5, 1117.5];
  const REGUA = { x: 2305, w: 15, y0: 1236, y1: 2181, curto: 59, longo: 118, h: 15,
    tracos: [[1280, 0], [1339, 0], [1398, 1], [1457, 0], [1516, 0], [1575, 1], [1634, 0], [1693, 0], [1752, 1], [1811, 0], [1870, 0], [1929, 1], [1988, 0], [2047, 0], [2106, 1], [2166, 0]] };
  const CHAO = { x0: 1730, x1: 2674, y: 1929, h: 15 };

  const lim = (v) => Math.max(0, Math.min(1, v)), fase = (t, a, b) => lim((t - a) / (b - a));
  const suave = (u) => u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  const seno = (u) => 0.5 - Math.cos(Math.PI * u) / 2, saida = (u) => 1 - Math.pow(1 - u, 3), saida5 = (u) => 1 - Math.pow(1 - u, 5);
  function poli(ctx, pts) { ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); }
  function cartao(ctx) { ctx.beginPath(); ctx.moveTo(300, 0); ctx.lineTo(3467, 0); ctx.lineTo(3467, 2603); ctx.arc(3167, 2603, 300, 0, Math.PI / 2); ctx.lineTo(0, 2903); ctx.lineTo(0, 300); ctx.arc(300, 300, 300, Math.PI, Math.PI * 1.5); ctx.closePath(); }
  const centro = (pts) => pts.reduce((s, p) => [s[0] + p[0] / pts.length, s[1] + p[1] / pts.length], [0, 0]);

  // v1.87: a letra vai do nome até a casa num ARCO (não em linha reta) e no fim passa um tiquinho do lugar e volta ("assenta", como peça que encaixa)
  function voo(A, B, u, arco) {
    const e = suave(u) + 0.045 * Math.sin(Math.PI * lim((u - 0.68) / 0.32));   // passa ~3% e volta
    const a = centro(A), b = centro(B), vx = b[0] - a[0], vy = b[1] - a[1], n = Math.hypot(vx, vy) || 1, bojo = arco * n * Math.sin(Math.PI * lim(u));
    const ox = vy / n * bojo, oy = -vx / n * bojo;   // perpendicular ao caminho, para cima/esquerda
    return A.map((p, i) => [p[0] + (B[i][0] - p[0]) * e + ox, p[1] + (B[i][1] - p[1]) * e + oy]);
  }

  // ---------- fonte do nome (LOGO_FONTE) ----------
  const pasta = (() => { const s = document.currentScript && document.currentScript.src; return s ? s.replace(/[^/]*$/, '') : ''; })();
  let NM = null;   // posição de cada letra do nome, medida na fonte escolhida
  const pronto = (async () => {
    if (LOGO_FONTE.arquivo && window.FontFace) {
      try { const f = new FontFace(LOGO_FONTE.familia, 'url("' + pasta + LOGO_FONTE.arquivo + '")', { weight: String(LOGO_FONTE.peso) }); document.fonts.add(await Promise.race([f.load(), new Promise((_, n) => setTimeout(() => n(new Error('demorou')), 4000))])); }
      catch (e) { console.warn('logo.js: não consegui carregar a fonte ' + LOGO_FONTE.arquivo + ' (' + e.message + '); usando Arial'); }
    }
    NM = null;
  })();
  function medir() {
    const c = document.createElement('canvas').getContext('2d'), fam = '"' + LOGO_FONTE.familia + '", Arial, Helvetica, sans-serif', peso = LOGO_FONTE.peso || 'normal';
    c.font = peso + ' 1000px ' + fam; const capR = (c.measureText('H').actualBoundingBoxAscent || 716) / 1000;   /* medido grande: a 100 px o navegador arredonda */
    const cap = CAP * (LOGO_FONTE.altura || 1), fonte = peso + ' ' + (cap / capR).toFixed(2) + 'px ' + fam, esp = (LOGO_FONTE.espaco || 0) / 100 * cap + 'px';
    c.font = fonte; if ('letterSpacing' in c) c.letterSpacing = esp;
    const xs = [...NOME].map((_, i) => c.measureText(NOME.slice(0, i)).width), mi = (i) => c.measureText(NOME[i]);
    const esq = xs[0] - mi(0).actualBoundingBoxLeft, dir = xs[NOME.length - 1] + mi(NOME.length - 1).actualBoundingBoxRight, x0 = CENTRO_X - (esq + dir) / 2;
    const tinta = (i) => x0 + xs[i] - mi(i).actualBoundingBoxLeft, k = LOGO_FONTE.altura || 1;
    const mover = (pts, xRef, x1) => pts.map(([x, y]) => [x1 + (x - xRef) * k, BASE + (y - BASE) * k]);   /* letra azul presa à borda da letra e à linha de base */
    NM = { fonte, esp, xs: xs.map(x => x0 + x), pPeq: { ext: mover(P_PEQ.ext, P_ARIAL, tinta(IP)), furo: mover(P_PEQ.furo, P_ARIAL, tinta(IP)) }, jPeq: mover(J_PEQ, J_ARIAL, tinta(IJ)) };
  }

  // ---------- quadriculado igual ao da Planta (função grade do index.html): linha a cada "passo" px, a cada 5 mais escura, eixos na origem ----------
  // v2.01: g.fundo = cor do fundo (padrão branco); g.cores = [linha fina, linha a cada 5, eixos] ou null = sem grade (fundo liso)
  function grade(ctx, W, H, g) {
    g = Object.assign({ passo: 12, x0: 60, y0: H - 70, fundo: '#fff', cores: ['#eceef1', '#d1d5db', '#9ca3af'] }, g || {});
    ctx.fillStyle = g.fundo; ctx.fillRect(0, 0, W, H); const c = g.cores; if (!c) return; ctx.lineWidth = 1; const p = g.passo;
    for (let k = Math.ceil(-g.x0 / p); g.x0 + k * p <= W; k++) { const x = g.x0 + k * p; ctx.strokeStyle = k % 5 === 0 ? c[1] : c[0]; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let k = Math.ceil((g.y0 - H) / p); g.y0 - k * p >= 0; k++) { const y = g.y0 - k * p; ctx.strokeStyle = k % 5 === 0 ? c[1] : c[0]; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.strokeStyle = c[2]; ctx.beginPath(); ctx.moveTo(g.x0, 0); ctx.lineTo(g.x0, H); ctx.moveTo(0, g.y0); ctx.lineTo(W, g.y0); ctx.stroke();
  }

  // escala da logo quando ela ocupa "ocupa" da tela W × H (o mesmo tamanho de antes da v1.87: conta a caixa da LOGO.png com a sombra)
  const escala = (W, H, ocupa) => Math.min(W * ocupa / W0, H * ocupa / H0);

  // ---------- um quadro da animação: tempo t (s) num retângulo W × H ----------
  // op.tempos = 'completa' | 'rapida'; op.ocupa (0,8); op.fundo = cor ou null; op.limpar (false = por cima do que já está);
  // op.brilho = faixa de luz no fim (vídeos); op.centro + op.escala = posição/tamanho do cartão (voo da saída); op.alfa = transparência geral
  function desenhar(ctx, t, W, H, op) {
    op = Object.assign({ encaixar: true, ocupa: 0.8, fundo: '#ffffff', tempos: 'completa', alfa: 1 }, op || {}); if (!NM) medir();
    const T = typeof op.tempos === 'string' ? TEMPOS[op.tempos] : op.tempos, A = op.alfa;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (op.fundo) { ctx.fillStyle = op.fundo; ctx.fillRect(0, 0, W, H); } else if (op.limpar !== false) ctx.clearRect(0, 0, W, H);
    if (op.escala) { ctx.translate(op.centro[0] - CX * op.escala, op.centro[1] - CY * op.escala); ctx.scale(op.escala, op.escala); }
    else if (op.encaixar) { const k = escala(W, H, op.ocupa); ctx.translate(W / 2 - CX * k, H / 2 - CY * k); ctx.scale(k, k); }   // v1.87: o CARTÃO no centro da tela
    const k = ctx.getTransform().a;

    // 1) cartão: surge devagar (opacidade em curva suave e um leve crescimento); a sombra aparece depois, como se o cartão levantasse
    const uc = fase(t, T.cartao[0], T.cartao[1]); if (uc <= 0 || A <= 0) { ctx.restore(); return; }
    const a = seno(uc), us = suave(fase(t, T.sombra[0], T.sombra[1])), esc = 0.965 + 0.035 * saida5(uc);
    ctx.translate(CX, CY); ctx.scale(esc, esc); ctx.translate(-CX, -CY);
    if (us > 0 && !op.semCartao) { ctx.save(); ctx.filter = 'blur(' + Math.max(0.5, (8 + 6 * us) * k).toFixed(2) + 'px)'; ctx.translate(50 * us, 60 * us); ctx.scale(1 + 0.0153 * us, 1 + 0.0186 * us); cartao(ctx); ctx.fillStyle = 'rgba(52,52,52,' + (0.215 * us * a * A).toFixed(4) + ')'; ctx.fill(); ctx.restore(); }
    if (!op.semCartao) { ctx.globalAlpha = a * A; cartao(ctx); ctx.fillStyle = CARTAO; ctx.fill(); }   /* semCartao/semNome: só a casa (ícones) */
    ctx.globalAlpha = A;

    // 2) nome letra por letra (cada uma sobe um pouco e aparece); 3) o P e o J dão lugar às letras azuis; 8) voltam no fim
    const ua = suave(fase(t, T.azul[0], T.azul[1])), uv = suave(fase(t, T.volta[0], T.volta[1]));
    ctx.save(); ctx.font = NM.fonte; if ('letterSpacing' in ctx) ctx.letterSpacing = NM.esp; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = LOGO_FONTE.cor;
    for (let i = 0; i < NOME.length && !op.semNome; i++) {
      if (NOME[i] === ' ') continue;
      const ini = T.nome[0] + i * T.nome[1], u = fase(t, ini, ini + T.nome[2]); if (u <= 0) continue;
      let al = seno(u) * a; if (i === IP || i === IJ) al *= Math.max(1 - ua, uv);
      if (al <= 0.002) continue;
      ctx.globalAlpha = al * A; ctx.fillText(NOME[i], NM.xs[i], BASE + 34 * (1 - saida(u)));
    }
    ctx.restore();

    // 6) v1.87: telhado RISCADO ao longo da diagonal, do beiral (esquerda) até a cumeeira; cada linha do telhado corre quando ele passa por ela
    const ut = fase(t, T.telhado[0], T.telhado[1]);
    if (ut > 0) {
      const S = 1010 * suave(ut);   // avanço ao longo da diagonal, a partir do beiral (903, 1118)
      ctx.save(); ctx.translate(903, 1118); ctx.rotate(-Math.PI / 4); ctx.beginPath(); ctx.rect(-60, -900, S + 60, 1800); ctx.clip(); ctx.rotate(Math.PI / 4); ctx.translate(-903, -1118);
      ctx.beginPath(); poli(ctx, TELHADO); ctx.fillStyle = CINZA; ctx.fill(); ctx.restore();
      ctx.save(); ctx.fillStyle = CINZA;
      LINHAS_Y.forEach((y) => {
        const x0 = 2138 - y, s0 = ((x0 - 903) - (y - 1118)) / Math.SQRT2, u = saida(lim((S - s0) / 260));   // começa quando o telhado chega na ponta da linha
        if (u > 0) ctx.fillRect(x0, y - 1, (1611 - x0) * u, 2);
      });
      ctx.restore();
    }
    // 7) v1.87: régua desce como uma TRENA (cada tracinho sai quando a régua passa por ele) e a linha do chão corre da esquerda para a direita
    const ur = fase(t, T.regua[0], T.regua[1]);
    if (ur > 0) {
      const fimR = REGUA.y0 + (REGUA.y1 - REGUA.y0) * suave(ur);
      ctx.save(); ctx.fillStyle = CINZA; ctx.fillRect(REGUA.x, REGUA.y0, REGUA.w, fimR - REGUA.y0);
      REGUA.tracos.forEach(([y, longo]) => { const u = saida(lim((fimR - y - REGUA.h) / 90)); if (u > 0) ctx.fillRect(REGUA.x + REGUA.w, y, (longo ? REGUA.longo : REGUA.curto) * u, REGUA.h); });
      ctx.fillRect(CHAO.x0, CHAO.y, (CHAO.x1 - CHAO.x0) * suave(ur), CHAO.h);
      ctx.restore();
    }
    // 3-5) letras azuis: aparecem no nome, crescem e vão para o lugar na casa num arco, assentando no fim (o J sai antes do P terminar)
    const up = fase(t, T.P[0], T.P[1]), uj = fase(t, T.J[0], T.J[1]);
    if (ua > 0) {
      ctx.save(); ctx.fillStyle = AZUL; ctx.globalAlpha = (up > 0 ? 1 : ua) * A;
      ctx.beginPath(); poli(ctx, uj > 0 ? voo(NM.jPeq, J_GRD, uj, 0.16) : NM.jPeq); ctx.fill();
      ctx.beginPath(); if (up > 0) { const ext = voo(NM.pPeq.ext, P_GRD.ext, up, 0.22); poli(ctx, ext); poli(ctx, vooFuro(up, ext)); } else { poli(ctx, NM.pPeq.ext); poli(ctx, NM.pPeq.furo); }
      ctx.fill('evenodd');
      ctx.restore();
    }
    // brilho: faixa de luz atravessando o cartão depois do fim (só onde pedirem, ex.: vídeos)
    if (op.brilho) {
      const ub = fase(t, T.fim + BRILHO[0], T.fim + BRILHO[1]);
      if (ub > 0 && ub < 1) {
        ctx.save(); cartao(ctx); ctx.clip(); const x = -900 + 5300 * suave(ub);
        ctx.translate(x, CY); ctx.rotate(0.35); const gr = ctx.createLinearGradient(-420, 0, 420, 0);
        gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,' + (0.55 * A).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = gr; ctx.fillRect(-420, -3000, 840, 6000); ctx.restore();
      }
    }
    ctx.restore();
  }
  // o furo do P acompanha o voo do contorno: mesma curva e mesmo deslocamento do arco
  function vooFuro(up, ext) {
    const base = voo(NM.pPeq.ext, P_GRD.ext, up, 0), dx = ext[0][0] - base[0][0], dy = ext[0][1] - base[0][1];
    return voo(NM.pPeq.furo, P_GRD.furo, up, 0).map(([x, y]) => [x + dx, y + dy]);
  }
  // v1.88: ÍCONE do app (aba do navegador e tela inicial do tablet) = a casa da logo, sem o nome (pequeno demais para ler), num cartão
  // QUADRADO com os cantos da logo (arredondados em cima à esquerda e embaixo à direita) e sombra; tipo 'maskable' = fundo cheio e a casa
  // dentro da área segura do Android (o sistema corta em círculo, gota etc.)
  function icone(ctx, S, tipo) {
    const casa = [1788.5, 1265.5], tam = 1831;   /* centro e maior medida da casa (x 903-2674, y 350-2181) */
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, S, S); let c = [S / 2, S / 2], k;
    if (tipo === 'maskable') { ctx.fillStyle = CARTAO; ctx.fillRect(0, 0, S, S); k = S * 0.52 / tam; }
    else {
      const L = S * 0.86, x0 = (S - L) / 2 - S * 0.012, y0 = (S - L) / 2 - S * 0.014, r = L * 0.13;
      const qd = (dx, dy) => { ctx.beginPath(); ctx.moveTo(x0 + dx + r, y0 + dy); ctx.lineTo(x0 + dx + L, y0 + dy); ctx.lineTo(x0 + dx + L, y0 + dy + L - r); ctx.arc(x0 + dx + L - r, y0 + dy + L - r, r, 0, Math.PI / 2); ctx.lineTo(x0 + dx, y0 + dy + L); ctx.lineTo(x0 + dx, y0 + dy + r); ctx.arc(x0 + dx + r, y0 + dy + r, r, Math.PI, Math.PI * 1.5); ctx.closePath(); };
      ctx.save(); ctx.filter = 'blur(' + (S * 0.012).toFixed(2) + 'px)'; qd(S * 0.024, S * 0.028); ctx.fillStyle = 'rgba(52,52,52,0.26)'; ctx.fill(); ctx.restore();
      qd(0, 0); ctx.fillStyle = CARTAO; ctx.fill(); c = [x0 + L / 2, y0 + L / 2]; k = L * 0.68 / tam;
    }
    desenhar(ctx, TEMPOS.completa.fim, S, S, { fundo: null, limpar: false, semCartao: true, semNome: true, escala: k, centro: [c[0] - (casa[0] - CX) * k, c[1] - (casa[1] - CY) * k] });
    ctx.restore();
  }
  return { desenhar, icone, grade, escala, pronto, TEMPOS, duracao, DURACAO: duracao('completa'), CX, CY, W0, H0, H_CARTAO: 2903 };
})();

// ---------- ABERTURA DO APP (só onde existe <div id="abertura">): quadriculado da Planta + logo animada no centro ----------
// O index.html chama Abertura.comecar(gradeTela(), { alvo }) quando a Planta já está desenhada (o quadriculado fica alinhado com o do app).
// v1.88: sempre a versão rápida (~4 s). No fim o cartão encolhe e voa para a barra de botões (alvo),
// enquanto o fundo some. Toque, clique ou tecla pula (vai direto para o voo).
// v2.01: o fundo da abertura é o último fundo escolhido para a planta (window.FUNDO_ABERTURA = { fundo, cores }, posto pelo index.html
// antes deste arquivo, lido do aparelho): branco ou cor sólida, com ou sem grade. opcoes.fator = altura do cartão no fim / altura do alvo.
const Abertura = (() => {
  const el = document.getElementById('abertura'); if (!el) return null;
  const cg = el.querySelector('.abGrade'), cl = el.querySelector('.abLogo'), pular = el.querySelector('.abPular');
  const OCUPA = 0.42, PARADA = 0.35, VOO = 0.75;   // tamanho na tela; tempo parado no fim; duração do voo até a barra
  let g = null, alvo = null, fator = 1.6, t0 = 0, rodando = false, saida = 0, acabou = false, quadro = 0;
  const versao = 'rapida';   /* v1.88: sempre a versão rápida (pedido; a completa fica para os vídeos da LOGO ANIMADA.html) */
  const T = Logo.TEMPOS[versao], d = () => window.devicePixelRatio || 1;
  function tamanho() {
    const D = d(), W = innerWidth, H = innerHeight;
    [cg, cl].forEach(c => { c.width = Math.round(W * D); c.height = Math.round(H * D); });
    const x = cg.getContext('2d'); x.setTransform(D, 0, 0, D, 0, 0); Logo.grade(x, W, H, Object.assign({}, window.FUNDO_ABERTURA, g));
  }
  function passo(agora) {
    if (acabou) return;
    const x = cl.getContext('2d'), W = cl.width, H = cl.height, D = d();
    if (!saida) {
      const t = (agora - t0) / 1000;
      Logo.desenhar(x, Math.min(t, T.fim), W, H, { fundo: null, ocupa: OCUPA, tempos: T });
      if (t > 1.2 && versao === 'completa') pular.classList.add('on');
      if (t >= T.fim + PARADA) comecarSaida(agora);
    }
    if (saida) {   /* voo: o cartão encolhe e vai para o 1º botão da barra, sumindo no fim; o fundo some junto (CSS) */
      const u = Math.min(1, (agora - saida) / (VOO * 1000)), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      const k0 = Logo.escala(W, H, OCUPA), c0 = [W / 2, H / 2], r = alvo ? alvo() : null;
      const c1 = r ? [(r.left + r.width / 2) * D, (r.top + r.height / 2) * D] : c0, k1 = r ? Math.max(4, r.height * D * fator) / Logo.H_CARTAO : k0 * 0.2;
      Logo.desenhar(x, T.fim, W, H, { fundo: null, tempos: T, escala: k0 + (k1 - k0) * e, centro: [c0[0] + (c1[0] - c0[0]) * e, c0[1] + (c1[1] - c0[1]) * e], alfa: 1 - Math.max(0, (u - 0.55) / 0.45) });
      if (u >= 1) { fim(); return; }
    }
    quadro = requestAnimationFrame(passo);
  }
  function comecarSaida(agora) { if (saida) return; saida = agora || performance.now(); el.classList.add('sai'); }
  function fim() { acabou = true; cancelAnimationFrame(quadro); el.remove(); removeEventListener('resize', tamanho); }
  function fechar() {   /* pular: vai direto para o voo (com a logo completa) */
    if (acabou) return; if (!rodando) { fim(); return; }
    comecarSaida(performance.now());
  }
  function comecar(grade, opcoes) {
    if (grade) { g = grade; tamanho(); }
    if (opcoes && opcoes.alvo) alvo = opcoes.alvo;
    if (opcoes && opcoes.fator > 0) fator = opcoes.fator;
    if (rodando || acabou) return; rodando = true;
    Logo.pronto.then(() => { t0 = performance.now(); quadro = requestAnimationFrame(passo); });
  }
  tamanho(); addEventListener('resize', tamanho);
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); fechar(); });
  addEventListener('keydown', (e) => { if (!acabou && ['Escape', 'Enter', ' '].includes(e.key)) { e.preventDefault(); fechar(); } }, true);
  addEventListener('load', () => setTimeout(() => comecar(), 1500));   /* se o app não chamar (erro), começa assim mesmo */
  return { comecar, fechar, get versao() { return versao; } };
})();
window.Logo = Logo; window.Abertura = Abertura;
