import { expect, test } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';

const removedCertificates = [
  'ux-writing', 'project-management', 'agile-foundations', 'scrum-basics',
  'k-means-clustering', 'logistic-regression', 'processing-text-python', 'snowflake-modern-data-engineering'
];

test('only production output is published', () => {
  const files = readdirSync('dist', { recursive: true });
  expect(readFileSync('dist/CNAME', 'utf8').trim()).toBe('harrybuilds.online');
  expect(files).toContain('.nojekyll');
  for (const stem of removedCertificates) {
    expect(files).not.toContain('portfolio-assets/credentials/' + stem + '.pdf');
    expect(files).not.toContain('portfolio-assets/credentials/' + stem + '.webp');
  }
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

test('homepage skills scroll continuously below the header and support keyboard and reduced motion', async ({page}) => {
  await page.goto('/');
  const banner = page.locator('header + .skills-banner');
  const viewport = banner.getByRole('group', {name:'Skills'});
  const lists = viewport.locator('ul');
  await expect(viewport.getByRole('listitem')).toHaveText([
    'Digital Experience', 'Product Management', 'UX & Content Design', 'AI & Automation',
    'Digital Marketing', 'Web Development', 'Data & Analytics', 'Project Management',
    'Business Analysis', 'Customer Experience'
  ]);
  await expect(lists).toHaveCount(2);
  await expect(banner.locator('button')).toHaveCount(0);
  await expect(lists.first()).toHaveCSS('animation-play-state', 'running');
  for (const width of [320, 1440]) {
    await page.setViewportSize({width, height:820});
    // Check that the second list fills the viewport as the first one exits.
    const seam = await lists.evaluateAll(items => {
      for (const list of items) {
        const motion = list.getAnimations()[0];
        motion.pause();
        motion.currentTime = motion.effect.getTiming().duration - 1;
      }
      const [first, second] = items.map(list => list.getBoundingClientRect());
      const frame = items[0].parentElement.getBoundingClientRect();
      return Math.abs(second.left - first.right) < 1 && Math.abs(second.left - frame.left) < 1 &&
        second.right >= frame.right && document.documentElement.scrollWidth <= innerWidth;
    });
    expect(seam).toBe(true);
  }
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(lists).toHaveCount(1);
  await expect(lists.first()).toHaveCSS('animation-name', 'none');
  await viewport.press('ArrowRight');
  await expect.poll(() => viewport.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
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
  await page.locator('header a[href="./experience"]').click();
  await expect(page).toHaveURL(/\/experience$/);
  await page.waitForFunction(() => window.steps === '4' && !document.documentElement.dataset.steps);
  expect(await page.evaluate(() => window.animations)).toContain('page-slide');
  await page.locator('header a[href="./projects"]').click();
  await expect(page).toHaveURL(/\/projects$/);
  await page.waitForFunction(() => window.steps === '3' && !document.documentElement.dataset.steps);
  expect(await page.evaluate(() => window.animations)).toContain('nav-slide');
  await page.goBack();
  await expect(page).toHaveURL(/\/experience$/);
});

test('Skills and Experience keep their positions and neighbours during navigation', async ({page}) => {
  await page.setViewportSize({width:390, height:844});
  await page.addInitScript(() => {
    if (window !== top) return;
    addEventListener('pagereveal', event => {
      event.viewTransition?.ready.then(() => {
        const root = document.documentElement;
        const line = getComputedStyle(root, '::view-transition-image-pair(nav-line)');
        window.firstSlideFrame = {
          shift: new DOMMatrix(line.transform).m41,
          steps: root.dataset.steps,
          labels: getComputedStyle(document.querySelector('.page-arrows span')).opacity
        };
      });
    });
  });
  await page.goto('/skills');
  const tabs = page.locator('header nav a:not(.download)');
  const arrows = page.locator('.page-arrows a');
  const positions = () => tabs.evaluateAll(links => links.map(a => a.getBoundingClientRect().left));
  const start = await positions();
  for (const [selector, path, neighbours, shift] of [
    ['header a[href="./experience"]', '/experience', ['Skills','Home'], start[2] - start[3]],
    ['.page-arrows [rel=prev]', '/skills', ['Case Studies','Experience'], start[3] - start[2]],
    ['.page-arrows [rel=next]', '/experience', ['Skills','Home'], start[2] - start[3]]
  ]) {
    await page.locator(selector).click();
    await expect(page).toHaveURL(path);
    await page.waitForFunction(() => window.firstSlideFrame && !document.documentElement.dataset.steps);
    const frame = await page.evaluate(() => window.firstSlideFrame);
    expect(frame.steps).toBe('1');
    expect(frame.shift).toBeCloseTo(shift, 0);
    expect(frame.labels).toBe('0');
    expect(await positions()).toEqual(start);
    await expect(tabs).toHaveText(['Projects','Case Studies','Skills','Experience']);
    await expect(page.locator('header nav [aria-current]')).toHaveAttribute('href', '.' + path);
    await expect(arrows).toHaveText(neighbours);
    await expect(arrows.first().locator('span')).toHaveCSS('opacity','1');
  }
});

for (const width of [390, 1440]) {
  test('portfolio controls at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({width, height: 844});
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const route of ['/', '/projects', '/case-studies', '/skills', '/experience']) {
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), route).toBe(true);
      await expect(page.locator('h1')).toBeVisible();
    }
    await expect(page.locator('#history-tab')).toHaveAttribute('aria-selected', 'true');
    const stockholmRole = page.locator('#history').getByRole('button', {name:/Stockholm University.*Web Developer/});
    await expect(stockholmRole.locator('.dates')).toHaveText('Oct 2023 – Jun 2024 Stockholm');
    await expect(stockholmRole).toHaveAttribute('aria-expanded', 'false');
    await stockholmRole.press('Enter');
    await expect(stockholmRole).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#stockholm li')).toHaveCount(5);
    await expect(page.locator('#stockholm li').last()).toBeVisible();
    await stockholmRole.press('Space');
    await expect(stockholmRole).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#bloomsbury li')).toHaveCount(9);
    const selected = page.getByRole('region', {name:'Selected professional case studies'});
    await expect(selected.locator('small')).toHaveText([
      'Data analytics', 'Project management', 'Process automation', 'Partnership management', 'Product development'
    ]);
    const links = selected.getByRole('link');
    await expect(links).toHaveCount(5);
    for (const [index, id] of ['study-01', 'study-04', 'study-02', 'study-08', 'study-03'].entries()) {
      await links.nth(index).click();
      await expect(page).toHaveURL('/case-studies#' + id);
      await expect(page.locator('#' + id + ' .role-toggle')).toHaveAttribute('aria-expanded', 'true');
      await page.goBack();
    }
    await page.locator('#bloomsbury a[href="./case-studies"]').click();
    await expect(page).toHaveURL(/\/case-studies$/);
    await expect(page.locator('#case-studies h2')).toBeInViewport();
    await page.goBack();
    await expect(page.locator('#history')).toBeVisible();
    await page.locator('#history-tab').press('ArrowRight');
    await expect(page.locator('#education')).toBeVisible();
    await page.locator('#education-tab').press('ArrowRight');
    await expect(page.locator('#professional-development')).toBeVisible();
    const development = page.locator('#credentials');
    await expect(development.locator('.learning-stats strong')).toHaveText(['65', '11']);
    await expect(development.locator('.learning-stats span')).toHaveText([
      'Distinct courses', 'Learning pathways'
    ]);
    const titles = await development.locator('details li').allTextContents();
    expect(titles).toHaveLength(71);
    expect(new Set(titles).size).toBe(65);
    await expect(page.locator('#professional-development h3')).toHaveText(['Featured learning pathways']);
    await expect(page.locator('#additional-courses, #professional-development .learning')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.locator('#development-tab').press('ArrowRight');
    await expect(page.locator('#history')).toBeVisible();
    await expect(page.locator('.study')).toHaveCount(0);
    await page.goto('/case-studies');
    expect(await page.locator('.study').evaluateAll(rows => rows.map(row => row.id))).toEqual(
      ['study-01','study-04','study-08','study-02','study-03','study-05','study-06','study-07']);
    await expect(page.locator('.study')).toHaveCount(8);
    await expect(page.locator('.study .job strong + span:not(.study-skills) + .study-skills')).toHaveCount(8);
    for (const study of await page.locator('.study').all()) {
      await study.locator('.role-toggle').click();
      if (await study.getAttribute('id') === 'study-08') {
        await expect(study.locator('h3')).toHaveText('Developing Simulation-Based Learning Experiences');
        await expect(study.getByRole('heading', {name:'Current progress'})).toBeVisible();
      } else {
        await expect(study.locator('h3')).toHaveText(['The challenge', 'My approach', 'The outcome']);
      }
      await expect(study.locator('.study-copy').first()).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await study.locator('.role-toggle').click();
    }
    await page.locator('.toggle-all').press('Enter');
    await expect(page.locator('.study button[aria-expanded=true]')).toHaveCount(8);
    await page.locator('.toggle-all').press('Space');
    await expect(page.locator('.study button[aria-expanded=true]')).toHaveCount(0);
    const extraScroll = await page.evaluate(() => document.documentElement.scrollHeight - document.body.offsetHeight);
    expect(extraScroll, 'Collapsed studies should not extend the page below the footer').toBeLessThanOrEqual(1);
    await page.goto('/experience.html?from=cv#study-05');
    await expect(page).toHaveURL(/case-studies\?from=cv#study-05$/);
    await expect(page.locator('#study-05 button')).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#study-05 a')).toHaveAttribute('href', /academic-integrity/);
    await page.goto('/experience.html#funding');
    await expect(page).toHaveURL(/\/experience#funding$/);
    await expect(page.locator('#funding button')).toHaveAttribute('aria-expanded', 'true');
    await page.goto('/projects');
    expect(await page.locator('.project').evaluateAll(rows => rows.map(row => row.id))).toEqual(
      ['heartstone','picturehouse','altitude','netflix','clearcare','veloce']);
    await page.selectOption('.skill-filter select', 'Plain English');
    await expect(page.locator('.project:visible')).toHaveCount(1);
    const opener = page.locator('.clearcare .project-open');
    await opener.click();
    await expect(page.locator('dialog #challenge dt')).toHaveCount(3);
    await page.locator('#tab-evaluation').click();
    await expect(page.locator('#evaluation')).toBeVisible();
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

const featuredPaths = [
  {
    title: 'Aha! Product Management Professional Certificate',
    slug: 'aha-product-management-professional-certificate',
    count: 5, first: 'Product Management First Steps', last: 'Product Management: Customer Development',
    certificate: 'aha-product-management.png'
  },
  {
    title: 'Career Essentials in Business Analysis by Microsoft and LinkedIn',
    slug: 'career-essentials-in-business-analysis-by-microsoft-and-linkedin',
    count: 9, first: 'Business Benefits Realization Foundations', last: 'The Role of Business Analysis in Data Analytics',
    certificate: 'microsoft-business-analysis.png'
  },
  {
    title: 'Customer Success Foundations Professional Certificate by ChurnZero',
    slug: 'customer-success-foundations-professional-certificate-by-churnzero',
    count: 8, first: 'Move into a Customer Success Career', last: 'Customer Experience Leadership',
    certificate: 'churnzero-customer-success.png'
  },
  {
    title: 'Digital Marketing Professional Certificate by Content Marketing Institute',
    slug: 'digital-marketing-professional-certificate-by-content-marketing-institute',
    count: 8, first: 'Marketing Foundations', last: 'Marketing: Conversion Rate Optimization',
    certificate: 'cmi-digital-marketing.png'
  },
  {
    title: 'Advance as a Digital Marketing Specialist',
    slug: 'advance-as-a-digital-marketing-specialist',
    count: 9, first: 'Digital Marketing Foundations', last: 'Marketing Foundations: Customer Decision Journey',
    certificate: 'digital-marketing-specialist.pdf'
  },
  {
    title: 'Change Management Professional Certificate by LinkedIn Learning',
    slug: 'change-management-professional-certificate-by-linkedin-learning',
    count: 9, first: 'Change Management Foundations', last: 'Creating a Culture of Change',
    certificate: 'linkedin-change-management.png'
  },
  {
    title: 'Atlassian Agile Project Management Professional Certificate',
    slug: 'atlassian-agile-project-management-professional-certificate',
    count: 6, first: 'Agile Foundations (March 2026)', last: 'Mistakes to Avoid in Agile Project Management',
    certificate: 'atlassian-agile.pdf'
  },
  {
    title: 'DevOps Professional Certificate by PagerDuty and LinkedIn',
    slug: 'devops-professional-certificate-by-pagerduty-and-linkedin',
    count: 3, first: 'DevOps Foundations', last: 'DevOps Foundations: Continuous Delivery/Continuous Integration',
    certificate: 'pagerduty-devops.png'
  },
  {
    title: 'Machine Learning with Python Professional Certificate by Anaconda',
    slug: 'machine-learning-with-python-professional-certificate-by-anaconda',
    count: 6, first: 'Artificial Intelligence Foundations: Machine Learning', last: 'Processing Text with Python Essential Training',
    certificate: 'anaconda-machine-learning.png'
  },
  {
    title: 'Search Engine Optimization Professional Certificate by Moz',
    slug: 'search-engine-optimization-professional-certificate-by-moz',
    count: 5, first: 'SEO Foundations', last: 'Using AI as Your SEO Assistant',
    certificate: 'moz-seo.png'
  },
  {
    title: 'Data Engineering Professional Certificate by Snowflake',
    slug: 'data-engineering-professional-certificate-by-snowflake',
    count: 3, first: 'Intro to Snowflake for Devs, Data Scientists, Data Engineers', last: 'Advanced Data Engineering with Snowflake',
    certificate: 'snowflake-data-engineering.png'
  }
];

test('pathway filters update distinct totals and preserve expanded courses', async ({page}) => {
  await page.goto('/experience#professional-development');
  const filters = page.getByRole('group', {name:'Filter learning pathways'});
  const active = filters.getByRole('button', {pressed:true});
  const stats = page.locator('.learning-stats strong');
  const cards = page.locator('.credential-grid article');
  await expect(active).toHaveText('All');
  await cards.first().locator('summary').click();
  await active.focus();
  for (const [label, indices, total] of [
    ['Product & Delivery', [0, 1, 6, 5], 29],
    ['Customer & Marketing', [2, 3, 4, 9], 24],
    ['Technology & Data', [7, 8, 10], 12]
  ]) {
    await page.keyboard.press('Tab');
    await page.keyboard.press('Space');
    await expect(active).toBeFocused();
    await expect(active).toHaveText(label);
    await expect(cards.locator('h4')).toHaveText(indices.map(i => featuredPaths[i].title));
    await expect(stats).toHaveText([String(total), String(indices.length)]);
  }
  await filters.getByRole('button', {name:'All'}).click();
  await expect(cards).toHaveCount(11);
  await expect(stats).toHaveText(['65', '11']);
  await expect(cards.first().locator('details')).toHaveJSProperty('open', true);
  await expect(page).toHaveURL('/experience#professional-development');
});

for (const [width, columns] of [[320, 1], [768, 2], [1280, 3]]) {
  test('learning pathways and keyboard disclosures at ' + width, async ({page}) => {
    await page.setViewportSize({width, height:800});
    if (width === 320) await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto('/experience#professional-development');
    const cards = page.locator('.credential-grid article');
    const filters = page.getByRole('group', {name:'Filter learning pathways'});
    expect(await filters.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    await filters.getByRole('button', {name:'Technology & Data'}).press('Enter');
    await expect(cards).toHaveCount(3);
    if (width === 320) expect(await page.locator('.credential-grid').evaluate(el => el.getAnimations().length)).toBe(0);
    await filters.getByRole('button', {name:'All'}).click();
    await expect(cards.locator('h4')).toHaveText(featuredPaths.map(p => p.title));
    expect(await cards.evaluateAll(els => new Set(els.map(el => el.offsetLeft)).size)).toBe(columns);
    for (const [index, path] of featuredPaths.entries()) {
      const card = cards.nth(index);
      const logo = card.locator('img');
      await logo.scrollIntoViewIfNeeded();
      await expect.poll(() => logo.evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
      await logo.evaluate(img => img.decode());
      await expect(card.locator('.learning-skills li')).toHaveCount(3);
      await expect(card.getByRole('link', {name:/View curriculum/})).toHaveAttribute('href',
        'https://www.linkedin.com/learning/paths/' + path.slug);
      await expect(card.locator('.see-certificate')).toHaveCount(path.certificate ? 1 : 0);
      const courses = card.locator('ol li');
      const summary = card.locator('summary');
      await expect(courses).toHaveCount(path.count);
      await expect(courses.first()).toHaveText(path.first);
      await expect(courses.last()).toHaveText(path.last);
      await expect(card.locator('details')).toHaveJSProperty('open', false);
      await summary.press('Enter');
      await expect(courses.last()).toBeVisible();
      await expect(summary).toBeFocused();
      expect(await card.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
      await summary.press('Space');
      await expect(card.locator('details')).toHaveJSProperty('open', false);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

test('PNG certificates fit on short screens', async ({page}) => {
  await page.goto('/experience#professional-development');
  const viewer = page.locator('#certificate-viewer');
  for (const path of featuredPaths.filter(p => p.certificate?.endsWith('.png'))) {
    await page.getByRole('button', {name:'View certificate for ' + path.title}).click();
    await viewer.locator('img').evaluate(img => img.decode());
    for (const [width, height] of [[1440, 737], [740, 360], [320, 568]]) {
      await page.setViewportSize({width, height});
      await expect(viewer.locator('img')).toBeInViewport({ratio:1});
      expect(await viewer.evaluate(el => el.scrollHeight <= el.clientHeight)).toBe(true);
    }
    await page.keyboard.press('Escape');
  }
});

test('featured certificates open in place with zoom and keyboard dismissal', async ({page, context}) => {
  await page.setViewportSize({width:390, height:820});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/experience#professional-development');
  const files = featuredPaths.filter(path => path.certificate);
  const viewer = page.locator('#certificate-viewer');
  await expect(page.locator('#credentials .see-certificate')).toHaveCount(files.length);
  for (const {title, certificate} of files) {
    const name = 'View certificate for ' + title;
    const button = page.locator('#credentials').getByRole('button', {name, exact:true});
    const source = 'portfolio-assets/credentials/' + certificate;
    const asset = await page.request.get('/' + source);
    expect(asset.headers()['content-type']).toContain(certificate.endsWith('.png') ? 'image/png' : 'application/pdf');
    expect((await asset.body()).equals(readFileSync(source))).toBe(true);
    await button.click();
    await expect(viewer).toBeVisible();
    await expect(viewer).toHaveAccessibleName('Certificate of completion');
    await expect(viewer).toHaveAccessibleDescription('');
    await expect(viewer.locator('#viewer-page + *')).toHaveCount(0);
    const image = viewer.locator('#viewer-page > img');
    await expect(image).toHaveAttribute('src', './' + source.replace(/\.pdf$/, '.webp'));
    await image.evaluate(img => img.decode());
    await expect(image).toBeVisible();
    await expect(image).toBeInViewport({ratio:1});
    await expect(image).toHaveCSS('object-fit', 'contain');
    await viewer.getByRole('button', {name:'Zoom in'}).click();
    expect(await image.evaluate(img => img.clientWidth > img.parentElement.clientWidth)).toBe(true);
    await viewer.getByRole('button', {name:'Fit page'}).click();
    await expect(image).toBeInViewport({ratio:1});
    expect(await viewer.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    await page.keyboard.press('Escape');
    await expect(button).toBeFocused();
    await expect(viewer.locator('#viewer-page')).toBeEmpty();
    await expect(page).toHaveURL('/experience#professional-development');
    expect(context.pages()).toHaveLength(1);
  }
});

test('competencies link to the right studies, concept dialogs and experience sections', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/skills');
  await expect(page.getByRole('heading', {level:1})).toHaveText('Professional Skills');
  const groups = page.locator('.skill-group');
  await expect(groups.locator('h2')).toHaveText([
    'Interpersonal & Leadership', 'Strategy & Delivery', 'Customer & Analytical Thinking'
  ]);
  for (const group of await groups.all()) await expect(group.locator('.competency')).toHaveCount(4);
  const skills = page.locator('.competency');
  await expect(skills.locator('h3')).toHaveText([
    'Communication', 'Stakeholder Management', 'Cross-functional Collaboration', 'Influencing & Persuasion',
    'Project Management', 'Prioritisation', 'Requirements Gathering', 'Business Process Improvement',
    'Customer Centricity', 'Evidence-based Decision-making', 'Performance Measurement', 'Innovation & Problem-Solving'
  ]);
  const expected = [
    ['study-05','study-06'], ['study-04','study-01'], ['study-01','study-04'], ['study-03','study-01'],
    ['study-04','study-08'], ['study-04','bloomsbury'], ['study-03','study-06'], ['study-02','study-07'],
    ['study-06','study-03','heartstone','altitude'], ['study-01'], ['study-01'], ['study-02','study-07','study-03']
  ];
  await expect(skills.locator('.related-projects a')).toHaveText(['Heartstone Banking', 'Altitude']);
  await expect(page.locator('#toolkit h3')).toHaveCount(5);
  await expect(page.locator('#toolkit li')).toHaveCount(25);
  for (const [i, ids] of expected.entries()) {
    const card = skills.nth(i);
    await expect(card.locator('a')).toHaveCount(ids.length);
    for (const [j, id] of ids.entries()) {
      const link = card.locator('a').nth(j);
      await expect(link).toBeVisible();
      await link.click();
      await expect(page.locator('#' + id)).toBeVisible();
      if (['heartstone','altitude'].includes(id)) {
        await expect(page.locator('dialog #project-name')).toHaveText(await page.locator('#' + id + ' h3').innerText());
      } else {
        await expect(page.locator('#' + id + ' .role-toggle')).toHaveAttribute('aria-expanded','true');
      }
      await page.goto('/skills');
    }
  }
});

for (const width of [320, 768, 1280]) {
  test('Social Work Toolkit case study and fictional scenario at ' + width, async ({page}) => {
    await page.setViewportSize({width, height:820});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto('/experience#bloomsbury');
    await page.getByRole('link', {name:/Social Work Toolkit Simulations/}).click();
    await expect(page).toHaveURL('/case-studies#study-08');
    const study = page.locator('#study-08');
    await expect(study.locator('.role-toggle')).toHaveAttribute('aria-expanded', 'true');
    await expect(study.locator('.study-meta')).toHaveText('03 / Social Work Toolkit');
    const demo = study.locator('.simulation');
    await expect(demo).toContainText('Illustrative prototype – created for this portfolio.');
    const choices = demo.locator('dt button');
    for (const [i, reply] of ['talk about myself', 'whole session', 'need a minute'].entries()) {
      await expect(choices).toHaveCount(3);
      await choices.nth(i).press('Enter');
      await expect(demo.locator('h5')).toBeFocused();
      await expect(demo.locator('dd:visible')).toContainText(reply);
      await expect(demo.locator('.simulation-progress')).toContainText('Step 2 of 2');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.keyboard.press('Tab');
      await expect(demo.getByRole('button', {name:'Restart scenario'})).toBeFocused();
      await page.keyboard.press('Space');
      await expect(choices.first()).toBeFocused();
      await expect(demo.locator('dd:visible')).toHaveCount(0);
    }
  });
}

for (const width of [320, 1280]) {
  test('Funding Hero walkthrough, keyboard and reduced motion at ' + width, async ({page}) => {
    await page.setViewportSize({width, height:820});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto('/experience#funding');
    await page.locator('#funding .text-link').click();
    await expect(page).toHaveURL('/case-studies#study-07');
    const flow = page.locator('.workflow');
    await expect(flow).toContainText('Human review is a proposed safeguard');
    await expect(flow.locator('.flow-play')).toHaveText('Play workflow');
    const radios = flow.getByRole('radio');
    await expect(radios).toHaveCount(4);
    const endings = ['Outline attached','Scheduled','Reply sent','Checklist shared'];
    for (let i = 0; i < 4; i++) {
      if (i) await radios.nth(i - 1).press('ArrowRight');
      await expect(radios.nth(i)).toBeChecked();
      for (let j = 0; j < 6; j++) {
        if (j) await flow.locator('.flow-next').press('Enter');
        await expect(flow.locator('.flow-steps button').nth(j)).toHaveAttribute('aria-current','step');
        if (j === 3) await expect(flow.locator('.flow-stage')).toContainText('Human review');
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      }
      await expect(flow.locator('.flow-sample')).toContainText(endings[i]);
      await flow.locator('.flow-back').press('Space');
      await expect(flow.locator('.flow-stage')).toContainText('05');
      await flow.locator('.flow-steps button').nth(1).click();
      await expect(flow.locator('.flow-stage')).toContainText('02');
    }
    expect(await flow.evaluate(el => el.getAnimations({subtree:true}).length)).toBe(0);
  });
}

test('workflow advances only while visible, with manual pause and resume', async ({page}) => {
  await page.clock.install();
  await page.goto('/case-studies#study-07');
  const flow = page.locator('.workflow');
  const stage = flow.locator('.flow-stage');
  await flow.evaluate(el => el.scrollIntoView({block:'center',behavior:'instant'}));
  await expect(flow.locator('.flow-preview')).toBeInViewport();
  await page.clock.runFor(5300);
  await expect(stage).toContainText('02');
  await flow.locator('.flow-play').click();
  await page.clock.runFor(5500);
  await expect(stage).toContainText('02');
  await flow.locator('.flow-play').click();
  await page.clock.runFor(5100);
  await expect(stage).toContainText('03');
  await page.evaluate(() => window.scrollTo({top:0,behavior:'instant'}));
  await expect(flow.locator('.flow-preview')).not.toBeInViewport();
  await page.clock.runFor(5500);
  await expect(stage).toContainText('03');
});

test('each project pairs a four-tab concept case study with its own demo', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/projects');
  const dialog = page.getByRole('dialog');
  for (const card of await page.locator('.project').all()) {
    const opener = card.locator('.project-open');
    await opener.click();
    await expect(dialog.locator('#project-name')).toHaveText(await card.locator('h3').innerText());
    const pricing = await card.evaluate(node => node.classList.contains('picturehouse'));
    const names = pricing ? ['Backlog', 'A/B test', 'GA4 plan', 'Dashboard'] : ['Challenge', 'Design', 'Evaluation', 'Roadmap'];
    await expect(dialog.locator('#case-context')).toContainText(pricing ? 'Fictional data' : 'No measured results');
    await expect(dialog.getByRole('tab')).toHaveText(names);
    for (const [i, name] of names.entries()) {
      const tab = dialog.getByRole('tab', {name, exact:true});
      await expect(tab).toHaveAttribute('aria-selected','true');
      const panel = dialog.getByRole('tabpanel', {name, exact:true});
      await expect(panel).toBeVisible();
      if (!pricing) await expect(panel.locator('dd')).toHaveCount([3,2,2,3][i]);
      await expect(dialog.locator('.launch')).toHaveAttribute('href', await card.locator('a').getAttribute('href'));
      await tab.press('ArrowRight');
    }
    await page.keyboard.press('Escape');
    await expect(opener).toBeFocused();
  }
});

test('Picturehouse pricing previews use the same screening, fares and totals', async ({page}) => {
  await page.goto('/projects');
  await page.locator('.picturehouse .project-open').click();
  await page.getByRole('tab', {name:'A/B test'}).click();
  let screening;
  for (const variant of ['control','early']) {
    const preview = page.waitForEvent('popup');
    await page.locator('.cro-previews a[href$="' + variant + '"]').click();
    const demo = await preview;
    await expect(demo.locator('#heading')).toHaveText('Choose tickets');
    const summary = await demo.locator('.summary').innerText();
    if (variant === 'control') screening = summary;
    expect(summary).toBe(screening);
    await demo.getByRole('button',{name:'Add Adult'}).click();
    await expect(demo.locator('.checkout strong')).toHaveText('£29.00');
    const breakdown = demo.locator('.price-breakdown');
    if (variant === 'early') {
      await expect(breakdown).toContainText('£29.00');
      await expect(breakdown).toContainText('£23.20');
      await expect(breakdown).toContainText('£2.25');
    } else await expect(breakdown).toHaveCount(0);
    await demo.locator('[data-action="continue"]').click();
    await expect(demo.locator('#heading')).toHaveText('Choose seats');
    await demo.close();
  }
});

test('Picturehouse funnel recalculates fictional KPIs by device', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/projects');
  await page.locator('.picturehouse .project-open').click();
  await page.getByRole('tab', {name:'Dashboard'}).click();
  const dashboard = page.locator('.cro-dashboard');
  const rows = dashboard.locator('tbody tr');
  await expect(rows.nth(4).locator('td')).toHaveText(['4,000','4,250']);
  await expect(rows.nth(5).locator('td')).toHaveText(['40.0%','42.5%']);
  await expect(rows.nth(6).locator('td')).toHaveText(['20.0%','16.7%']);
  await expect(rows.nth(7).locator('td')).toHaveText(['£9.60','£9.95']);
  for (const [device, delta] of [['mobile','+3.00'],['desktop','+1.75'],['all','+2.50']]) {
    await dashboard.locator('select').selectOption(device);
    await expect(dashboard.getByRole('status')).toContainText(delta + ' percentage points');
  }
  await page.setViewportSize({width:320,height:568});
  for (const tab of await page.getByRole('tab').all()) {
    await tab.click();
    expect(await page.getByRole('tabpanel').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    await expect(page.locator('dialog .launch')).toBeInViewport();
  }
});

test('all portfolio routes, arrows, downloads and homepage links', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  const cv = readFileSync('portfolio-assets/harry-pape-cv.pdf');
  const pages = ['/', '/projects', '/case-studies', '/skills', '/experience'];
  for (const [index, route] of pages.entries()) {
    await page.goto(route);
    const header = page.locator('header');
    await expect(header.locator('[aria-current]')).toHaveAttribute('href', '.' + route);
    await expect(header.locator('nav a:not(.download)')).toHaveText(['Projects','Case Studies','Skills','Experience']);
    const downloads = page.locator('a[download]');
    await expect(downloads).toHaveCount(route === '/' || route === '/projects' ? 1 : 2);
    for (const link of await downloads.all()) {
      await expect(link).toHaveAccessibleName(`Download CV (PDF, ${Math.round(cv.length / 1024)} KB)`);
      const [download] = await Promise.all([page.waitForEvent('download'), link.click()]);
      expect(download.suggestedFilename()).toBe('Harry Pape CV.pdf');
      expect(readFileSync(await download.path()).equals(cv)).toBe(true);
    }
    const links = [
      ...pages.map(path => ['header a[href=".' + path + '"]', path]),
      ['.page-arrows [rel=prev]', pages.at(index - 1)],
      ['.page-arrows [rel=next]', pages[(index + 1) % pages.length]]
    ];
    for (const [selector, path] of links) {
      await page.locator(selector).press('Enter');
      await expect(page).toHaveURL(path);
      if (path !== route) await page.goto(route);
    }
  }
  await page.goto('/');
  for (const link of await page.locator('.featured-grid a,.project-strip a').all()) {
    const target = await link.getAttribute('href');
    await link.click();
    await expect(page).toHaveURL(target.slice(1));
    const section = page.locator('#' + target.split('#')[1]);
    await expect(section).toBeInViewport();
    if (target.includes('#study-')) {
      await expect(section.locator('.role-toggle')).toHaveAttribute('aria-expanded','true');
    } else {
      await expect(page.getByRole('dialog')).toBeVisible();
      await expect(page.locator('dialog #project-name')).toHaveText(await section.locator('h3').innerText());
      await page.keyboard.press('Escape');
      await expect(section.locator('.project-open')).toBeFocused();
      await expect(page).toHaveURL('/projects');
    }
    await page.goto('/');
  }
});

test('mobile navigation and legacy bookmarks reach the correct sections', async ({page}) => {
  await page.setViewportSize({width:320, height:640});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/index.html#projects');
  await expect(page).toHaveURL('/projects#projects');
  for (const path of ['case-studies', 'skills', 'experience', 'projects', '']) {
    await page.locator('header a[href="./' + path + '"]').click();
    await expect(page).toHaveURL('/' + path);
    await expect(page.locator('header [aria-current]')).toBeInViewport();
  }
  await page.goto('/experience#case-studies');
  await expect(page).toHaveURL('/case-studies');
  await page.goto('/experience#overview');
  await expect(page.locator('#education')).toBeVisible();
  await page.goto('/experience#content');
  await expect(page).toHaveURL('/skills#content');
  await page.goto('/experience#professional-development');
  await expect(page.locator('#professional-development')).toBeVisible();
  await page.goto('/projects#picturehouse');
  await expect(page.locator('dialog #project-name')).toHaveText('Picturehouse');
});

test('native disclosures and demo links remain available without scripts', async ({browser, baseURL}) => {
  const page = await browser.newPage({javaScriptEnabled:false, baseURL});
  try {
    await page.goto('/');
    await expect(page.locator('.skills-banner li')).toHaveCount(10);
    await expect(page.locator('.skills-window')).toHaveCSS('overflow-x', 'auto');
    await page.goto('/case-studies');
    await expect(page.locator('.study summary')).toHaveCount(8);
    await page.locator('#study-08 summary').press('Enter');
    await expect(page.locator('.simulation dd:visible')).toHaveCount(3);
    await page.locator('.study summary').first().press('Enter');
    await expect(page.locator('.study-copy').first()).toBeVisible();
    await page.goto('/experience');
    await expect(page.locator('.career-panel:visible')).toHaveCount(3);
    await page.goto('/projects');
    await expect(page.locator('.project-info a:visible')).toHaveCount(6);
  } finally {
    await page.close();
  }
});
