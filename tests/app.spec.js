// @ts-check
// End-to-end tests for Career Garden. They run against index.html in a fresh browser
// profile per test, so every test starts with the synthetic demo data.
const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

const STORAGE = 'career-garden-demo-v1';
const PAGES = ['about', 'overview', 'opportunities', 'priorities', 'mentoring', 'events', 'compass'];

const go = (page, id) => page.click(`#nav button[data-page="${id}"]`);
const kpis = page => page.locator('.stat strong').allTextContents();
const jobCard = (page, company) => page.locator('.job-grid .job').filter({ hasText: company });
const toast = page => page.locator('#toast');

async function addOpportunity(page, fields) {
  await go(page, 'opportunities');
  await page.click('#addJob');
  for (const [name, value] of Object.entries(fields)) {
    const field = page.locator(`#jobForm [name="${name}"]`);
    if (await field.evaluate(el => el.tagName) === 'SELECT') await field.selectOption(value);
    else await field.fill(value);
  }
  await page.click('#jobForm button[type=submit]');
}

async function exportBackup(page) {
  await go(page, 'about');
  await page.click('#exportData');
  const json = await page.locator('.cg-json').inputValue();
  await page.click('[data-cg="close"]');
  return JSON.parse(json);
}

async function importBackup(page, data, { confirm = true } = {}) {
  await go(page, 'about');
  await page.setInputFiles('#importData', {
    name: 'backup.json',
    mimeType: 'application/json',
    buffer: Buffer.from(typeof data === 'string' ? data : JSON.stringify(data)),
  });
  if (confirm) await page.click('[data-cg="yes"]');
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test.describe('start and navigation', () => {
  test('opens in German on the overview without console errors', async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.reload();
    await expect(page).toHaveTitle('Career Garden · Karrieregarten');
    await expect(page.locator('html')).toHaveAttribute('lang', 'de');
    await expect(page.locator('#crumb')).toHaveText('Übersicht');
    expect(errors).toEqual([]);
  });

  test('the synthetic data notice sits at the bottom of every page, above the footer', async ({ page }) => {
    for (const id of PAGES) {
      await go(page, id);
      const order = await page.evaluate(() => {
        const root = document.getElementById('root').getBoundingClientRect();
        const banner = document.getElementById('banner').getBoundingClientRect();
        const footer = document.getElementById('footer').getBoundingClientRect();
        return { afterContent: banner.top >= root.bottom, beforeFooter: banner.bottom <= footer.top };
      });
      expect(order, `page ${id}`).toEqual({ afterContent: true, beforeFooter: true });
    }
    await expect(page.locator('#banner h2')).toHaveText('Datenspeicherung');
    await expect(page.locator('#banner')).toContainText('Deine Einträge bleiben in diesem Browser auf diesem Gerät.');
    await expect(page.locator('#banner')).toContainText('Die App überträgt sie an keinen Server.');
    await expect(page.locator('#banner')).not.toContainText('JSON');
    await page.click('#bannerBackup');
    await expect(page.locator('#cgModal')).toBeVisible();
    expect(JSON.parse(await page.locator('.cg-json').inputValue()).jobs).toHaveLength(6);
    const backup = JSON.parse(await page.locator('.cg-json').inputValue());
    await page.click('[data-cg="close"]');
    await go(page, 'opportunities');
    await page.locator('[data-delete-job]').first().click();
    await page.click('[data-cg="yes"]');
    const chooser = page.waitForEvent('filechooser');
    await page.click('#bannerImport');
    await (await chooser).setFiles({ name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(backup)) });
    await page.click('[data-cg="yes"]');
    await expect(toast(page)).toHaveText('Sicherung wurde erfolgreich importiert.');
    await expect(page.locator('.job-grid .job')).toHaveCount(6);
  });

  test('every menu item opens its page and marks itself active', async ({ page }) => {
    for (const id of PAGES) {
      await go(page, id);
      await expect(page.locator('#nav button.active')).toHaveAttribute('data-page', id);
    }
  });

  test('language switch changes the interface and survives a reload', async ({ page }) => {
    await page.click('#langEN');
    await expect(page.locator('#crumb')).toHaveText('Overview');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await page.reload();
    await expect(page.locator('#crumb')).toHaveText('Overview');
    await page.click('#langDE');
    await expect(page.locator('#crumb')).toHaveText('Übersicht');
  });

  test('overview figures match the demo data', async ({ page }) => {
    expect(await kpis(page)).toEqual(['6', '3', '3', '3']);
  });
});

test.describe('opportunities', () => {
  test('a new opportunity is saved, survives a reload and updates the figures', async ({ page }) => {
    await addOpportunity(page, {
      company: 'Testfirma QA', title: 'QA Rolle', location: 'Leipzig',
      url: 'https://example.org/job', status: 'applied', score: '9.5',
    });
    await expect(toast(page)).toHaveText('Chance wurde in diesem Browser gespeichert.');
    await page.reload();
    await go(page, 'opportunities');
    const card = jobCard(page, 'Testfirma QA');
    await expect(card).toHaveCount(1);
    const link = card.locator('a');
    await expect(link).toHaveAttribute('href', 'https://example.org/job');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    await go(page, 'overview');
    expect(await kpis(page)).toEqual(['7', '3', '4', '3']);
  });

  test('company and role title are required, whitespace is not accepted', async ({ page }) => {
    await go(page, 'opportunities');
    await page.click('#addJob');
    await page.click('#jobForm button[type=submit]');
    expect(await page.locator('#jobForm [name=company]').evaluate(el => el.validity.valueMissing)).toBe(true);
    await page.fill('#jobForm [name=company]', '   ');
    await page.fill('#jobForm [name=title]', '   ');
    await page.click('#jobForm button[type=submit]');
    await expect(toast(page)).toHaveText('Bitte Unternehmen und Stellentitel ausfüllen.');
    await expect(page.locator('.job-grid .job')).toHaveCount(6);
  });

  test('fit score accepts 0 to 10 in steps of 0.5', async ({ page }) => {
    await go(page, 'opportunities');
    await page.click('#addJob');
    const score = page.locator('#jobForm [name=score]');
    const results = {};
    for (const value of ['11', '-1', '7.3', '10', '0']) {
      await score.fill(value);
      results[value] = await score.evaluate(el => el.checkValidity());
    }
    expect(results).toEqual({ 11: false, '-1': false, 7.3: false, 10: true, 0: true });
  });

  test('HTML in form fields is shown as text and javascript: links are dropped', async ({ page }) => {
    await addOpportunity(page, {
      company: '<img src=x onerror="window.__xss=1">', title: 'X'.repeat(160),
      url: 'javascript:alert(1)', score: '5',
    });
    const card = jobCard(page, 'onerror');
    await expect(card).toHaveCount(1);
    await expect(card.locator('a')).toHaveCount(0);
    expect(await page.evaluate(() => window.__xss)).toBeUndefined();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });

  test('editing your own entry updates it in both languages', async ({ page }) => {
    await addOpportunity(page, { company: 'SprachTest GmbH', title: 'Titel Alt' });
    await jobCard(page, 'SprachTest GmbH').locator('[data-edit-job]').click();
    await page.fill('#jobForm [name=title]', 'Titel Neu');
    await page.click('#jobForm button[type=submit]');
    await expect(jobCard(page, 'SprachTest GmbH').locator('h3')).toHaveText('Titel Neu');
    await page.click('#langEN');
    await expect(jobCard(page, 'SprachTest GmbH').locator('h3')).toHaveText('Titel Neu');
  });

  test('editing an example says that only the current language version changes', async ({ page }) => {
    await page.click('#langEN');
    await go(page, 'opportunities');
    await jobCard(page, 'Verdant Energy Lab').locator('[data-edit-job]').click();
    await expect(page.locator('#jobForm')).toContainText('Your changes apply to the English version only.');
    await page.fill('#jobForm [name=location]', 'Remote only');
    await page.click('#jobForm button[type=submit]');
    await page.click('#langDE');
    await expect(jobCard(page, 'Verdant Energy Lab')).toContainText('Potsdam · Hybrid');
  });

  test('delete asks first, and removes the entry from priorities too', async ({ page }) => {
    await go(page, 'opportunities');
    const card = jobCard(page, 'Northstar Systems');
    await card.locator('[data-delete-job]').click();
    await page.click('[data-cg="no"]');
    await card.locator('[data-delete-job]').click();
    await page.keyboard.press('Escape');
    await expect(page.locator('.job-grid .job')).toHaveCount(6);
    await card.locator('[data-delete-job]').click();
    await page.click('[data-cg="yes"]');
    await expect(page.locator('.job-grid .job')).toHaveCount(5);
    await go(page, 'priorities');
    await expect(page.locator('.priority')).toHaveCount(2);
    await go(page, 'overview');
    expect((await kpis(page)).slice(0, 2)).toEqual(['5', '2']);
  });

  test('filters and sorting', async ({ page }) => {
    await go(page, 'opportunities');
    await page.selectOption('#category', 'consulting');
    await expect(page.locator('.job-grid .job')).toHaveCount(2);
    await page.selectOption('#status', 'applied');
    await expect(page.locator('.job-grid .job')).toHaveCount(1);
    await page.click('#clearFilters');
    await page.selectOption('#sort', 'company');
    const names = await page.locator('.job-grid .company').allTextContents();
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
    await page.selectOption('#sort', 'score');
    const scores = (await page.locator('.job-grid .score').allTextContents()).map(s => parseFloat(s));
    expect(scores).toEqual([...scores].sort((a, b) => b - a));
    await page.fill('#search', 'energie');
    await page.press('#search', 'Enter');
    await expect(page.locator('.job-grid .job')).toHaveCount(1);
  });
});

test.describe('priorities, notes and compass', () => {
  test('priorities can be added, reordered and removed, and the order is kept', async ({ page }) => {
    await go(page, 'opportunities');
    await jobCard(page, 'LearnSphere').locator('[data-priority]').click();
    await expect(page.locator('#crumb')).toHaveText('Prioritäten');
    await expect(page.locator('.priority')).toHaveCount(4);
    await page.locator('[data-move="-1"]').last().click();
    await expect(page.locator('.priority .company').nth(2)).toHaveText('LearnSphere Academy');
    await expect(page.locator('[data-move="-1"]').first()).toBeDisabled();
    await expect(page.locator('[data-move="1"]').last()).toBeDisabled();
    await page.reload();
    await go(page, 'priorities');
    await expect(page.locator('.priority .company').nth(2)).toHaveText('LearnSphere Academy');
    for (let i = 0; i < 4; i++) await page.locator('.priority [data-priority]').first().click();
    await expect(page.locator('.empty')).toBeVisible();
  });

  test('mentoring notes are saved and shared between languages', async ({ page }) => {
    await go(page, 'mentoring');
    await page.fill('textarea[data-note=topics]', 'Gespeichertes Thema');
    await page.click('#saveNotes');
    await page.reload();
    await go(page, 'mentoring');
    await expect(page.locator('textarea[data-note=topics]')).toHaveValue('Gespeichertes Thema');
    await page.click('#langEN');
    await expect(page.locator('textarea[data-note=topics]')).toHaveValue('Gespeichertes Thema');
  });

  test('career compass text can be edited, and an empty text falls back to the default', async ({ page }) => {
    await go(page, 'compass');
    await page.locator('[data-edit-compass]').first().click();
    await expect(page.locator('#compassInput')).toBeFocused();
    await page.fill('#compassInput', 'Mein Rollenfeld');
    await page.click('[data-save-compass]');
    await page.reload();
    await go(page, 'compass');
    await expect(page.locator('.compass-item p').first()).toHaveText('Mein Rollenfeld');
    await page.locator('[data-edit-compass]').first().click();
    await page.fill('#compassInput', '   ');
    await page.click('[data-save-compass]');
    await expect(page.locator('.compass-item p').first()).toContainText('Angewandte KI');
  });

  test('the thought of the day rotates through four texts', async ({ page }) => {
    const seen = [];
    for (let i = 0; i < 5; i++) {
      seen.push(await page.locator('.thought blockquote').textContent());
      await page.click('#nextThought');
    }
    expect(new Set(seen).size).toBe(4);
    expect(seen[4]).toBe(seen[0]);
  });
});

test.describe('backup, import and reset', () => {
  test('active opportunities count includes preparation, applied, interview and offer only', async ({ page }) => {
    const backup = await exportBackup(page);
    const statuses = ['saved', 'considering', 'preparing', 'applied', 'interview', 'offer', 'rejected'];
    backup.jobs = statuses.map((status, i) => ({ ...backup.jobs[0], id: 'kpi-' + i, status }));
    backup.priorities = [];
    await importBackup(page, backup);
    await go(page, 'overview');
    await expect(page.locator('.stat').nth(2)).toContainText('Aktive Chancen');
    await expect(page.locator('.stat strong').nth(2)).toHaveText('4');
    await page.click('#langEN');
    await expect(page.locator('.stat').nth(2)).toContainText('Active opportunities');
    await expect(page.locator('.stat strong').nth(2)).toHaveText('4');
  });

  test('backup help and replacement warning are visible in both languages', async ({ page }) => {
    const backup = await exportBackup(page);
    await expect(page.locator('#root')).toContainText('synchronisieren sich nicht automatisch');
    await expect(page.locator('#root')).toContainText('nicht zusammengeführt');
    await expect(page.locator('#root')).toContainText('unverschlüsselt');
    await importBackup(page, backup, { confirm: false });
    await expect(page.locator('#cgModal')).toContainText('nicht zusammengeführt');
    await page.keyboard.press('Escape');
    await page.click('#langEN');
    await expect(page.locator('#root')).toContainText('do not sync automatically');
    await expect(page.locator('#root')).toContainText('unencrypted');
    await importBackup(page, backup, { confirm: false });
    await expect(page.locator('#cgModal')).toContainText('Records are not merged');
    await page.keyboard.press('Escape');
  });

  test('export contains all data and offers a download', async ({ page }) => {
    await go(page, 'about');
    await page.click('#exportData');
    const data = JSON.parse(await page.locator('.cg-json').inputValue());
    expect(Object.keys(data)).toEqual(expect.arrayContaining(['jobs', 'priorities', 'sessions', 'events']));
    expect(data.jobs).toHaveLength(6);
    const download = page.waitForEvent('download');
    await page.click('[data-cg="dl"]');
    expect((await download).suggestedFilename()).toMatch(/^career-garden-backup-\d{4}-\d{2}-\d{2}-\d{4}\.json$/);
  });

  test('importing a backup restores the data', async ({ page }) => {
    const backup = await exportBackup(page);
    await go(page, 'opportunities');
    await page.locator('[data-delete-job]').first().click();
    await page.click('[data-cg="yes"]');
    await importBackup(page, backup);
    await expect(toast(page)).toHaveText('Sicherung wurde erfolgreich importiert.');
    await go(page, 'overview');
    expect(await kpis(page)).toEqual(['6', '3', '3', '3']);
  });

  test('invalid, non-JSON and oversized files are rejected', async ({ page }) => {
    for (const content of ['{"foo":1}', 'kein json', '{"jobs":[],"x":"' + 'a'.repeat(1024 * 1024 + 10) + '"}']) {
      await importBackup(page, content, { confirm: false });
      await expect(toast(page)).toHaveText('Diese Datei ist keine gültige Career-Garden-Sicherung.');
    }
    await go(page, 'overview');
    expect(await kpis(page)).toEqual(['6', '3', '3', '3']);
  });

  test('values from an imported backup are never run as HTML', async ({ page }) => {
    const backup = await exportBackup(page);
    backup.jobs[0].score = '<img src=x onerror="window.__xss=1">';
    backup.jobs[1].category = 'x"><img src=x onerror="window.__xss=2">';
    backup.jobs.push({ id: 'bad"><img src=x onerror="window.__xss=3">', company: 'X', en: { title: 'x' }, de: { title: 'x' } });
    await importBackup(page, backup);
    await go(page, 'opportunities');
    await go(page, 'priorities');
    expect(await page.evaluate(() => window.__xss)).toBeUndefined();
  });

  test('stored data from older versions is cleaned up on load', async ({ page }) => {
    const legacy = {
      jobs: [
        { id: 'custom-1700000000000-abcde', company: 'Alt GmbH', category: 'other', status: 'saved', score: 6, created: '2026-11-30',
          en: { title: 'Alt Titel' }, de: { title: 'Alt Titel' } },
        { id: 'bad"><img src=x onerror="window.__xss=1">', company: 'X', en: { title: 'x' }, de: { title: 'x' } },
      ],
      priorities: ['custom-1700000000000-abcde', 'missing'],
      notes: { topics: 'a', insights: 'b', actions: 'c' },
      events: [{ id: 'e1', date: 'not-a-date', status: 'registered', en: { name: 'n' }, de: { name: 'n' } }],
      quoteIndex: -3,
    };
    await page.evaluate(([key, value]) => localStorage.setItem(key, value), [STORAGE, JSON.stringify(legacy)]);
    await page.reload();
    expect(await kpis(page)).toEqual(['1', '1', '0', '0']);
    expect(await page.evaluate(() => window.__xss)).toBeUndefined();
    await go(page, 'opportunities');
    await jobCard(page, 'Alt GmbH').locator('[data-edit-job]').click();
    await page.fill('#jobForm [name=title]', 'Neu Titel');
    await page.click('#jobForm button[type=submit]');
    await page.click('#langEN');
    await expect(jobCard(page, 'Alt GmbH').locator('h3')).toHaveText('Neu Titel');
  });

  test('reset restores the demo data', async ({ page }) => {
    await go(page, 'opportunities');
    await page.locator('[data-delete-job]').first().click();
    await page.click('[data-cg="yes"]');
    await go(page, 'about');
    await page.click('#resetDemo');
    await page.click('[data-cg="yes"]');
    await go(page, 'overview');
    expect(await kpis(page)).toEqual(['6', '3', '3', '3']);
  });
});

test.describe('robustness and layout', () => {
  test('keeps working with a warning when browser storage is blocked', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('blocked', 'SecurityError'); } });
    });
    await page.reload();
    await expect(toast(page)).toContainText('blockiert den Speicher');
    await go(page, 'opportunities');
    await expect(page.locator('.job-grid .job')).toHaveCount(6);
  });

  for (const [name, width, height] of [['mobile', 375, 812], ['tablet', 768, 1024], ['desktop', 1440, 900]]) {
    test(`no horizontal scrolling on ${name} (${width}px)`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      for (const id of PAGES) {
        await go(page, id);
        if (id === 'opportunities') await page.click('#addJob');
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        expect(overflow, `page ${id}`).toBeLessThanOrEqual(0);
      }
    });
  }

  for (const [width, height] of [[1280, 620], [900, 560], [1440, 900]]) {
    test(`sidebar note is never cut off (${width}x${height})`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      const cut = await page.evaluate(() => {
        const note = document.querySelector('.side-note').getBoundingClientRect();
        const text = document.querySelector('#sideText').getBoundingClientRect();
        return text.bottom - note.bottom;
      });
      expect(cut).toBeLessThan(0);
      const sidebar = page.locator('.sidebar');
      await sidebar.evaluate(el => { el.scrollTop = el.scrollHeight; });
      const foot = await page.locator('#sideFoot').boundingBox();
      expect(foot.y + foot.height).toBeLessThanOrEqual(height);
    });
  }

  test('notifications appear at the top, clear of hosting badges in the bottom corner', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await go(page, 'mentoring');
    await page.click('#saveNotes');
    const box = await toast(page).boundingBox();
    expect(box && box.y).toBeLessThan(100);
  });
});

const eventCard = (page, name) => page.locator('.event-list .event').filter({ hasText: name });

async function addEvent(page, fields) {
  await go(page, 'events');
  await page.click('#addEvent');
  for (const [name, value] of Object.entries(fields)) {
    const field = page.locator(`#eventForm [name="${name}"]`);
    if (await field.evaluate(el => el.tagName) === 'SELECT') await field.selectOption(value);
    else await field.fill(value);
  }
  await page.click('#eventForm button[type=submit]');
}

test.describe('events', () => {
  test('a new event is saved, sorted by date and survives a reload', async ({ page }) => {
    await addEvent(page, { name: 'Jobmesse Berlin', date: '2026-12-12', where: 'Messe Berlin', status: 'registered', description: 'Stände für Data und KI' });
    await expect(toast(page)).toHaveText('Veranstaltung wurde in diesem Browser gespeichert.');
    await page.reload();
    await go(page, 'events');
    const names = await page.locator('.event-list .event h3').allTextContents();
    expect(names).toEqual(['Verantwortungsvolle KI in der Praxis', 'Jobmesse Berlin', 'Data for Impact Meetup', 'Workshop: Die eigene Karrieregeschichte']);
    const card = eventCard(page, 'Jobmesse Berlin');
    await expect(card).toContainText('Angemeldet');
    await expect(card).toContainText('Messe Berlin');
    await go(page, 'overview');
    expect((await kpis(page))[3]).toBe('4');
  });

  test('name and date are required', async ({ page }) => {
    await go(page, 'events');
    await page.click('#addEvent');
    await page.fill('#eventForm [name=date]', '');
    await page.click('#eventForm button[type=submit]');
    expect(await page.locator('#eventForm [name=name]').evaluate(el => el.validity.valueMissing)).toBe(true);
    await page.fill('#eventForm [name=name]', '   ');
    await page.fill('#eventForm [name=date]', '2026-12-20');
    await page.click('#eventForm button[type=submit]');
    await expect(toast(page)).toHaveText('Bitte Name und Datum ausfüllen.');
    await expect(page.locator('.event-list .event')).toHaveCount(3);
  });

  test('editing your own event updates it in both languages', async ({ page }) => {
    await addEvent(page, { name: 'Alter Name', date: '2026-12-20' });
    await eventCard(page, 'Alter Name').locator('[data-edit-event]').click();
    await expect(page.locator('#eventForm')).not.toContainText('nur für die deutsche Fassung');
    await page.fill('#eventForm [name=name]', 'Neuer Name');
    await page.selectOption('#eventForm [name=status]', 'attended');
    await page.click('#eventForm button[type=submit]');
    await expect(eventCard(page, 'Neuer Name')).toContainText('Teilgenommen');
    await page.click('#langEN');
    await expect(eventCard(page, 'Neuer Name')).toContainText('Attended');
  });

  test('editing an example event changes only the current language version', async ({ page }) => {
    await go(page, 'events');
    await eventCard(page, 'Data for Impact Meetup').locator('[data-edit-event]').click();
    await expect(page.locator('#eventForm')).toContainText('Deine Änderungen gelten nur für die deutsche Fassung.');
    await page.fill('#eventForm [name=where]', 'Berlin · Impact Hub');
    await page.click('#eventForm button[type=submit]');
    await expect(eventCard(page, 'Data for Impact Meetup')).toContainText('Berlin · Impact Hub');
    await page.click('#langEN');
    await expect(eventCard(page, 'Data for Impact Meetup')).toContainText('Online');
  });

  test('events can be archived and restored', async ({ page }) => {
    await go(page, 'events');
    await eventCard(page, 'Data for Impact Meetup').locator('[data-archive-event]').click();
    await expect(toast(page)).toHaveText('Veranstaltung wurde archiviert.');
    await expect(page.locator('.event-list .event')).toHaveCount(2);
    await expect(page.locator('[data-event-view="archive"]')).toHaveText('Archiv (1)');
    await go(page, 'overview');
    expect((await kpis(page))[3]).toBe('2');
    await page.reload();
    await go(page, 'events');
    await page.click('[data-event-view="archive"]');
    await expect(page.locator('[data-event-view="archive"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.event-list .event')).toHaveCount(1);
    await eventCard(page, 'Data for Impact Meetup').locator('[data-archive-event]').click();
    await expect(toast(page)).toHaveText('Veranstaltung wurde wiederhergestellt.');
    await expect(page.locator('.empty')).toHaveText('Keine archivierten Veranstaltungen.');
    await page.click('[data-event-view="current"]');
    await expect(page.locator('.event-list .event')).toHaveCount(3);
  });

  test('deleting an event asks first', async ({ page }) => {
    await go(page, 'events');
    const card = eventCard(page, 'Responsible AI').or(eventCard(page, 'Verantwortungsvolle KI'));
    await card.locator('[data-delete-event]').click();
    await page.click('[data-cg="no"]');
    await expect(page.locator('.event-list .event')).toHaveCount(3);
    await card.locator('[data-delete-event]').click();
    await page.click('[data-cg="yes"]');
    await expect(toast(page)).toHaveText('Veranstaltung wurde gelöscht.');
    await expect(page.locator('.event-list .event')).toHaveCount(2);
    for (let i = 0; i < 2; i++) {
      await page.locator('[data-delete-event]').first().click();
      await page.click('[data-cg="yes"]');
    }
    await expect(page.locator('.empty')).toContainText('Noch keine Veranstaltungen.');
    await go(page, 'overview');
    expect((await kpis(page))[3]).toBe('0');
  });

  test('event changes are part of the backup', async ({ page }) => {
    await addEvent(page, { name: 'Backup Event', date: '2027-02-01' });
    await eventCard(page, 'Verantwortungsvolle KI').locator('[data-archive-event]').click();
    const backup = await exportBackup(page);
    await go(page, 'about');
    await page.click('#resetDemo');
    await page.click('[data-cg="yes"]');
    await importBackup(page, backup);
    await go(page, 'events');
    await expect(eventCard(page, 'Backup Event')).toHaveCount(1);
    await expect(page.locator('[data-event-view="archive"]')).toHaveText('Archiv (1)');
  });

  test('event form input survives a language switch', async ({ page }) => {
    await go(page, 'events');
    await page.click('#addEvent');
    await page.fill('#eventForm [name=name]', 'Halbfertig');
    await page.click('#langEN');
    await expect(page.locator('#eventForm [name=name]')).toHaveValue('Halbfertig');
  });
});

const sessionBlocks = page => page.locator('[data-session-block]');

test.describe('mentoring conversations', () => {
  test('the example conversation comes first with its date', async ({ page }) => {
    await go(page, 'mentoring');
    await expect(sessionBlocks(page)).toHaveCount(1);
    const example = sessionBlocks(page).first();
    await expect(example.locator('.session-title')).toHaveText('27. November 2026');
    await expect(example).toContainText('Beispiel');
    await expect(example.locator('textarea[data-note=topics]')).toHaveValue(/Welcher Rollenbereich/);
  });

  test('a new conversation is added below with empty cards and today\'s date', async ({ page }) => {
    await go(page, 'mentoring');
    await page.locator('[data-add-session]').last().click();
    await expect(toast(page)).toHaveText('Neues Gespräch wurde unten angelegt.');
    await expect(sessionBlocks(page)).toHaveCount(2);
    const added = sessionBlocks(page).last();
    const today = await page.evaluate(() => new Date().toISOString().slice(0, 10));
    await expect(added.locator('[data-session-date]')).toHaveValue(today);
    for (const field of ['topics', 'insights', 'actions']) {
      await expect(added.locator(`textarea[data-note=${field}]`)).toHaveValue('');
    }
    await expect(added.locator('textarea[data-note=topics]')).toBeFocused();
    await expect(added).not.toContainText('Beispiel');
  });

  test('each conversation keeps its own notes after a reload', async ({ page }) => {
    await go(page, 'mentoring');
    await page.locator('[data-add-session]').first().click();
    await sessionBlocks(page).last().locator('[data-session-date]').fill('2026-12-01');
    await sessionBlocks(page).last().locator('[data-session-date]').dispatchEvent('change');
    await sessionBlocks(page).last().locator('textarea[data-note=topics]').fill('Thema Dezember');
    await page.locator('[data-add-session]').first().click();
    await sessionBlocks(page).last().locator('[data-session-date]').fill('2026-12-15');
    await sessionBlocks(page).last().locator('[data-session-date]').dispatchEvent('change');
    await sessionBlocks(page).last().locator('textarea[data-note=actions]').fill('Schritt Mitte Dezember');
    await page.waitForTimeout(600);
    await page.reload();
    await go(page, 'mentoring');
    await expect(page.locator('.session-title')).toHaveText(['27. November 2026', '1. Dezember 2026', '15. Dezember 2026']);
    await expect(sessionBlocks(page).nth(1).locator('textarea[data-note=topics]')).toHaveValue('Thema Dezember');
    await expect(sessionBlocks(page).nth(1).locator('textarea[data-note=actions]')).toHaveValue('');
    await expect(sessionBlocks(page).nth(2).locator('textarea[data-note=actions]')).toHaveValue('Schritt Mitte Dezember');
    await expect(sessionBlocks(page).first().locator('textarea[data-note=topics]')).toHaveValue(/Welcher Rollenbereich/);
  });

  test('changing a date sorts the conversations by date', async ({ page }) => {
    await go(page, 'mentoring');
    await page.locator('[data-add-session]').first().click();
    await sessionBlocks(page).last().locator('textarea[data-note=topics]').fill('Später');
    await page.locator('[data-add-session]').first().click();
    const date = sessionBlocks(page).last().locator('[data-session-date]');
    await date.fill('2026-01-05');
    await date.dispatchEvent('change');
    await sessionBlocks(page).nth(1).locator('textarea[data-note=topics]').waitFor();
    await expect(sessionBlocks(page).nth(1).locator('.session-title')).toHaveText('5. Januar 2026');
    await expect(sessionBlocks(page).nth(2).locator('textarea[data-note=topics]')).toHaveValue('Später');
  });

  test('a conversation can be deleted after confirming', async ({ page }) => {
    await go(page, 'mentoring');
    await page.locator('[data-add-session]').first().click();
    await sessionBlocks(page).last().locator('[data-delete-session]').click();
    await page.click('[data-cg="no"]');
    await expect(sessionBlocks(page)).toHaveCount(2);
    await sessionBlocks(page).last().locator('[data-delete-session]').click();
    await page.click('[data-cg="yes"]');
    await expect(toast(page)).toHaveText('Gespräch wurde gelöscht.');
    await expect(sessionBlocks(page)).toHaveCount(1);
    await sessionBlocks(page).first().locator('[data-delete-session]').click();
    await page.click('[data-cg="yes"]');
    await expect(page.locator('.empty')).toContainText('Noch keine Gespräche.');
  });

  test('conversations are part of the backup, and older backups with one set of notes still import', async ({ page }) => {
    await go(page, 'mentoring');
    await page.locator('[data-add-session]').first().click();
    await sessionBlocks(page).last().locator('textarea[data-note=insights]').fill('Im Backup');
    const backup = await exportBackup(page);
    expect(backup.sessions).toHaveLength(2);
    await go(page, 'about');
    await page.click('#resetDemo');
    await page.click('[data-cg="yes"]');
    await importBackup(page, backup);
    await go(page, 'mentoring');
    await expect(sessionBlocks(page).last().locator('textarea[data-note=insights]')).toHaveValue('Im Backup');
    const older = { ...backup, notes: { topics: 'Alt', insights: 'Alte Erkenntnis', actions: '' } };
    delete older.sessions;
    await importBackup(page, older);
    await go(page, 'mentoring');
    await expect(sessionBlocks(page)).toHaveCount(1);
    await expect(sessionBlocks(page).first().locator('textarea[data-note=insights]')).toHaveValue('Alte Erkenntnis');
  });
});

// A backup must bring back everything: every area, its order and its state.
async function changeEverything(page) {
  await addOpportunity(page, { company: 'Eigene GmbH', title: 'Eigene Rolle', url: 'https://example.org/job', status: 'interview', score: '8.5' });
  await jobCard(page, 'Verdant Energy Lab').locator('[data-edit-job]').click();
  await page.fill('#jobForm [name=location]', 'Remote');
  await page.click('#jobForm button[type=submit]');
  await jobCard(page, 'Future').locator('[data-delete-job]').click();
  await page.click('[data-cg="yes"]');
  await jobCard(page, 'Eigene GmbH').locator('[data-priority]').click();
  await page.locator('[data-move="-1"]').last().click();
  await page.locator('[data-move="-1"]').nth(1).click();
  await page.locator('.priority [data-priority]').last().click();
  await go(page, 'mentoring');
  await page.locator('textarea[data-note=topics]').first().fill('Beispiel angepasst');
  await page.locator('[data-add-session]').first().click();
  await page.locator('[data-session-block]').last().locator('textarea[data-note=actions]').fill('Neuer Schritt');
  await page.waitForTimeout(600);
  await go(page, 'events');
  await eventCard(page, 'Data for Impact').locator('[data-archive-event]').click();
  await addEvent(page, { name: 'Eigene Messe', date: '2027-03-01', status: 'registered' });
  await go(page, 'compass');
  await page.locator('[data-edit-compass]').nth(1).click();
  await page.fill('#compassInput', 'Meine Stärken');
  await page.click('[data-save-compass]');
  await go(page, 'overview');
  await page.click('#nextThought');
}

async function downloadBackup(page, testInfo) {
  await page.click('#bannerBackup');
  const download = page.waitForEvent('download');
  await page.click('[data-cg="dl"]');
  const file = testInfo.outputPath((await download).suggestedFilename());
  await (await download).saveAs(file);
  await page.click('[data-cg="close"]');
  return file;
}

async function importFile(page, file) {
  const chooser = page.waitForEvent('filechooser');
  await page.click('#bannerImport');
  await (await chooser).setFiles(file);
  await page.click('[data-cg="yes"]');
  await expect(toast(page)).toHaveText(/importiert|imported/);
}

const withoutMeta = data => { const { exportedAt, ...rest } = data; return rest; };

test.describe('backup completeness', () => {
  test('a backup restores every area exactly, including the order of priorities', async ({ page }, testInfo) => {
    await changeEverything(page);
    const before = await exportBackup(page);
    expect(before.priorities).toHaveLength(3);
    const file = await downloadBackup(page, testInfo);
    expect(withoutMeta(JSON.parse(require('fs').readFileSync(file, 'utf8')))).toEqual(withoutMeta(before));

    await go(page, 'priorities');
    while (await page.locator('.priority [data-priority]').count()) await page.locator('.priority [data-priority]').first().click();
    await go(page, 'about');
    await page.click('#resetDemo');
    await page.click('[data-cg="yes"]');
    await importFile(page, file);

    expect(withoutMeta(await exportBackup(page))).toEqual(withoutMeta(before));
    await go(page, 'priorities');
    const names = await page.locator('.priority .company').allTextContents();
    const ids = before.priorities.map(id => before.jobs.find(job => job.id === id).company);
    expect(names).toEqual(ids);
    await page.reload();
    expect(withoutMeta(await exportBackup(page))).toEqual(withoutMeta(before));
  });

  test('a backup moves everything to another browser', async ({ page, browser }, testInfo) => {
    await changeEverything(page);
    const before = await exportBackup(page);
    const file = await downloadBackup(page, testInfo);
    const other = await (await browser.newContext({ locale: 'de-DE' })).newPage();
    await other.goto('/');
    await importFile(other, file);
    expect(withoutMeta(await exportBackup(other))).toEqual(withoutMeta(before));
    await other.reload();
    expect(withoutMeta(await exportBackup(other))).toEqual(withoutMeta(before));
  });

  test('the backup records when it was made and the interface language', async ({ page }) => {
    await page.click('#langEN');
    const backup = await exportBackup(page);
    expect(backup.app).toBe('career-garden');
    expect(backup.language).toBe('en');
    expect(Math.abs(Date.now() - Date.parse(backup.exportedAt))).toBeLessThan(60000);
    await page.click('#langDE');
    await importBackup(page, backup);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('two open tabs stay in sync, so neither exports or saves outdated data', async ({ page, context }) => {
    const other = await context.newPage();
    await other.goto('/');
    await go(page, 'priorities');
    while (await page.locator('.priority [data-priority]').count()) await page.locator('.priority [data-priority]').first().click();
    await go(page, 'opportunities');
    await jobCard(page, 'LearnSphere').locator('[data-priority]').click();
    await expect(other.locator('.stat strong').nth(1)).toHaveText('1');
    expect((await exportBackup(other)).priorities).toEqual(['learnsphere']);
    await go(other, 'overview');
    await other.click('#nextThought');
    const stored = await page.evaluate(key => JSON.parse(localStorage.getItem(key)).priorities, STORAGE);
    expect(stored).toEqual(['learnsphere']);
    await go(page, 'priorities');
    await expect(page.locator('.priority .company')).toHaveText(['LearnSphere Academy']);
    await other.click('#langEN');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('before importing, the dialog shows the date and content of the backup', async ({ page }) => {
    await changeEverything(page);
    const backup = await exportBackup(page);
    await importBackup(page, backup, { confirm: false });
    const message = page.locator('#cgModal .cg-msg');
    await expect(message).toContainText('Sicherung vom');
    await expect(message).toContainText('Chancen: 6 · Prioritäten: 3 · Gespräche: 2 · Veranstaltungen: 4');
    await page.click('[data-cg="no"]');
    const { exportedAt, app, version, language, ...older } = backup;
    await importBackup(page, older, { confirm: false });
    await expect(message).toContainText('Sicherung ohne Datum (ältere Version)');
  });

  test('every backup gets its own file name with date and time', async ({ page }, testInfo) => {
    const file = await downloadBackup(page, testInfo);
    expect(require('path').basename(file)).toMatch(/^career-garden-backup-\d{4}-\d{2}-\d{2}-\d{4}\.json$/);
  });
});

// Fixes from the pre-launch audit (BUG-04 to BUG-08).
test.describe('audit fixes', () => {
  test('mentoring notes are kept without pressing save, also after a reload', async ({ page }) => {
    await go(page, 'mentoring');
    await page.fill('textarea[data-note=insights]', 'Ungespeicherte Erkenntnis');
    await go(page, 'events');
    await go(page, 'mentoring');
    await expect(page.locator('textarea[data-note=insights]')).toHaveValue('Ungespeicherte Erkenntnis');
    await page.waitForTimeout(600);
    await page.reload();
    await go(page, 'mentoring');
    await expect(page.locator('textarea[data-note=insights]')).toHaveValue('Ungespeicherte Erkenntnis');
  });

  test('form input survives a language switch and a search', async ({ page }) => {
    await go(page, 'opportunities');
    await page.click('#addJob');
    await page.fill('#jobForm [name=company]', 'Halbfertig');
    await page.selectOption('#jobForm [name=status]', 'interview');
    await page.click('#langEN');
    await expect(page.locator('#jobForm [name=company]')).toHaveValue('Halbfertig');
    await expect(page.locator('#jobForm [name=status]')).toHaveValue('interview');
    await page.fill('#search', 'energy');
    await expect(page.locator('#jobForm [name=company]')).toHaveValue('Halbfertig');
    await page.click('#cancelJob');
    await page.click('#addJob');
    await expect(page.locator('#jobForm [name=company]')).toHaveValue('');
  });

  test('keyboard focus stays inside the dialog and returns afterwards', async ({ page }) => {
    await go(page, 'opportunities');
    const trigger = page.locator('[data-delete-job]').first();
    await trigger.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#cgModal')).toHaveAttribute('aria-labelledby', 'cgTitle');
    for (let i = 0; i < 5; i++) {
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => !!document.activeElement.closest('#cgModal'))).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
  });

  test('search filters while typing, searches the location and explains an empty result', async ({ page }) => {
    await go(page, 'opportunities');
    await page.locator('#search').pressSequentially('Hamburg');
    await expect(page.locator('.job-grid .job')).toHaveCount(1);
    await expect(page.locator('#search')).toBeFocused();
    await expect(page.locator('#search')).toHaveValue('Hamburg');
    await page.fill('#search', 'zzzz');
    await expect(page.locator('.empty')).toHaveText('Keine Chancen passen zu Suche und Filtern.');
  });

  test('language buttons and menu expose their state to assistive technology', async ({ page }) => {
    await expect(page.locator('#langDE')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#langEN')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('#nav [aria-current="page"]')).toHaveAttribute('data-page', 'overview');
  });

  for (const id of ['overview', 'opportunities', 'mentoring', 'events', 'compass', 'about']) {
    test(`no WCAG 2 A/AA violations on ${id}`, async ({ page }) => {
      await go(page, id);
      if (id === 'opportunities') await page.click('#addJob');
      if (id === 'events') await page.click('#addEvent');
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
      expect(results.violations.map(v => `${v.id}: ${v.nodes.map(n => n.target).join(', ')}`)).toEqual([]);
    });
  }
});

// Requested by a user from another career field: categories must fit any profession.
const categoryOptions = page => page.locator('#category option:not([disabled]):not([value="__manage__"])').allTextContents();
async function openCategories(page) {
  await go(page, 'opportunities');
  await page.click('#addJob');
  await page.click('#editCats');
  await expect(page.locator('.cat-list')).toBeVisible();
}
async function renameCategory(page, id, name) {
  const input = page.locator(`[data-cat-name="${id}"]`);
  await input.fill(name);
  await input.press('Tab');
}
async function addCategory(page, name) {
  await page.fill('#catAdd input', name);
  await page.click('#catAdd button[type=submit]');
}

test.describe('custom categories (user feedback)', () => {
  test('a category can be renamed and the new name is used everywhere and kept after a reload', async ({ page }) => {
    await openCategories(page);
    await renameCategory(page, 'engineering', 'Pflege & Gesundheit');
    await expect(toast(page)).toHaveText('Bereich gespeichert.');
    await page.click('[data-cg="close"]');
    expect(await categoryOptions(page)).toEqual(['Alle', 'Pflege & Gesundheit', 'Lernen & Befähigung', 'Beratung & Transformation', 'Sonstiges']);
    await expect(page.locator('.job-grid .pill.engineering').first()).toHaveText('Pflege & Gesundheit');
    await page.reload();
    await go(page, 'opportunities');
    expect(await categoryOptions(page)).toContain('Pflege & Gesundheit');
    // A renamed category keeps its own name in both languages; untouched ones are still translated.
    await page.click('#langEN');
    expect(await categoryOptions(page)).toEqual(['All', 'Pflege & Gesundheit', 'Learning & enablement', 'Consulting & transformation', 'Other']);
  });

  test('a new category can be added and used for an opportunity', async ({ page }) => {
    await openCategories(page);
    await addCategory(page, 'Soziale Arbeit');
    await expect(toast(page)).toHaveText('Bereich hinzugefügt.');
    await expect(page.locator('.cat-row')).toHaveCount(5);
    await page.click('[data-cg="close"]');
    expect(await categoryOptions(page)).toEqual(['Alle', 'Ingenieurwesen & Analytik', 'Lernen & Befähigung', 'Beratung & Transformation', 'Soziale Arbeit', 'Sonstiges']);
    await page.click('#addJob');
    const select = page.locator('#jobForm [name="category"]');
    const id = await select.locator('option', { hasText: 'Soziale Arbeit' }).getAttribute('value');
    await page.fill('#jobForm [name="company"]', 'Stadtteilzentrum Nord');
    await page.fill('#jobForm [name="title"]', 'Sozialarbeiterin');
    await select.selectOption(String(id));
    await page.click('#jobForm button[type=submit]');
    await page.selectOption('#category', String(id));
    await expect(page.locator('.job-grid .job')).toHaveCount(1);
    await expect(jobCard(page, 'Stadtteilzentrum Nord').locator('.pill').first()).toHaveText('Soziale Arbeit');
  });

  test('duplicate or empty names are not accepted', async ({ page }) => {
    await openCategories(page);
    await addCategory(page, 'sonstiges');
    await expect(toast(page)).toHaveText('Einen Bereich mit diesem Namen gibt es schon.');
    await expect(page.locator('.cat-row')).toHaveCount(4);
    await renameCategory(page, 'training', 'Beratung & Transformation');
    await expect(page.locator('[data-cat-name="training"]')).toHaveValue('Lernen & Befähigung');
    await renameCategory(page, 'training', '   ');
    await expect(page.locator('[data-cat-name="training"]')).toHaveValue('Lernen & Befähigung');
  });

  test('deleting a category asks first and moves its opportunities to "Sonstiges"', async ({ page }) => {
    await openCategories(page);
    await expect(page.locator('[data-cat-delete="other"]')).toHaveCount(0);
    await page.click('[data-cat-delete="consulting"]');
    await expect(page.locator('.cg-msg')).toHaveText('„Beratung & Transformation“ löschen? 2 Chancen wandern zu „Sonstiges“.');
    await page.click('[data-cg="no"]');
    await expect(page.locator('.cat-row')).toHaveCount(4);
    await page.click('[data-cat-delete="consulting"]');
    await page.click('[data-cg="yes"]');
    await expect(toast(page)).toHaveText('Bereich gelöscht.');
    await expect(page.locator('.cat-row')).toHaveCount(3);
    await page.click('[data-cg="close"]');
    await expect(page.locator('.job-grid .pill.consulting')).toHaveCount(0);
    await page.selectOption('#category', 'other');
    await expect(page.locator('.job-grid .job')).toHaveCount(3);
    expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).jobs.filter(job => job.category === 'consulting').length, STORAGE)).toBe(0);
  });

  test('categories are part of the backup, and older backups without them get the default categories', async ({ page }) => {
    await openCategories(page);
    await renameCategory(page, 'engineering', 'Handwerk');
    await addCategory(page, 'Logistik');
    await page.click('[data-cg="close"]');
    const backup = await exportBackup(page);
    expect(backup.categories.map(c => c.name || c.id)).toEqual(['Handwerk', 'training', 'consulting', 'Logistik', 'other']);
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await importBackup(page, backup);
    await go(page, 'opportunities');
    expect(await categoryOptions(page)).toEqual(['Alle', 'Handwerk', 'Lernen & Befähigung', 'Beratung & Transformation', 'Logistik', 'Sonstiges']);
    const { categories, ...older } = backup;
    await importBackup(page, older);
    await go(page, 'opportunities');
    expect(await categoryOptions(page)).toEqual(['Alle', 'Ingenieurwesen & Analytik', 'Lernen & Befähigung', 'Beratung & Transformation', 'Sonstiges']);
  });

  test('while choosing a category, a new one can be added right in the form without losing input', async ({ page }) => {
    await go(page, 'opportunities');
    await page.click('#addJob');
    await page.fill('#jobForm [name="company"]', 'Klinikum Süd');
    await page.fill('#jobForm [name="title"]', 'Pflegefachkraft');
    const select = page.locator('#jobCategory');
    await expect(select.locator('option[value="__new__"]')).toHaveText('＋ Neuen Bereich hinzufügen…');
    await expect(page.locator('#editCats')).toHaveText('✎ Bereiche bearbeiten');
    await expect(page.locator('#manageCats')).toHaveCount(0);
    await select.selectOption('__new__');
    await expect(page.locator('#inlineCatName')).toBeFocused();
    await page.fill('#inlineCatName', 'Pflege');
    await page.press('#inlineCatName', 'Enter');
    await expect(toast(page)).toHaveText('Bereich hinzugefügt.');
    await expect(page.locator('#inlineCatName')).toHaveCount(0);
    await expect(select.locator('option:checked')).toHaveText('Pflege');
    await expect(page.locator('#jobForm [name="company"]')).toHaveValue('Klinikum Süd');
    await expect(page.locator('#jobForm [name="title"]')).toHaveValue('Pflegefachkraft');
    await page.click('#jobForm button[type=submit]');
    await expect(jobCard(page, 'Klinikum Süd').locator('.pill').first()).toHaveText('Pflege');
    expect(await categoryOptions(page)).toContain('Pflege');
  });

  test('adding inline can be cancelled and duplicates are rejected', async ({ page }) => {
    await go(page, 'opportunities');
    await page.click('#addJob');
    const select = page.locator('#jobCategory');
    const before = await select.inputValue();
    await select.selectOption('__new__');
    await page.fill('#inlineCatName', 'Sonstiges');
    await page.click('#inlineCatAdd');
    await expect(toast(page)).toHaveText('Einen Bereich mit diesem Namen gibt es schon.');
    await page.click('#inlineCatCancel');
    await expect(page.locator('#inlineCatName')).toHaveCount(0);
    await expect(select).toHaveValue(before);
  });

  test('"Edit categories" below the field opens the category dialog and keeps the form input', async ({ page }) => {
    await go(page, 'opportunities');
    await page.click('#addJob');
    await page.fill('#jobForm [name="company"]', 'Werkstatt Ost');
    await page.locator('#jobCategory').selectOption('training');
    await page.click('#editCats');
    await expect(page.locator('.cat-list')).toBeVisible();
    await renameCategory(page, 'training', 'Handwerk');
    await page.click('[data-cg="close"]');
    await expect(page.locator('#jobCategory option:checked')).toHaveText('Handwerk');
    await expect(page.locator('#jobForm [name="company"]')).toHaveValue('Werkstatt Ost');
  });

  test('no WCAG 2 A/AA violations while adding a category in the form', async ({ page }) => {
    await go(page, 'opportunities');
    await page.click('#addJob');
    await page.locator('#jobCategory').selectOption('__new__');
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(results.violations.map(v => `${v.id}: ${v.nodes.map(n => n.target).join(', ')}`)).toEqual([]);
  });

  test('the category filter has a pencil and an "edit" entry that open the category dialog', async ({ page }) => {
    await go(page, 'opportunities');
    await page.click('#editCatsFilter');
    await expect(page.locator('.cat-list')).toBeVisible();
    await page.click('[data-cg="close"]');
    const filter = page.locator('#category');
    await expect(filter.locator('option[value="__manage__"]')).toHaveText('✎ Bereiche bearbeiten…');
    await filter.selectOption('training');
    await filter.selectOption('__manage__');
    await expect(page.locator('.cat-list')).toBeVisible();
    await page.click('[data-cg="close"]');
    await expect(filter).toHaveValue('training');
    await expect(page.locator('.job-grid .job')).toHaveCount(1);
  });

  test('no WCAG 2 A/AA violations in the category dialog', async ({ page }) => {
    await openCategories(page);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(results.violations.map(v => `${v.id}: ${v.nodes.map(n => n.target).join(', ')}`)).toEqual([]);
  });
});
