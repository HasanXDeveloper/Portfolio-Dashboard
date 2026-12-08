import {mkdir} from 'node:fs/promises';
import {chromium, webkit} from 'playwright';
import {expect} from '@playwright/test';

const origin = process.env.BASE_URL;
if (origin !== 'https://127.0.0.1:3143' || !process.env.E2E_OWNER_PASSWORD) throw Error('Run using the disposable release harness.');
const snapshots = 'docs/screenshots/utility-widgets';
await mkdir(snapshots, {recursive:true});

const browsers = [['chromium', chromium, [1440, 390, 375]], ['webkit', webkit, [375]]];
for (const [name, engine, widths] of browsers.filter(([name]) => !process.env.UTILITY_BROWSER || name === process.env.UTILITY_BROWSER)) {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage({ignoreHTTPSErrors:true, timezoneId:'America/New_York'});
    const errors = [];
    let frameRequests = 0;
    page.on('pageerror', error => errors.push(error.message));
    await page.route('https://open.spotify.com/**', async route => {
      frameRequests++;
      await route.fulfill({contentType:'text/html', body:'<!doctype html><title>Test-only Spotify frame</title><p>Spotify</p>'});
    });

    for (const [index, width] of widths.entries()) {
      if (index > 0) await page.evaluate(() => localStorage.clear());
      await page.setViewportSize({width, height:width < 700 ? 844 : 960});
      await page.clock.setFixedTime(new Date());
      await page.goto(origin);
      await page.locator('.site[data-ready=true] .react-grid-layout').waitFor();
      await page.clock.setFixedTime(new Date('2026-08-31T02:00:00Z')); // Still August 30 locally.
      await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
      const calendar = page.locator('.widget-calendar');
      const spotify = page.locator('.widget-spotify');
      const weather = page.locator('.widget-weather');
      const shortcuts = page.locator('.widget-shortcuts');
      await expect(calendar.locator('[aria-current=date]')).toHaveAttribute('datetime','2026-08-30');
      await expect(calendar.locator('.calendar-main tbody tr')).toHaveCount(6);
      await expect(weather.locator('.weather-heading svg')).toBeVisible();
      await expect(weather.locator('img')).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      await page.screenshot({path:`${snapshots}/${name}-${width}.png`});

      await calendar.getByRole('button',{name:'Следующий месяц'}).click();
      await expect(calendar.locator('h2')).toContainText('сентябрь');
      await calendar.getByRole('button',{name:'К текущему месяцу'}).click();
      await expect(calendar.locator('h2')).toContainText('август');
      await shortcuts.getByRole('link',{name:'Календарь',exact:true}).click();
      await expect(page).toHaveURL(/#widget-calendar$/);

      const presetCards = name === 'webkit'
        ? [['calendar', calendar]]
        : [['calendar', calendar], ['spotify', spotify], ['weather', weather], ['shortcuts', shortcuts]];
      for (const [selector, card] of presetCards) {
        await card.focus();
        await page.keyboard.press('Alt+-');
        await page.keyboard.press('Alt+-');
        for (const size of ['S','M','L']) {
          if (size !== 'S') {
            await card.focus();
            await page.keyboard.press('Alt+=');
          }
          await expect(card).toHaveClass(new RegExp(`size-${size}`));
          await expect.poll(() => page.evaluate(widgetType => {
            const body = document.querySelector(`.widget-${widgetType} .widget-body`);
            return [body.scrollWidth-body.clientWidth, body.scrollHeight-body.clientHeight].map(overflow => Math.max(0,overflow-2));
          }, selector), {message:`${name} ${width}px ${selector} ${size} clipped`, timeout:12000}).toEqual([0,0]);
        }
      }

      if (width === widths[0]) {
        const previous = await spotify.locator('.spotify-track strong').textContent();
        await spotify.getByRole('button',{name:'Другой трек'}).click();
        await expect(spotify.locator('.spotify-track strong')).not.toHaveText(previous);
        expect(frameRequests).toBe(0);
        const listen = spotify.getByRole('button',{name:'Слушать'});
        const loaded = page.waitForRequest(/open\.spotify\.com\/embed\/track\/[A-Za-z0-9]{22}/);
        await listen.click();
        await loaded;
        await expect(page.getByRole('dialog',{name:'Плеер Spotify'})).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(page.locator('iframe')).toHaveCount(0);
        await expect(listen).toBeFocused();
      }
    }

    if (name === 'chromium') {
      const admin = await browser.newPage({ignoreHTTPSErrors:true, viewport:{width:1440,height:960}, reducedMotion:'reduce'});
      admin.on('pageerror', error => errors.push(error.message));
      await admin.goto(`${origin}/admin`);
      await admin.getByLabel('Логин').fill('visual-owner');
      await admin.getByLabel('Пароль').fill(process.env.E2E_OWNER_PASSWORD);
      await admin.getByRole('button',{name:'Войти',exact:true}).click();
      await admin.getByRole('navigation',{name:'Разделы управления'}).getByRole('button',{name:'Виджеты и сетка',exact:true}).click();
      await admin.locator('.admin-widget-list').getByRole('button',{name:/Spotify/}).click();
      await admin.getByRole('button',{name:'Добавить трек'}).click();
      await admin.getByLabel('Трек',{exact:true}).fill('Dreams');
      await admin.getByLabel('Исполнитель',{exact:true}).fill('Fleetwood Mac');
      await admin.getByLabel('Ссылка на трек Spotify',{exact:true}).fill('https://open.spotify.com/track/0ofHAoxe9vBkTCp2UQIavz');
      await admin.getByRole('button',{name:'Опубликовать',exact:true}).click();
      const published = admin.waitForResponse(response => response.url().endsWith('/api/admin/publish') && response.request().method() === 'POST');
      await admin.getByRole('alertdialog').getByRole('button',{name:'Подтвердить',exact:true}).click();
      expect((await published).ok()).toBe(true);
      await admin.goto(origin);
      await expect(admin.locator('.widget-spotify .spotify-track strong')).toHaveText('Dreams');
      await expect(admin.getByRole('button',{name:'Другой трек'})).toHaveCount(0);
    }
    expect(errors).toEqual([]);
    console.log(`${name} widths ${widths.join(', ')} passed`);
  } finally {
    await browser.close();
  }
}
