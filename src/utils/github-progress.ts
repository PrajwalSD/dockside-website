import snapshot from '~/data/development-stats.json';
import roadmapFallback from '~/data/featurebase-stats.json';

export interface DevelopmentStats {
  checkedAt: string;
  releases: number;
  completedIssues: number;
  releasesLast90Days: number;
  latest: {
    version: string;
    publishedAt: string;
    url: string;
    additions: number | null;
    highlights: string[];
    sections: { title: string; items: string[] }[];
  };
}
const fallback: DevelopmentStats = snapshot;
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
    const response = await fetch('/api/development-status', { cache: 'no-cache', signal: AbortSignal.timeout(15_000) });
    if (!response.ok) throw new Error('Release data unavailable');
    const stats = (await response.json()) as DevelopmentStats;
    if (
      !Number.isInteger(stats.releases) ||
      !Number.isInteger(stats.completedIssues) ||
      !Array.isArray(stats.latest?.sections)
    )
      throw new Error('Invalid release data');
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
