// Read-only smoke tests for the resume site: it loads, its sections render, its links and images work, it prints,
// and it fits a phone screen. Every test also fails on console errors, page errors or broken same-origin requests.
const { test, expect } = require('./fixtures');

const SECTIONS = [
  { id: 'about', heading: 'About Me' },
  { id: 'skills', heading: 'Technical Skills' },
  { id: 'experience', heading: 'Work Experience' },
  { id: 'projects', heading: 'Projects' },
  { id: 'education', heading: 'Education & Interests' },
  { id: 'contact', heading: "Let's Connect" },
];

// The back-to-top button in index.html; script.js shows it once the page is scrolled.
const BACK_TO_TOP = '#backToTop';

async function open(page) {
  const res = await page.goto('/');
  expect(res, 'no response for /').not.toBeNull();
  expect(res.status()).toBe(200);
  await page.waitForLoadState('load');
  return res;
}

// Wait for running CSS transitions (the 0.6 s scroll-reveal fade) to finish, so computed opacity is final.
async function settle(page) {
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a instanceof CSSTransition)
        .map((a) => a.finished.catch(() => {})),
    ),
  );
}

test.afterEach(async ({ problems }) => {
  expect(problems, 'console errors, page errors or failed requests').toEqual([]);
});

test('page loads and every section renders', async ({ page }) => {
  await open(page);
  await expect(page).toHaveTitle(/Andy Gilbreath/);
  await expect(page.locator('#navbar')).toBeVisible();
  await expect(page.locator('h1')).toContainText('Andy Gilbreath');
  await expect(page.locator('#home')).toBeVisible();
  for (const { id, heading } of SECTIONS) {
    const section = page.locator(`section#${id}`);
    await expect(section, `section #${id}`).toHaveCount(1);
    await expect(section.locator('h2')).toHaveText(heading);
  }
  await expect(page.locator('.timeline-item').first()).toBeAttached();
  await expect(page.locator('footer')).toBeAttached();
});

test('the CSS and JavaScript from this site load', async ({ page }) => {
  await open(page);
  // styles.css applied: the fixed navbar is styled by it, not by the browser default.
  expect(await page.locator('#navbar').evaluate((el) => getComputedStyle(el).position)).toBe('fixed');
  // script.js ran: on DOMContentLoaded it tags sections for the scroll-reveal animation.
  await expect(page.locator('section.fade-in').first()).toBeAttached();
  await expect(page.locator('button.back-to-top')).toHaveCount(1);
});

test('sections reveal as they scroll into view', async ({ page }) => {
  await open(page);
  for (const { id } of SECTIONS) {
    const section = page.locator(`section#${id}`);
    await expect(section, `#${id} is tagged for scroll-reveal`).toHaveClass(/\bfade-in\b/);
    await section.scrollIntoViewIfNeeded();
    await expect(section, `#${id} revealed after scrolling`).toHaveClass(/\bvisible\b/);
  }
  await settle(page);
  expect(await page.locator('section#contact').evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
});

test('every in-page link points at an element that exists', async ({ page }) => {
  await open(page);
  const hrefs = await page.$$eval('a[href^="#"]', (as) => [...new Set(as.map((a) => a.getAttribute('href')))]);
  expect(hrefs.length).toBeGreaterThan(0);
  for (const href of hrefs) {
    expect(href.length, `bare "#" link`).toBeGreaterThan(1);
    await expect(page.locator(`[id="${decodeURIComponent(href.slice(1))}"]`), `target of ${href}`).toHaveCount(1);
  }
});

test('nav links scroll to their sections', async ({ page }) => {
  await open(page);
  for (const id of ['experience', 'contact', 'home']) {
    await page.locator(`#nav-menu a[href="#${id}"]`).click();
    await expect(page.locator(`section#${id}`)).toBeInViewport();
  }
});

test('every same-origin link and asset answers 200', async ({ page, request, baseURL }) => {
  await open(page);
  const origin = new URL(baseURL).origin;
  const urls = await page.evaluate(() => {
    const out = [];
    for (const el of document.querySelectorAll('a[href], link[href], script[src], img[src], source[src]')) {
      const raw = el.getAttribute('href') ?? el.getAttribute('src');
      if (!raw || raw.startsWith('#')) continue;
      const url = new URL(raw, document.baseURI);
      url.hash = '';
      out.push(url.href);
    }
    return out;
  });
  const internal = [...new Set(urls.filter((u) => new URL(u).origin === origin))];
  expect(internal.length, 'expected at least styles.css and script.js').toBeGreaterThanOrEqual(2);
  for (const url of internal) {
    const res = await request.get(url);
    expect(res.status(), url).toBe(200);
  }
});

test('no broken images', async ({ page }) => {
  await open(page);
  // Images can be lazy: scroll through the page so all of them are requested.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 50));
    }
  });
  const broken = await page.$$eval('img', async (imgs) => {
    await Promise.all(
      imgs.map((img) =>
        img.complete
          ? null
          : new Promise((r) => {
              img.onload = img.onerror = r;
            }),
      ),
    );
    return imgs.filter((img) => !img.complete || img.naturalWidth === 0).map((img) => img.currentSrc || img.src);
  });
  expect(broken).toEqual([]);
});

test('interactive bits work without errors', async ({ page }) => {
  await open(page);
  const filters = page.locator('.filter-btn');
  if (await filters.count()) {
    await filters.nth(1).click();
    await expect(filters.nth(1)).toHaveClass(/active/);
    await filters.first().click();
  }
  const more = page.locator('#showMoreExperience');
  if (await more.count()) {
    await more.click();
    await expect(more).toHaveAttribute('aria-expanded', 'true');
    await more.click();
    await expect(more).toHaveAttribute('aria-expanded', 'false');
  }
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(page.locator(BACK_TO_TOP)).toHaveClass(/visible/);
});

// Checks what the reader sees, not just the class: a stylesheet rule keyed to a class script.js never sets would
// leave the button hidden while a class-only check still passes.
test('back-to-top button appears after scrolling and hides at the top', async ({ page }) => {
  await open(page);
  const button = page.locator(`button${BACK_TO_TOP}.back-to-top`);
  await expect(button).toBeHidden();
  await page.evaluate(() => window.scrollTo(0, 400));
  await expect(button).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(button).toBeHidden();
});

test('print view renders', async ({ page }) => {
  await open(page);
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('#navbar')).toBeHidden();
  await expect(page.locator('h1')).toBeVisible();
  for (const { id } of SECTIONS) await expect(page.locator(`section#${id} h2`)).toBeVisible();
  const pdf = await page.pdf({ format: 'Letter', printBackground: true });
  expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
  expect(pdf.length).toBeGreaterThan(20_000);
});

// Printing (or saving as PDF) without scrolling first must show the whole resume: no section left at opacity 0 by
// the scroll-reveal animation, every earlier role shown, and every job's details expanded.
test('print shows the whole resume without scrolling', async ({ page }) => {
  await open(page);
  await page.emulateMedia({ media: 'print' });
  await settle(page);
  const hidden = await page.evaluate(() =>
    Array.from(document.querySelectorAll('section h2, .timeline-item, .skill-item'))
      .filter((el) => {
        for (let n = el; n; n = n.parentElement) if (getComputedStyle(n).opacity !== '1') return true;
        return false;
      })
      .map((el) => el.textContent.trim().slice(0, 40)),
  );
  expect(hidden, 'elements printed at opacity below 1').toEqual([]);
  await expect(page.locator('#earlierExperience')).toBeVisible();
  await expect(page.locator('#showMoreExperience')).toBeHidden();
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  expect(await page.locator('details.job-details:not([open])').count()).toBe(0);
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  expect(await page.locator('details.job-details[open]').count()).toBe(0);
});

test('reduced motion shows every section without scrolling', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await settle(page);
  const opacity = await page.locator('section#contact').evaluate((el) => getComputedStyle(el).opacity);
  expect(opacity).toBe('1');
});

// A category filter followed quickly by "All Skills" must leave every category shown (no delayed hide wins).
test('skill filter then All Skills shows every category', async ({ page }) => {
  await open(page);
  const categories = page.locator('.skill-category');
  const total = await categories.count();
  expect(total).toBeGreaterThan(1);
  await page.evaluate(() => {
    const buttons = document.querySelectorAll('.filter-btn');
    /** @type {HTMLElement} */ (buttons[1]).click();
    /** @type {HTMLElement} */ (document.querySelector('.filter-btn[data-filter="all"]')).click();
  });
  await page.waitForTimeout(500);
  for (let i = 0; i < total; i++) await expect(categories.nth(i)).toBeVisible();

  const first = page.locator('.filter-btn').nth(1);
  const only = await first.getAttribute('data-filter');
  await first.click();
  await expect(page.locator(`.skill-category[data-category="${only}"]`)).toBeVisible();
  await expect(page.locator(`.skill-category:not([data-category="${only}"])`).first()).toBeHidden();
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

  test('renders without horizontal overflow and the menu opens', async ({ page }) => {
    await open(page);
    await expect(page.locator('h1')).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, 'page is wider than the screen').toBeLessThanOrEqual(1);
    for (const { id } of SECTIONS) {
      const box = await page.locator(`section#${id}`).boundingBox();
      expect(box.x, `#${id} starts off-screen`).toBeGreaterThanOrEqual(-1);
      expect(box.x + box.width, `#${id} is wider than the screen`).toBeLessThanOrEqual(376);
    }
    const hamburger = page.locator('#hamburger');
    await expect(hamburger).toBeVisible();
    await hamburger.click();
    await expect(page.locator('#nav-menu')).toHaveClass(/active/);
    await page.locator('#nav-menu a[href="#projects"]').click();
    await expect(page.locator('#nav-menu')).not.toHaveClass(/active/);
    await expect(page.locator('section#projects')).toBeInViewport();
  });
});
