// Maneja un Chrome sin ventana por su puerto de depuración, sin instalar nada: basta con Node 22 y el Chrome del sistema.
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// En Windows y en Mac se busca donde se instala; en Linux, por su nombre
const { env, platform } = process, DONDE = { win32: [env.PROGRAMFILES, env['PROGRAMFILES(X86)'], env.LOCALAPPDATA].filter(Boolean).map(d => path.join(d, 'Google', 'Chrome', 'Application', 'chrome.exe')), darwin: ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'] }[platform];
export const busca = () => {
  if (DONDE) return [env.CHROME, ...DONDE].find(f => f && fs.existsSync(f)) ?? null;
  for (const c of [env.CHROME, 'google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'].filter(Boolean)) { try { return execFileSync('which', [c]).toString().trim(); } catch { /* el siguiente */ } } return null;
};
export async function abre(ancho, alto) {
  const exe = busca(); if (!exe) return null;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'chrome-')), p = spawn(exe, ['--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--remote-debugging-port=0', `--user-data-dir=${dir}`, `--window-size=${Math.max(ancho, 600)},${Math.max(alto, 600)}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const url = await new Promise((ok, mal) => { let t = ''; const r = setTimeout(() => mal(new Error('Chrome no arranca')), 30000); p.stderr.on('data', d => { t += d; const m = /ws:\/\/\S+/.exec(t); if (m) { clearTimeout(r); ok(m[0]); } }); });
  const ws = new WebSocket(url), esperan = new Map(), oyen = {}, errores = []; let n = 0, ses; await new Promise(ok => ws.addEventListener('open', ok, { once: true }));
  ws.addEventListener('message', e => { const m = JSON.parse(e.data), q = esperan.get(m.id);
    if (m.method === 'Runtime.exceptionThrown') errores.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    oyen[m.method]?.(m.params);
    if (!q) return; esperan.delete(m.id); if (m.error) q.mal(new Error(m.error.message)); else q.ok(m.result); });
  // Si Chrome se queda colgado, a los 25 segundos se da por fallado: la actualización tiene que seguir sin él
  const manda = (method, params = {}) => new Promise((ok, mal) => { const id = ++n, r = setTimeout(() => { esperan.delete(id); mal(new Error(`Chrome no contesta a ${method}`)); }, 25000), fin = f => v => { clearTimeout(r); f(v); }; esperan.set(id, { ok: fin(ok), mal: fin(mal) }); ws.send(JSON.stringify({ id, method, params, sessionId: ses })); });
  const { targetInfos } = await manda('Target.getTargets'), t = targetInfos.find(x => x.type === 'page'); ses = (await manda('Target.attachToTarget', { targetId: t.targetId, flatten: true })).sessionId;
  await manda('Page.enable'); await manda('Runtime.enable'); await manda('Emulation.setDeviceMetricsOverride', { width: ancho, height: alto, deviceScaleFactor: 1, mobile: false });
  const evalua = async expression => { const r = await manda('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  return {
    errores, evalua, manda, al: (que, f) => { oyen[que] = f; }, va: url => manda('Page.navigate', { url }),
    // Abre `u`, espera a que la página ponga window.lista = true y guarda la foto
    async foto(u, archivo) {
      await manda('Page.navigate', { url: u });
      for (let k = 0; ; k++) { await new Promise(r => setTimeout(r, 100)); const r = await manda('Runtime.evaluate', { expression: 'window.lista === true && location.href', returnByValue: true }).catch(() => null); if (r?.result?.value === u) break; if (k > 150) throw new Error(`no termina de cargar: ${u}`); }
      const { data } = await manda('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync(path.dirname(archivo), { recursive: true }); fs.writeFileSync(archivo, Buffer.from(data, 'base64'));
    },
    async cierra() {
      const fin = new Promise(r => p.once('exit', r)); ses = undefined; manda('Browser.close').catch(() => {}); const r = setTimeout(() => p.kill('SIGKILL'), 4000); await fin; clearTimeout(r);
      try { ws.close(); } catch { /* ya cerrado */ } try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* es una carpeta temporal */ }
    }
  };
}
