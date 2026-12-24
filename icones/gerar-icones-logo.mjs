// v1.88: gera os ícones do app a partir da logo ProJete MOB em vetor (Logo.icone do logo.js), desenhados pelo próprio Edge (sem janela).
// Uso (na pasta do app):  node icones/gerar-icones-logo.mjs
// Saída: projete-192.png, projete-512.png (cartão com sombra, fundo transparente) e projete-maskable-192/512.png (fundo cheio, área segura).
// GOTCHA (v1.75): o navegador guarda o ícone pelo NOME do arquivo — para trocar o ícone de novo, use nomes novos (e atualize manifest, sw.js, index.html e build.js).
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const app = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', PORTA = 9460 + Math.floor(Math.random() * 30);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'icones-')), perfil = path.join(tmp, 'perfil');
fs.writeFileSync(path.join(tmp, 'p.html'), '<!DOCTYPE html><html><body><script src="' + 'file:///' + path.join(app, 'logo.js').replace(/\\/g, '/') + '"></script></body></html>');
const edge = spawn(EDGE, ['--headless=new', '--remote-debugging-port=' + PORTA, '--user-data-dir=' + perfil, '--allow-file-access-from-files', 'file:///' + path.join(tmp, 'p.html').replace(/\\/g, '/')], { stdio: 'ignore' });
const espera = (ms) => new Promise(r => setTimeout(r, ms));
let alvo = null;
for (let i = 0; i < 60 && !alvo; i++) { await espera(400); try { alvo = (await (await fetch('http://127.0.0.1:' + PORTA + '/json')).json()).find(x => x.type === 'page' && x.url.startsWith('file:')); } catch (e) {} }
if (!alvo) { console.log('Edge não abriu'); edge.kill(); process.exit(1); }
const ws = new WebSocket(alvo.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
const r = await new Promise(res => { ws.onmessage = (m) => res(JSON.parse(m.data)); ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { awaitPromise: true, returnByValue: true, expression: `
  new Promise(async (ok) => {
    for (let i = 0; i < 50 && !window.Logo; i++) await new Promise(r => setTimeout(r, 100));
    await Logo.pronto; const out = {};
    for (const [nome, S, tipo] of [['projete-192.png', 192, 'any'], ['projete-512.png', 512, 'any'], ['projete-maskable-192.png', 192, 'maskable'], ['projete-maskable-512.png', 512, 'maskable']]) {
      const c = document.createElement('canvas'); c.width = S; c.height = S; Logo.icone(c.getContext('2d'), S, tipo); out[nome] = c.toDataURL('image/png');
    }
    ok(JSON.stringify(out));
  })` } })); });
const out = JSON.parse(r.result.result.value);
for (const [nome, url] of Object.entries(out)) { fs.writeFileSync(path.join(app, nome), Buffer.from(url.split(',')[1], 'base64')); console.log(nome, fs.statSync(path.join(app, nome)).size, 'bytes'); }
ws.close(); edge.kill(); await espera(400); try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) {}
process.exit(0);
