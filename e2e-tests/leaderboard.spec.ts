import { test, expect } from '@playwright/test';

test.describe('Game Leaderboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/leaderboard');
  });

  test('shows games ordered by catalog rating and links to game details', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Game Leaderboard' })).toBeVisible();
    const rows = page.getByTestId('leaderboard-row');
    await expect(rows.first()).toBeVisible();

    const ratings = await rows.evaluateAll((elements) =>
      elements.map((row) => {
        const rating = row.getAttribute('data-rating');
        return rating === null || rating === '' ? null : Number(rating);
      }),
    );
    const rated = ratings.filter((rating): rating is number => rating !== null);
    expect(rated).toEqual([...rated].sort((left, right) => right - left));
    expect(ratings.slice(rated.length).every((rating) => rating === null)).toBeTruthy();

    await expect(rows.first().getByRole('link')).toHaveAttribute('href', /^\/game\/\d+$/);
  });

  test('filters by genre and recalculates ranks within the selected genre', async ({ page }) => {
    const genreFilter = page.getByLabel('Filter by genre');
    await genreFilter.selectOption({ index: 1 });
    const selectedGenre = await genreFilter.locator('option:checked').textContent();
    expect(selectedGenre).not.toBeNull();
    const rows = page.getByTestId('leaderboard-row');
    const selectedRows = rows.filter({ has: page.getByRole('cell', { name: selectedGenre!, exact: true }) });
    const selectedCount = await selectedRows.count();

    await expect(page.locator('[data-testid="leaderboard-row"]:visible')).toHaveCount(selectedCount);
    await expect(page.getByTestId('leaderboard-count')).toHaveText(`Showing ${selectedCount} games`);

    const firstRatedRank = await selectedRows.evaluateAll((elements) => {
      const firstRatedRow = elements.find((row) => row.getAttribute('data-rating') !== '');
      return firstRatedRow?.querySelector('[data-testid="leaderboard-rank"]')?.textContent;
    });
    expect(firstRatedRank).toBe('1');
  });
});
