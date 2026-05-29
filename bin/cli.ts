#!/usr/bin/env node
import { createServer } from 'http';
import { readFileSync, existsSync } from 'fs';
import { join, resolve, extname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = join(__filename, '..');

const args = process.argv.slice(2);
const cmd = args[0];

if (cmd === 'serve') {
  const file = args[1];
  if (!file) {
    console.error('Usage: flowlens serve <diagram.json> [--port 9000] [--host 127.0.0.1]');
    process.exit(1);
  }

  const hostIdx = args.indexOf('--host');
  const host = hostIdx >= 0 ? args[hostIdx + 1] : '127.0.0.1';
  const portIdx = args.indexOf('--port');
  const port = portIdx >= 0 ? parseInt(args[portIdx + 1]) : 9000;

  if (host !== '127.0.0.1' && host !== 'localhost') {
    console.error(`Warning: binding to ${host} exposes the server to the network`);
  }

  const diagramPath = resolve(file);
  if (!existsSync(diagramPath)) {
    console.error(`File not found: ${diagramPath}`);
    process.exit(1);
  }

  const diagram = readFileSync(diagramPath, 'utf-8');
  const distDir = join(__dirname, '..', 'dist');

  const MIME: Record<string, string> = {
    '.html': 'text/html',
    '.js': 'application/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
  };

  const html = `<!DOCTYPE html>
<html><head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>flowlens</title>
<style>*{margin:0;padding:0;box-sizing:border-box}html,body{width:100%;height:100%;overflow:hidden;background:#0d1117}canvas{display:block;width:100%;height:100%}</style>
</head><body>
<canvas id="canvas"></canvas>
<script type="application/json" id="flowlens-data">${escapeJSON(diagram)}</script>
<script type="module">
import{FlowLens}from'./flowlens.js';
const d=JSON.parse(document.getElementById('flowlens-data').textContent);
const fl=new FlowLens(document.getElementById('canvas'),d);
fl.play();
</script>
</body></html>`;

  const origin = `http://${host === '0.0.0.0' ? 'localhost' : host}:${port}`;

  const server = createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', origin);

    if (req.url === '/' || req.url === '/index.html') {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(html);
    } else {
      const filePath = join(distDir, req.url || '');
      if (existsSync(filePath)) {
        const ext = extname(filePath);
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'text/plain' });
        res.end(readFileSync(filePath));
      } else {
        res.writeHead(404);
        res.end('Not found');
      }
    }
  });

  server.listen(port, host, () => {
    const url = `http://${host === '0.0.0.0' ? 'localhost' : host}:${port}`;
    console.log(`flowlens serving at ${url}`);
  });
} else {
  console.log('Usage: flowlens serve <diagram.json> [--port 9000]');
}

function escapeJSON(json: string): string {
  return json.replace(/<\//g, '<\\/').replace(/<!--/g, '<\\!--');
}
