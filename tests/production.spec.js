import { expect, test } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';

test('only production output is published', () => {
  const files = readdirSync('dist', { recursive: true });
  expect(readFileSync('dist/CNAME', 'utf8').trim()).toBe('harrybuilds.online');
  expect(files).toContain('.nojekyll');
  expect(files.filter(file => /\.(map|zip)$|^(handover|scripts|node_modules|tests)\b/.test(file))).toEqual([]);
  for (const file of files.filter(file => /\.(js|css|html)$/.test(file))) {
    const code = readFileSync('dist/' + file, 'utf8');
    expect(code.includes('sourceMappingURL'), file).toBe(false);
    if (file.endsWith('.js')) expect(/\bconsole\s*\.|\bdebugger\b/.test(code), file).toBe(false);
    if (file.endsWith('.html')) expect(code.includes('<!--'), file).toBe(false);
  }
});

const browserErrors = new WeakMap();
test.beforeEach(async ({page}) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => {
    if (response.status() >= 400) errors.push(response.status() + ' ' + response.url());
  });
  browserErrors.set(page, errors);
});

test.afterEach(async ({page}) => {
  expect(browserErrors.get(page)).toEqual([]);
});

test('page slides, blue underline and history use clean URLs', async ({ page }) => {
  await page.addInitScript(() => {
    if (window === top) addEventListener('pagereveal', event => {
      event.viewTransition?.ready.then(() => {
        window.animations = document.getAnimations().map(item => item.animationName);
        window.steps = document.documentElement.dataset.steps;
      });
    });
  });
  await page.goto('/');
  await page.locator('.chapters a[href="./skills"]').click();
  await expect(page).toHaveURL(/\/skills$/);
  await page.waitForFunction(() => window.steps === '3' && !document.documentElement.dataset.steps);
  expect(await page.evaluate(() => window.animations)).toContain('page-slide');
  await page.locator('header a[href="./projects"]').click();
  await expect(page).toHaveURL(/\/projects$/);
  await page.waitForFunction(() => window.steps === '2' && !document.documentElement.dataset.steps);
  expect(await page.evaluate(() => window.animations)).toContain('nav-slide');
  await page.goBack();
  await expect(page).toHaveURL(/\/skills$/);
});

for (const width of [390, 1440]) {
  test('portfolio controls at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({width, height: 844});
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const route of ['/', '/projects', '/experience', '/skills']) {
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), route).toBe(true);
      await expect(page.locator('h1')).toBeVisible();
    }
    await expect(page.locator('.film')).toHaveCount(6);
    for (const film of await page.locator('.film').all()) {
      await expect(film).toHaveAttribute('data-step', '0');
      for (let step = 1; step <= 5; step++) {
        await film.getByRole('button', {name:/^Next step/}).click();
        await expect(film).toHaveAttribute('data-step', String(step));
        await expect(film.locator('.current')).toHaveCount(1);
        expect(await film.evaluate(node => node.getAnimations({subtree:true}).length)).toBe(0);
      }
      await film.getByText('Replay').click();
      await expect(film).toHaveAttribute('data-step', '0');
    }
    await page.locator('.page-arrows [rel=prev]').click();
    await expect(page.locator('#history-tab')).toHaveAttribute('aria-selected', 'true');
    await page.locator('#bloomsbury a[href="#case-studies"]').click();
    await expect(page.locator('#studies-tab')).toBeFocused();
    await expect(page.locator('#case-studies h2')).toBeInViewport();
    await page.goBack();
    await expect(page.locator('#history')).toBeVisible();
    await page.locator('#history-tab').press('ArrowRight');
    await expect(page.locator('#education')).toBeVisible();
    await page.locator('#education-tab').press('ArrowRight');
    await expect(page).toHaveURL(/experience#case-studies$/);
    await expect(page.locator('.study')).toHaveCount(6);
    for (const study of await page.locator('.study').all()) {
      await study.getByRole('button').click();
      await expect(study.locator('h3')).toHaveText(['The challenge', 'My approach', 'The outcome']);
      await expect(study.locator('.study-copy')).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await study.getByRole('button').click();
    }
    await page.locator('#studies-tab').press('ArrowRight');
    await expect(page.locator('#history')).toBeVisible();
    await page.goBack();
    await expect(page.locator('#case-studies')).toBeVisible();
    await page.goto('/experience#study-05');
    await expect(page.locator('#study-05 button')).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#study-05 a')).toHaveAttribute('href', /academic-integrity/);
    await page.goto('/experience.html#funding');
    await expect(page).toHaveURL(/\/experience#funding$/);
    await expect(page.locator('#funding button')).toHaveAttribute('aria-expanded', 'true');
    await page.goto('/projects');
    await expect(page.locator('.project')).toHaveCount(6);
    await page.selectOption('.skill-filter select', 'Plain English');
    await expect(page.locator('.project:visible')).toHaveCount(1);
    const opener = page.locator('.clearcare .project-open');
    await opener.click();
    await expect(page.locator('dialog #overview p')).toHaveCount(2);
    await page.locator('#tab-technical').click();
    await expect(page.locator('#technical')).toBeVisible();
    await expect(page.locator('dialog .launch')).toHaveAttribute('href', './ClearCare/');
    await page.keyboard.press('Escape');
    await expect(opener).toBeFocused();
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  });
}

test('demo bundles load and handle interactions', async ({page}) => {
  await page.goto('/Heartstone%20Banking/?mode=test#/demo/home');
  await expect(page.locator('h1')).toContainText('Sam');
  await page.locator('[data-do="mask"]').first().click();
  await page.goto('/Picturehouse/');
  await page.locator('#films button.time').first().click();
  await expect(page.locator('dialog')).toBeVisible();
  await page.goto('/Netflix/');
  await page.locator('[data-action="search"]').click();
  await page.fill('#query', 'Stranger Things');
  await expect(page.locator('main h1')).toContainText('Search results');
  await page.goto('/ClearCare/');
  await page.locator('main a[href="#/comparison"]').click();
  await expect(page.locator('h1')).toContainText('Content design decisions');
  await page.goto('/Altitude/');
  await page.locator('button.find').click();
  await expect(page.getByText('AT104', {exact:false}).first()).toBeVisible();
});

test('Véloce loads the model and a separate part', async ({page}) => {
  test.setTimeout(60000);
  await page.goto('/Veloce/');
  await expect(page.locator('#progress')).toBeHidden({timeout: 40000});
  await expect(page.locator('#fallback')).toBeHidden();
  await page.locator('#wing').click();
  await expect(page.locator('#total')).toHaveText('£152,800', {timeout: 15000});
});

test('skills demos pause on request and when out of view', async ({page}) => {
  await page.goto('/skills');
  const first = page.locator('.bank .film');
  const next = page.locator('.journey .film');
  await first.getByText('Pause').click();
  await page.locator('.journey .stage').evaluate(node => node.scrollIntoView({block:'center',behavior:'instant'}));
  await expect(next).toHaveAttribute('data-step','1');
  await expect(first).toHaveAttribute('data-step','0');
  await first.getByText('Resume').click();
  await expect(first).toHaveAttribute('data-step','1');
  await expect(next).toHaveAttribute('data-step','1');
  await first.getByText('Replay').click();
  await expect(first).toHaveAttribute('data-step','0');
});

test('the blog animation loops and keeps Pause available on its final frame', async ({page}) => {
  await page.clock.install();
  await page.goto('/skills#writing');
  const film = page.locator('.writing .film');
  await film.scrollIntoViewIfNeeded();
  await expect(film.locator('.byline')).toContainText('Stella Cottrell');
  await expect(page.locator('.writing .support a')).toHaveAttribute('href','https://www.skillsforstudy.com/blog');
  await expect(film.locator('figcaption a')).toHaveAttribute('href',
    'https://www.skillsforstudy.com/blog/recognising-and-managing-stress-student');
  await expect(film).toHaveAttribute('data-step','1');
  await page.clock.runFor(12000);
  await expect(film).toHaveAttribute('data-step','5');
  await expect(film.getByRole('button',{name:/^Pause/})).toBeVisible();
  await page.clock.runFor(3000);
  await expect(film).toHaveAttribute('data-step','0');
});
