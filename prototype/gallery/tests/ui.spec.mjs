// Playwright checks for the layout, navigation and no-WebGL fallback of the gallery page.
// The CDN is unreachable from this machine, so the 3D module never loads here: these
// tests cover everything that does not need WebGL. WebGL is checked separately in a real browser.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const DIR = process.argv[2], OUT = process.argv[3]; mkdirSync(OUT, { recursive:true });
const srv = spawn('http-server', [DIR, '-p', '8765', '-s', '-c-1']); await new Promise(r => setTimeout(r, 1200));
const browser = await chromium.launch();
const results = []; const ok = (name, cond, info = '') => { results.push({ name, pass: !!cond, info }); };

const overlap = (a, b) => a && b && !(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top);
async function boxes(page, sels){ return page.evaluate(s => Object.fromEntries(s.map(q => { const e = document.querySelector(q); if (!e) return [q, null]; const r = e.getBoundingClientRect(); return [q, r.width && r.height ? { left:r.left, right:r.right, top:r.top, bottom:r.bottom } : null]; })), sels); }

for (const vp of [{ n:'desktop-1440', w:1440, h:900 }, { n:'desktop-1280', w:1280, h:720 }, { n:'mobile-390', w:390, h:844, m:true }, { n:'mobile-360', w:360, h:740, m:true }]){
  const ctx = await browser.newContext({ viewport:{ width:vp.w, height:vp.h }, deviceScaleFactor:1, isMobile:!!vp.m, hasTouch:!!vp.m });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.route(/cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await page.goto('http://127.0.0.1:8765/index.html');
  await page.waitForFunction(() => document.body.classList.contains('no-gl'), null, { timeout:20000 });
  const T = vp.n;
  ok(`${T}: the still image is shown in place of the 3D scene`, await page.evaluate(() => { const i = document.getElementById('poster'); return !!i && i.complete && i.naturalWidth > 0 && getComputedStyle(i).display !== 'none'; }));
  ok(`${T}: falls back to the still view when 3D cannot load`, await page.evaluate(() => document.body.classList.contains('no-gl') && document.getElementById('loader').classList.contains('off')));
  const ow = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
  ok(`${T}: no horizontal overflow`, ow[0] <= ow[1], `scrollWidth ${ow[0]} / viewport ${ow[1]}`);
  await page.screenshot({ path:`${OUT}/${T}-start.png` });

  if (vp.m){
    let b = await boxes(page, ['.intro', '.view', '.guide', '.top .pill']);
    ok(`${T}: title, scene and navigation do not overlap`, !overlap(b['.intro'], b['.view']) && !overlap(b['.view'], b['.guide']) && !overlap(b['.intro'], b['.guide']), JSON.stringify(b));
    ok(`${T}: project navigation is fully on screen`, b['.guide'].left >= 0 && b['.guide'].right <= vp.w, JSON.stringify(b['.guide']));
    await page.click('.guide .next');
    ok(`${T}: next selects Stil & Müzik`, (await page.textContent('#info h2')) === 'Stil & Müzik');
    await page.click('.guide .next');
    ok(`${T}: next again selects Iris`, (await page.textContent('#info h2')) === 'Iris');
    await page.click('.guide .dots button[data-i="0"]');
    ok(`${T}: a dot selects a project directly`, (await page.textContent('#info h2')) === 'Stil & Müzik');
    ok(`${T}: current dot is marked`, (await page.getAttribute('.guide .dots button[data-i="0"]', 'aria-current')) === 'true');
    await page.click('#info [data-a=x]');
    ok(`${T}: X-Ray shows the architecture list`, await page.isVisible('#info .xlist'));
    b = await boxes(page, ['.intro', '.view', '.guide', '#info']);
    ok(`${T}: project text sits below the scene, not over it`, !overlap(b['#info'], b['.view']) && !overlap(b['#info'], b['.guide']), JSON.stringify(b));
    const nested = await page.evaluate(() => [...document.querySelectorAll('body *')].filter(e => { const s = getComputedStyle(e); return /(auto|scroll)/.test(s.overflowY) && e.scrollHeight > e.clientHeight + 1 && !e.closest('.index'); }).map(e => e.className || e.tagName));
    ok(`${T}: no nested scrolling areas`, nested.length === 0, nested.join(','));
    const ow2 = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
    ok(`${T}: still no horizontal overflow with a project open`, ow2[0] <= ow2[1], `scrollWidth ${ow2[0]}`);
    const small = await page.evaluate(() => [...document.querySelectorAll('#info, #info *, .intro *, .guide *')].filter(e => e.offsetParent && e.childNodes.length && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 12).map(e => e.textContent.trim().slice(0, 30)));
    ok(`${T}: no text smaller than 12px`, small.length === 0, small.join(' | '));
    const tiny = await page.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.offsetParent && !b.closest('.dots') && (b.getBoundingClientRect().height < 44)).map(b => b.textContent.trim() || b.getAttribute('aria-label')));
    ok(`${T}: buttons are at least 44px tall (dots excepted, 24px)`, tiny.length === 0, tiny.join(','));
    await page.screenshot({ path:`${OUT}/${T}-project-xray.png`, fullPage:true });
  } else {
    await page.click('.guide .item[data-i="0"]');
    await page.waitForTimeout(900);
    ok(`${T}: guide selects Stil & Müzik`, (await page.textContent('#info h2')) === 'Stil & Müzik');
    let b = await boxes(page, ['#info', '.guide', '.top .pill', '.top .brand']);
    ok(`${T}: project text fits on screen without scrolling`, b['#info'].bottom <= vp.h - 4 && b['#info'].top >= 0, JSON.stringify(b['#info']));
    ok(`${T}: project text does not touch the guide or header`, !overlap(b['#info'], b['.guide']) && !overlap(b['#info'], b['.top .brand']), JSON.stringify(b));
    const iw = b['#info'].right - b['#info'].left;
    ok(`${T}: project text leaves most of the scene visible`, iw / vp.w < .4, `${Math.round(iw / vp.w * 100)}% of width`);
    await page.screenshot({ path:`${OUT}/${T}-project.png` });
    await page.keyboard.press('x'); await page.waitForTimeout(900);
    ok(`${T}: X key opens the architecture diagram`, await page.evaluate(() => document.body.classList.contains('xray-on') && getComputedStyle(document.getElementById('xray')).visibility === 'visible'));
    b = await boxes(page, ['#info', '#xray']);
    ok(`${T}: diagram and project text do not overlap`, !overlap(b['#info'], b['#xray']), JSON.stringify(b));
    ok(`${T}: diagram fits on screen`, b['#xray'].top >= 0 && b['#xray'].bottom <= vp.h, JSON.stringify(b['#xray']));
    await page.screenshot({ path:`${OUT}/${T}-xray.png` });
    await page.keyboard.press('ArrowRight'); await page.waitForTimeout(300);
    ok(`${T}: arrow key moves to the next project`, (await page.textContent('#info h2')) === 'Iris');
    await page.keyboard.press('Escape'); await page.waitForTimeout(300);
    ok(`${T}: Esc returns to the hall`, !(await page.evaluate(() => document.body.classList.contains('has-sel'))));
    await page.click('#openIndex');
    ok(`${T}: Index opens`, await page.isVisible('#index'));
    ok(`${T}: focus moves into the Index`, await page.evaluate(() => !!document.activeElement.closest('#index')));
    await page.keyboard.press('Escape');
    ok(`${T}: Esc closes the Index`, !(await page.isVisible('#index')));
    await page.mouse.wheel(0, 2400); await page.waitForTimeout(500);
    ok(`${T}: scrolling into the hall opens the first project`, (await page.textContent('#info h2')) === 'Stil & Müzik' && await page.evaluate(() => document.body.classList.contains('has-sel')));
  }
  ok(`${T}: no script errors from the page itself`, errors.filter(e => !/jsdelivr|Failed to fetch|import/i.test(e)).length === 0, errors.join(' | '));
  await ctx.close();
}
await browser.close(); srv.kill();
const failed = results.filter(r => !r.pass);
for (const r of results) console.log(`${r.pass ? 'PASS' : 'FAIL'}  ${r.name}${r.pass ? '' : '  → ' + r.info}`);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
