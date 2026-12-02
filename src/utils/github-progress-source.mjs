import { buildDevelopmentStats } from './development-stats.mjs';

/** Server-only public GitHub read, shared by builds and the cached site endpoint. */
export async function fetchGitHubProgress(fetcher = fetch) {
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'Dockside-Website' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  async function allPages(resource) {
    const items = [];
    for (let page = 1; page <= 50; page++) {
      const response = await fetcher(
        `https://api.github.com/repos/PrajwalSD/Dockside/${resource}${resource.includes('?') ? '&' : '?'}per_page=100&page=${page}`,
        { headers, signal: AbortSignal.timeout(10_000) }
      );
      if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
      const batch = await response.json();
      if (!Array.isArray(batch)) throw new Error('Unexpected GitHub response');
      items.push(...batch);
      if (batch.length < 100) return items;
    }
    throw new Error('Incomplete GitHub pagination');
  }
  const [releases, issues] = await Promise.all([allPages('releases'), allPages('issues?state=closed')]);
  return buildDevelopmentStats(releases, issues);
}
