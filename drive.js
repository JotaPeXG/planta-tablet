// Salva e abre projetos direto na pasta "PLANTA TABLET > PROJETOS SALVOS" do Google Drive (API do Drive + login Google).
// Precisa: app aberto por https (não funciona com o arquivo solto) e um "ID do cliente OAuth" próprio (ver LEIA-ME).
(function () {
'use strict';
const K = 'planta-tablet-drive', ESCOPO = 'https://www.googleapis.com/auth/drive';
const cfg = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { return {}; } };
const gravar = (o) => localStorage.setItem(K, JSON.stringify(Object.assign(cfg(), o)));
let tok = null, expira = 0;

function gsi() {
  return new Promise((ok, err) => {
    if (window.google && google.accounts && google.accounts.oauth2) return ok();
    const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.onload = ok; s.onerror = () => err(new Error('Sem internet para entrar no Google'));
    document.head.appendChild(s);
  });
}
async function token() {
  if (tok && Date.now() < expira) return tok;
  const c = cfg();
  if (!c.clientId) throw new Error('Falta o ID do cliente Google (botão Projeto > Drive)');
  if (!location.protocol.startsWith('http')) throw new Error('O Drive só funciona com o app aberto por https');
  await gsi();
  return new Promise((ok, err) => {
    const t = google.accounts.oauth2.initTokenClient({
      client_id: c.clientId, scope: ESCOPO,
      callback: (r) => { if (r.error) return err(new Error(r.error)); tok = r.access_token; expira = Date.now() + (r.expires_in - 60) * 1000; gravar({ ja: 1 }); ok(tok); },
      error_callback: (e) => err(new Error('Login cancelado' + (e && e.type ? ' (' + e.type + ')' : '')))
    });
    t.requestAccessToken({ prompt: c.ja ? '' : 'consent' });
  });
}
async function api(url, opt) {
  const t = await token(), r = await fetch(url, Object.assign({}, opt, { headers: Object.assign({ Authorization: 'Bearer ' + t }, opt && opt.headers) }));
  if (r.status === 401) { tok = null; }
  if (!r.ok) throw new Error('Drive ' + r.status + ': ' + (await r.text()).slice(0, 140));
  return r;
}
const Q = (s) => encodeURIComponent(s);
async function achar(q) { const r = await api('https://www.googleapis.com/drive/v3/files?pageSize=100&orderBy=modifiedTime%20desc&fields=files(id,name,modifiedTime)&q=' + Q(q)); return (await r.json()).files; }
async function pasta() {
  const c = cfg(); if (c.pastaId) return c.pastaId;
  const pais = await achar("mimeType='application/vnd.google-apps.folder' and name='PLANTA TABLET' and trashed=false");
  for (const p of pais) {
    const f = await achar("mimeType='application/vnd.google-apps.folder' and name='PROJETOS SALVOS' and trashed=false and '" + p.id + "' in parents");
    if (f.length) { gravar({ pastaId: f[0].id }); return f[0].id; }
  }
  throw new Error('Não achei a pasta PLANTA TABLET > PROJETOS SALVOS no seu Drive');
}
async function salvar(nome, texto) {
  const pid = await pasta(), ex = await achar("name='" + nome.replace(/'/g, "\\'") + "' and trashed=false and '" + pid + "' in parents");
  if (ex.length) { await api('https://www.googleapis.com/upload/drive/v3/files/' + ex[0].id + '?uploadType=media', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: texto }); return 'atualizado'; }
  const lim = 'pt' + Date.now(), corpo = '--' + lim + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + JSON.stringify({ name: nome, parents: [pid] }) + '\r\n--' + lim + '\r\nContent-Type: application/json\r\n\r\n' + texto + '\r\n--' + lim + '--';
  await api('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', { method: 'POST', headers: { 'Content-Type': 'multipart/related; boundary=' + lim }, body: corpo }); return 'criado';
}
async function listar() { const pid = await pasta(); return achar("trashed=false and '" + pid + "' in parents and name contains '.planta-tablet.json'"); }
async function baixar(id) { return (await api('https://www.googleapis.com/drive/v3/files/' + id + '?alt=media')).text(); }
window.Drive = { cfg: cfg, gravar: gravar, salvar: salvar, listar: listar, baixar: baixar, ativo: () => !!cfg().clientId, esquecer: () => { tok = null; gravar({ pastaId: null, ja: 0 }); } };
})();
