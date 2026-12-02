import { fetchGitHubProgress } from '../../src/utils/github-progress-source.mjs';

export default async () => {
  try {
    return Response.json(await fetchGitHubProgress(), {
      headers: {
        'Cache-Control': 'public, max-age=300, s-maxage=3600, stale-while-revalidate=3600',
        'X-Robots-Tag': 'noindex',
      },
    });
  } catch {
    return Response.json(
      { error: 'Release data temporarily unavailable' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }
};
