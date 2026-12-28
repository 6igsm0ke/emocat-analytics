/**
 * How long the response log keeps the user waiting, and what React does meanwhile.
 *   npm run build && npm run build:profiling
 *   node perf/interactions.mjs <label> [dist] [dist-profiling] [runs]
 */
import { chromium } from 'playwright-core';
import { writeFileSync, mkdirSync } from 'node:fs';
import { serve } from './serve.mjs';
const [label, prodDir = 'dist', profDir = 'dist-profiling', runsArg = '3'] = process.argv.slice(2);
const RUNS = Number(runsArg);
const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const PORTS = { prod: 4301, prof: 4302 };
const servers = [await serve(prodDir, PORTS.prod), await serve(profDir, PORTS.prof)];
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--disable-extensions', '--js-flags=--expose-gc'],
});

const session = () => {
  sessionStorage.setItem('emocat:token', 'mock-token-u-14');
  localStorage.setItem(
    'emocat:settings',
    JSON.stringify({ theme: 'light', notifyOnItemChanges: true, pollIntervalSec: 0, mockApi: { latencyMs: 0, failureRate: 0 } }),
  );
};
// The same bookkeeping React DevTools does: duration of each commit and which components rendered in it.
const hook = () => {
  window.__commits = [];
  const nameOf = (f) => {
    const t = f.elementType;
    return t?.displayName ?? t?.name ?? t?.type?.name ?? t?.render?.name ?? null;
  };
  const walk = (next, prev, out) => {
    if ([0, 1, 11, 14, 15].includes(next.tag) && (!prev || next.flags & 1)) {
      const n = nameOf(next);
      if (n) out[n] = (out[n] ?? 0) + 1;
    }
    if (prev && next.child === prev.child) return;
    for (let c = next.child; c; c = c.sibling) walk(c, c.alternate, out);
  };
  window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
    renderers: new Map(),
    supportsFiber: true,
    inject: () => 1,
    onCommitFiberUnmount() {},
    onPostCommitFiberRoot() {},
    onScheduleFiberRoot() {},
    onCommitFiberRoot(_id, root) {
      const out = {};
      walk(root.current, root.current.alternate, out);
      window.__commits.push({ ms: root.current.actualDuration, out });
    },
  };
};
// Input → next painted frame, measured from the event's own timestamp.
const latency = () => {
  window.__lat = [];
  const track = (type) =>
    window.addEventListener(
      type,
      (e) => {
        const t0 = e.timeStamp;
        requestAnimationFrame(() => {
          const ch = new MessageChannel();
          ch.port1.onmessage = () => window.__lat.push(performance.now() - t0);
          ch.port2.postMessage(0);
        });
      },
      true,
    );
  track('input');
  track('click');
};
const ROWS = '[data-testid="log-body"] [role="row"]';
async function newPage(kind) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(session);
  await ctx.addInitScript(kind === 'prof' ? hook : latency);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
  await page.goto(`http://127.0.0.1:${PORTS[kind]}/settings`);
  await page.getByRole('heading', { name: 'Settings' }).waitFor();
  await page.waitForTimeout(400);
  return { ctx, page };
}
const act = {
  flag: async (page, i) => page.locator(`${ROWS} input[type=checkbox]`).nth(i).click(),
  sort: async (page) => page.getByRole('columnheader', { name: /^Item/ }).getByRole('button').click(),
};
const settle = async (page, key) => {
  let prev = -1;
  for (let i = 0; i < 100; i++) {
    const n = await page.evaluate((k) => window[k].length, key);
    if (n === prev && n > 0) return;
    prev = n;
    await page.waitForTimeout(60);
  }
};

const lat = { open: [], type: [], sort: [], flag: [] },
  prof = { open: [], type: [], sort: [], flag: [] },
  comps = {},
  mem = { heap: [], nodes: [] },
  scroll = [];
for (let run = 0; run < RUNS; run++) {
  {
    // pass 1: production build, what the user waits for
    const { ctx, page } = await newPage('prod');
    lat.open.push(
      await page.evaluate(
        (sel) =>
          new Promise((done) => {
            const t0 = performance.now();
            document.querySelector('a[href="/responses"]').click();
            const poll = () =>
              document.querySelector(sel)
                ? requestAnimationFrame(() => {
                    const ch = new MessageChannel();
                    ch.port1.onmessage = () => done(performance.now() - t0);
                    ch.port2.postMessage(0);
                  })
                : requestAnimationFrame(poll);
            poll();
          }),
        ROWS,
      ),
    );
    await page.waitForTimeout(300);
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Performance.enable');
    await cdp.send('HeapProfiler.collectGarbage');
    const m = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]));
    mem.heap.push(m.JSHeapUsedSize / 1048576);
    mem.nodes.push(await page.evaluate(() => document.querySelectorAll('*').length));
    const take = async (key, fn) => {
      await page.evaluate(() => {
        window.__lat = [];
      });
      await fn();
      await settle(page, '__lat');
      lat[key].push(Math.max(...(await page.evaluate(() => window.__lat))));
    };
    for (const i of [0, 3]) await take('flag', () => act.flag(page, i));
    for (let k = 0; k < 2; k++) await take('sort', () => act.sort(page));
    await page.mouse.move(700, 700);
    scroll.push(
      await page.evaluate(
        () =>
          new Promise((done) => {
            const el = document.querySelector('[data-testid="log-body"]');
            const box = el.scrollHeight > el.clientHeight + 5 ? el : el.querySelector('*');
            const gaps = [];
            let last = performance.now(),
              n = 0;
            const step = () => {
              const t = performance.now();
              if (n) gaps.push(t - last);
              last = t;
              box.scrollTop += 240;
              if (++n < 90) requestAnimationFrame(step);
              else done({ worst: Math.max(...gaps), slow: gaps.filter((g) => g > 25).length, moved: box.scrollTop });
            };
            requestAnimationFrame(step);
          }),
      ),
    );
    await page.getByLabel('Search answers').focus();
    await page.waitForTimeout(150);
    for (const ch of 's-01') await take('type', () => page.keyboard.type(ch));
    await ctx.close();
  }
  {
    // pass 2: profiling build, what React does
    const { ctx, page } = await newPage('prof');
    const take = async (key, fn) => {
      await page.evaluate(() => {
        window.__commits = [];
      });
      await fn();
      await settle(page, '__commits');
      const c = await page.evaluate(() => window.__commits);
      prof[key].push(c.reduce((s, x) => s + x.ms, 0));
      const out = {};
      for (const x of c) for (const [n, v] of Object.entries(x.out)) out[n] = (out[n] ?? 0) + v;
      comps[key] = {
        commits: c.length,
        total: Object.values(out).reduce((a, b) => a + b, 0),
        top: Object.entries(out)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 6),
      };
    };
    await take('open', async () => {
      await page.evaluate(() => document.querySelector('a[href="/responses"]').click());
      await page.waitForSelector(ROWS);
    });
    for (const i of [0, 3]) await take('flag', () => act.flag(page, i));
    for (let k = 0; k < 2; k++) await take('sort', () => act.sort(page));
    await page.getByLabel('Search answers').focus();
    await page.waitForTimeout(150);
    for (const ch of 's-01') await take('type', () => page.keyboard.type(ch));
    await ctx.close();
  }
}
await browser.close();
servers.forEach((s) => s.close());
const med = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, +median(v).toFixed(1)]));
const range = (o) =>
  Object.fromEntries(Object.entries(o).map(([k, v]) => [k, [+Math.min(...v).toFixed(1), +Math.max(...v).toFixed(1)]]));
const result = {
  label,
  runs: RUNS,
  latencyMs: med(lat),
  latencyRange: range(lat),
  reactMs: med(prof),
  reactRange: range(prof),
  components: comps,
  heapMB: +median(mem.heap).toFixed(1),
  domElements: median(mem.nodes),
  scroll: {
    worstFrame: +median(scroll.map((s) => s.worst)).toFixed(1),
    slowFrames: median(scroll.map((s) => s.slow)),
    moved: median(scroll.map((s) => s.moved)),
  },
};
mkdirSync('perf/results', { recursive: true });
writeFileSync(`perf/results/${label}.json`, JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 1));
