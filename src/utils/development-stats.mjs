const DAY = 86_400_000;

/** Structured release notes for the on-site reader; never interpolate GitHub HTML. */
export function releaseSections(body = '') {
  const headings = [...body.matchAll(/<h[2-4][^>]*>([\s\S]*?)<\/h[2-4]>/gi)];
  const clean = (text) =>
    text
      .replace(/<[^>]*>/g, '')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, ' ')
      .trim();
  if (headings.length)
    return headings.flatMap((match, index) => {
      const section = body.slice(match.index + match[0].length, headings[index + 1]?.index ?? body.length);
      const items = [...section.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)].map((item) => clean(item[1]));
      return items.length ? [{ title: clean(match[1]).replace(/:$/, ''), items }] : [];
    });
  const markdownHeadings = [...body.matchAll(/^#{1,4}\s+(.+)$/gm)];
  return markdownHeadings.flatMap((match, index) => {
    const section = body.slice(match.index + match[0].length, markdownHeadings[index + 1]?.index ?? body.length);
    const items = [...section.matchAll(/^\s*[-*]\s+(.+)$/gm)].map((item) => clean(item[1]));
    return items.length ? [{ title: clean(match[1]).replace(/:$/, ''), items }] : [];
  });
}

/** Calendar-day wording in the visitor's locale; precise release dates remain visible. */
export function relativeReleaseDate(value, now = new Date()) {
  const release = new Date(value);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const published = new Date(release.getFullYear(), release.getMonth(), release.getDate());
  const days = Math.round((today - published) / DAY);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  if (days < 30) {
    const weeks = Math.floor(days / 7);
    return `${weeks} ${weeks === 1 ? 'week' : 'weeks'} ago`;
  }
  if (days < 365) {
    const months = Math.floor(days / 30);
    return `${months} ${months === 1 ? 'month' : 'months'} ago`;
  }
  const years = Math.floor(days / 365);
  return `${years} ${years === 1 ? 'year' : 'years'} ago`;
}

/** Extract release-note additions as plain text. Remote HTML is never rendered. */
export function releaseAdditions(body = '') {
  const htmlSection = body.match(/<h[2-4][^>]*>\s*new features\s*:?\s*<\/h[2-4]>\s*<ul[^>]*>([\s\S]*?)<\/ul>/i);
  const markdownSection = body.match(/^#{1,4}\s+new features\s*:?\s*\n([\s\S]*?)(?=^#{1,4}\s|(?![\s\S]))/im);
  const clean = (text) =>
    text
      .replace(/<[^>]*>/g, '')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, ' ')
      .trim();
  if (htmlSection) return [...htmlSection[1].matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)].map((match) => clean(match[1]));
  if (markdownSection) return [...markdownSection[1].matchAll(/^\s*[-*]\s+(.+)$/gm)].map((match) => clean(match[1]));
  return [];
}

/** Published stable releases and completed issues; excludes PRs and unplanned closures. */
export function buildDevelopmentStats(releases, issues, now = new Date()) {
  const stable = releases
    .filter(
      (release) =>
        !release.draft &&
        !release.prerelease &&
        release.published_at &&
        Date.parse(release.published_at) <= now.getTime()
    )
    .sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at));
  if (!stable.length) throw new Error('No published stable releases returned by GitHub');
  const latest = stable[0];
  const completed = issues.filter((issue) => !issue.pull_request && issue.state_reason === 'completed');
  const additions = releaseAdditions(latest.body);
  return {
    checkedAt: now.toISOString(),
    releases: stable.length,
    completedIssues: completed.length,
    releasesLast90Days: stable.filter((release) => Date.parse(release.published_at) >= now.getTime() - 90 * DAY).length,
    latest: {
      version: latest.tag_name,
      publishedAt: latest.published_at,
      url: latest.html_url,
      additions: additions.length || null,
      highlights: additions.slice(0, 3),
      sections: releaseSections(latest.body),
    },
  };
}
