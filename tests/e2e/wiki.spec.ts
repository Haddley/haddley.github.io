import { test, expect } from '@playwright/test';

test('the wiki graph loads, and a search narrows it', async ({ page }) => {
  await page.goto('/wiki/');
  const count = page.getByText(/^\d+ nodes, \d+ links$/);
  await expect(count).toBeVisible();
  const before = await count.innerText();
  await page.getByLabel('Search the graph').fill('business central');
  await expect(count).not.toHaveText(before);
});

test('a wiki page shows its links and leads to the post, without calling a model', async ({ page }) => {
  const modelCalls: string[] = [];
  page.on('request', r => { if (/v1\/chat|api\/(chat|generate)/.test(r.url())) modelCalls.push(r.url()); });
  await page.goto('/wiki/posts/localagent2/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Blog AI Assistant');
  await expect(page.getByText('Outgoing links (1)')).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Claims' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'What I did' })).toHaveCount(0);
  await page.getByRole('link', { name: 'Read the post' }).click();
  await expect(page).toHaveURL(/\/posts\/localagent2\/$/);
  expect(modelCalls).toEqual([]);
});

test('the site navigation reaches the wiki', async ({ page }) => {
  await page.goto('/topics/');
  await page.getByRole('navigation').getByRole('link', { name: 'Wiki', exact: true }).first().click();
  await expect(page).toHaveURL(/\/wiki\/$/);
});

test('a post links to its wiki page, and a post without one does not', async ({ page }) => {
  await page.goto('/posts/localagent2/');
  const link = page.getByRole('link', { name: 'Wiki page', exact: true });
  await expect(link).toHaveAttribute('href', '/wiki/posts/localagent2/');
  await link.click();
  await expect(page).toHaveURL(/\/wiki\/posts\/localagent2\/$/);

  await page.goto('/posts/nextjs4/');
  await expect(page.locator('h3').first()).toContainText('Next.js');   // the page has loaded
  await expect(page.getByRole('link', { name: 'Wiki page', exact: true })).toHaveCount(0);
});
