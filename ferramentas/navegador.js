// Chrome sem janela pelo protocolo de depuração (sem dependências). Usado no teste de tela e no ícone.
import { spawn } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const TIPO = { html: 'text/html', js: 'text/javascript', css: 'text/css', woff2: 'font/woff2', png: 'image/png', webmanifest: 'application/manifest+json' };
export const espera = ms => new Promise(r => setTimeout(r, ms));

export async function abrir({ w = 390, h = 844, dpr = 2, caminho = '/index.html' } = {}) {
  const srv = http.createServer((q, r) => {
    const f = path.join(RAIZ, decodeURIComponent(new URL(q.url, 'http://x').pathname));
    if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404).end(); return; }
    r.writeHead(200, { 'content-type': TIPO[f.split('.').pop()] || 'application/octet-stream' }).end(fs.readFileSync(f));
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${srv.address().port}`, perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'peteleco-'));
  const exe = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(x => fs.existsSync(x));
  const ch = spawn(exe, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${perfil}`, '--mute-audio', 'about:blank'], { stdio: 'ignore' });
  const arq = path.join(perfil, 'DevToolsActivePort');
  for (let i = 0; i < 100 && !fs.existsSync(arq); i++) await espera(100);
  await espera(300);
  const porta = fs.readFileSync(arq, 'utf8').split('\n')[0];
  const alvo = (await (await fetch(`http://127.0.0.1:${porta}/json`)).json()).find(t => t.type === 'page');
  const ws = new WebSocket(alvo.webSocketDebuggerUrl);
  await new Promise(r => { ws.onopen = r; });
  let n = 0; const pend = new Map(), erros = [];
  ws.onmessage = m => {
    const d = JSON.parse(m.data);
    if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); }
    if (d.method === 'Runtime.exceptionThrown') erros.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
    if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') erros.push(`${d.params.entry.text} ${d.params.entry.url || ''}`);
  };
  const cmd = (method, params = {}) => new Promise((ok, ruim) => {
    const id = ++n;
    pend.set(id, d => d.error ? ruim(new Error(`${method}: ${d.error.message}`)) : ok(d.result));
    ws.send(JSON.stringify({ id, method, params }));
  });
  for (const x of ['Runtime', 'Log', 'Page']) await cmd(x + '.enable');
  await cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr, mobile: w < 700 });
  if (w < 700) await cmd('Emulation.setTouchEmulationEnabled', { enabled: true });
  await cmd('Page.navigate', { url: base + caminho });
  await espera(1200);
  const js = async e => {
    const r = await cmd('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  const toque = (type, x, y) => cmd('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  // recarrega e espera o jogo desenhar a trilha (tempo fixo falha com o PC ocupado); a página velha não grava mais por cima do save dado
  const pronto = async () => { for (let i = 0; i < 200; i++) { if (await js(`!window.velha&&!!window.jogo&&!!document.querySelector('.no')`).catch(() => false)) return; await espera(100); } throw new Error('o jogo não abriu em 20 s'); };
  const recarregar = async save => { await pronto(); if (save) await js(`localStorage['peteleco-v1']=${JSON.stringify(save)}`); await js('window.velha=1;Storage.prototype.setItem=()=>{}'); await cmd('Page.reload'); await pronto(); await espera(300); };
  return { base, js, cmd, erros, toque, pronto, recarregar,
    foto: async arquivo => fs.writeFileSync(arquivo, Buffer.from((await cmd('Page.captureScreenshot', { format: 'png' })).data, 'base64')),
    tocarEm: async (x, y) => { await toque('touchStart', x, y); await toque('touchEnd'); await espera(250); },
    puxar: async (x, y, ax, ay) => { // encosta e arrasta, sem soltar
      await toque('touchStart', x, y);
      for (let i = 1; i <= 8; i++) { await toque('touchMove', x + (ax - x) * i / 8, y + (ay - y) * i / 8); await espera(16); }
    },
    fechar: async () => {
      ws.close(); ch.kill(); srv.closeAllConnections(); srv.close(); await espera(400);
      try { fs.rmSync(perfil, { recursive: true, force: true }); } catch { /* o Chrome ainda está soltando os arquivos */ }
    } };
}
