/**
 * First load on a slow connection (1.6 Mbit/s, 150 ms) and a CPU slowed down four times.
 *   npm run build && node perf/load.mjs <label> [dist] [port] [runs]
 */
import { chromium } from 'playwright-core';
import { mkdirSync, writeFileSync } from 'node:fs';
import { serve } from './serve.mjs';

const [label, dir = 'dist', port = '4311', runsArg = '3'] = process.argv.slice(2);
const median = (xs) => [...xs].sort((a, b) => a - b)[xs.length >> 1];
const server = await serve(dir, Number(port));
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-extensions'] });
const session = () => {
  sessionStorage.setItem('emocat:token', 'mock-token-u-14');
  localStorage.setItem(
    'emocat:settings',
    JSON.stringify({ theme: 'light', notifyOnItemChanges: true, pollIntervalSec: 0, mockApi: { latencyMs: 0, failureRate: 0 } }),
  );
};
const ROUTES = {
  '/login': { ready: 'button[type=submit]', auth: false },
  '/responses': { ready: '[data-testid="log-body"] [role="row"]', auth: true },
};
const out = {};
for (const [route, { ready, auth }] of Object.entries(ROUTES)) {
  const runs = [];
  for (let i = 0; i < Number(runsArg); i++) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    if (auth) await ctx.addInitScript(session);
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Network.enable');
    // Lighthouse's "slow 4G" and a CPU four times slower than this computer.
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 150,
      downloadThroughput: (1.6 * 1024 * 1024) / 8,
      uploadThroughput: (750 * 1024) / 8,
    });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const scripts = new Map();
    let bytes = 0;
    cdp.on('Network.responseReceived', (e) => {
      if (e.type === 'Script' && e.response.url.includes('/assets/')) scripts.set(e.requestId, e.response.url.split('/').pop());
    });
    cdp.on('Network.loadingFinished', (e) => {
      if (scripts.has(e.requestId)) bytes += e.encodedDataLength;
    });
    await page.goto(`http://127.0.0.1:${port}${route}`, { waitUntil: 'commit' });
    await page.waitForSelector(ready, { timeout: 90000 });
    const shown = await page.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => setTimeout(() => done(performance.now()), 0))),
    );
    await page.waitForTimeout(400);
    runs.push({ shownMs: Math.round(shown), jsKB: Math.round(bytes / 1024), files: [...scripts.values()].sort() });
    await ctx.close();
  }
  out[route] = {
    shownMs: median(runs.map((r) => r.shownMs)),
    range: [Math.min(...runs.map((r) => r.shownMs)), Math.max(...runs.map((r) => r.shownMs))],
    jsKB: median(runs.map((r) => r.jsKB)),
    files: runs[0].files,
  };
}
await browser.close();
server.close();
mkdirSync('perf/results', { recursive: true });
writeFileSync(`perf/results/load-${label}.json`, JSON.stringify(out, null, 2));
console.log(label, JSON.stringify(out));
