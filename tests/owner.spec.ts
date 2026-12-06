import {test, expect, type Page} from '@playwright/test';

// The runner owns a disposable SQLite directory and a randomly generated credential.
// Targets supplied via BASE_URL alone must never receive owner mutations.
const enabled = process.env.BASE_URL === 'http://127.0.0.1:3120' && !!process.env.E2E_OWNER_PASSWORD;
test.skip(!enabled, 'Start with node scripts/run-owner-e2e.mjs after building');

function section(page: Page, name: string) {
  return page.getByRole('navigation', {name:'Разделы управления'}).getByRole('button', {name, exact:true}).click();
}
async function save(page: Page) {
  await page.getByRole('button', {name:'Сохранить', exact:true}).click();
  await expect(page.locator('.admin-save-status')).toContainText('Черновик сохранён');
}
async function acceptConfirmation(page:Page){
  await page.getByRole('alertdialog').getByRole('button',{name:'Подтвердить',exact:true}).click();
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
}
async function publish(page: Page) {
  await page.bringToFront();
  const response=page.waitForResponse(reply=>reply.url().endsWith('/api/admin/publish')&&reply.request().method()==='POST',{timeout:20000});
  await page.getByRole('button',{name:'Опубликовать',exact:true}).click();
  await acceptConfirmation(page);
  expect((await response).status()).toBe(200);
}

test('owner can edit, preview, publish and roll back while preserving unpublished work', async ({page, browser, context, baseURL}) => {
  test.setTimeout(180_000);
  const guest = await browser.newContext({baseURL});
  try {
    const visitor = await guest.newPage();
    expect((await guest.request.get('/api/admin/content')).status()).toBe(401);
    await visitor.goto('/admin/preview');
    await expect(visitor.getByLabel('Пароль')).toBeVisible();

    await page.goto('/admin');
    await page.getByLabel('Логин').fill('owner-e2e');
    await page.getByLabel('Пароль').fill(process.env.E2E_OWNER_PASSWORD!);
    await page.getByRole('button', {name:'Войти', exact:true}).click();
    await section(page, 'Профиль');
    await page.getByLabel(/^Имя/).fill('Проверочный профиль');
    await page.getByLabel('Email', {exact:true}).fill('hidden@example.test');
    await save(page);

    await section(page, 'Проекты');
    await page.getByRole('button', {name:'Добавить проект'}).click();
    await page.getByLabel('Название проекта').fill('Проект первой версии');
    await page.getByLabel('Адрес страницы (slug)').fill('owner-test-project');
    await page.getByLabel('Краткое описание').fill('Описание из черновика');
    await page.getByLabel('История проекта — Markdown').fill('## Проверенная история');
    await page.getByLabel('Включить в следующую публикацию').check();
    await section(page, 'Виджеты и сетка');
    await page.getByLabel('Заголовок карточки').fill('Авторская карточка');
    await save(page);
    await section(page,'Внешний вид');
    await page.getByLabel('Интенсивность стекла').selectOption('high');
    await page.getByLabel('Плотность карточек').selectOption('compact');
    await save(page);
    await page.getByRole('button',{name:'Опубликовать',exact:true}).click();
    await expect(page.getByRole('alertdialog').getByRole('button',{name:'Отмена',exact:true})).toBeFocused();
    await page.screenshot({path:'docs/screenshots/refactor-fixture/admin-confirm.png',fullPage:false});
    await page.keyboard.press('Escape');
    await expect(page.getByRole('alertdialog')).toHaveCount(0);
    await visitor.goto('/');
    await expect(visitor.getByText('Проект первой версии')).toHaveCount(0);
    expect((await guest.request.get('/projects/owner-test-project')).status()).toBe(404);
    await page.getByRole('button', {name:'Предпросмотр', exact:true}).click();
    await expect(page.getByRole('heading', {name:'Проект первой версии'})).toBeVisible();
    await page.getByRole('link',{name:/В редактор/}).click();
    await publish(page);
    await visitor.reload();
    await expect(visitor.getByText('Авторская карточка')).toBeVisible();
    await expect(visitor.locator('.site')).toHaveClass(/glass-high/);
    await expect(visitor.locator('.site')).toHaveClass(/density-compact/);
    expect(await visitor.locator('.widget').first().evaluate(element=>getComputedStyle(element).backdropFilter)).toContain('15px');
    await visitor.getByRole('link').filter({hasText:'Проект первой версии'}).click();
    await expect(visitor.getByRole('dialog')).toBeVisible();
    await visitor.getByRole('link',{name:'Открыть страницу',exact:true}).click();
    await expect(visitor).toHaveURL(/\/projects\/owner-test-project/);
    await expect(visitor.locator('.project-page h1')).toHaveText('Проект первой версии');
    await visitor.reload();
    await expect(visitor.getByText('Описание из черновика')).toBeVisible();
    await expect(visitor.getByRole('heading',{name:'Проверенная история'})).toBeVisible();

    const other = await context.newPage();
    await other.goto('/admin');
    await section(other, 'Профиль');
    await section(page, 'Профиль');
    await page.getByLabel('Роль').fill('Сохранено в основной вкладке');
    await save(page);
    await other.getByLabel('Роль').fill('Устаревшая вкладка');
    await expect(other.getByRole('heading', {name:'Черновик изменён в другой вкладке'})).toBeVisible({timeout:15000});
    await other.getByRole('button', {name:'Загрузить с сервера'}).click();
    await acceptConfirmation(other);
    await expect(other.getByLabel('Роль')).toHaveValue('Сохранено в основной вкладке');
    await other.close();

    await section(page, 'Проекты');
    await page.getByRole('button', {name:'Изменить', exact:true}).click();
    await page.getByLabel('Название проекта').fill('Проект второй версии');
    await publish(page);
    await visitor.reload();
    await expect(visitor.getByRole('heading', {name:'Проект второй версии'})).toBeVisible();
    await page.getByRole('button', {name:'Удалить', exact:true}).click();
    await acceptConfirmation(page);
    await save(page);
    await visitor.reload();
    await expect(visitor.getByRole('heading', {name:'Проект второй версии'})).toBeVisible();

    await section(page, 'Настройки и копии');
    const rollback = page.waitForResponse(reply => reply.url().endsWith('/api/admin/rollback') && reply.request().method() === 'POST');
    await page.getByRole('button', {name:'Восстановить', exact:true}).last().click();
    await acceptConfirmation(page);
    expect((await rollback).status()).toBe(200);
    await visitor.reload();
    await expect(visitor.getByRole('heading', {name:'Проект первой версии'})).toBeVisible();
    await section(page, 'Проекты');
    await expect(page.getByRole('button', {name:'Создать первый проект'})).toBeVisible();
    await section(page, 'Профиль');
    await expect(page.getByLabel('Email', {exact:true})).toHaveValue('hidden@example.test');
    await page.getByRole('button', {name:'Выйти из аккаунта'}).click();
    await expect(page.getByLabel('Пароль')).toBeVisible();
    expect((await context.request.get('/api/admin/content')).status()).toBe(401);
  } finally { await guest.close(); }
});
