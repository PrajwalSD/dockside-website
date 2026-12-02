/** Public roadmap totals come from SSR data, not the first ten visible cards. */
export function parseFeaturebaseProgress(html, now = new Date()) {
  const json = html.match(/<script[^>]*id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/)?.[1];
  if (!json) throw new Error('Featurebase public data was unavailable');
  const props = JSON.parse(json).props?.pageProps;
  const queries = props?.ptDehydratedState?.queries;
  const columns = props?.defaultRoadmap?.items;
  if (!Array.isArray(queries) || !Array.isArray(columns)) throw new Error('Featurebase roadmap format changed');
  const counts = {};
  for (const column of columns) {
    const query = queries.find((item) => String(item.queryKey?.[1] || '').endsWith(column._id));
    const count = query?.state?.data?.pages?.[0]?.totalResults;
    if (!Number.isInteger(count) || count < 0) throw new Error('Featurebase total was missing');
    counts[column.title.toLowerCase()] = count;
  }
  for (const title of ['done', 'in progress', 'next up', 'backlog']) {
    if (!Number.isInteger(counts[title])) throw new Error(`Missing roadmap column: ${title}`);
  }
  return {
    checkedAt: now.toISOString(),
    completed: counts.done,
    inProgress: counts['in progress'],
    planned: counts['next up'],
    backlog: counts.backlog,
  };
}

export async function fetchFeaturebaseProgress() {
  const response = await fetch('https://dockside.featurebase.app/roadmap', { signal: AbortSignal.timeout(10_000) });
  if (!response.ok) throw new Error(`Featurebase returned ${response.status}`);
  return parseFeaturebaseProgress(await response.text());
}
