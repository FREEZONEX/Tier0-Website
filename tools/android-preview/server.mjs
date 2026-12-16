// Local only. Run PORT=4178 npm start first, then node tools/android-preview/server.mjs.
import http from 'node:http';
import { readFile } from 'node:fs/promises';

http
  .createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      res.setHeader('Cache-Control', 'no-store');
      if (url.pathname === '/' || url.pathname === '/simulate.js') {
        const script = url.pathname !== '/';
        res.setHeader('Content-Type', (script ? 'text/javascript' : 'text/html') + '; charset=utf-8');
        res.end(await readFile(new URL(script ? './simulate.js' : './index.html', import.meta.url)));
        return;
      }
      // Serve the real local page and assets. The device shim is never shipped in site/.
      const upstream = await fetch('http://127.0.0.1:4178' + url.pathname + url.search, {
        redirect: 'manual',
      });
      res.writeHead(upstream.status, {
        'Content-Type': upstream.headers.get('content-type') || 'text/plain',
      });
      if (url.pathname.replace(/\/$/, '') === '/download/android') {
        res.end((await upstream.text()).replace('<head>', '<head><script src="/simulate.js"></script>'));
      } else res.end(Buffer.from(await upstream.arrayBuffer()));
    } catch {
      res.end('请先在 4178 端口启动本地官网');
    }
  })
  .listen(4179, '127.0.0.1', () => console.log('http://127.0.0.1:4179/'));
