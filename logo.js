/* logo.js — logo ProJete MOB em vetor: desenho, animação e ABERTURA do app (v1.85).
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
  const NOME = 'ProJete MOB', IP = 0, IJ = 3, CAP = 252.93,   /* CAP = altura das maiúsculas pela medida do navegador (Arial: 718,75/1000 × 351,9 px = tamanho da logo original) */
    CENTRO_X = 1771, BASE = 2565, P_ARIAL = 736, J_ARIAL = 1267;
  // tempos (s). v1.85: começo mais suave — o cartão surge devagar e a sombra "levanta" depois; o nome entra letra por letra
  const T = { cartao: [0.2, 1.5], sombra: [0.6, 1.95], nome: [1.35, 0.06, 0.8], azul: [2.95, 3.45], P: [3.65, 4.8], J: [5.0, 6.15], telhado: [6.35, 7.15], regua: [7.25, 8.05], volta: [8.25, 8.8] };
  const FIM = 8.8, DURACAO = 10.3;   // FIM = último movimento; DURACAO = tamanho do vídeo (com a logo parada no fim)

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
  const mistura = (A, B, u) => A.map((p, i) => [p[0] + (B[i][0] - p[0]) * u, p[1] + (B[i][1] - p[1]) * u]);
  function poli(ctx, pts) { ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); }
  function cartao(ctx) { ctx.beginPath(); ctx.moveTo(300, 0); ctx.lineTo(3467, 0); ctx.lineTo(3467, 2603); ctx.arc(3167, 2603, 300, 0, Math.PI / 2); ctx.lineTo(0, 2903); ctx.lineTo(0, 300); ctx.arc(300, 300, 300, Math.PI, Math.PI * 1.5); ctx.closePath(); }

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
  function grade(ctx, W, H, g) {
    g = Object.assign({ passo: 12, x0: 60, y0: H - 70 }, g || {});
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.lineWidth = 1; const p = g.passo;
    for (let k = Math.ceil(-g.x0 / p); g.x0 + k * p <= W; k++) { const x = g.x0 + k * p; ctx.strokeStyle = k % 5 === 0 ? '#d1d5db' : '#eceef1'; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let k = Math.ceil((g.y0 - H) / p); g.y0 - k * p >= 0; k++) { const y = g.y0 - k * p; ctx.strokeStyle = k % 5 === 0 ? '#d1d5db' : '#eceef1'; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.strokeStyle = '#9ca3af'; ctx.beginPath(); ctx.moveTo(g.x0, 0); ctx.lineTo(g.x0, H); ctx.moveTo(0, g.y0); ctx.lineTo(W, g.y0); ctx.stroke();
  }

  // ---------- um quadro da animação: tempo t (s) num retângulo W × H ----------
  // op.encaixar (padrão sim) = logo no centro ocupando op.ocupa (0,8) da tela; op.fundo = cor ('#fff') ou null (transparente); op.limpar
  function desenhar(ctx, t, W, H, op) {
    op = Object.assign({ encaixar: true, ocupa: 0.8, fundo: '#ffffff' }, op || {}); if (!NM) medir();
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (op.fundo) { ctx.fillStyle = op.fundo; ctx.fillRect(0, 0, W, H); } else if (op.limpar !== false) ctx.clearRect(0, 0, W, H);   /* limpar: false = desenha por cima do que já está (ex.: o quadriculado) */
    if (op.encaixar) { const k = Math.min(W * op.ocupa / W0, H * op.ocupa / H0); ctx.translate((W - W0 * k) / 2, (H - H0 * k) / 2); ctx.scale(k, k); }
    const k = ctx.getTransform().a;

    // 1) cartão: surge devagar (opacidade em curva suave e um leve crescimento); a sombra aparece depois, como se o cartão levantasse
    const uc = fase(t, T.cartao[0], T.cartao[1]); if (uc <= 0) { ctx.restore(); return; }
    const a = seno(uc), us = suave(fase(t, T.sombra[0], T.sombra[1])), esc = 0.965 + 0.035 * saida5(uc);
    ctx.translate(1733, 1451); ctx.scale(esc, esc); ctx.translate(-1733, -1451);
    if (us > 0) { ctx.save(); ctx.filter = 'blur(' + Math.max(0.5, (8 + 6 * us) * k).toFixed(2) + 'px)'; ctx.translate(50 * us, 60 * us); ctx.scale(1 + 0.0153 * us, 1 + 0.0186 * us); cartao(ctx); ctx.fillStyle = 'rgba(52,52,52,' + (0.215 * us * a).toFixed(4) + ')'; ctx.fill(); ctx.restore(); }
    ctx.globalAlpha = a; cartao(ctx); ctx.fillStyle = CARTAO; ctx.fill(); ctx.globalAlpha = 1;

    // 2) nome letra por letra (cada uma sobe um pouco e aparece); 3) o P e o J dão lugar às letras azuis; 8) voltam no fim
    const ua = suave(fase(t, T.azul[0], T.azul[1])), uv = suave(fase(t, T.volta[0], T.volta[1]));
    ctx.save(); ctx.font = NM.fonte; if ('letterSpacing' in ctx) ctx.letterSpacing = NM.esp; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = LOGO_FONTE.cor;
    for (let i = 0; i < NOME.length; i++) {
      if (NOME[i] === ' ') continue;
      const ini = T.nome[0] + i * T.nome[1], u = fase(t, ini, ini + T.nome[2]); if (u <= 0) continue;
      let al = seno(u) * a; if (i === IP || i === IJ) al *= Math.max(1 - ua, uv);
      if (al <= 0.002) continue;
      ctx.globalAlpha = al; ctx.fillText(NOME[i], NM.xs[i], BASE + 34 * (1 - saida(u)));
    }
    ctx.restore();

    // 6) telhado e linhas: da esquerda para a direita
    const ut = suave(fase(t, T.telhado[0], T.telhado[1]));
    if (ut > 0) {
      ctx.save(); ctx.beginPath(); ctx.rect(890, 380, (1611 - 890) * ut + 1, 760); ctx.clip();
      ctx.beginPath(); poli(ctx, TELHADO); ctx.fillStyle = CINZA; ctx.fill();
      LINHAS_Y.forEach(y => ctx.fillRect(2138 - y, y - 1, 1611 - (2138 - y), 2));
      ctx.restore();
    }
    // 7) régua de cima para baixo e linha do chão da esquerda para a direita (juntas)
    const ur = suave(fase(t, T.regua[0], T.regua[1]));
    if (ur > 0) {
      ctx.save(); ctx.beginPath(); ctx.rect(REGUA.x - 2, REGUA.y0, REGUA.longo + REGUA.w + 10, (REGUA.y1 - REGUA.y0) * ur); ctx.clip();
      ctx.fillStyle = CINZA; ctx.fillRect(REGUA.x, REGUA.y0, REGUA.w, REGUA.y1 - REGUA.y0);
      REGUA.tracos.forEach(([y, longo]) => ctx.fillRect(REGUA.x + REGUA.w, y, longo ? REGUA.longo : REGUA.curto, REGUA.h));
      ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.rect(CHAO.x0, CHAO.y - 2, (CHAO.x1 - CHAO.x0) * ur, CHAO.h + 4); ctx.clip();
      ctx.fillStyle = CINZA; ctx.fillRect(CHAO.x0, CHAO.y, CHAO.x1 - CHAO.x0, CHAO.h); ctx.restore();
    }
    // 3-5) letras azuis: aparecem no nome, crescem e vão para o lugar na casa (o J depois do P)
    const up = suave(fase(t, T.P[0], T.P[1])), uj = suave(fase(t, T.J[0], T.J[1]));
    if (ua > 0) {
      ctx.save(); ctx.fillStyle = AZUL; ctx.globalAlpha = up > 0 ? 1 : ua;
      ctx.beginPath(); poli(ctx, mistura(NM.jPeq, J_GRD, uj)); ctx.fill();
      ctx.beginPath(); poli(ctx, mistura(NM.pPeq.ext, P_GRD.ext, up)); poli(ctx, mistura(NM.pPeq.furo, P_GRD.furo, up)); ctx.fill('evenodd');
      ctx.restore();
    }
    ctx.restore();
  }
  return { desenhar, grade, pronto, DURACAO, FIM, T, W0, H0 };
})();

// ---------- ABERTURA DO APP (só onde existe <div id="abertura">): quadriculado da Planta + logo animada no centro ----------
// O index.html chama Abertura.comecar(gradeTela()) quando a Planta já está desenhada (o quadriculado fica alinhado com o do app).
// Toque, clique ou tecla pula. No fim a abertura some devagar e mostra o app.
const Abertura = (() => {
  const el = document.getElementById('abertura'); if (!el) return null;
  const cg = el.querySelector('.abGrade'), cl = el.querySelector('.abLogo'), pular = el.querySelector('.abPular');
  let g = null, t0 = 0, rodando = false, acabou = false, quadro = 0;
  const d = () => window.devicePixelRatio || 1;
  function tamanho() {
    const D = d(), W = innerWidth, H = innerHeight;
    [cg, cl].forEach(c => { c.width = Math.round(W * D); c.height = Math.round(H * D); });
    const x = cg.getContext('2d'); x.setTransform(D, 0, 0, D, 0, 0); Logo.grade(x, W, H, g);
  }
  function passo(agora) {
    if (acabou) return; const t = (agora - t0) / 1000, D = d();
    const x = cl.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0);
    Logo.desenhar(x, Math.min(t, Logo.FIM), cl.width, cl.height, { fundo: null, ocupa: 0.42 });   /* v1.86: 30% menor (era 0.6) */
    if (t > 1.2) pular.classList.add('on');
    if (t >= Logo.FIM + 0.9) fechar(); else quadro = requestAnimationFrame(passo);
  }
  function fechar() {
    if (acabou) return; acabou = true; cancelAnimationFrame(quadro); el.classList.add('sai');
    setTimeout(() => { el.remove(); removeEventListener('resize', tamanho); }, 700);
  }
  function comecar(grade) {
    if (grade) { g = grade; tamanho(); }
    if (rodando || acabou) return; rodando = true;
    Logo.pronto.then(() => { t0 = performance.now(); quadro = requestAnimationFrame(passo); });
  }
  tamanho(); addEventListener('resize', tamanho);
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); fechar(); });
  addEventListener('keydown', (e) => { if (!acabou && ['Escape', 'Enter', ' '].includes(e.key)) { e.preventDefault(); fechar(); } }, true);
  addEventListener('load', () => setTimeout(() => comecar(), 1500));   /* se o app não chamar (erro), começa assim mesmo */
  return { comecar, fechar };
})();
window.Logo = Logo; window.Abertura = Abertura;
