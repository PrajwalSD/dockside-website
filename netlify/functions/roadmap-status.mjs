import { fetchFeaturebaseProgress } from '../../src/utils/featurebase-progress.mjs';

// Read only public roadmap totals. No workspace credentials or private post content.
export default async () => {
  try {
    const stats = await fetchFeaturebaseProgress();
    return Response.json(stats, {
      headers: {
        'Cache-Control': 'public, max-age=300, s-maxage=900, stale-while-revalidate=3600',
        'X-Robots-Tag': 'noindex',
      },
    });
  } catch {
    return Response.json(
      { error: 'Roadmap temporarily unavailable' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }
};
