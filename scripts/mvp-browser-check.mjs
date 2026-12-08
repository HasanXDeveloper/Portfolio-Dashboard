import {mkdir} from 'node:fs/promises';
import {chromium, webkit} from 'playwright';
import {expect} from '@playwright/test';

const origin = process.env.BASE_URL;
if (origin !== 'https://127.0.0.1:3143' || !process.env.E2E_OWNER_PASSWORD) throw Error('Run using the disposable release harness.');
const snapshots = 'docs/screenshots/mvp';
await mkdir(snapshots, {recursive:true});

for (const [name, engine, widths] of [['chromium', chromium, [320, 390, 1440]], ['webkit', webkit, [390]]]) {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage({ignoreHTTPSErrors:true, reducedMotion:'reduce'});
    const errors = [];
    let playerRequests = 0;
    page.on('pageerror', error => errors.push(error.message));
    await page.route('https://open.spotify.com/embed/**', route => {
      playerRequests++;
      return route.fulfill({contentType:'text/html', body:'<!doctype html><title>Test-only player</title><p>Spotify</p>'});
    });

    for (const width of widths) {
      await page.setViewportSize({width,height:width < 700 ? 844 : 900});
      const response = await page.goto(origin);
      await page.locator('.site[data-ready=true] .react-grid-layout').waitFor();
      const spotify = page.locator('.widget-spotify');
      await expect(page.locator('.react-grid-layout article.widget')).toHaveCount(5);
      await expect(page.locator('.widget-profile .profile-photo')).toHaveCount(0);
      await expect(page.locator('.widget-weather .weather-temperature')).toBeVisible();
      await expect(page.locator('.widget-calendar time[aria-current=date]')).toBeVisible();
      await expect(spotify.locator('.spotify-track strong')).toBeVisible();
      await expect(spotify.locator('.spotify-brand img')).toHaveAttribute('src','/icons/spotify-wordmark.svg');
      expect(response.headers()['content-security-policy']).toContain("frame-src https://open.spotify.com;");
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      await spotify.scrollIntoViewIfNeeded();
      await expect.poll(() => spotify.locator('.spotify-art img').evaluateAll(imgs => imgs.some(img => img.naturalWidth > 0))).toBe(true);
      await page.evaluate(() => scrollTo(0,0));
      await page.screenshot({path:`${snapshots}/${name}-${width}.png`,fullPage:true});
      if (width === 390) {
        expect((await spotify.boundingBox()).y).toBeLessThan((await page.locator('.widget-projects').boundingBox()).y);
        await page.getByRole('navigation',{name:'Разделы портфолио'}).getByRole('link',{name:'Музыка'}).click();
        await expect(page).toHaveURL(/#widget-spotify$/);
        const title = await spotify.locator('.spotify-track strong').textContent();
        await spotify.getByRole('button',{name:'Другой трек'}).click();
        await expect(spotify.locator('.spotify-track strong')).not.toHaveText(title);
        expect(playerRequests).toBe(0);
        const listen = spotify.getByRole('button',{name:'Слушать',exact:true});
        await listen.click();
        await expect(page.getByRole('dialog',{name:'Плеер Spotify'})).toBeVisible();
        const iframe = page.locator('.spotify-dialog iframe');
        await expect(iframe).toHaveAttribute('src',/^https:\/\/open\.spotify\.com\/embed\/track\/[A-Za-z0-9]{22}\?theme=0$/);
        await expect(page.frameLocator('.spotify-dialog iframe').getByText('Spotify')).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(iframe).toHaveCount(0);
        await expect(listen).toBeFocused();
        await page.getByRole('button',{name:/Switch to English/}).click();
        await expect(page.getByRole('navigation',{name:'Portfolio sections'}).getByRole('link',{name:'Music'})).toBeVisible();
        await page.getByRole('button',{name:/Переключить на русский/}).click();
      }
      if (name === 'chromium') {
        for (const [size, keys] of [['S',['Alt+-']],['M',['Alt+=']],['L',['Alt+=']]]) {
          await spotify.focus();
          for (const key of keys) await page.keyboard.press(key);
          await expect(spotify).toHaveClass(new RegExp(`size-${size}`));
          await expect.poll(() => page.evaluate(() => {
            const body = document.querySelector('.widget-spotify .widget-body');
            return body.scrollHeight <= body.clientHeight + 2 && body.scrollWidth <= body.clientWidth + 2;
          })).toBe(true);
        }
        const tracks = spotify.locator('.spotify-tracks');
        const next = tracks.getByRole('button').first();
        const nextTitle = await next.locator('strong').textContent();
        await next.click();
        await expect(spotify.locator('.spotify-track strong')).toHaveText(nextTitle);
        await expect(spotify.getByRole('button',{name:'Слушать',exact:true})).toBeFocused();
        await spotify.screenshot({path:`${snapshots}/spotify-large-${width}.png`});
        await spotify.focus();
        await page.keyboard.press('Alt+Home');
      }
    }

    expect(errors).toEqual([]);
    console.log(`${name}: launch layout, real cover art, localized navigation, track picker and player passed at ${widths.join(', ')}`);
  } finally { await browser.close(); }
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ignoreHTTPSErrors:true,reducedMotion:'reduce',viewport:{width:1440,height:900}});
  await page.goto(`${origin}/admin`);
  await page.getByLabel('Логин').fill('visual-owner');
  await page.getByLabel('Пароль').fill(process.env.E2E_OWNER_PASSWORD);
  await page.getByRole('button',{name:'Войти',exact:true}).click();
  await page.getByRole('button',{name:'Опубликовать',exact:true}).click();
  const published = page.waitForResponse(response => response.url().endsWith('/api/admin/publish') && response.request().method() === 'POST');
  await page.getByRole('alertdialog').getByRole('button',{name:'Подтвердить',exact:true}).click();
  expect((await published).ok()).toBe(true);
  await page.goto(origin);
  await expect(page.locator('.widget-github')).toBeVisible();
  await expect(page.locator('.widget-contact')).toBeVisible();
  await page.locator('.project-preview').first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.screenshot({path:`${snapshots}/published-fixture.png`,fullPage:true});
  console.log('Published fixture preserved catalogue, owner layout and project details.');
} finally { await browser.close(); }
