// Сборка графики: node tools/art/build.mjs [имя ...]
// Открывает страницу tools/art/index.html в Chromium (Playwright) и сохраняет WebP/PNG в assets/.
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const mime = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
const srv = http.createServer((q, s) => {
    const f = path.join(root, decodeURIComponent(q.url.split('?')[0]));
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); }
    s.writeHead(200, { 'content-type': mime[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s);
}).listen(0);
const port = srv.address().port, want = process.argv.slice(2);
const browser = await chromium.launch();
async function bake(name) {
    const page = await browser.newPage();
    page.on('pageerror', e => { console.error(name, e.message); process.exitCode = 1; });
    await page.goto(`http://localhost:${port}/tools/art/index.html`);
    await page.waitForFunction(() => window.ready);
    const t = Date.now(), files = await page.evaluate(n => window.bake(n), name);
    for (const { file, data } of files) {
        const out = path.join(root, 'assets', file);
        fs.mkdirSync(path.dirname(out), { recursive: true });
        fs.writeFileSync(out, data.startsWith('data:') ? Buffer.from(data.split(',')[1], 'base64') : data);
        console.log(file, (fs.statSync(out).size / 1024 | 0) + 'KB', ((Date.now() - t) / 1000).toFixed(1) + 's');
    }
    await page.close();
}
const probe = await browser.newPage(); await probe.goto(`http://localhost:${port}/tools/art/index.html`); await probe.waitForFunction(() => window.ready);
let names = await probe.evaluate(() => window.names); await probe.close();
if (want.length) names = names.filter(n => want.some(w => n === w || (w.endsWith('*') && n.startsWith(w.slice(0, -1)))));
const queue = names.filter(n => !['cover'].includes(n));
await Promise.all([0, 1, 2, 3].map(async () => { while (queue.length) await bake(queue.shift()); }));
for (const n of names.filter(n => ['cover'].includes(n))) await bake(n); // зависят от готовых спрайтов
await browser.close(); srv.close();
