// Static server for a build: gzip, long cache for hashed assets, SPA fallback.  node serve.mjs <dir> <port>
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, resolve, sep } from 'node:path';
import { gzipSync } from 'node:zlib';
const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.map': 'application/json',
};
export function serve(dir, port) {
  const root = resolve(dir);
  const cache = new Map();
  const server = http.createServer(async (req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let file = join(root, path);
    if (!file.startsWith(root)) {
      res.writeHead(403).end();
      return;
    }
    try {
      if ((await stat(file)).isDirectory()) throw 0;
    } catch {
      if (extname(path)) {
        res.writeHead(404).end();
        return;
      }
      file = join(root, 'index.html');
    }
    if (!cache.has(file)) cache.set(file, gzipSync(await readFile(file)));
    res.writeHead(200, {
      'content-type': TYPES[extname(file)] ?? 'application/octet-stream',
      'content-encoding': 'gzip',
      'cache-control': file.includes(sep + 'assets' + sep) ? 'public, max-age=31536000, immutable' : 'no-cache',
    });
    res.end(cache.get(file));
  });
  return new Promise((ok) => server.listen(port, '127.0.0.1', () => ok(server)));
}
if (process.argv[1]?.endsWith('serve.mjs')) {
  await serve(process.argv[2], Number(process.argv[3]));
  console.log('serving', process.argv[2], process.argv[3]);
}
