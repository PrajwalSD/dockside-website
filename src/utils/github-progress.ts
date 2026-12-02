import { buildDevelopmentStats } from './development-stats.mjs';
import fallback from '~/data/development-stats.json';
import roadmapFallback from '~/data/featurebase-stats.json';

export type DevelopmentStats = typeof fallback;
const CACHE_KEY = 'dockside-development-progress-v2';
const CACHE_TTL = 60 * 60 * 1000;
let pending: Promise<DevelopmentStats> | undefined;

function readCache(): DevelopmentStats | undefined {
  try {
    const stats = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
    if (
      stats &&
      Number.isFinite(stats.releases) &&
      Number.isFinite(stats.completedIssues) &&
      Number.isFinite(stats.releasesLast90Days) &&
      typeof stats.latest?.version === 'string' &&
      Array.isArray(stats.latest?.highlights) &&
      Array.isArray(stats.latest?.sections) &&
      stats.latest.sections.every(
        (section: { title?: unknown; items?: unknown[] }) =>
          typeof section?.title === 'string' &&
          Array.isArray(section?.items) &&
          section.items.every((item) => typeof item === 'string')
      ) &&
      stats.latest.highlights.every((item: unknown) => typeof item === 'string') &&
      /^https:\/\/github\.com\/PrajwalSD\/Dockside\/releases\//.test(stats.latest.url) &&
      Number.isFinite(Date.parse(stats.latest.publishedAt)) &&
      Number.isFinite(Date.parse(stats.checkedAt))
    )
      return stats;
  } catch {
    /* Storage can be unavailable. */
  }
}

async function allPages(resource: string) {
  const items: Record<string, unknown>[] = [];
  for (let page = 1; page <= 50; page++) {
    const response = await fetch(
      `https://api.github.com/repos/PrajwalSD/Dockside/${resource}${resource.includes('?') ? '&' : '?'}per_page=100&page=${page}`,
      { headers: { Accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(10_000) }
    );
    if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
    const batch = await response.json();
    if (!Array.isArray(batch)) throw new Error('Unexpected GitHub response');
    items.push(...batch);
    if (batch.length < 100) return items;
  }
  throw new Error('Incomplete GitHub pagination');
}

export type RoadmapStats = typeof roadmapFallback;
const ROADMAP_CACHE = 'dockside-featurebase-progress-v1';
export function lastKnownRoadmap(): RoadmapStats {
  try {
    const data = JSON.parse(localStorage.getItem(ROADMAP_CACHE) || 'null');
    if (
      data &&
      ['completed', 'inProgress', 'planned', 'backlog'].every((key) => Number.isInteger(data[key]) && data[key] >= 0) &&
      Number.isFinite(Date.parse(data.checkedAt)) &&
      Date.parse(data.checkedAt) > Date.parse(roadmapFallback.checkedAt)
    )
      return data;
  } catch {
    /* Use the public build snapshot. */
  }
  return roadmapFallback;
}
export async function refreshRoadmapProgress(force = false): Promise<RoadmapStats> {
  const previous = lastKnownRoadmap();
  if (!force && Date.now() - Date.parse(previous.checkedAt) < 15 * 60 * 1000) return previous;
  const response = await fetch('/api/roadmap-status', { cache: 'no-cache', signal: AbortSignal.timeout(12_000) });
  if (!response.ok) throw new Error('Featurebase unavailable');
  const data = await response.json();
  if (
    !data ||
    !['completed', 'inProgress', 'planned', 'backlog'].every((key) => Number.isInteger(data[key]) && data[key] >= 0) ||
    !Number.isFinite(Date.parse(data.checkedAt))
  )
    throw new Error('Invalid roadmap response');
  try {
    localStorage.setItem(ROADMAP_CACHE, JSON.stringify(data));
  } catch {
    /* Use live data in memory. */
  }
  return data;
}

export function lastKnownProgress(): DevelopmentStats {
  const cached = readCache();
  return cached && Date.parse(cached.checkedAt) > Date.parse(fallback.checkedAt) ? cached : fallback;
}

export async function refreshGitHubProgress(force = false): Promise<DevelopmentStats> {
  if (pending) return pending;
  const cached = readCache();
  const age = cached ? Date.now() - Date.parse(cached.checkedAt) : Infinity;
  if (!force && cached && age >= 0 && age < CACHE_TTL) return cached;
  pending = (async () => {
    const [releases, issues] = await Promise.all([allPages('releases'), allPages('issues?state=closed')]);
    const stats = buildDevelopmentStats(releases, issues) as DevelopmentStats;
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(stats));
    } catch {
      /* Keep live data without persistent storage. */
    }
    return stats;
  })();
  try {
    return await pending;
  } finally {
    pending = undefined;
  }
}
