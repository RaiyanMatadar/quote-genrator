#!/usr/bin/env node
/**
 * Verification harness for Quote Generator Free (Astro 7 + React 19 + Tailwind CSS v4).
 * Zero external npm dependencies; uses Node 24 built-ins + headless Chrome/Edge CDP.
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import net from 'node:net';
import http from 'node:http';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../../..');
const ASTRO_BIN = path.join(REPO_ROOT, 'node_modules', 'astro', 'bin', 'astro.mjs');
const STATE_DIR = path.join(os.tmpdir(), 'verify-quote-generator');
const STATE_FILE = path.join(STATE_DIR, 'current.json');

const EXPECTED_DIST_FILES = [
  'index.html',
  'about/index.html',
  'contact/index.html',
  'privacy-policy/index.html',
  'terms/index.html',
  '404.html',
  '500.html',
  'sitemap.xml',
  'sitemap-index.xml',
];

const EXPECTED_ROUTES = [
  { path: '/', titleIncludes: 'Quote & Invoice Generator', hasMain: true, canonical: 'https://quotegeneratorfree.com/' },
  { path: '/about/', titleIncludes: 'About Us', hasMain: true, canonical: 'https://quotegeneratorfree.com/about/' },
  { path: '/contact/', titleIncludes: 'Contact Us', hasMain: true, canonical: 'https://quotegeneratorfree.com/contact/' },
  { path: '/privacy-policy/', titleIncludes: 'Privacy Policy', hasMain: true, canonical: 'https://quotegeneratorfree.com/privacy-policy/' },
  { path: '/terms/', titleIncludes: 'Terms', hasMain: true, canonical: 'https://quotegeneratorfree.com/terms/' },
  { path: '/404.html', titleIncludes: '404', hasMain: true, noindex: true },
  { path: '/500.html', titleIncludes: '500', hasMain: true, noindex: true },
  { path: '/sitemap.xml', xmlTag: '<sitemapindex' },
  { path: '/sitemap-0.xml', xmlTag: '<urlset' },
  { path: '/sitemap-index.xml', xmlTag: '<sitemapindex' },
];

function parseArgs(argv) {
  const positionals = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        flags[key] = true;
      } else {
        flags[key] = next;
        i++;
      }
    } else {
      positionals.push(token);
    }
  }
  return { positionals, flags };
}

function fail(message, code = 1) {
  console.error(`ERROR: ${message}`);
  process.exit(code);
}

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function readState() {
  if (!fs.existsSync(STATE_FILE)) return null;
  try {
    return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
  } catch {
    return null;
  }
}

function isPidAlive(pid) {
  if (!pid || typeof pid !== 'number') return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function killPidTree(pid) {
  if (!pid || typeof pid !== 'number') return;
  if (process.platform === 'win32') {
    spawnSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore' });
  } else {
    try {
      process.kill(-pid, 'SIGTERM');
    } catch {
      try {
        process.kill(pid, 'SIGTERM');
      } catch {}
    }
  }
}

function findBrowserExecutable() {
  const candidates =
    process.platform === 'win32'
      ? [
          'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
          'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
          'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
          'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
        ]
      : process.platform === 'darwin'
      ? [
          '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
          '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
        ]
      : ['google-chrome', 'chromium', 'chromium-browser', 'microsoft-edge'];

  for (const candidate of candidates) {
    if (path.isAbsolute(candidate)) {
      if (fs.existsSync(candidate)) return candidate;
    } else {
      const res = spawnSync('which', [candidate], { encoding: 'utf8' });
      if (res.status === 0 && res.stdout.trim()) return res.stdout.trim();
    }
  }
  return null;
}

function isPortAvailable(port, host = '127.0.0.1') {
  return new Promise((resolve) => {
    const srv = net.createServer();
    srv.once('error', () => resolve(false));
    srv.once('listening', () => {
      srv.close(() => resolve(true));
    });
    srv.listen(port, host);
  });
}

async function findFreePort(preferredPort = 4322, avoidPort = 4321) {
  let port = preferredPort;
  for (let i = 0; i < 40; i++) {
    if (port !== avoidPort && (await isPortAvailable(port))) {
      return port;
    }
    port++;
  }
  throw new Error('Could not find a free local port.');
}

async function waitForHttpOk(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return res;
    } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

function runSyncCommand(cmd, args, label) {
  console.log(`==> ${label}: ${cmd} ${args.join(' ')}`);
  const res = spawnSync(cmd, args, {
    cwd: REPO_ROOT,
    stdio: 'inherit',
    shell: process.platform === 'win32' && !cmd.endsWith('.exe') && cmd !== process.execPath,
  });
  if (res.status !== 0) {
    fail(`${label} exited with code ${res.status ?? 1}`);
  }
}

async function cmdGate() {
  if (!fs.existsSync(ASTRO_BIN)) {
    fail(`Astro CLI not found at ${ASTRO_BIN}. Run npm install first.`);
  }
  runSyncCommand(process.execPath, [ASTRO_BIN, 'check'], 'Astro typecheck & diagnostics');
  const tscBin = path.join(REPO_ROOT, 'node_modules', 'typescript', 'bin', 'tsc');
  runSyncCommand(process.execPath, [tscBin, '--noEmit'], 'TypeScript strict check');
  runSyncCommand(process.execPath, [ASTRO_BIN, 'build'], 'Astro production build');

  const distDir = path.join(REPO_ROOT, 'dist');
  const missing = EXPECTED_DIST_FILES.filter((rel) => !fs.existsSync(path.join(distDir, rel)));
  if (missing.length > 0) {
    fail(`Missing expected dist outputs: ${missing.join(', ')}`);
  }
  console.log(`PASS: gate succeeded. Verified ${EXPECTED_DIST_FILES.length} dist artifacts.`);
}

// ---------------- CDP Client ----------------
class CdpClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();
    this.ws = null;
  }

  async connect() {
    await new Promise((resolve, reject) => {
      const ws = new WebSocket(this.wsUrl);
      this.ws = ws;
      ws.addEventListener('open', () => resolve());
      ws.addEventListener('error', (err) => reject(err));
      ws.addEventListener('message', (event) => {
        const msg = JSON.parse(String(event.data));
        if (msg.id) {
          const entry = this.pending.get(msg.id);
          if (entry) {
            this.pending.delete(msg.id);
            if (msg.error) entry.reject(new Error(`${msg.error.message} (${msg.error.code})`));
            else entry.resolve(msg.result);
          }
        } else if (msg.method) {
          const handlers = this.listeners.get(msg.method) || [];
          for (const h of handlers) h(msg.params);
        }
      });
    });
  }

  on(method, fn) {
    const arr = this.listeners.get(method) || [];
    arr.push(fn);
    this.listeners.set(method, arr);
  }

  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = this.nextId++;
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  close() {
    if (this.ws) {
      try {
        this.ws.close();
      } catch {}
    }
  }
}

// ---------------- Background Daemon ----------------
async function runDaemon(flags) {
  const port = Number(flags.port);
  const mode = flags.mode || 'preview';
  const runId = flags['run-id'];
  const bridgePort = Number(flags['bridge-port']);
  const userDataDir = flags['user-data-dir'];
  const artifactsDir = flags['artifacts-dir'];

  ensureDir(STATE_DIR);
  ensureDir(userDataDir);
  ensureDir(artifactsDir);

  const astroArgs =
    mode === 'dev'
      ? [ASTRO_BIN, 'dev', '--port', String(port), '--host', '127.0.0.1', '--ignore-lock']
      : [ASTRO_BIN, 'preview', '--port', String(port), '--host', '127.0.0.1', '--ignore-lock'];

  const serverChild = spawn(process.execPath, astroArgs, {
    cwd: REPO_ROOT,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let serverExited = false;
  let serverLogs = '';
  serverChild.stdout.on('data', (d) => {
    serverLogs = (serverLogs + d.toString()).slice(-4000);
  });
  serverChild.stderr.on('data', (d) => {
    serverLogs = (serverLogs + d.toString()).slice(-4000);
  });
  serverChild.on('exit', () => {
    serverExited = true;
  });

  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await waitForHttpOk(`${baseUrl}/`, 20000);
  } catch (err) {
    killPidTree(serverChild.pid);
    throw new Error(`Astro ${mode} server failed to start on ${baseUrl}: ${err.message}\n${serverLogs}`);
  }
  if (serverExited) {
    throw new Error(`Astro ${mode} server exited unexpectedly.\n${serverLogs}`);
  }

  const browserExe = findBrowserExecutable();
  if (!browserExe) {
    killPidTree(serverChild.pid);
    throw new Error('No Chrome or Edge executable found.');
  }

  const chromeChild = spawn(
    browserExe,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-background-networking',
      '--window-size=1440,900',
      '--remote-debugging-port=0',
      `--user-data-dir=${userDataDir}`,
      'about:blank',
    ],
    {
      cwd: REPO_ROOT,
      stdio: 'ignore',
    }
  );

  // Wait for DevToolsActivePort written by Chrome/Edge
  const dtFile = path.join(userDataDir, 'DevToolsActivePort');
  const startWait = Date.now();
  let cdpPort = null;
  while (Date.now() - startWait < 15000) {
    if (fs.existsSync(dtFile)) {
      const lines = fs.readFileSync(dtFile, 'utf8').trim().split(/\r?\n/);
      if (lines[0] && /^\d+$/.test(lines[0].trim())) {
        cdpPort = Number(lines[0].trim());
        break;
      }
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  if (!cdpPort) {
    killPidTree(chromeChild.pid);
    killPidTree(serverChild.pid);
    throw new Error('Browser did not publish DevToolsActivePort in time.');
  }

  const targetsRes = await waitForHttpOk(`http://127.0.0.1:${cdpPort}/json/list`, 10000);
  const targets = await targetsRes.json();
  const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
  if (!pageTarget?.webSocketDebuggerUrl) {
    killPidTree(chromeChild.pid);
    killPidTree(serverChild.pid);
    throw new Error('No inspectable page target found.');
  }

  const cdp = new CdpClient(pageTarget.webSocketDebuggerUrl);
  await cdp.connect();
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Log.enable');
  await cdp.send('Network.enable');
  await cdp.send('Accessibility.enable');
  await cdp.send('DOM.enable');

  const errors = [];
  cdp.on('Runtime.consoleAPICalled', (p) => {
    if (p.type === 'error' || p.type === 'assert') {
      const text = (p.args || []).map((a) => a.value ?? a.description ?? '').join(' ');
      errors.push({ kind: `console.${p.type}`, text, ts: new Date().toISOString() });
    }
  });
  cdp.on('Runtime.exceptionThrown', (p) => {
    const desc = p.exceptionDetails?.exception?.description || p.exceptionDetails?.text || 'Uncaught exception';
    errors.push({ kind: 'exception', text: desc, ts: new Date().toISOString() });
  });
  cdp.on('Log.entryAdded', (p) => {
    if (p.entry?.level === 'error') {
      errors.push({ kind: 'browser-log', text: `${p.entry.text} (${p.entry.url || ''})`, ts: new Date().toISOString() });
    }
  });
  cdp.on('Network.responseReceived', (p) => {
    if (p.response?.status >= 400 && !p.response.url.includes('/nonexistent-verify-check')) {
      errors.push({ kind: 'http-error', text: `${p.response.status} ${p.response.url}`, ts: new Date().toISOString() });
    }
  });
  cdp.on('Network.loadingFailed', (p) => {
    if (!p.canceled) {
      errors.push({ kind: 'network-failed', text: p.errorText || 'Network loading failed', ts: new Date().toISOString() });
    }
  });

  async function evalInPage(expression) {
    const res = await cdp.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (res.exceptionDetails) {
      throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text || 'Evaluation failed');
    }
    return res.result?.value;
  }

  async function resolveElementScript({ role, name, selector, label }) {
    const argsJson = JSON.stringify({ role: role || null, name: name || null, selector: selector || null, label: label || null });
    return `(() => {
      const q = ${argsJson};
      function isVisible(el) {
        if (!el || el.nodeType !== 1) return false;
        const st = getComputedStyle(el);
        if (st.display === 'none' || st.visibility === 'hidden' || Number(st.opacity) === 0) return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      }
      function accessibleName(el) {
        const aria = el.getAttribute('aria-label');
        if (aria) return aria.trim();
        const labelledBy = el.getAttribute('aria-labelledby');
        if (labelledBy) {
          const txt = labelledBy.split(/\\s+/).map(id => document.getElementById(id)?.innerText || '').join(' ').trim();
          if (txt) return txt;
        }
        if (el.id) {
          const lbl = document.querySelector('label[for="' + CSS.escape(el.id) + '"]');
          if (lbl) return lbl.innerText.trim();
        }
        const wrapLabel = el.closest('label');
        if (wrapLabel) return wrapLabel.innerText.trim();
        if (el.innerText && el.innerText.trim()) return el.innerText.trim();
        if (el.getAttribute('title')) return el.getAttribute('title').trim();
        if (el.getAttribute('placeholder')) return el.getAttribute('placeholder').trim();
        return '';
      }
      function implicitRole(el) {
        const explicit = el.getAttribute('role');
        if (explicit) return explicit;
        const tag = el.tagName.toLowerCase();
        if (tag === 'button') return 'button';
        if (tag === 'a' && el.hasAttribute('href')) return 'link';
        if (tag === 'select') return 'combobox';
        if (tag === 'textarea') return 'textbox';
        if (tag === 'input') {
          const type = (el.getAttribute('type') || 'text').toLowerCase();
          if (type === 'checkbox') return 'checkbox';
          if (type === 'radio') return 'radio';
          if (type === 'number') return 'spinbutton';
          if (type === 'button' || type === 'submit' || type === 'reset') return 'button';
          return 'textbox';
        }
        return '';
      }
      let target = null;
      if (q.selector) {
        const matches = Array.from(document.querySelectorAll(q.selector)).filter(isVisible);
        target = matches[0] || document.querySelector(q.selector);
      } else {
        const all = Array.from(document.querySelectorAll('button,a,input,select,textarea,[role]')).filter(isVisible);
        target = all.find(el => {
          const r = implicitRole(el);
          const n = accessibleName(el);
          const roleOk = !q.role || r === q.role || (q.role === 'textbox' && (r === 'spinbutton' || r === 'searchbox'));
          const targetName = q.name || q.label;
          const nameOk = !targetName || n === targetName || n.toLowerCase().includes(targetName.toLowerCase());
          return roleOk && nameOk;
        }) || null;
      }
      if (!target) return { found: false };
      target.scrollIntoView({ behavior: 'instant', block: 'center', inline: 'center' });
      const rect = target.getBoundingClientRect();
      window.__verifyTargetEl = target;
      return {
        found: true,
        tag: target.tagName.toLowerCase(),
        role: implicitRole(target),
        name: accessibleName(target),
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
    })()`;
  }

  function formatAxTree(nodes) {
    const byId = new Map(nodes.map((n) => [n.nodeId, n]));
    const root = nodes[0];
    if (!root) return '(empty accessibility tree)';
    const lines = [];
    const interestingRoles = new Set([
      'RootWebArea', 'banner', 'navigation', 'main', 'contentinfo', 'heading',
      'button', 'link', 'textbox', 'spinbutton', 'combobox', 'checkbox', 'radio',
      'radiogroup', 'dialog', 'alert', 'status', 'table', 'row', 'columnheader', 'cell',
    ]);
    function walk(node, depth) {
      if (!node || node.ignored) {
        for (const cid of node?.childIds || []) walk(byId.get(cid), depth);
        return;
      }
      const role = node.role?.value || '';
      const name = node.name?.value || '';
      if (interestingRoles.has(role) || name) {
        const indent = '  '.repeat(Math.min(depth, 10));
        const label = name ? ` "${name.replace(/\s+/g, ' ').slice(0, 100)}"` : '';
        lines.push(`${indent}- ${role}${label}`);
      }
      for (const cid of node.childIds || []) {
        walk(byId.get(cid), depth + 1);
      }
    }
    walk(root, 0);
    return lines.join('\n');
  }

  const server = http.createServer(async (req, res) => {
    const sendJson = (status, data) => {
      res.writeHead(status, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(data));
    };

    try {
      if (req.method === 'GET' && req.url === '/health') {
        const pageInfo = await evalInPage(`({ url: location.href, title: document.title })`);
        return sendJson(200, {
          ok: true,
          runId,
          mode,
          url: baseUrl,
          port,
          cdpPort,
          serverPid: serverChild.pid,
          chromePid: chromeChild.pid,
          bridgePid: process.pid,
          pageInfo,
        });
      }

      const chunks = [];
      for await (const c of req) chunks.push(c);
      const body = chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {};

      if (req.url === '/goto') {
        const targetUrl = body.url.startsWith('http') ? body.url : `${baseUrl}${body.url.startsWith('/') ? '' : '/'}${body.url}`;
        const loadPromise = new Promise((resolve) => {
          const handler = () => resolve();
          cdp.on('Page.loadEventFired', handler);
          setTimeout(resolve, 10000);
        });
        await cdp.send('Page.navigate', { url: targetUrl });
        await loadPromise;
        await new Promise((r) => setTimeout(r, 350));
        const info = await evalInPage(`({ url: location.href, title: document.title })`);
        return sendJson(200, { ok: true, ...info });
      }

      if (req.url === '/wait-hydrated') {
        const timeout = Number(body.timeoutMs || 10000);
        const start = Date.now();
        while (Date.now() - start < timeout) {
          const ready = await evalInPage(`Boolean(document.querySelector('#doc-title'))`);
          if (ready) {
            await new Promise((r) => setTimeout(r, 150));
            return sendJson(200, { ok: true, hydrated: true });
          }
          await new Promise((r) => setTimeout(r, 150));
        }
        return sendJson(500, { ok: false, error: 'Timed out waiting for React hydration (#doc-title).' });
      }

      if (req.url === '/click') {
        const info = await evalInPage(await resolveElementScript(body));
        if (!info?.found) {
          return sendJson(404, { ok: false, error: `Element not found: ${JSON.stringify(body)}` });
        }
        await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: info.x, y: info.y });
        await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: info.x, y: info.y, button: 'left', clickCount: 1 });
        await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: info.x, y: info.y, button: 'left', clickCount: 1 });
        await new Promise((r) => setTimeout(r, 200));
        return sendJson(200, { ok: true, clicked: info });
      }

      if (req.url === '/fill') {
        const info = await evalInPage(await resolveElementScript(body));
        if (!info?.found) {
          return sendJson(404, { ok: false, error: `Input element not found: ${JSON.stringify(body)}` });
        }
        // Focus & clear existing text, then insert real text via CDP so React 19 controlled inputs update cleanly
        await evalInPage(`(() => {
          const el = window.__verifyTargetEl;
          el.focus();
          const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
          const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
          if (setter) setter.call(el, '');
          else el.value = '';
          el.dispatchEvent(new Event('input', { bubbles: true }));
        })()`);
        if (String(body.value).length > 0) {
          await cdp.send('Input.insertText', { text: String(body.value) });
        }
        await new Promise((r) => setTimeout(r, 150));
        const actual = await evalInPage(`window.__verifyTargetEl?.value`);
        return sendJson(200, { ok: true, filled: info, value: actual });
      }

      if (req.url === '/select') {
        const info = await evalInPage(await resolveElementScript({ role: 'combobox', name: body.label, selector: body.selector }));
        if (!info?.found) {
          return sendJson(404, { ok: false, error: `Select element not found: ${JSON.stringify(body)}` });
        }
        const selected = await evalInPage(`(() => {
          const el = window.__verifyTargetEl;
          const val = ${JSON.stringify(String(body.value))};
          const opt = Array.from(el.options).find(o => o.value === val || o.text.trim() === val);
          if (!opt) return null;
          el.value = opt.value;
          el.dispatchEvent(new Event('change', { bubbles: true }));
          return { value: el.value, text: opt.text.trim() };
        })()`);
        if (!selected) return sendJson(400, { ok: false, error: `Option "${body.value}" not found.` });
        await new Promise((r) => setTimeout(r, 200));
        return sendJson(200, { ok: true, selected });
      }

      if (req.url === '/press') {
        await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: body.key });
        await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: body.key });
        await new Promise((r) => setTimeout(r, 150));
        return sendJson(200, { ok: true, key: body.key });
      }

      if (req.url === '/text') {
        const text = await evalInPage(`(document.querySelector(${JSON.stringify(body.selector || 'main')}) || document.body).innerText`);
        return sendJson(200, { ok: true, text });
      }

      if (req.url === '/eval') {
        const value = await evalInPage(body.expr);
        return sendJson(200, { ok: true, value });
      }

      if (req.url === '/snapshot') {
        const ax = await cdp.send('Accessibility.getFullAXTree');
        const info = await evalInPage(`({ url: location.href, title: document.title, lang: document.documentElement.lang, dir: document.documentElement.dir, dark: document.documentElement.classList.contains('dark') })`);
        const content = [
          `URL: ${info.url}`,
          `Title: ${info.title}`,
          `Lang/Dir/Theme: lang=${info.lang} dir=${info.dir} dark=${info.dark}`,
          `Console/Network Errors: ${errors.length}`,
          ...(errors.length ? errors.map((e) => `  - [${e.kind}] ${e.text}`) : []),
          '',
          'ARIA Tree:',
          formatAxTree(ax.nodes || []),
        ].join('\n');
        const outPath = path.isAbsolute(body.outPath) ? body.outPath : path.join(artifactsDir, body.outPath);
        ensureDir(path.dirname(outPath));
        fs.writeFileSync(outPath, content, 'utf8');
        return sendJson(200, { ok: true, path: outPath, errorCount: errors.length });
      }

      if (req.url === '/screenshot') {
        let clip;
        if (body.fullPage) {
          const metrics = await cdp.send('Page.getLayoutMetrics');
          const contentSize = metrics.cssContentSize || metrics.contentSize;
          clip = { x: 0, y: 0, width: contentSize.width, height: contentSize.height, scale: 1 };
        }
        const shot = await cdp.send('Page.captureScreenshot', {
          format: 'png',
          ...(clip ? { clip } : {}),
          captureBeyondViewport: Boolean(body.fullPage),
        });
        const outPath = path.isAbsolute(body.outPath) ? body.outPath : path.join(artifactsDir, body.outPath);
        ensureDir(path.dirname(outPath));
        fs.writeFileSync(outPath, Buffer.from(shot.data, 'base64'));
        return sendJson(200, { ok: true, path: outPath });
      }

      if (req.url === '/errors') {
        const list = [...errors];
        if (body.clear) errors.length = 0;
        return sendJson(200, { ok: true, count: list.length, errors: list });
      }

      if (req.url === '/shutdown') {
        sendJson(200, { ok: true });
        cdp.close();
        killPidTree(chromeChild.pid);
        killPidTree(serverChild.pid);
        setTimeout(() => {
          try {
            fs.rmSync(userDataDir, { recursive: true, force: true });
          } catch {}
          server.close(() => process.exit(0));
          process.exit(0);
        }, 150);
        return;
      }

      return sendJson(404, { ok: false, error: `Unknown command ${req.url}` });
    } catch (err) {
      return sendJson(500, { ok: false, error: err.message });
    }
  });

  await new Promise((resolve) => server.listen(bridgePort, '127.0.0.1', resolve));

  const state = {
    runId,
    mode,
    port,
    url: baseUrl,
    bridgePort,
    bridgePid: process.pid,
    serverPid: serverChild.pid,
    chromePid: chromeChild.pid,
    userDataDir,
    artifactsDir,
    startedAt: new Date().toISOString(),
  };
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), 'utf8');
  return state;
}

// ---------------- Client Commands ----------------
async function callBridge(endpoint, payload = null) {
  const state = readState();
  if (!state) {
    fail('No active verification instance. Run `launch` first.');
  }
  const url = `http://127.0.0.1:${state.bridgePort}${endpoint}`;
  let res;
  try {
    res = await fetch(url, {
      method: payload === null ? 'GET' : 'POST',
      headers: payload === null ? undefined : { 'Content-Type': 'application/json' },
      body: payload === null ? undefined : JSON.stringify(payload),
    });
  } catch (err) {
    fail(`Verification bridge unreachable on port ${state.bridgePort}: ${err.message}`);
  }
  const data = await res.json();
  if (!res.ok || !data.ok) {
    fail(data.error || `Command ${endpoint} failed with status ${res.status}`);
  }
  return { state, data };
}

async function cmdLaunch(flags) {
  const existing = readState();
  if (existing && isPidAlive(existing.bridgePid)) {
    fail(`Verification instance already running (runId=${existing.runId}, url=${existing.url}). Run \`cleanup\` first.`);
  }
  const mode = flags.mode === 'dev' ? 'dev' : 'preview';
  if (mode === 'preview' && !fs.existsSync(path.join(REPO_ROOT, 'dist', 'index.html'))) {
    fail('dist/index.html not found. Run `npm run build` or `verify.mjs gate` before launching preview.');
  }

  const preferredPort = Number(flags.port || 4322);
  if (preferredPort === 4321 && !(await isPortAvailable(4321))) {
    fail('Refusing to use port 4321: user dev server is running there. Use isolated port 4322+.');
  }

  const port = await findFreePort(preferredPort, 4321);
  const bridgePort = await findFreePort(port + 1000, 4321);
  const runId = flags['run-id'] || `run-${Date.now()}`;
  const userDataDir = path.join(os.tmpdir(), `verify-quote-generator-profile-${runId}`);
  const artifactsDir = flags['artifacts-dir']
    ? path.resolve(flags['artifacts-dir'])
    : path.join(os.tmpdir(), 'verify-quote-generator-artifacts', runId);

  ensureDir(STATE_DIR);
  ensureDir(artifactsDir);
  if (fs.existsSync(STATE_FILE)) fs.unlinkSync(STATE_FILE);

  if (flags.foreground) {
    const state = await runDaemon({
      port: String(port),
      mode,
      'run-id': runId,
      'bridge-port': String(bridgePort),
      'user-data-dir': userDataDir,
      'artifacts-dir': artifactsDir,
    });
    console.log(JSON.stringify(state, null, 2));
    // Stay alive until /shutdown or signal
    await new Promise(() => {});
    return;
  }

  const daemon = spawn(
    process.execPath,
    [
      __filename,
      '_daemon',
      '--port',
      String(port),
      '--mode',
      mode,
      '--run-id',
      runId,
      '--bridge-port',
      String(bridgePort),
      '--user-data-dir',
      userDataDir,
      '--artifacts-dir',
      artifactsDir,
    ],
    {
      cwd: REPO_ROOT,
      detached: true,
      stdio: 'ignore',
    }
  );
  daemon.unref();

  const start = Date.now();
  while (Date.now() - start < 25000) {
    if (fs.existsSync(STATE_FILE)) {
      const state = readState();
      if (state?.runId === runId) {
        try {
          const r = await fetch(`http://127.0.0.1:${bridgePort}/health`);
          if (r.ok) {
            console.log(JSON.stringify(state, null, 2));
            return;
          }
        } catch {}
      }
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  killPidTree(daemon.pid);
  fail('Timed out waiting for verification daemon to become healthy.');
}

async function cmdDoctor(flags = {}) {
  let state = readState();
  if (!state && flags.wait) {
    const start = Date.now();
    while (Date.now() - start < 20000) {
      state = readState();
      if (state && isPidAlive(state.bridgePid)) {
        try {
          const r = await fetch(`http://127.0.0.1:${state.bridgePort}/health`);
          if (r.ok) break;
        } catch {}
      }
      await new Promise((r) => setTimeout(r, 250));
    }
  }
  if (!state) {
    fail('Doctor FAILED: no active verification instance (run `launch`).');
  }
  const checks = {
    bridgeAlive: isPidAlive(state.bridgePid),
    serverAlive: isPidAlive(state.serverPid),
    chromeAlive: isPidAlive(state.chromePid),
    isolatedPort: state.port !== 4321,
  };
  if (!checks.bridgeAlive || !checks.serverAlive || !checks.chromeAlive || !checks.isolatedPort) {
    fail(`Doctor FAILED: ${JSON.stringify({ state, checks })}`);
  }
  const { data } = await callBridge('/health');
  const homeRes = await fetch(`${state.url}/`);
  const homeHtml = await homeRes.text();
  if (!homeRes.ok || !homeHtml.includes('Quote & Invoice Generator')) {
    fail(`Doctor FAILED: ${state.url}/ returned status ${homeRes.status} without expected title.`);
  }
  console.log(
    JSON.stringify(
      {
        healthy: true,
        runId: state.runId,
        mode: state.mode,
        url: state.url,
        artifactsDir: state.artifactsDir,
        pids: { bridge: state.bridgePid, server: state.serverPid, chrome: state.chromePid },
        currentPage: data.pageInfo,
      },
      null,
      2
    )
  );
}

async function cmdRoutes() {
  const state = readState();
  if (!state) fail('No active verification instance. Run `launch` first.');
  const results = [];
  for (const route of EXPECTED_ROUTES) {
    const res = await fetch(`${state.url}${route.path}`);
    const body = await res.text();
    if (!res.ok) fail(`Route ${route.path} returned HTTP ${res.status}`);
    if (route.titleIncludes && !body.includes(route.titleIncludes)) {
      fail(`Route ${route.path} missing expected title text "${route.titleIncludes}"`);
    }
    if (route.canonical && !body.includes(`<link rel="canonical" href="${route.canonical}"`)) {
      fail(`Route ${route.path} missing canonical URL ${route.canonical}`);
    }
    if (route.noindex && !body.includes('noindex')) {
      fail(`Route ${route.path} missing noindex directive`);
    }
    if (route.hasMain && !body.includes('<main')) {
      fail(`Route ${route.path} missing <main> landmark`);
    }
    if (route.xmlTag && !body.includes(route.xmlTag)) {
      fail(`Route ${route.path} missing XML tag ${route.xmlTag}`);
    }
    results.push({ path: route.path, status: res.status, bytes: body.length });
  }
  const notFoundRes = await fetch(`${state.url}/nonexistent-verify-check/`);
  if (notFoundRes.status !== 404) {
    fail(`Expected 404 for unknown route, got ${notFoundRes.status}`);
  }
  results.push({ path: '/nonexistent-verify-check/', status: notFoundRes.status });
  console.log(JSON.stringify({ ok: true, checked: results.length, results }, null, 2));
}

async function cmdCleanup() {
  const state = readState();
  if (!state) {
    console.log('No active verification instance to clean up.');
    return;
  }
  try {
    await fetch(`http://127.0.0.1:${state.bridgePort}/shutdown`, { method: 'POST' });
    await new Promise((r) => setTimeout(r, 300));
  } catch {}

  for (const pid of [state.chromePid, state.serverPid, state.bridgePid]) {
    if (isPidAlive(pid)) killPidTree(pid);
  }
  try {
    if (state.userDataDir && fs.existsSync(state.userDataDir)) {
      fs.rmSync(state.userDataDir, { recursive: true, force: true });
    }
  } catch {}
  try {
    if (fs.existsSync(STATE_FILE)) fs.unlinkSync(STATE_FILE);
  } catch {}
  console.log(
    JSON.stringify(
      {
        cleaned: true,
        runId: state.runId,
        preservedArtifactsDir: state.artifactsDir,
      },
      null,
      2
    )
  );
}

async function main() {
  const { positionals, flags } = parseArgs(process.argv.slice(2));
  const [cmd, sub, ...rest] = positionals;

  if (cmd === '_daemon') return runDaemon(flags);
  if (cmd === 'gate') return cmdGate();
  if (cmd === 'launch') return cmdLaunch(flags);
  if (cmd === 'doctor') return cmdDoctor(flags);
  if (cmd === 'routes') return cmdRoutes();
  if (cmd === 'cleanup') return cmdCleanup();

  if (cmd === 'browser') {
    if (sub === 'goto') {
      const target = rest[0] || '/';
      const { data } = await callBridge('/goto', { url: target });
      console.log(JSON.stringify(data, null, 2));
      return;
    }
    if (sub === 'wait-hydrated') {
      const { data } = await callBridge('/wait-hydrated', { timeoutMs: Number(flags.timeout || 10000) });
      console.log(JSON.stringify(data, null, 2));
      return;
    }
    if (sub === 'click') {
      const { data } = await callBridge('/click', {
        role: flags.role,
        name: flags.name,
        selector: flags.selector,
      });
      console.log(JSON.stringify(data, null, 2));
      return;
    }
    if (sub === 'fill') {
      if (flags.value === undefined) fail('Missing --value for browser fill.');
      const { data } = await callBridge('/fill', {
        role: flags.role,
        name: flags.name,
        selector: flags.selector,
        value: flags.value,
      });
      console.log(JSON.stringify(data, null, 2));
      return;
    }
    if (sub === 'select') {
      if (flags.value === undefined) fail('Missing --value for browser select.');
      const { data } = await callBridge('/select', {
        label: flags.label || flags.name,
        selector: flags.selector,
        value: flags.value,
      });
      console.log(JSON.stringify(data, null, 2));
      return;
    }
    if (sub === 'press') {
      const { data } = await callBridge('/press', { key: flags.key || rest[0] });
      console.log(JSON.stringify(data, null, 2));
      return;
    }
    if (sub === 'text') {
      const { data } = await callBridge('/text', { selector: flags.selector });
      console.log(data.text);
      return;
    }
    if (sub === 'eval') {
      const expr = flags.expr || rest.join(' ');
      if (!expr) fail('Missing --expr for browser eval.');
      const { data } = await callBridge('/eval', { expr });
      console.log(JSON.stringify(data.value, null, 2));
      return;
    }
    if (sub === 'snapshot') {
      const outPath = flags.path || 'snapshot.aria.txt';
      const { data } = await callBridge('/snapshot', { outPath });
      console.log(JSON.stringify(data, null, 2));
      return;
    }
    if (sub === 'screenshot') {
      const outPath = flags.path || 'screenshot.png';
      const { data } = await callBridge('/screenshot', { outPath, fullPage: Boolean(flags['full-page']) });
      console.log(JSON.stringify(data, null, 2));
      return;
    }
    if (sub === 'errors') {
      const { data } = await callBridge('/errors', { clear: Boolean(flags.clear) });
      console.log(JSON.stringify(data, null, 2));
      if (flags.strict && data.count > 0) process.exit(1);
      return;
    }
  }

  console.log(`Usage:
  node .agents/skills/verify-quote-generator/scripts/verify.mjs gate
  node .agents/skills/verify-quote-generator/scripts/verify.mjs launch [--port 4322] [--mode preview|dev] [--run-id <id>]
  node .agents/skills/verify-quote-generator/scripts/verify.mjs doctor
  node .agents/skills/verify-quote-generator/scripts/verify.mjs routes
  node .agents/skills/verify-quote-generator/scripts/verify.mjs browser <goto|wait-hydrated|click|fill|select|press|text|eval|snapshot|screenshot|errors> ...
  node .agents/skills/verify-quote-generator/scripts/verify.mjs cleanup`);
}

main().catch((err) => {
  fail(err?.stack || err?.message || String(err));
});
