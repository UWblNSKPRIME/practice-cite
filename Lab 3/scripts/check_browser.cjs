/* Local browser checks. Tooling is isolated in ignored .audit/.
   npm install --prefix .audit --no-save --no-package-lock playwright lighthouse
   node scripts/check_browser.cjs
*/
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { chromium } = require('../.audit/node_modules/playwright');
const root = path.resolve(__dirname, '..');
const types = { '.html': 'text/html; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.ico': 'image/x-icon', '.vtt': 'text/vtt; charset=utf-8', '.mp4': 'video/mp4', '.webm': 'video/webm', '.json': 'application/json; charset=utf-8', '.md': 'text/plain; charset=utf-8' };

async function main() {
  const { launch } = await import(pathToFileURL(require.resolve('../.audit/node_modules/chrome-launcher')).href);
  const { default: lighthouse } = await import(pathToFileURL(require.resolve('../.audit/node_modules/lighthouse')).href);
  const server = http.createServer((req, res) => {
    const target = path.resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
    if (!target.startsWith(root + path.sep) || !fs.existsSync(target) || !fs.statSync(target).isFile()) {
      res.writeHead(404); res.end('Not found'); return;
    }
    const size = fs.statSync(target).size;
    const headers = { 'Content-Type': types[path.extname(target)] || 'application/octet-stream', 'Accept-Ranges': 'bytes' };
    const range = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
    if (range) {
      const start = Number(range[1]);
      const end = range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
      res.writeHead(206, { ...headers, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': end - start + 1 });
      fs.createReadStream(target, { start, end }).pipe(res);
    } else {
      res.writeHead(200, { ...headers, 'Content-Length': size });
      fs.createReadStream(target).pipe(res);
    }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  let chrome;
  let browser;
  const results = {};
  try {
    chrome = await launch({ chromePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', chromeFlags: ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check'] });
    browser = await chromium.connectOverCDP(`http://127.0.0.1:${chrome.port}`);
    const context = browser.contexts()[0];
    const page = await context.newPage();
    await page.setViewportSize({ width: 1280, height: 900 });
    for (const name of ['index', 'details', 'about']) {
      await page.goto(`${origin}/validation/${name}.json`, { waitUntil: 'networkidle' });
      await page.screenshot({ path: path.join(root, `screenshots/w3c-${name}.png`) });
    }
    if (process.argv.includes('--evidence-only')) return;
    for (const name of ['index', 'details', 'about']) {
      const errors = [];
      const onResponse = response => { if (response.status() >= 400 && response.url().startsWith(origin)) errors.push(`${response.status()} ${response.url()}`); };
      page.on('response', onResponse);
      await page.goto(`${origin}/${name}.html`, { waitUntil: 'networkidle' });
      await page.evaluate(() => { for (const image of document.images) image.loading = 'eager'; });
      await page.waitForFunction(() => [...document.images].every(image => image.complete && image.naturalWidth > 0));
      await page.evaluate(() => scrollTo(0, 0));
      assert.equal(await page.locator('h1').count(), 1);
      assert.equal(await page.locator('nav[aria-label="Основна навігація"] [aria-current="page"]').count(), 1);
      await page.screenshot({ path: path.join(root, `screenshots/${name}.png`), fullPage: true });
      const client = await context.newCDPSession(page);
      const tree = await client.send('Accessibility.getFullAXTree');
      fs.writeFileSync(path.join(root, `validation/accessibility-${name}.json`), JSON.stringify(tree, null, 2));
      await client.detach();
      const keyboard = [];
      await page.reload({ waitUntil: 'networkidle' });
      for (let index = 0; index < 60; index++) {
        await page.keyboard.press('Tab');
        const focus = await page.evaluate(() => {
          const el = document.activeElement;
          return { tag: el.tagName, text: (el.textContent || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 160), href: el.getAttribute('href'), id: el.id };
        });
        if (focus.tag === 'BODY') break;
        keyboard.push(focus);
      }
      assert.equal(keyboard[0].href, '#main');
      const extra = {};
      if (name === 'details') {
        assert.equal(await page.locator('table tbody tr').count(), 3);
        assert.equal(await page.locator('table th[scope="col"]').count(), 3);
        extra.pictureSource = await page.locator('picture img').evaluate(image => image.currentSrc);
        assert.ok(extra.pictureSource.endsWith('.webp'));
        const snapshot = await page.locator('table').ariaSnapshot();
        fs.writeFileSync(path.join(root, 'validation/table-accessibility.txt'), snapshot);
        await page.locator('table').screenshot({ path: path.join(root, 'screenshots/table.png') });
        const escaped = snapshot.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
        fs.writeFileSync(path.join(root, 'validation/table-accessibility.html'), '<!doctype html><html lang="uk"><meta charset="utf-8"><title>Дерево доступності таблиці — експорт Chrome</title><h1>Дерево доступності таблиці</h1><p>Експорт із Chrome через Playwright/CDP, не знімок панелі DevTools.</p><pre>' + escaped + '</pre></html>');
      }
      if (name === 'about') {
        const second = page.locator('details summary').nth(1);
        await second.focus();
        await page.keyboard.press('Enter');
        assert.equal(await page.locator('details[open]').count(), 1);
        assert.ok(await second.evaluate(el => el.parentElement.open));
        await page.keyboard.press('Space');
        assert.equal(await page.locator('details[open]').count(), 0);
        for (const extension of ['webm', 'mp4']) {
          extra[extension] = await page.locator('video').evaluate(async (video, url) => {
            video.src = url;
            video.load();
            await new Promise((resolve, reject) => {
              video.addEventListener('loadedmetadata', resolve, { once: true });
              video.addEventListener('error', () => reject(new Error('Media decode failed')), { once: true });
            });
            await video.play();
            await new Promise(resolve => setTimeout(resolve, 350));
            video.pause();
            return { duration: video.duration, currentTime: video.currentTime, width: video.videoWidth, height: video.videoHeight };
          }, `${origin}/media/overview.${extension}`);
          assert.ok(extra[extension].currentTime > 0);
          assert.ok(Math.abs(extra[extension].duration - 18) < 0.1);
        }
        await page.waitForFunction(() => document.querySelector('track').readyState === 2);
        extra.captions = await page.locator('track').evaluate(track => track.track.cues.length);
        assert.equal(extra.captions, 3);
      }
      page.off('response', onResponse);
      assert.deepEqual(errors, []);
      results[name] = { keyboard, errors, ...extra };
      console.log(`Chrome PASS: ${name}; ${keyboard.length} Tab stops; assets and interactive checks passed`);
    }
    await page.goto(`${origin}/validation/table-accessibility.html`);
    await page.screenshot({ path: path.join(root, 'screenshots/table-accessibility.png'), fullPage: true });
    for (const name of ['index', 'details', 'about']) {
      const result = await lighthouse(`${origin}/${name}.html`, { port: chrome.port, onlyCategories: ['accessibility'], output: ['json', 'html'], logLevel: 'error', formFactor: 'desktop', screenEmulation: { mobile: false, width: 1280, height: 900, deviceScaleFactor: 1, disabled: false } });
      fs.writeFileSync(path.join(root, `validation/lighthouse-${name}.json`), result.report[0]);
      fs.writeFileSync(path.join(root, `validation/lighthouse-${name}.html`), result.report[1]);
      const score = result.lhr.categories.accessibility.score;
      results[name].lighthouseScore = score;
      results[name].lighthouseFailures = Object.values(result.lhr.audits).filter(audit => audit.score === 0).map(audit => ({ id: audit.id, title: audit.title }));
      console.log(`Lighthouse ${name}: ${score * 100}/100`, results[name].lighthouseFailures);
      await page.goto(`${origin}/validation/lighthouse-${name}.html`, { waitUntil: 'networkidle' });
      await page.screenshot({ path: path.join(root, `screenshots/lighthouse-${name}.png`) });
    }
    fs.writeFileSync(path.join(root, 'validation/browser-checks.json'), JSON.stringify(results, null, 2));
  } finally {
    if (browser) await browser.close().catch(() => {});
    if (chrome) { try { await chrome.kill(); } catch {} }
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
