// v1.98: CONSTRUTOR DE MÓDULO (pedido do usuário: "igual ao plugin do SolidWorks"; regra de paralelo: a criação de módulo do suplemento e a do tablet andam juntas).
// Porta para o tablet a Criação de módulo do suplemento (CriacaoModulo.cs: ParamModulo, GeradorModulo.PecasLista/PecasMisto/CaixaNova e a CriacaoModuloForm),
// SEM as seções "Chapas e folgas (mm)" e "Arquivos" (pedido do usuário: espessuras e folgas ficam no padrão do suplemento; nome automático MODULO_nn).
// Os parâmetros são gravados no MESMO formato dos favoritos do suplemento (ParamModulo.SerializarFavorito: "N=..;TAMPO=..;...;L=..;A=..;P=..")
// para o SolidWorks poder montar o módulo de verdade a partir do projeto do tablet.
// Coordenadas do módulo = as do suplemento: X da esquerda para a direita, Y do chão para cima, Z de trás (0) para a frente (P), em mm.
(function () {
  'use strict';
  const MS = 7, MAXDIV = MS - 1, PORTA_MAX = 600, SEC_MIN = 100, VAO_MIN = 100, CORR_MIN = 250, ALT_CAVA_PE = 1000;
  const TIPOS = [['GAVETAS', 'Gaveteiro'], ['PORTAS', 'Armário com portas'], ['MISTO', 'Módulo inferior (caixa + vãos)'], ['SUP', 'Módulo superior (caixa + vãos)'], ['VERT', 'Armário vertical (caixa + vãos)']];
  const CAIXARIAS = [['CANAL', 'Fundo 6 mm no rasgo'], ['SOB6', 'Fundo 6 mm de fora a fora'], ['ENC6', 'Fundo 6 mm de dentro a dentro (rebaixo)'], ['ENC15', 'Fundo 15 mm de dentro a dentro (rebaixo)'], ['SOB15', 'Fundo 15 mm de fora a fora']];
  const CONTEUDOS = [['VAZIO', 'Vazio'], ['GAVETAS', 'Gavetas'], ['PORTAS', 'Portas'], ['BASCULANTE', 'Porta basculante']];
  const r2 = (v) => Math.round(v * 100) / 100, num = (v) => String(Math.round(v * 100) / 100);

  // ================================================================ parâmetros (ParamModulo)
  function novo() {   // módulo novo como no suplemento (MacrosJP.cs: MISTO, sem montante, fundo no rasgo, sem tampo, montante inteiro)
    const p = { Nome: 'MODULO_01', L: 1200, A: 700, P: 500, E: 15, ET: 15, EF: 6, EFG: 6, G: 2.5, FC: 12.7, R: 3, RL: 6.5, RP: 8, RPF: 10, LC: 200, CavaPos: 'COMPLETO', Puxador: 'CAVA45',
      Caixaria: 'CANAL', N: 4, Tampo: false, Externa: true, Tipo: 'MISTO', NPrat: 2, RPrat: 20, Dobradica: 'ALTERNADAS', Lados: '', Superior: false, Vertical: false, ALim: 1200,
      MontInteiro: true, NM: 0, VW: null, VaosProprios: false, VT: null, VN: null, VP: null, VLados: '', SH: null, SHP: null, VH: null, H: null, AlturasProprias: false, Corredica: 0 };
    ajustar(p); return p;
  }
  const misto = (p) => p.Tipo === 'MISTO', topoBase = (p) => misto(p) && (p.Superior || p.Vertical);
  const codTipo = (p) => p.Tipo === 'MISTO' ? (p.Superior ? 'SUP' : p.Vertical ? 'VERT' : 'MISTO') : p.Tipo;
  const NV = (p) => p.NM + 1, sec = (b, s) => MS * b + s;
  const ETopo = (p) => p.Tampo ? p.ET : p.E, topoInterno = (p) => p.Tampo ? p.A - p.ET : p.A - p.E, livreAltura = (p) => topoInterno(p) - p.E, livreVaos = (p) => p.L - 2 * p.E - p.NM * p.E;
  const fundoSob = (p) => p.Caixaria === 'SOB6' || p.Caixaria === 'SOB15', fundoSobTampo = (p) => fundoSob(p) && p.Tampo && !topoBase(p), travTrasDeitada = (p) => p.Caixaria === 'SOB6' || p.Caixaria === 'ENC6';
  const zFundoFrente = (p) => p.Caixaria === 'CANAL' ? p.E + 0.5 + p.EF : p.EF, frenteFundoZ = (p) => p.Externa ? p.P : p.P - p.R - p.E;
  const profMinima = (c) => /15$/.test(c || '') ? 250 : 140;
  function aplicarCaixaria(p) { if (!CAIXARIAS.some(c => c[0] === p.Caixaria)) p.Caixaria = 'CANAL'; if (p.Caixaria !== 'CANAL') p.EF = /15$/.test(p.Caixaria) ? 15 : 6; else if (p.EF >= 10) p.EF = 6; }
  const nDiv = (p, b) => p.SH && p.SH[b] ? Math.max(0, p.SH[b].length - 1) : 0, secoes = (p, b) => nDiv(p, b) + 1;
  const divY = (p, b, j) => { let y = p.E; for (let i = 0; i <= j; i++) y += p.SH[b][i]; return y + p.E * j; };
  const xMont = (p, k) => { let x = p.E; for (let j = 0; j <= k; j++) x += p.VW[j]; return x + p.E * k; };
  const faceEsq = (p, b) => b === 0 ? p.E : xMont(p, b - 1) + p.E, faceDir = (p, b) => b === NV(p) - 1 ? p.L - p.E : xMont(p, b);
  const frenteEsq = (p, b) => p.Externa ? (b === 0 ? p.G : xMont(p, b - 1) + p.E / 2 + p.G / 2) : faceEsq(p, b) + p.G;
  const frenteDir = (p, b) => p.Externa ? (b === NV(p) - 1 ? p.L - p.G : xMont(p, b) + p.E / 2 - p.G / 2) : faceDir(p, b) - p.G;
  const frenteY0 = (p, b, s) => { if (s === 0) return p.Externa ? p.G : p.E + p.G; const d = divY(p, b, s - 1); return p.Externa ? d + p.E / 2 + p.G / 2 : d + p.E + p.G; };
  const frenteY1 = (p, b, s) => { if (s < secoes(p, b) - 1) { const d = divY(p, b, s); return p.Externa ? d + p.E / 2 - p.G / 2 : d - p.G; } return p.Externa ? p.A - p.G : topoInterno(p) - p.G; };
  const intY0 = (p, b, s) => s === 0 ? p.E : divY(p, b, s - 1) + p.E, intY1 = (p, b, s) => s < secoes(p, b) - 1 ? divY(p, b, s) : topoInterno(p);
  const livreGaveta = (p) => frenteFundoZ(p) - zFundoFrente(p) - 10, cabeGaveta = (p) => !p.Superior && livreGaveta(p) >= CORR_MIN - 0.01;
  function corredicaPadrao(p) { const livre = frenteFundoZ(p) - zFundoFrente(p) - 10; let c = 250; for (let v = 250; v <= 550; v += 50) if (v <= livre) c = v; return c; }
  function igualarSecoes(p, b) { const n = secoes(p, b), livre = livreAltura(p) - p.E * (n - 1), h = Array(n).fill(r2(livre / n)); h[n - 1] = r2(livre - h.slice(0, n - 1).reduce((a, x) => a + x, 0)); p.SH[b] = h; p.SHP[b] = false; }
  function igualarVaos(p) { const n = NV(p), l = livreVaos(p); p.VW = Array(n).fill(r2(l / n)); p.VW[n - 1] = r2(l - p.VW.slice(0, n - 1).reduce((a, x) => a + x, 0)); p.VaosProprios = false; }
  const redim = (a, n, def) => { const r = []; for (let i = 0; i < n; i++) r.push(a && i < a.length && a[i] !== undefined ? a[i] : def); return r; };
  // ajusta tudo depois de qualquer mudança (AjustarVaos do misto; alturas das gavetas e lados das portas dos outros tipos)
  function ajustar(p) {
    aplicarCaixaria(p);
    if (p.Tipo !== 'MISTO') { p.Superior = p.Vertical = false; }
    if (topoBase(p)) p.Tampo = false;
    if (p.Tipo === 'GAVETAS') { p.N = Math.max(1, Math.min(8, p.N | 0)); ajustarAlturas(p); return; }
    if (p.Tipo === 'PORTAS') { p.N = Math.max(1, Math.min(6, p.N | 0)); p.NPrat = Math.max(0, Math.min(10, p.NPrat | 0)); ajustarLados(p); return; }
    p.NM = Math.max(0, Math.min(8, p.NM | 0)); const n = NV(p), ns = MS * n;
    p.VT = redim(p.VT, ns, 'VAZIO'); p.VN = redim(p.VN, ns, 1); p.VP = redim(p.VP, ns, 0); p.VH = redim(p.VH, ns, null); p.SH = redim(p.SH, n, null); p.SHP = redim(p.SHP, n, false);
    const l = (p.VLados || '').split(''); p.VLados = Array.from({ length: ns }, (_, i) => l[i] === 'D' ? 'D' : 'E').join('');
    for (let k = 0; k < ns; k++) {
      if (['GAVETAS', 'PORTAS', 'BASCULANTE'].indexOf(p.VT[k]) < 0) p.VT[k] = 'VAZIO'; if (p.Superior && p.VT[k] === 'GAVETAS') p.VT[k] = 'VAZIO';
      p.VN[k] = Math.max(1, Math.min(p.VT[k] === 'PORTAS' ? 2 : p.VT[k] === 'BASCULANTE' ? 1 : 8, p.VN[k] | 0)); p.VP[k] = Math.max(0, Math.min(10, p.VP[k] | 0)); if (p.VT[k] === 'GAVETAS') p.VP[k] = 0;
    }
    for (let b = 0; b < n; b++) {
      if (!p.SH[b] || p.SH[b].length < 1) p.SH[b] = [0]; if (p.SH[b].length > MS) p.SH[b] = p.SH[b].slice(0, MS);
      const m = p.SH[b].length, livre = livreAltura(p) - p.E * (m - 1);
      if (!p.SHP[b] || m === 1) igualarSecoes(p, b); else { p.SH[b][m - 1] = r2(livre - p.SH[b].slice(0, m - 1).reduce((a, x) => a + x, 0)); if (p.SH[b].some(x => x < SEC_MIN)) igualarSecoes(p, b); }
    }
    for (let b = 0; b < n; b++) for (let s = 0; s < MS; s++) {
      const k = sec(b, s), h = p.VH[k]; if (p.VT[k] !== 'GAVETAS' || !h || h.length !== p.VN[k] || s >= secoes(p, b)) { p.VH[k] = null; continue; }
      const tot = frenteY1(p, b, s) - frenteY0(p, b, s) - p.G * (p.VN[k] - 1); h[h.length - 1] = r2(tot - h.slice(0, -1).reduce((a, x) => a + x, 0)); if (h.some(x => x < 80)) p.VH[k] = null;
    }
    if (!p.VW || p.VW.length !== n || !p.VaosProprios) igualarVaos(p); else { p.VW[n - 1] = r2(livreVaos(p) - p.VW.slice(0, n - 1).reduce((a, x) => a + x, 0)); if (p.VW.some(w => w < VAO_MIN)) igualarVaos(p); }
    if (!cabeGaveta(p)) for (let k = 0; k < ns; k++) if (p.VT[k] === 'GAVETAS') { p.VT[k] = 'PORTAS'; p.VN[k] = 1; p.VP[k] = 0; p.VH[k] = null; }   // 2.204: sem 250 mm livres a gaveta vira porta
    for (let b = 0; b < n; b++) for (let s = 0; s < MS; s++) { const k = sec(b, s); if (p.VT[k] === 'PORTAS' && p.VN[k] === 1 && frenteDir(p, b) - frenteEsq(p, b) > PORTA_MAX + 0.01) p.VN[k] = 2; }   // 2.116: porta até 600 mm
  }
  function larguraVao(p, b, w) {   // o último vão (ou, sendo ele, o penúltimo) absorve a diferença
    if (NV(p) < 2) return; ajustar(p); const o = b === NV(p) - 1 ? b - 1 : NV(p) - 1, resto = livreVaos(p) - p.VW.reduce((a, x, i) => i !== b && i !== o ? a + x : a, 0);
    w = Math.max(VAO_MIN, Math.min(resto - VAO_MIN, r2(w))); p.VW[b] = w; p.VW[o] = r2(resto - w); p.VaosProprios = true;
  }
  function divisorias(p, b, nd) { ajustar(p); nd = Math.max(0, Math.min(MAXDIV, nd | 0)); if (nd === nDiv(p, b)) return; p.SH[b] = Array(nd + 1).fill(0); igualarSecoes(p, b); ajustar(p); }
  function alturaSecao(p, b, s, h) {
    ajustar(p); const n = secoes(p, b); if (n < 2) return; const o = s === n - 1 ? s - 1 : s + 1, par = p.SH[b][s] + p.SH[b][o];
    h = Math.max(SEC_MIN, Math.min(par - SEC_MIN, r2(h))); p.SH[b][s] = h; p.SH[b][o] = r2(par - h); p.SHP[b] = true; ajustar(p);
  }
  function alturasGavetas(p, b, s) {
    const k = sec(b, s), n = p.VN[k], tot = frenteY1(p, b, s) - frenteY0(p, b, s) - p.G * (n - 1);
    if (p.VH && p.VH[k] && p.VH[k].length === n) { const h = p.VH[k].slice(); h[n - 1] = r2(tot - h.slice(0, -1).reduce((a, x) => a + x, 0)); return h; }
    const r = Array(n).fill(r2(tot / n)); r[n - 1] = r2(tot - r.slice(0, -1).reduce((a, x) => a + x, 0)); return r;
  }
  function alturasPrat(livre, np) { const e = Array(np + 1).fill(r2(livre / (np + 1))); e[np] = r2(livre - e.slice(0, np).reduce((a, x) => a + x, 0)); return e; }
  const portasNaSecao = (p, k) => p.VT[k] === 'PORTAS' ? Math.max(1, Math.min(2, p.VN[k])) : 0;
  const dobDirSecao = (p, k, j) => portasNaSecao(p, k) === 2 ? j === 1 : p.VLados[k] === 'D';
  const cavaBaixoSec = (p, b, s) => misto(p) && (p.Superior || (p.Vertical && (frenteY0(p, b, s) + frenteY1(p, b, s)) / 2 >= p.ALim));
  const cavaEmPe = (p, b, s) => misto(p) && p.Puxador === 'CAVA45' && p.VT[sec(b, s)] === 'PORTAS' && frenteY1(p, b, s) - frenteY0(p, b, s) >= ALT_CAVA_PE - 0.01;
  // gaveteiro (TIPO=GAVETAS): alturas das frentes
  const alturaUtil = (p) => p.Externa ? p.A - (p.N + 1) * p.G : p.A - p.E - ETopo(p) - (p.N + 1) * p.G;
  function igualarGav(p) { const n = p.N; p.H = Array(n).fill(r2(alturaUtil(p) / n)); p.H[n - 1] = r2(alturaUtil(p) - p.H.slice(0, -1).reduce((a, x) => a + x, 0)); p.AlturasProprias = false; }
  function ajustarAlturas(p) { if (!p.H || p.H.length !== p.N || !p.AlturasProprias) { igualarGav(p); return; } p.H[p.N - 1] = r2(alturaUtil(p) - p.H.slice(0, -1).reduce((a, x) => a + x, 0)); if (p.H[p.N - 1] < 60) igualarGav(p); }
  // armário com portas (TIPO=PORTAS): lado da dobradiça por porta e montantes onde há dobradiça na divisão
  function ladosEfetivos(p) {
    if (p.Dobradica === 'PERSONALIZADA' && p.Lados && p.Lados.length === p.N && /^[ED]+$/.test(p.Lados)) return p.Lados;
    let s = ''; for (let i = 0; i < p.N; i++) s += p.Dobradica === 'ESQUERDA' ? 'E' : p.Dobradica === 'DIREITA' ? 'D' : i % 2 === 0 ? 'E' : 'D'; return s;
  }
  function ajustarLados(p) { if (p.Dobradica !== 'PERSONALIZADA') { p.Lados = ladosEfetivos(p); return; } let l = (p.Lados || '').replace(/[^ED]/g, ''); if (l.length > p.N) l = l.slice(0, p.N); while (l.length < p.N) l += l.length % 2 === 0 ? 'E' : 'D'; p.Lados = l; }
  const montantePorta = (p, k) => { const l = ladosEfetivos(p); return k >= 0 && k < p.N - 1 && (l[k] === 'D' || l[k + 1] === 'E'); };
  const nMontantesPortas = (p) => { let n = 0; for (let k = 0; k < p.N - 1; k++) if (montantePorta(p, k)) n++; return n; };
  const larguraPorta = (p) => p.Externa ? (p.L - p.G * (p.N + 1)) / p.N : (p.L - p.E * 2 - (p.E + p.G) * nMontantesPortas(p) - p.G * (p.N + 1)) / p.N;
  const alturaPorta = (p) => p.Externa ? p.A - p.G * 2 : p.A - p.E - ETopo(p) - p.G * 2;

  // ================================================================ formato do suplemento (ParamModulo.SerializarFavorito / Ler)
  const encSec = (t, n, pr) => (t === 'GAVETAS' ? 'G' : t === 'PORTAS' ? 'P' : t === 'BASCULANTE' ? 'B' : 'V') + n + ':' + pr;
  function serializar(p) {
    ajustar(p);
    let s = 'N=' + p.N + ';TAMPO=' + (p.Tampo ? 1 : 0) + ';EXT=' + (p.Externa ? 1 : 0) + ';E=' + num(p.E) + ';EF=' + num(p.EF) + ';EFG=' + num(p.EFG) + ';G=' + num(p.G) + ';FC=' + num(p.FC) + ';R=' + num(p.R) + ';C=' + num(p.Corredica)
      + ';NOME=' + p.Nome + ';PUX=' + p.Puxador + ';RL=' + num(p.RL) + ';RP=' + num(p.RP) + ';ET=' + num(p.ET) + ';CPOS=' + p.CavaPos + ';LC=' + num(p.LC) + ';TIPO=' + p.Tipo + ';NPRAT=' + p.NPrat
      + ';DOB=' + p.Dobradica + ';RPRAT=' + num(p.RPrat) + ';LADOS=' + (p.Tipo === 'PORTAS' ? ladosEfetivos(p) : '') + (p.MontInteiro ? ';MONT=1' : '') + ';DOBR=12;CVP=1' + (p.Caixaria !== 'CANAL' ? ';CX=' + p.Caixaria : '')
      + (p.RPF > 0 ? ';RPF=' + num(p.RPF) : '') + (fundoSobTampo(p) ? ';FST=1' : '');
    if (misto(p)) {
      const n = NV(p), vaos = Array.from({ length: n }, (_, b) => Array.from({ length: secoes(p, b) }, (_, t) => { const k = sec(b, t); return encSec(p.VT[k], p.VN[k], p.VP[k]); }).join('^')).join('/');
      s += ';NM=' + p.NM + ';VAOS=' + vaos + ';VW=' + p.VW.map(num).join('/') + ';VWP=' + (p.VaosProprios ? 1 : 0) + ';VL=' + p.VLados + ';SECV=' + MS + ';SH=' + p.SH.map(h => h.map(num).join('/')).join('|')
        + ';SHP=' + p.SHP.map(x => x ? '1' : '0').join('/') + ';VH=' + p.VH.map(h => h ? h.map(num).join('/') : '').join('|') + (p.Superior ? ';SUP=1' : '') + (p.Vertical ? ';VERT=1;ALIM=' + num(p.ALim) + ';CVV=1' : '');
    }
    return s + ';L=' + num(p.L) + ';A=' + num(p.A) + ';P=' + num(p.P);
  }
  function ler(txt) {
    if (!txt) return null; let vaos = null, sh = null, shp = null;
    // os mesmos padrões do ParamModulo.Ler do suplemento (o que não vier no texto fica assim): Externa=false, E=15,5, ET=0 (= E), RPF=-1 (usa RP), montante sob a travessa, 1 montante
    const p = Object.assign(novo(), { Nome: 'GAVETEIRO', Tipo: 'GAVETAS', Tampo: true, Externa: false, E: 15.5, ET: 0, RPF: -1, MontInteiro: false, NM: 1, Caixaria: 'CANAL', VW: null, VT: null, VN: null, VP: null, VH: null, SH: null, SHP: null, VLados: '', H: null });
    txt.split(';').forEach(kv => {
      const i = kv.indexOf('='); if (i < 0) return; const k = kv.slice(0, i), v = kv.slice(i + 1), d = parseFloat(v) || 0;
      switch (k) {
        case 'N': p.N = d | 0; break; case 'TAMPO': p.Tampo = d === 1; break; case 'EXT': p.Externa = d === 1; break; case 'E': p.E = d; break; case 'EF': p.EF = d; break; case 'EFG': p.EFG = d; break;
        case 'G': p.G = d; break; case 'FC': p.FC = d; break; case 'R': p.R = d; break; case 'C': p.Corredica = d; break; case 'NOME': p.Nome = v; break; case 'PUX': p.Puxador = v; break; case 'RL': p.RL = d; break;
        case 'RP': p.RP = d; break; case 'ET': p.ET = d; break; case 'CPOS': p.CavaPos = v; break; case 'LC': p.LC = d; break; case 'TIPO': p.Tipo = v; break; case 'NPRAT': p.NPrat = d | 0; break; case 'DOB': p.Dobradica = v; break;
        case 'RPRAT': p.RPrat = d; break; case 'LADOS': p.Lados = v; break; case 'MONT': p.MontInteiro = d === 1; break; case 'CX': p.Caixaria = v; break; case 'RPF': p.RPF = d; break; case 'L': p.L = d; break; case 'A': p.A = d; break; case 'P': p.P = d; break;
        case 'SUP': p.Superior = d === 1; break; case 'VERT': p.Vertical = d === 1; break; case 'ALIM': p.ALim = d; break; case 'NM': p.NM = d | 0; break; case 'VWP': p.VaosProprios = d === 1; break; case 'VL': p.VLados = v; break;
        case 'VW': p.VW = v.split('/').map(Number); break; case 'VAOS': vaos = v; break; case 'SH': sh = v; break; case 'SHP': shp = v; break;
        case 'VH': p.VH = v.split('|').map(x => x ? x.split('/').map(Number) : null); break;
      }
    });
    if (p.ET <= 0) p.ET = p.E;
    if (misto(p) && vaos) {
      const it = vaos.split('/'), n = it.length; p.VT = Array(n * MS).fill('VAZIO'); p.VN = Array(n * MS).fill(1); p.VP = Array(n * MS).fill(0);
      const sp = (sh || '').split('|'), pp = (shp || '').split('/'); p.SH = []; p.SHP = [];
      it.forEach((x, b) => {
        const ps = x.split('^'); ps.forEach((q, t) => { const k = sec(b, t), c = q.indexOf(':'); p.VT[k] = q[0] === 'G' ? 'GAVETAS' : q[0] === 'P' ? 'PORTAS' : q[0] === 'B' ? 'BASCULANTE' : 'VAZIO'; p.VN[k] = Math.max(1, parseInt(q.slice(1, c > 1 ? c : undefined), 10) || 1); p.VP[k] = parseInt(c > 0 ? q.slice(c + 1) : '0', 10) || 0; });
        const h = sp[b] ? sp[b].split('/').map(Number) : []; p.SH[b] = h.length === ps.length ? h : Array(ps.length).fill(0); p.SHP[b] = h.length === ps.length && pp[b] === '1';
      });
    }
    ajustar(p); return p;
  }

  // ================================================================ peças (GeradorModulo.PecasLista / CaixaNova / PecasMisto), só os valores (sem as equações do SolidWorks)
  // peça = { n: nome sem o prefixo, x, y, z (canto de trás, embaixo, à esquerda), w (X), h (Y), t (Z), k: tipo (caixa/frente/fundo/prat/gaveta/cava), dob: lado da dobradiça das portas }
  function pecas(p, op) {   // op.semCava = frente inteira (para conferir com o gerador do suplemento)
    ajustar(p); op = op || {};
    const r = [], E = p.E, L = p.L, A = p.A, P = p.P, EF = p.EF, G = p.G, canal = p.Caixaria === 'CANAL', RF = canal ? E + 0.5 : 0, ET = p.Tampo ? p.ET : E, altLat = p.Tampo ? A - ET : A;
    const zF = p.Externa ? P : P - p.R - E, zTF = p.Externa ? P : zF - 1, tb = topoBase(p), C = p.Corredica > 0 ? p.Corredica : corredicaPadrao(p);
    const add = (n, x, y, w, h, z, t, k, extra) => { if (w > 0.1 && h > 0.1 && t > 0.1) r.push(Object.assign({ n, x, y, w, h, z, t, k: k || 'caixa' }, extra || {})); };
    // ---- caixa
    if (canal) {
      const RPm = p.RPF > 0 ? p.RPF : p.RP;
      add('LATERAL_ESQUERDA', 0, 0, E, altLat, 0, P); add('LATERAL_DIREITA', L - E, 0, E, altLat, 0, P); add('BASE', E, 0, L - 2 * E, E, 0, P);
      if (tb) { add('BASE_SUPERIOR', E, A - E, L - 2 * E, E, 0, P); add('TRAVESSA_TRASEIRA', E, A - E - 100, L - 2 * E, 100, 0, E); if (p.Vertical) add('TRAVESSA_TRASEIRA_MEIO', E, A / 2 - 50, L - 2 * E, 100, 0, E); }
      else if (p.Tampo) { add('TAMPO', 0, A - ET, L, ET, 0, P); add('TRAVESSA_FRONTAL', E, A - ET - E, L - 2 * E, E, zTF - 100, 100); add('TRAVESSA_TRASEIRA', E, A - ET - 100, L - 2 * E, 100, 0, E); }
      else { add('TRAVESSA_FRONTAL', E, A - E, L - 2 * E, E, zTF - 100, 100); add('TRAVESSA_TRASEIRA', E, A - 100, L - 2 * E, 100, 0, E); }
      const topoFundo = tb ? A - E + RPm - 0.5 : altLat; add('FUNDO', E - RPm + 0.5, E - RPm + 0.5, L - 2 * E + RPm * 2 - 1, topoFundo - (E - RPm + 0.5), RF, EF, 'fundo');
    } else {
      const sob = fundoSob(p), z0 = sob ? EF : 0, prof = P - z0, topoFundo = tb ? A - E : altLat;
      add('LATERAL_ESQUERDA', 0, 0, E, altLat, sob ? z0 : 0, sob ? prof : P); add('LATERAL_DIREITA', L - E, 0, E, altLat, sob ? z0 : 0, sob ? prof : P); add('BASE', E, 0, L - 2 * E, E, sob ? z0 : 0, sob ? prof : P);
      if (tb) add('BASE_SUPERIOR', E, A - E, L - 2 * E, E, z0, prof);
      else { const yTopo = p.Tampo ? A - ET : A; if (p.Tampo) add('TAMPO', 0, A - ET, L, ET, fundoSobTampo(p) ? 0 : z0, fundoSobTampo(p) ? P : prof); add('TRAVESSA_FRONTAL', E, yTopo - E, L - 2 * E, E, zTF - 100, 100); if (travTrasDeitada(p)) add('TRAVESSA_TRASEIRA', E, yTopo - E, L - 2 * E, E, EF, 100); }
      if (sob) add('FUNDO', 0, 0, L, fundoSobTampo(p) ? A - ET : A, 0, EF, 'fundo');
      else { const y0 = E - 6 + 0.5; add('FUNDO', E - 6 + 0.5, y0, L - 2 * E + 12 - 1, topoFundo - y0, 0, EF, 'fundo'); }
    }
    const zm = RF + EF;
    const montante = (n, x) => p.MontInteiro && !tb ? add(n, x, E, E, altLat - E, zm, P - zm) : add(n, x, E, E, altLat - 2 * E, zm, P - zm);
    // cava 45° na própria frente: faixa rebaixada (desenho e 3D), no alto da frente, embaixo (superior/basculante que abre para cima) ou em pé do lado que abre
    const frente = (n, x, y, w, h, z, extra, baixo, emPe, dobDir) => {
      if (p.Puxador !== 'CAVA45' || op.semCava) { add(n, x, y, w, h, z, E, 'frente', extra); return; }
      const K = 22;
      if (emPe) {   // porta alta: cava em pé na borda do lado que abre (oposto à dobradiça)
        const lc = Math.min(p.LC, h), caso = p.CavaPos === 'COMPLETO' ? 'C' : (p.ALim - lc / 2 <= y ? 'B' : p.ALim + lc / 2 >= y + h ? 'T' : 'M');
        const ky = caso === 'C' ? y : caso === 'B' ? y : caso === 'T' ? y + h - lc : p.ALim - lc / 2, kh = caso === 'C' ? h : lc, kx = dobDir ? x : x + w - K;
        add(n, dobDir ? x + K : x, y, w - K, h, z, E, 'frente', extra); if (ky > y + 0.1) add(n + '_A', kx, y, K, ky - y, z, E, 'frente'); if (ky + kh < y + h - 0.1) add(n + '_B', kx, ky + kh, K, y + h - ky - kh, z, E, 'frente');
        add(n + '_CAVA', kx, ky, K, kh, z, 5, 'cava'); return;
      }
      let kx = x, kw = w; if (p.CavaPos === 'ESQUERDA') kw = Math.min(p.LC, w); else if (p.CavaPos === 'DIREITA') { kw = Math.min(p.LC, w); kx = x + w - kw; } else if (p.CavaPos === 'CENTRAL') { kw = Math.min(p.LC, w); kx = x + (w - kw) / 2; }
      const yk = baixo ? y : y + h - K;
      add(n, x, baixo ? y + K : y, w, h - K, z, E, 'frente', extra);
      if (kx > x + 0.1) add(n + '_A', x, yk, kx - x, K, z, E, 'frente'); if (kx + kw < x + w - 0.1) add(n + '_B', kx + kw, yk, x + w - kx - kw, K, z, E, 'frente');
      add(n + '_CAVA', kx, yk, kw, K, z, 5, 'cava');
    };
    const gaveta = (pre, fe, larg, yb, hb) => {   // caixa da gaveta (laterais, frontal, traseira, fundo), sem as corrediças
      const xb = fe + p.FC, wb = larg - p.FC * 2, z0 = zF - C, yr = yb + 10;
      add(pre + '_LATERAL_ESQUERDA', xb, yb, E, hb, z0, C, 'gaveta'); add(pre + '_LATERAL_DIREITA', xb + wb - E, yb, E, hb, z0, C, 'gaveta');
      add(pre + '_FRONTAL', xb + E, yb, wb - 2 * E, hb, zF - E, E, 'gaveta'); add(pre + '_TRASEIRA', xb + E, yb, wb - 2 * E, hb, z0, E, 'gaveta');
      add(pre + '_FUNDO', xb + E - p.RP + 0.5, yr + 0.25, wb - 2 * E + p.RP * 2 - 1, p.EFG, z0 + E - p.RP + 0.5, C - 2 * E + p.RP * 2 - 1, 'gaveta');
    };
    if (misto(p)) {
      const zFr = p.Externa ? P : zF;
      for (let k = 0; k < p.NM; k++) montante('MONTANTE_' + (k + 1), xMont(p, k));
      for (let b = 0; b < NV(p); b++) {
        const xl = frenteEsq(p, b), wFr = frenteDir(p, b) - xl, fe = faceEsq(p, b), larg = faceDir(p, b) - fe;
        for (let j = 0; j < nDiv(p, b); j++) add('DIVISORIA_V' + (b + 1) + (nDiv(p, b) > 1 ? '_' + (j + 1) : ''), fe, divY(p, b, j), larg, E, zm, P - zm);
        for (let s = 0; s < secoes(p, b); s++) {
          const k = sec(b, s), vb = '_V' + (b + 1) + (nDiv(p, b) > 0 ? String.fromCharCode(66 + s) : ''), y0 = frenteY0(p, b, s), y1 = frenteY1(p, b, s), i0 = intY0(p, b, s), i1 = intY1(p, b, s), baixo = cavaBaixoSec(p, b, s);
          if (p.VT[k] === 'GAVETAS') {
            const hv = alturasGavetas(p, b, s); let yf = y0;
            for (let i = 0; i < p.VN[k]; i++) {
              if (i > 0) yf += hv[i - 1] + G;
              frente('FRENTE_GAVETA' + vb + '_' + (i + 1), xl, yf, wFr, hv[i], zFr, { sec: k }, baixo);
              let yb = p.Externa && i === 0 ? i0 + 12 : yf + 12, hb = hv[i] - 50; if (p.Externa && i === 0) hb = yf + hv[i] - yb - 38;
              gaveta('GAVETA' + vb + '_' + (i + 1), fe, larg, yb, hb);
            }
            continue;
          }
          if (p.VT[k] === 'PORTAS') {
            const nd = portasNaSecao(p, k), wd = nd === 1 ? wFr : (wFr - G) / 2;
            for (let j = 0; j < nd; j++) { const xi = j === 0 ? xl : xl + wd + G, dd = dobDirSecao(p, k, j); frente('PORTA' + vb + (nd > 1 ? '_' + (j + 1) : ''), xi, y0, wd, y1 - y0, zFr, { sec: k, porta: true, dob: dd ? 'D' : 'E' }, baixo, cavaEmPe(p, b, s), dd); }
          }
          if (p.VT[k] === 'BASCULANTE') frente('PORTA_BASCULANTE' + vb, xl, y0, wFr, y1 - y0, zFr, { sec: k, porta: true, basc: baixo ? 'C' : 'B' }, baixo);
          const np = p.VP[k];
          if (np > 0 && p.VT[k] !== 'GAVETAS') {
            const zp = RF + EF + 0.5, zFim = p.VT[k] === 'PORTAS' || p.VT[k] === 'BASCULANTE' ? zFr : P, hv = alturasPrat(i1 - i0 - np * E, np);
            for (let i = 0; i < np; i++) { let y = i0; for (let j = 0; j <= i; j++) y += hv[j]; y += E * i; add('PRATELEIRA' + vb + '_' + (i + 1), fe + 0.5, y, larg - 1, E, zp, zFim - p.RPrat - zp, 'prat'); }
          }
        }
      }
      return r;
    }
    if (p.Tipo === 'PORTAS') {
      const zFr = p.Externa ? P : zF, wd = larguraPorta(p), hd = alturaPorta(p), x0p = p.Externa ? G : E + G, y0p = p.Externa ? G : E + G, l = ladosEfetivos(p), xs = [x0p], bordas = [];
      for (let i = 1; i < p.N; i++) xs[i] = !p.Externa && montantePorta(p, i - 1) ? xs[i - 1] + wd + G + E + G : xs[i - 1] + wd + G;
      let esq = E, nm = 0;
      for (let k = 0; k < p.N - 1; k++) { if (!montantePorta(p, k)) continue; const xm = p.Externa ? xs[k] + wd + G / 2 - E / 2 : xs[k] + wd + G; montante('MONTANTE_' + (++nm), xm); bordas.push([esq, xm]); esq = xm + E; }
      bordas.push([esq, L - E]);
      for (let i = 0; i < p.N; i++) frente('PORTA_' + (i + 1), xs[i], y0p, wd, hd, zFr, { porta: true, dob: l[i] }, false, p.Puxador === 'CAVA45' && hd >= ALT_CAVA_PE - 0.01, l[i] === 'D');
      if (p.NPrat > 0) { const i0 = E, i1 = topoInterno(p), hv = alturasPrat(i1 - i0 - p.NPrat * E, p.NPrat), zp = RF + EF + 0.5;
        bordas.forEach((bd, v) => { for (let i = 0; i < p.NPrat; i++) { let y = i0; for (let j = 0; j <= i; j++) y += hv[j]; y += E * i; add('PRATELEIRA' + (bordas.length > 1 ? '_V' + (v + 1) : '') + '_' + (i + 1), bd[0] + 0.5, y, bd[1] - bd[0] - 1, E, zp, zFr - p.RPrat - zp, 'prat'); } }); }
      return r;
    }
    // gaveteiro
    let yf = p.Externa ? G : E + G;
    for (let i = 0; i < p.N; i++) {
      if (i > 0) yf += p.H[i - 1] + G;
      if (p.Externa) frente('FRENTE_GAVETA_' + (i + 1), G, yf, L - 2 * G, p.H[i], P, { sec: i }); else frente('FRENTE_GAVETA_' + (i + 1), E + G, yf, L - 2 * E - 2 * G, p.H[i], zF, { sec: i });
      const yb = p.Externa && i === 0 ? E + 12 : yf + 12, hb = p.H[i] - 50;   // gaveteiro: caixa = frente - 50 (sem a regra da 1ª caixa do módulo com vãos)
      gaveta('GAVETA_' + (i + 1), E, L - 2 * E, yb, hb);
    }
    return r;
  }
  // malha de caixas (o mesmo formato da biblioteca: pos em mm nas coordenadas do módulo, idx, grupos [cor, 1º triângulo, quantos], bb) para a planta e a Prévia 3D
  const CORES = { caixa: '#EFEFEC', frente: '#F8F8F6', fundo: '#DCDCD8', prat: '#EFEFEC', gaveta: '#D9C4A3', cava: '#8D9096' };
  const cacheMalha = new Map();
  function malha(serial) {
    if (cacheMalha.has(serial)) return cacheMalha.get(serial);
    const p = ler(serial); if (!p) return null; const pcs = pecas(p), porCor = {};
    pcs.forEach(c => { (porCor[CORES[c.k] || CORES.caixa] || (porCor[CORES[c.k] || CORES.caixa] = [])).push(c); });
    const pos = [], idx = [], grupos = [], bb = [1e12, 1e12, 1e12, -1e12, -1e12, -1e12];
    Object.keys(porCor).forEach(cor => {
      const t0 = idx.length / 3;
      porCor[cor].forEach(c => {
        const v0 = pos.length / 3, X = [c.x, c.x + c.w], Y = [c.y, c.y + c.h], Z = [c.z, c.z + c.t];
        for (let i = 0; i < 8; i++) { const x = X[i & 1], y = Y[(i >> 1) & 1], z = Z[(i >> 2) & 1]; pos.push(x, y, z); bb[0] = Math.min(bb[0], x); bb[1] = Math.min(bb[1], y); bb[2] = Math.min(bb[2], z); bb[3] = Math.max(bb[3], x); bb[4] = Math.max(bb[4], y); bb[5] = Math.max(bb[5], z); }
        [[0, 2, 3, 1], [4, 5, 7, 6], [0, 1, 5, 4], [2, 6, 7, 3], [0, 4, 6, 2], [1, 3, 7, 5]].forEach(f => idx.push(v0 + f[0], v0 + f[1], v0 + f[2], v0 + f[0], v0 + f[2], v0 + f[3]));
      });
      grupos.push([cor, t0, idx.length / 3 - t0]);
    });
    const m = { pos: new Float32Array(pos), idx: new Uint32Array(idx), grupos: grupos, bb: bb, pecas: pcs.length };
    cacheMalha.set(serial, m); if (cacheMalha.size > 60) cacheMalha.delete(cacheMalha.keys().next().value); return m;
  }

  window.Construtor = window.Construtor || {};
  Object.assign(window.Construtor, { novo, ler, serializar, pecas, malha, ajustar, larguraVao, divisorias, alturaSecao, igualarVaos, igualarSecoes, igualarGav, alturasGavetas, ladosEfetivos,
    _m: { NV, sec, secoes, nDiv, divY, xMont, faceEsq, faceDir, frenteEsq, frenteDir, frenteY0, frenteY1, intY0, intY1, topoInterno, livreVaos, cabeGaveta, codTipo, misto, topoBase, profMinima, corredicaPadrao, larguraPorta, alturaPorta, montantePorta },
    TIPOS, CAIXARIAS, CONTEUDOS, MS, MAXDIV });
})();

// ================================================================ JANELA (CriacaoModuloForm): desenho da frente + corte A–A à esquerda (aba 3D a mais), seções à direita, botões embaixo
(function () {
  'use strict';
  const C = window.Construtor, M = C._m;
  const CSS = `
  #cmFundo { position:fixed; inset:0; background:rgba(17,24,39,.35); z-index:310; display:none; align-items:center; justify-content:center; touch-action:auto; }
  #cmFundo.on { display:flex; }
  #cmJan { width:min(1280px,98vw); height:min(880px,96vh); background:#fff; border-radius:14px; box-shadow:0 18px 50px #0006; display:flex; flex-direction:column; overflow:hidden; color:#1f2937; }
  .cmCab { flex:0 0 auto; display:flex; align-items:center; gap:14px; padding:10px 12px 10px 20px; border-bottom:1px solid #e5e7eb; }
  .cmCab .tx { flex:1; min-width:0; } .cmCab b { display:block; font-size:19px; } .cmCab span { display:block; font-size:12.5px; color:#6b7280; margin-top:3px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .cmX { width:44px; height:44px; border:0; border-radius:22px; background:transparent; font-size:22px; color:#374151; }
  .cmCorpo { flex:1; display:flex; min-height:0; }
  .cmDes { flex:1; min-width:0; display:flex; flex-direction:column; background:#f5f7fa; }
  .cmAbas { flex:0 0 auto; display:flex; gap:6px; padding:8px 12px 0; } .cmAbas button { height:36px; padding:0 16px; border:1px solid #d1d5db; border-radius:8px 8px 0 0; background:#eef1f5; color:#374151; font-weight:600; }
  .cmAbas button.on { background:#fff; color:#1d4ed8; border-bottom-color:#fff; }
  .cmArea { flex:1; position:relative; min-height:0; background:#fff; margin:0 12px 12px; border:1px solid #d1d5db; border-radius:0 8px 8px 8px; overflow:hidden; }
  .cmArea canvas { position:absolute; inset:0; width:100%; height:100%; background:#fff; touch-action:none; }
  .cmLat { flex:0 0 400px; overflow-y:auto; border-left:1px solid #e5e7eb; background:#f6f7f9; padding:8px 14px 18px; touch-action:pan-y; }
  .cmSec { border-bottom:1px solid #e5e7eb; } .cmSec h4 { margin:0; padding:13px 2px; font-size:15px; font-weight:600; display:flex; align-items:center; gap:8px; cursor:pointer; }
  .cmSec h4::before { content:'▸'; color:#4b5563; width:12px; } .cmSec.on h4::before { content:'▾'; color:#2563eb; } .cmSec h4 small { font-weight:400; color:#6b7280; }
  .cmSec .ct { display:none; padding:0 2px 14px; } .cmSec.on .ct { display:grid; grid-template-columns:118px 1fr; gap:9px 10px; align-items:center; }
  .cmSec .ct label { font-size:13.5px; color:#4b5563; } .cmSec .ct .lg { grid-column:1 / -1; font-size:12.5px; color:#6b7280; line-height:1.35; }
  .cmSec select, .cmSec input { height:40px; border:1px solid #9ca3af; border-radius:6px; padding:0 8px; font-size:15px; background:#fff; color:#111827; min-width:0; width:100%; box-sizing:border-box; }
  .cmSec select:disabled, .cmSec input:disabled { background:#eef0f3; color:#9ca3af; }
  .cmSec .bt { grid-column:1 / -1; height:40px; border:1px solid #d1d5db; border-radius:6px; background:#fff; font-weight:600; color:#1f2937; }
  .cmRod { flex:0 0 auto; height:64px; display:flex; align-items:center; gap:14px; padding:0 20px; border-top:1px solid #e5e7eb; }
  .cmRod button { height:44px; border:1px solid #d1d5db; border-radius:8px; background:#fff; padding:0 18px; font-size:15px; color:#1f2937; }
  .cmRod .pri { background:#2563eb; border-color:#2563eb; color:#fff; font-weight:600; min-width:150px; } .cmRod .esp { flex:1; } .cmRod .inf { font-size:13.5px; color:#4b5563; }
  @media (max-width:900px) { .cmCorpo { flex-direction:column; } .cmLat { flex:0 0 45%; border-left:0; border-top:1px solid #e5e7eb; } }`;
  let fundo = null, P = null, op = null, aberta = 'tipo', vao = 0, parte = 0, aba = 'des', cena = null, G = null, drag = null;
  const $c = (s) => fundo.querySelector(s), r1 = (v) => Math.round(v * 10) / 10, esc = (t) => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const titTipo = (p) => { const t = C.TIPOS.find(x => x[0] === M.codTipo(p)); return t ? t[1].replace(/^./, c => c.toLowerCase()) : ''; };
  const DICAS = { MISTO: 'Toque num vão para escolher vazio, gavetas, portas ou basculante · arraste montante ou divisória · 3D na aba ao lado', GAVETEIRO: 'Quantidade e alturas das gavetas na seção Gavetas · 3D na aba ao lado', PORTAS: 'Toque numa porta para trocar o lado da dobradiça · 3D na aba ao lado' };
  // nome automático (o suplemento usa MODULO_nn / ARMARIO_nn / GAVETEIRO_nn livres na pasta; aqui, livres no projeto)
  function nomeLivre(p) { const pre = M.misto(p) ? 'MODULO_' : p.Tipo === 'PORTAS' ? 'ARMARIO_' : 'GAVETEIRO_', usados = (op && op.nomes) || []; for (let i = 1; i < 100; i++) { const n = pre + String(i).padStart(2, '0'); if (usados.indexOf(n) < 0) return n; } return pre + '99'; }
  function favoritos() { try { return JSON.parse(localStorage.getItem('cmFavoritos')) || {}; } catch (e) { return {}; } }

  function criar() {
    if (fundo) return;
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    fundo = document.createElement('div'); fundo.id = 'cmFundo';
    fundo.innerHTML = '<div id="cmJan"><div class="cmCab"><div class="tx"><b id="cmTit"></b><span id="cmDica"></span></div><button class="cmX" id="cmFechar" aria-label="Fechar">✕</button></div>'
      + '<div class="cmCorpo"><div class="cmDes"><div class="cmAbas"><button data-aba="des" class="on">Frente e corte A–A</button><button data-aba="3d">3D</button></div>'
      + '<div class="cmArea"><canvas id="cmCv"></canvas><canvas id="cmV3" style="display:none"></canvas></div></div><div class="cmLat" id="cmLat"></div></div>'
      + '<div class="cmRod"><button id="cmIgualar">Igualar vãos</button><span class="inf" id="cmInf"></span><span class="esp"></span><button id="cmCancelar">Cancelar</button><button class="pri" id="cmOk">Criar módulo</button></div></div>';
    document.body.appendChild(fundo);
    fundo.addEventListener('pointerdown', (e) => e.stopPropagation());
    $c('#cmFechar').onclick = $c('#cmCancelar').onclick = fechar;
    $c('#cmOk').onclick = () => { const o = op; C.ajustar(P); const r = { cm: C.serializar(P), nome: P.Nome, W: P.L, D: P.P, H: P.A, tipo: M.codTipo(P) }; fechar(); if (o && o.aoCriar) o.aoCriar(r); };
    $c('#cmIgualar').onclick = () => { if (M.misto(P)) { C.igualarVaos(P); render(); } else if (P.Tipo === 'GAVETAS') { C.igualarGav(P); render(); } };
    fundo.querySelectorAll('[data-aba]').forEach(b => b.onclick = () => { aba = b.dataset.aba; fundo.querySelectorAll('[data-aba]').forEach(x => x.classList.toggle('on', x === b)); $c('#cmCv').style.display = aba === 'des' ? '' : 'none'; $c('#cmV3').style.display = aba === '3d' ? '' : 'none'; desenhar(); });
    const lat = $c('#cmLat');
    lat.addEventListener('click', (e) => {
      const h = e.target.closest('h4'); if (h) { const s = h.parentNode.dataset.s; aberta = aberta === s ? '' : s; render(); return; }
      const b = e.target.closest('[data-acao]'); if (!b) return; const a = b.dataset.acao;
      if (a === 'igGav') { if (M.misto(P)) P.VH[M.sec(vao, parte)] = null; else C.igualarGav(P); }
      else if (a === 'igSec') { C.igualarSecoes(P, vao); }
      else if (a === 'favUsar') { const f = favoritos()[$c('#cmFav').value]; if (f) { const n = P.Nome; P = C.ler(f); P.Nome = n; vao = 0; parte = 0; } }
      else if (a === 'favSalvar') { const n = ($c('#cmFavNome').value || '').trim(); if (!n) { if (window.toast) toast('Digite o nome do favorito'); return; } const f = favoritos(); f[n] = C.serializar(P); try { localStorage.setItem('cmFavoritos', JSON.stringify(f)); } catch (e2) {} if (window.toast) toast('Favorito salvo: ' + n); }
      else if (a === 'favApagar') { const f = favoritos(); delete f[$c('#cmFav').value]; try { localStorage.setItem('cmFavoritos', JSON.stringify(f)); } catch (e2) {} }
      render();
    });
    lat.addEventListener('change', (e) => { const t = e.target; if (!t.dataset.f) return; mudar(t.dataset.f, t.value); render(); });
    const cv = $c('#cmCv');
    cv.addEventListener('pointerdown', apertar); cv.addEventListener('pointermove', mover); cv.addEventListener('pointerup', soltar); cv.addEventListener('pointercancel', () => { drag = null; });
    window.addEventListener('resize', () => { if (fundo.classList.contains('on')) desenhar(); });
  }
  // ---------------------------------------------------------------- campos -> parâmetros
  function mudar(f, v) {
    const n = parseFloat(v), k = M.sec(vao, parte);
    switch (f) {
      case 'tipo': { const antes = M.codTipo(P), padrao = /^(MODULO|ARMARIO|GAVETEIRO)_\d+$/.test(P.Nome); P.Tipo = v === 'SUP' || v === 'VERT' || v === 'MISTO' ? 'MISTO' : v; P.Superior = v === 'SUP'; P.Vertical = v === 'VERT';
        if (antes !== v) { if (P.Tipo === 'MISTO') P.A = v === 'SUP' ? 500 : v === 'VERT' ? 2000 : 700; if (P.Tipo === 'PORTAS' && (P.N > 6 || P.N === 4)) P.N = 2; if (P.Tipo !== 'PORTAS' && P.N === 2) P.N = 4; vao = 0; parte = 0; C.ajustar(P); if (padrao) P.Nome = nomeLivre(P); } break; }
      case 'L': if (n >= 200 && n <= 3000) P.L = n; break;
      case 'A': if (n >= 150 && n <= 2800) P.A = n; break;
      case 'P': if (n >= M.profMinima(P.Caixaria) && n <= 1200) P.P = n; else if (window.toast) toast('Profundidade mínima com este fundo: ' + M.profMinima(P.Caixaria) + ' mm', 3000); break;
      case 'ALim': if (n > 0) P.ALim = n; break;
      case 'cx': P.Caixaria = v; if (P.P < M.profMinima(v)) P.P = M.profMinima(v); break;
      case 'tampo': P.Tampo = v === '1'; break;
      case 'ET': P.ET = n; break;
      case 'N': P.N = n | 0; break;
      case 'NPrat': P.NPrat = n | 0; break;
      case 'NM': P.NM = Math.max(0, Math.min(8, n | 0)); if (vao > P.NM) vao = P.NM; break;
      case 'mont': P.MontInteiro = v === '1'; break;
      case 'vt': P.VT[k] = v; if (v === 'PORTAS' && P.VN[k] > 2) P.VN[k] = 1; if (v === 'GAVETAS') { P.VP[k] = 0; if (P.VN[k] < 2) P.VN[k] = 3; } P.VH[k] = null; break;
      case 'vn': P.VN[k] = n | 0; P.VH[k] = null; break;
      case 'vl': P.VLados = P.VLados.slice(0, k) + v + P.VLados.slice(k + 1); break;
      case 'vp': P.VP[k] = Math.max(0, n | 0); break;
      case 'vw': C.larguraVao(P, vao, n); break;
      case 'nd': C.divisorias(P, vao, n | 0); if (parte >= M.secoes(P, vao)) parte = 0; break;
      case 'sh': C.alturaSecao(P, vao, parte, n); break;
      case 'ext': P.Externa = v === '1'; break;
      case 'dob': P.Dobradica = v; break;
      case 'pux': P.Puxador = v; break;
      case 'cpos': P.CavaPos = v; break;
      case 'lc': if (n >= 50) P.LC = n; break;
    }
    C.ajustar(P);
  }
  // ---------------------------------------------------------------- seções (as mesmas do suplemento, sem "Chapas e folgas" e "Arquivos")
  const opts = (l, v) => l.map(o => '<option value="' + o[0] + '"' + (String(o[0]) === String(v) ? ' selected' : '') + (o[2] ? ' disabled' : '') + '>' + esc(o[1]) + '</option>').join('');
  const sel = (f, l, v, dis) => '<select data-f="' + f + '"' + (dis ? ' disabled' : '') + '>' + opts(l, v) + '</select>';
  const inp = (f, v, dis) => '<input type="number" inputmode="decimal" data-f="' + f + '" value="' + r1(v) + '"' + (dis ? ' disabled' : '') + '>';
  const lin = (rot, campo) => '<label>' + rot + '</label>' + campo;
  function secoesHtml() {
    const p = P, mi = M.misto(p), tb = M.topoBase(p), out = [];
    const S = (id, tit, corpo, extra) => out.push('<div class="cmSec' + (aberta === id ? ' on' : '') + '" data-s="' + id + '"><h4>' + tit + (extra ? ' <small>' + extra + '</small>' : '') + '</h4><div class="ct">' + corpo + '</div></div>');
    S('tipo', 'Tipo de módulo', lin('Tipo', sel('tipo', C.TIPOS, M.codTipo(p))));
    S('med', 'Medidas externas (mm)', lin('Largura', inp('L', p.L)) + lin('Altura', inp('A', p.A)) + lin('Profundidade', inp('P', p.P)) + (p.Vertical ? lin('Limite de altura (mm do chão)', inp('ALim', p.ALim)) + '<div class="lg">Abaixo deste limite as frentes agem como no inferior (cava em cima, basculante abre para baixo); acima, como no superior.</div>' : ''));
    const dicaCx = p.Caixaria === 'CANAL' ? 'Fundo de ' + p.EF + ' mm no rasgo das laterais e da base, com a travessa traseira em pé atrás dele.' : /^SOB/.test(p.Caixaria) ? 'Fundo de ' + p.EF + ' mm cobrindo a traseira inteira; laterais e base ficam ' + p.EF + ' mm mais curtas.' : 'Fundo de ' + p.EF + ' mm entre as laterais, rente atrás, no rebaixo das laterais e da base.';
    S('cx', 'Tipo de caixaria', lin('Fundo', sel('cx', C.CAIXARIAS, p.Caixaria)) + '<div class="lg">' + dicaCx + ' Profundidade mínima: ' + M.profMinima(p.Caixaria) + ' mm.</div>');
    S('tampo', 'Tampo superior', lin('Tampo', sel('tampo', [['1', 'Sim'], ['0', 'Não']], p.Tampo ? '1' : '0', tb)) + lin('Espessura do tampo', sel('ET', [15, 18, 25, 31, 37].map(x => [x, x + ' mm']), p.ET, tb || !p.Tampo)) + (tb ? '<div class="lg">O ' + (p.Superior ? 'módulo superior' : 'armário vertical') + ' fecha em cima com a base superior (sem tampo).</div>' : ''));
    if (p.Tipo === 'GAVETAS') S('gav', 'Gavetas', lin('Quantidade', sel('N', [1, 2, 3, 4, 5, 6, 7, 8].map(x => [x, x]), p.N)) + '<button class="bt" data-acao="igGav">Igualar alturas</button><div class="lg">Alturas das frentes: ' + p.H.map(r1).join(' / ') + ' mm.</div>');
    if (p.Tipo === 'PORTAS') S('gav', 'Portas', lin('Portas', sel('N', [1, 2, 3, 4, 5, 6].map(x => [x, x]), p.N)) + lin('Prateleiras', sel('NPrat', [0, 1, 2, 3, 4, 5, 6].map(x => [x, x]), p.NPrat)) + '<div class="lg">Portas de ' + r1(M.larguraPorta(p)) + ' x ' + r1(M.alturaPorta(p)) + ' mm.</div>');
    if (mi) {
      S('mont', 'Montantes e vãos', lin('Montantes centrais', sel('NM', [0, 1, 2, 3, 4, 5, 6, 7, 8].map(x => [x, x]), p.NM)) + lin('Montante', sel('mont', [['1', 'Inteiro (recorte p/ travessa)'], ['0', 'Sob a travessa frontal']], p.MontInteiro ? '1' : '0', tb)));
      const k = M.sec(vao, parte), t = p.VT[k], nd = M.nDiv(p, vao), cabe = M.cabeGaveta(p);
      let c = lin('Conteúdo', sel('vt', C.CONTEUDOS.map(o => [o[0], o[1], o[0] === 'GAVETAS' && !cabe]), t));
      if (t === 'GAVETAS') c += lin('Quantidade', sel('vn', [1, 2, 3, 4, 5, 6, 7, 8].map(x => [x, x]), p.VN[k])) + '<button class="bt" data-acao="igGav">Igualar alturas</button>';
      if (t === 'PORTAS') { c += lin('Portas (1 ou 2)', sel('vn', [[1, 1], [2, 2]], p.VN[k])); if (p.VN[k] === 1) c += lin('Dobradiça', sel('vl', [['E', 'À esquerda'], ['D', 'À direita']], p.VLados[k])); }
      if (t !== 'GAVETAS') c += lin('Prateleiras', sel('vp', [0, 1, 2, 3, 4, 5, 6, 7, 8].map(x => [x, x]), p.VP[k]));
      if (M.NV(p) > 1) c += lin('Largura do vão (mm)', inp('vw', p.VW[vao]));
      c += lin('Divisórias horizontais', sel('nd', [0, 1, 2, 3, 4, 5, 6].map(x => [x, x]), nd));
      if (nd > 0) c += lin('Altura interna desta parte (mm)', inp('sh', p.SH[vao][parte])) + '<button class="bt" data-acao="igSec">Igualar alturas das partes</button>';
      if (!cabe) c += '<div class="lg">' + (p.Superior ? 'Módulo superior não leva gavetas.' : 'Gaveta precisa de 250 mm livres de profundidade (a menor corrediça).') + '</div>';
      S('vao', 'Vão ' + (vao + 1) + ' de ' + M.NV(p) + (nd > 0 ? ', parte ' + (parte + 1) + ' de ' + (nd + 1) : ''), c, '(toque no desenho para escolher)');
    }
    S('fr', 'Frentes', lin('Frentes', sel('ext', [['1', 'Externas (sobrepostas)'], ['0', 'Internas']], p.Externa ? '1' : '0')));
    if (p.Tipo === 'PORTAS') S('dob', 'Dobradiças', lin('Dobradiça', sel('dob', [['ALTERNADAS', 'Alternadas'], ['ESQUERDA', 'Todas à esquerda'], ['DIREITA', 'Todas à direita'], ['PERSONALIZADA', 'Personalizada']], p.Dobradica)) + '<div class="lg">Toque numa porta no desenho para trocar o lado dela (fica Personalizada).</div>');
    else if (mi) S('dob', 'Dobradiças', '<div class="lg">Porta única: o lado da dobradiça fica no vão (seção Vão). Duas portas: esquerda e direita. Basculante: dobradiça embaixo no inferior, em cima no superior.</div>');
    S('pux', 'Puxador', lin('Puxador', sel('pux', [['CAVA45', 'Cava 45° na própria peça'], ['SEMPUX', 'Sem puxador']], p.Puxador)) + lin('Cava', sel('cpos', [['COMPLETO', 'Completo (frente toda)'], ['ESQUERDA', 'À esquerda'], ['DIREITA', 'À direita'], ['CENTRAL', 'Central']], p.CavaPos, p.Puxador !== 'CAVA45'))
      + lin('Largura da cava', inp('lc', p.LC, p.Puxador !== 'CAVA45' || p.CavaPos === 'COMPLETO')) + '<div class="lg">Porta de 1000 mm ou mais: cava em pé, na borda do lado que abre.</div>');
    const fv = favoritos(), nomes = Object.keys(fv);
    S('fav', 'Favoritos', lin('Favorito', '<select id="cmFav">' + (nomes.length ? nomes.map(n => '<option>' + esc(n) + '</option>').join('') : '<option value="">Nenhum ainda</option>') + '</select>')
      + (nomes.length ? '<button class="bt" data-acao="favUsar">Usar este favorito</button><button class="bt" data-acao="favApagar">Apagar este favorito</button>' : '')
      + lin('Nome do favorito', '<input id="cmFavNome" placeholder="ex.: Gaveteiro padrão loja" type="text">') + '<button class="bt" data-acao="favSalvar">Salvar favorito</button><div class="lg">Os favoritos ficam neste aparelho (configuração + medidas).</div>');
    return out.join('');
  }
  function render() {
    C.ajustar(P); const mi = M.misto(P);
    if (mi) { vao = Math.min(vao, M.NV(P) - 1); parte = Math.min(parte, M.secoes(P, vao) - 1); }
    $c('#cmTit').textContent = (op && op.editar ? 'Editar módulo ' + P.Nome : 'Criação de módulo') + ' – ' + titTipo(P);
    $c('#cmDica').textContent = mi ? DICAS.MISTO : P.Tipo === 'PORTAS' ? DICAS.PORTAS : DICAS.GAVETEIRO;
    const lat = $c('#cmLat'), sc = lat.scrollTop; lat.innerHTML = secoesHtml(); lat.scrollTop = sc;
    $c('#cmIgualar').style.display = mi || P.Tipo === 'GAVETAS' ? '' : 'none'; $c('#cmIgualar').textContent = mi ? 'Igualar vãos' : 'Igualar alturas';
    $c('#cmInf').textContent = mi ? 'Vãos: ' + P.VW.map(r1).join(' / ') + ' mm · ' + P.NM + (P.NM === 1 ? ' montante' : ' montantes') + ' · ' + P.Nome : P.Tipo === 'PORTAS' ? P.N + ' porta(s) de ' + r1(M.larguraPorta(P)) + ' mm · ' + P.Nome : P.N + ' gaveta(s) · ' + P.Nome;
    $c('#cmOk').textContent = op && op.editar ? 'Aplicar alterações' : 'Criar módulo';
    desenhar();
  }
  // ---------------------------------------------------------------- desenho: frente (vista de quem olha o módulo) e corte A–A no meio do vão escolhido
  function desenhar() {
    if (aba === '3d') { tres(); return; }
    const cv = $c('#cmCv'), rc = cv.getBoundingClientRect(), d = window.devicePixelRatio || 1; if (rc.width < 10) return;
    cv.width = Math.round(rc.width * d); cv.height = Math.round(rc.height * d); const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, rc.width, rc.height);
    const p = P, pcs = C.pecas(p), mi = M.misto(p), W = rc.width, H = rc.height, mE = 70, mD = 70, mT = 60, mB = 92, gap = 90;
    const s = Math.min((W - mE - mD - gap - 40) / (p.L + p.P), (H - mT - mB) / p.A), x0 = mE + (W - mE - mD - gap - 40 - (p.L + p.P) * s) / 2, y0 = mT + (H - mT - mB - p.A * s) / 2 + p.A * s;
    const X = (x) => x0 + x * s, Y = (y) => y0 - y * s, cx0 = X(p.L) + gap, ZC = (z) => cx0 + z * s;
    G = { s, X, Y, x0, y0 };
    // frente: de trás para a frente (fundo, caixa, prateleiras, frentes, cava); gavetas (caixas internas) ficam escondidas
    const cor = { fundo: ['#f3f4f6', '#c7ccd4'], caixa: ['#e5e7eb', '#6b7280'], prat: ['#eceef1', '#9ca3af'], frente: ['#f8fafc', '#475569'], cava: ['#9aa1ab', '#6b7280'] };
    pcs.filter(c => c.k !== 'gaveta').sort((a, b) => (a.z + a.t) - (b.z + b.t)).forEach(c => { const q = cor[c.k] || cor.caixa; g.fillStyle = q[0]; g.strokeStyle = q[1]; g.lineWidth = c.k === 'frente' ? 1.4 : 1; g.fillRect(X(c.x), Y(c.y + c.h), c.w * s, c.h * s); g.strokeRect(X(c.x), Y(c.y + c.h), c.w * s, c.h * s); });
    // portas: triângulo de abertura (tracejado, vértice no lado oposto à dobradiça)
    g.save(); g.setLineDash([6, 4]); g.strokeStyle = '#64748b'; g.lineWidth = 1;
    pcs.filter(c => c.porta && !/_(A|B|CAVA)$/.test(c.n)).forEach(c => {
      const a = [X(c.x), Y(c.y + c.h)], b = [X(c.x + c.w), Y(c.y)]; g.beginPath();
      if (c.basc) { const up = c.basc === 'C'; g.moveTo(a[0], up ? a[1] : b[1]); g.lineTo((a[0] + b[0]) / 2, up ? b[1] : a[1]); g.lineTo(b[0], up ? a[1] : b[1]); }
      else { const xh = c.dob === 'D' ? b[0] : a[0], xo = c.dob === 'D' ? a[0] : b[0]; g.moveTo(xh, a[1]); g.lineTo(xo, (a[1] + b[1]) / 2); g.lineTo(xh, b[1]); }
      g.stroke();
    });
    g.restore();
    // rótulos e vão escolhido
    g.font = '13px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (mi) for (let b = 0; b < M.NV(p); b++) for (let t = 0; t < M.secoes(p, b); t++) {
      const k = M.sec(b, t), xa = X(M.frenteEsq(p, b)), xb = X(M.frenteDir(p, b)), ya = Y(M.frenteY1(p, b, t)), yb = Y(M.frenteY0(p, b, t));
      if (p.VT[k] === 'VAZIO') { g.fillStyle = '#6b7280'; g.fillText(p.VP[k] ? 'Vazio · ' + p.VP[k] + ' prat.' : 'Vazio', (xa + xb) / 2, (ya + yb) / 2); }
      if (b === vao && t === parte) { g.strokeStyle = '#2563eb'; g.lineWidth = 3; g.strokeRect(xa + 1.5, ya + 1.5, xb - xa - 3, yb - ya - 3); }
    }
    // cotas: vãos (azul) e total embaixo, altura à direita
    const cota = (xa, xb, y, txt, cr) => { g.strokeStyle = cr; g.fillStyle = cr; g.lineWidth = 1; g.beginPath(); g.moveTo(xa, y); g.lineTo(xb, y); g.moveTo(xa, y - 6); g.lineTo(xa, y + 6); g.moveTo(xb, y - 6); g.lineTo(xb, y + 6); g.stroke(); const tw = g.measureText(txt).width + 8; g.fillStyle = '#fff'; g.fillRect((xa + xb) / 2 - tw / 2, y - 9, tw, 16); g.fillStyle = cr; g.fillText(txt, (xa + xb) / 2, y - 1); };
    const cotaV = (x, ya, yb, txt) => { g.strokeStyle = '#374151'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, ya); g.lineTo(x, yb); g.moveTo(x - 6, ya); g.lineTo(x + 6, ya); g.moveTo(x - 6, yb); g.lineTo(x + 6, yb); g.stroke(); g.save(); g.translate(x + 12, (ya + yb) / 2); g.rotate(-Math.PI / 2); g.fillStyle = '#374151'; g.fillText(txt, 0, 0); g.restore(); };
    if (mi) for (let b = 0; b < M.NV(p); b++) cota(X(M.faceEsq(p, b)), X(M.faceDir(p, b)), Y(0) + 26, String(r1(p.VW[b])), '#2563eb');
    cota(X(0), X(p.L), Y(0) + 56, String(r1(p.L)), '#374151'); cotaV(X(p.L) + 22, Y(p.A), Y(0), String(r1(p.A)));
    g.textAlign = 'left'; g.fillStyle = '#111827'; g.font = '600 14px system-ui,sans-serif'; g.fillText('Frente', X(0), Y(p.A) - 20); g.fillText('Corte A–A', cx0, Y(p.A) - 20);
    // linha do corte A–A no meio do vão escolhido (ou do módulo)
    const xc = mi ? (M.faceEsq(p, vao) + M.faceDir(p, vao)) / 2 : p.L / 2;
    g.save(); g.setLineDash([7, 3, 2, 3]); g.strokeStyle = '#2563eb'; g.beginPath(); g.moveTo(X(xc), Y(p.A) - 10); g.lineTo(X(xc), Y(0) + 10); g.stroke(); g.restore();
    g.fillStyle = '#2563eb'; g.font = '600 13px system-ui,sans-serif'; g.textAlign = 'center'; g.fillText('A', X(xc) - 10, Y(p.A) - 8); g.fillText('A', X(xc) - 10, Y(0) + 8);
    // corte: peças atravessadas pelo plano x = xc (trás à esquerda, frente à direita), com hachura
    const hach = (() => { const k = document.createElement('canvas'); k.width = k.height = 8; const q = k.getContext('2d'); q.fillStyle = '#f3e3c8'; q.fillRect(0, 0, 8, 8); q.strokeStyle = '#b07d3a'; q.lineWidth = 1; q.beginPath(); q.moveTo(-1, 9); q.lineTo(9, -1); q.stroke(); return g.createPattern(k, 'repeat'); })();
    pcs.filter(c => c.x <= xc && c.x + c.w >= xc).sort((a, b) => b.t * b.h - a.t * a.h).forEach(c => { const xa = ZC(c.z), ya = Y(c.y + c.h); g.fillStyle = c.k === 'cava' ? '#9aa1ab' : c.k === 'gaveta' ? '#efe2cc' : hach; g.fillRect(xa, ya, c.t * s, c.h * s); g.strokeStyle = '#6b4a1f'; g.lineWidth = 1; g.strokeRect(xa, ya, c.t * s, c.h * s); });
    g.textAlign = 'center'; g.font = '13px system-ui,sans-serif'; cota(ZC(0), ZC(p.P), Y(0) + 26, String(r1(p.P)), '#374151');
  }
  function tres() {
    const cv = $c('#cmV3'); if (!window.Vistas || !Vistas._t || !Vistas._t.Cena) return;
    if (!cena) cena = new Vistas._t.Cena(cv);
    const mh = C.malha(C.serializar(P)); if (!mh) return; const P0 = mh.pos, out = new Float32Array(P0.length), bb = mh.bb, cx = (bb[0] + bb[3]) / 2, cz = (bb[2] + bb[5]) / 2, nb = [1e12, 1e12, 1e12, -1e12, -1e12, -1e12];
    for (let i = 0; i < P0.length; i += 3) { const x = P0[i] - cx, y = cz - P0[i + 2], z = P0[i + 1] - bb[1]; out[i] = x; out[i + 1] = y; out[i + 2] = z; nb[0] = Math.min(nb[0], x); nb[1] = Math.min(nb[1], y); nb[2] = Math.min(nb[2], z); nb[3] = Math.max(nb[3], x); nb[4] = Math.max(nb[4], y); nb[5] = Math.max(nb[5], z); }
    requestAnimationFrame(() => { cena.set([], [], [{ pos: out, idx: mh.idx, grupos: mh.grupos, bb: nb }]); cena.vista('padrao'); });
  }
  // ---------------------------------------------------------------- toque no desenho: escolhe o vão/parte (porta do armário: troca a dobradiça); arraste: montante e divisória
  function pos(e) { const r = $c('#cmCv').getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function apertar(e) {
    if (!G) return; const [px, py] = pos(e), p = P, tol = e.pointerType === 'touch' ? 18 : 10;
    try { $c('#cmCv').setPointerCapture(e.pointerId); } catch (_) {}
    if (M.misto(p)) {
      for (let k = 0; k < p.NM; k++) { const xm = G.X(M.xMont(p, k) + p.E / 2); if (Math.abs(px - xm) < tol && py > G.Y(p.A) && py < G.Y(0)) { drag = { tipo: 'mont', k, mov: false }; return; } }
      for (let b = 0; b < M.NV(p); b++) { if (px < G.X(M.faceEsq(p, b)) || px > G.X(M.faceDir(p, b))) continue; for (let j = 0; j < M.nDiv(p, b); j++) { const yd = G.Y(M.divY(p, b, j) + p.E / 2); if (Math.abs(py - yd) < tol) { drag = { tipo: 'div', b, j, mov: false }; return; } } }
    }
    drag = { tipo: 'toque', mov: false };
  }
  function mover(e) {
    if (!drag) return; const [px, py] = pos(e), p = P;
    if (drag.tipo === 'mont') { drag.mov = true; const x = (px - G.x0) / G.s; C.larguraVao(p, drag.k, Math.round((x - p.E / 2 - M.faceEsq(p, drag.k)) / 5) * 5); render(); }
    else if (drag.tipo === 'div') { drag.mov = true; const y = (G.y0 - py) / G.s; C.alturaSecao(p, drag.b, drag.j, Math.round((y - p.E / 2 - M.intY0(p, drag.b, drag.j)) / 5) * 5); render(); }
  }
  function soltar(e) {
    const d = drag; drag = null; if (!d || d.mov || d.tipo !== 'toque' || !G) return; const [px, py] = pos(e), p = P, x = (px - G.x0) / G.s, y = (G.y0 - py) / G.s;
    if (M.misto(p)) {
      for (let b = 0; b < M.NV(p); b++) for (let t = 0; t < M.secoes(p, b); t++) if (x >= M.frenteEsq(p, b) && x <= M.frenteDir(p, b) && y >= M.frenteY0(p, b, t) - p.E && y <= M.frenteY1(p, b, t) + p.E) { vao = b; parte = t; aberta = 'vao'; render(); return; }
      return;
    }
    if (p.Tipo === 'PORTAS') {   // troca o lado da dobradiça da porta tocada (como no suplemento)
      const pt = C.pecas(p, { semCava: true }).filter(c => c.porta), i = pt.findIndex(c => x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h); if (i < 0) return;
      const l = C.ladosEfetivos(p).split(''); l[i] = l[i] === 'D' ? 'E' : 'D'; p.Lados = l.join(''); p.Dobradica = 'PERSONALIZADA'; render();
    }
  }
  // ---------------------------------------------------------------- abrir / fechar
  function abrir(o) {
    criar(); op = o || {}; P = op.serial ? C.ler(op.serial) : C.novo(); if (!op.serial) P.Nome = nomeLivre(P);
    vao = 0; parte = 0; aberta = op.serial ? 'med' : 'tipo'; aba = 'des';
    fundo.querySelectorAll('[data-aba]').forEach(x => x.classList.toggle('on', x.dataset.aba === 'des')); $c('#cmCv').style.display = ''; $c('#cmV3').style.display = 'none';
    fundo.classList.add('on'); render(); requestAnimationFrame(desenhar);   // já preenchido ao abrir; o desenho de novo depois do leiaute
  }
  function fechar() { if (fundo) fundo.classList.remove('on'); op = null; }
  Object.assign(C, { abrir, fechar, aberto: () => !!(fundo && fundo.classList.contains('on')), param: () => P, _ui: { mudar, render, vaoSel: () => [vao, parte] } });
})();
