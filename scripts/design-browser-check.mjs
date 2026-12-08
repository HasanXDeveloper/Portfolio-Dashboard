import {mkdir} from 'node:fs/promises';
import {chromium, webkit} from 'playwright';
import {expect} from '@playwright/test';

const origin = process.env.BASE_URL;
if (origin !== 'https://127.0.0.1:3143' || !process.env.E2E_OWNER_PASSWORD) throw Error('Run using the disposable release harness.');
const snapshots = 'docs/screenshots/design';
await mkdir(snapshots, {recursive:true});

const engines = [['webkit', webkit, [390]], ['chromium', chromium, [390,1440]]];
for (const [name, engine, widths] of process.env.DESIGN_DIALOG_ONLY ? [] : engines) {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage({ignoreHTTPSErrors:true, reducedMotion:'no-preference'});
    const errors = [];
    const fonts = new Set();
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => {
      if (response.ok() && response.url().includes('/fonts/onest/')) fonts.add(response.url().split('/').at(-1));
    });
    await page.addInitScript(() => {
      window.designAnimations = [];
      document.addEventListener('animationstart', event => window.designAnimations.push(event.animationName));
    });
    await page.route('https://open.spotify.com/embed/**', route =>
      route.fulfill({contentType:'text/html', body:'<!doctype html><title>Test-only player</title><p>Spotify</p>'})
    );

    for (const width of widths) {
      await page.setViewportSize({width,height:width < 700 ? 844 : 900});
      await page.goto(origin);
      const site = page.locator('.site');
      await expect(site).toHaveAttribute('data-motion','true');
      await page.locator('.site[data-ready=true] .react-grid-layout').waitFor();
      await page.evaluate(() => document.fonts.ready);
      expect(await page.locator('.widget-profile h1').evaluate(el => getComputedStyle(el).fontFamily)).toContain('Onest');
      expect(await page.evaluate(() => document.fonts.check('16px Onest','Портфолио'))).toBe(true);
      await page.waitForFunction(() => window.designAnimations.includes('card-arrival'));
      await expect(page.locator('.grid-editor')).toHaveAttribute('data-arriving','false');
      expect(await page.locator('.quiet-background img').evaluate(img => img.complete && img.naturalWidth===1600 && !img.getAnimations().length)).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      const spotify = page.locator('.widget-spotify');
      await spotify.scrollIntoViewIfNeeded();
      await expect.poll(() => spotify.locator('.spotify-art img').evaluateAll(imgs => imgs.some(img => img.naturalWidth > 0))).toBe(true);
      await page.evaluate(() => scrollTo(0,0));
      await page.screenshot({path:`${snapshots}/${name}-${width}.png`,fullPage:true});

      const next = page.getByRole('button',{name:'Следующий месяц',exact:true});
      const calendar = page.locator('.widget-calendar');
      const month = await calendar.locator('h2').textContent();
      const arrivals = await page.evaluate(() => window.designAnimations.filter(name => name==='card-arrival').length);
      await next.focus();
      const chevron = next.locator('svg');
      if (name==='chromium') await expect.poll(() => chevron.evaluate(svg => getComputedStyle(svg).transform)).not.toBe('none');
      await next.press('Enter');
      await expect(calendar.locator('h2')).not.toHaveText(month);
      await page.waitForFunction(() => window.designAnimations.includes('month-change'));
      await expect(next).toBeFocused();
      await spotify.getByRole('button',{name:'Другой трек'}).click();
      await page.waitForFunction(() => window.designAnimations.includes('track-change'));
      expect(await page.evaluate(() => window.designAnimations.filter(name => name==='card-arrival').length)).toBe(arrivals);

      const listen = spotify.getByRole('button',{name:'Слушать',exact:true});
      await listen.click();
      await expect(page.getByRole('dialog',{name:'Плеер Spotify'})).toBeVisible();
      await page.waitForFunction(() => window.designAnimations.includes('dialog-arrival'));
      await page.keyboard.press('Escape');
      await expect(listen).toBeFocused();
      if (width===1440) {
        const profile = page.locator('.widget-profile');
        const box = await profile.boundingBox();
        await page.mouse.move(box.x+34,box.y+55);
        await page.mouse.down();
        await page.mouse.move(box.x+34,box.y+260,{steps:10});
        await page.mouse.up();
        expect(await page.evaluate(() => localStorage.getItem('portfolio-layout-v1'))).toBeTruthy();
      }

    }

    expect(fonts.has('cyrillic.woff2')).toBe(true);
    expect(fonts.has('latin.woff2')).toBe(true);
    await page.emulateMedia({reducedMotion:'reduce'});
    await expect(page.locator('.site')).toHaveAttribute('data-motion','false');
    await page.getByRole('button',{name:'Следующий месяц',exact:true}).click();
    await expect(page.locator('.calendar-main table')).toHaveCSS('animation-name','none');
    await page.locator('.widget-spotify').getByRole('button',{name:'Другой трек'}).click();
    await expect(page.locator('.spotify-track-copy')).toHaveCSS('animation-name','none');
    expect(errors).toEqual([]);
    await page.reload();
    await expect(page.locator('.site')).toHaveAttribute('data-motion','false');
    expect(errors).toEqual([]);
    console.log(`${name} ${widths.join('/')} passed: local Cyrillic and Latin, finite entrance, calendar and track changes, focus, static backdrop, reduced motion.`);
  } finally { await browser.close(); }
}


const browser = await chromium.launch();
try {
  const page = await browser.newPage({ignoreHTTPSErrors:true, reducedMotion:'no-preference', viewport:{width:1440,height:900}});
  await page.goto(`${origin}/admin`);
  await page.getByLabel('Логин').fill('visual-owner');
  await page.getByLabel('Пароль').fill(process.env.E2E_OWNER_PASSWORD);
  await page.getByRole('button',{name:'Войти',exact:true}).click();
  const publish = async () => {
    await page.getByRole('button',{name:'Опубликовать',exact:true}).click();
    const response = page.waitForResponse(response => response.url().endsWith('/api/admin/publish') && response.request().method()==='POST');
    await page.getByRole('alertdialog').getByRole('button',{name:'Подтвердить',exact:true}).click();
    expect((await response).ok()).toBe(true);
  };
  await publish();
  await page.goto(origin);
  await expect(page.locator('.site')).toHaveAttribute('data-motion','true');
  const project = page.locator('.project-preview').first();
  await project.click();
  await expect(page.getByRole('dialog',{name:/Пример проекта/})).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(project).toBeFocused();
  await page.goto(`${origin}/admin`);
  await page.getByRole('navigation',{name:'Разделы управления'}).getByRole('button',{name:'Внешний вид',exact:true}).click();
  await page.getByRole('checkbox',{name:'Плавные анимации'}).uncheck();
  await publish();
  await page.goto(origin);
  await expect(page.locator('.site')).toHaveAttribute('data-motion','false');
  await page.getByRole('button',{name:'Следующий месяц',exact:true}).click();
  await expect(page.locator('.calendar-main table')).toHaveCSS('animation-name','none');
  console.log('Animated project dialog and published owner motion toggle passed.');
} finally { await browser.close(); }
