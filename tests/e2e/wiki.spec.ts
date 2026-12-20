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
