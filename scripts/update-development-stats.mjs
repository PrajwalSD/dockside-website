import { readFile, writeFile } from 'node:fs/promises';
import { buildDevelopmentStats } from '../src/utils/development-stats.mjs';
import { fetchFeaturebaseProgress } from '../src/utils/featurebase-progress.mjs';

const output = new URL('../src/data/development-stats.json', import.meta.url);
const headers = { Accept: 'application/vnd.github+json' };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

async function allPages(resource) {
  const items = [];
  for (let page = 1; page <= 50; page++) {
    const response = await fetch(
      `https://api.github.com/repos/PrajwalSD/Dockside/${resource}${resource.includes('?') ? '&' : '?'}per_page=100&page=${page}`,
      { headers, signal: AbortSignal.timeout(10_000) }
    );
    if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
    const batch = await response.json();
    if (!Array.isArray(batch)) throw new Error('Unexpected GitHub response');
    items.push(...batch);
    if (batch.length < 100) return items;
  }
  throw new Error('Pagination limit reached; refusing to publish a partial count');
}

try {
  const [releases, issues] = await Promise.all([allPages('releases'), allPages('issues?state=closed')]);
  const snapshot = buildDevelopmentStats(releases, issues);
  await writeFile(output, `${JSON.stringify(snapshot, null, 2)}\n`);
  console.log(
    `Development progress: ${snapshot.releases} releases, ${snapshot.completedIssues} completed issues; checked ${snapshot.checkedAt}`
  );
} catch (error) {
  // Keep a visibly dated snapshot if GitHub is unavailable or rate-limited.
  const snapshot = JSON.parse(await readFile(output, 'utf8'));
  console.warn(
    `Could not refresh development progress (${error.message}); retaining snapshot from ${snapshot.checkedAt}.`
  );
}

const roadmapOutput = new URL('../src/data/featurebase-stats.json', import.meta.url);
try {
  const roadmap = await fetchFeaturebaseProgress();
  await writeFile(roadmapOutput, `${JSON.stringify(roadmap, null, 2)}\n`);
  console.log(`Featurebase: ${roadmap.completed} completed, ${roadmap.inProgress} in progress.`);
} catch {
  const roadmap = JSON.parse(await readFile(roadmapOutput, 'utf8'));
  console.warn(`Featurebase unavailable; retaining public snapshot from ${roadmap.checkedAt}.`);
}
