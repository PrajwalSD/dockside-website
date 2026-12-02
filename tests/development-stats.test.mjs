import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  buildDevelopmentStats,
  releaseAdditions,
  relativeReleaseDate,
  releaseSections,
} from '../src/utils/development-stats.mjs';
import { parseFeaturebaseProgress } from '../src/utils/featurebase-progress.mjs';
import { fetchGitHubProgress } from '../src/utils/github-progress-source.mjs';

const now = new Date('2026-12-02T12:00:00Z');
const release = (tag, date, extra = {}) => ({
  tag_name: tag,
  published_at: date,
  html_url: `https://github.com/PrajwalSD/Dockside/releases/tag/${tag}`,
  ...extra,
});

test('progress counts all stable releases, sorts by publication date and bounds the 90-day window', () => {
  const stats = buildDevelopmentStats(
    [
      release('v1', '2024-10-10T00:00:00Z'),
      release('v3', '2026-12-02T01:00:00Z'),
      release('v2', '2026-11-01T00:00:00Z'),
      release('draft', '2026-12-01T00:00:00Z', { draft: true }),
      release('beta', '2026-12-01T00:00:00Z', { prerelease: true }),
      release('future', '2027-01-01T00:00:00Z'),
    ],
    [],
    now
  );
  assert.equal(stats.releases, 3);
  assert.equal(stats.releasesLast90Days, 2);
  assert.equal(stats.latest.version, 'v3');
});

test('completed issues exclude pull requests and closures marked not planned', () => {
  const stats = buildDevelopmentStats(
    [release('v1', '2026-12-01')],
    [
      { state_reason: 'completed' },
      { state_reason: 'not_planned' },
      { state_reason: null },
      { state_reason: 'completed', pull_request: {} },
    ],
    now
  );
  assert.equal(stats.completedIssues, 1);
});

test('latest additions count only the New Features section and render plain text', () => {
  assert.deepEqual(
    releaseAdditions(
      '<h3>New Features:</h3><ul><li><strong>Clock</strong> &amp; calendar</li><li>Apps shelf</li></ul><h3>Fixes:</h3><ul><li>A fix</li></ul>'
    ),
    ['Clock & calendar', 'Apps shelf']
  );
  assert.deepEqual(releaseAdditions('## New Features\n- Clock\n- Apps shelf\n\n## Fixes\n- A fix'), [
    'Clock',
    'Apps shelf',
  ]);
});

test('missing release notes hide the additions metric instead of inventing a count', () => {
  const stats = buildDevelopmentStats([release('v1', '2026-12-01', { body: 'Automated release' })], [], now);
  assert.equal(stats.latest.additions, null);
  assert.deepEqual(stats.latest.highlights, []);
  assert.throws(() => buildDevelopmentStats([], [], now), /No published/);
});

test('relative release dates use calendar days and human-readable weeks', () => {
  const today = new Date(2026, 11, 2, 12);
  assert.equal(relativeReleaseDate(new Date(2026, 11, 2, 1), today), 'Today');
  assert.equal(relativeReleaseDate(new Date(2026, 11, 1, 23), today), 'Yesterday');
  assert.equal(relativeReleaseDate(new Date(2026, 10, 18), today), '2 weeks ago');
});

test('on-site changelog retains both additions and fixes as plain text', () => {
  assert.deepEqual(
    releaseSections(
      '<h2>Changelog</h2><h3>New Features:</h3><ul><li><b>Clock</b></li></ul><h3>Fixes:</h3><ul><li>Faster &amp; clearer</li></ul>'
    ),
    [
      { title: 'New Features', items: ['Clock'] },
      { title: 'Fixes', items: ['Faster & clearer'] },
    ]
  );
});

test('Featurebase counts totals across all pages instead of visible cards', () => {
  const columns = ['Backlog', 'Next up', 'In Progress', 'Done'].map((title, index) => ({
    title,
    _id: `column-${index}`,
  }));
  const queries = columns.map((column, index) => ({
    queryKey: ['submissions-list', `scope=roadmap%3A${column._id}`],
    state: { data: { pages: [{ results: Array(10).fill({}), totalResults: [3, 1, 2, 98][index] }] } },
  }));
  const html = `<script id="__NEXT_DATA__" type="application/json">${JSON.stringify({ props: { pageProps: { defaultRoadmap: { items: columns }, ptDehydratedState: { queries } } } })}</script>`;
  assert.deepEqual(parseFeaturebaseProgress(html, now), {
    checkedAt: now.toISOString(),
    completed: 98,
    inProgress: 2,
    planned: 1,
    backlog: 3,
  });
  assert.throws(() => parseFeaturebaseProgress('<html>Unavailable</html>'), /unavailable/);
  queries[3].state.data.pages[0].totalResults = undefined;
  const broken = `<script id="__NEXT_DATA__">${JSON.stringify({ props: { pageProps: { defaultRoadmap: { items: columns }, ptDehydratedState: { queries } } } })}</script>`;
  assert.throws(() => parseFeaturebaseProgress(broken), /missing/);
});

test('the site GitHub endpoint reads every release page and rejects failed upstream requests', async () => {
  const urls = [];
  const fetcher = async (url) => {
    urls.push(url);
    if (url.includes('/issues?'))
      return Response.json([{ state_reason: 'completed' }, { state_reason: 'not_planned' }]);
    const page = Number(new URL(url).searchParams.get('page'));
    return Response.json(
      Array.from({ length: page === 1 ? 100 : 2 }, (_, i) => release(`v${page}-${i}`, '2025-01-01'))
    );
  };
  const stats = await fetchGitHubProgress(fetcher);
  assert.equal(stats.releases, 102);
  assert.equal(stats.completedIssues, 1);
  assert.ok(urls.some((url) => url.endsWith('page=2')));
  await assert.rejects(
    fetchGitHubProgress(async () => new Response('', { status: 403 })),
    /GitHub returned 403/
  );
});
