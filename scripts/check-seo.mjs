import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const dist = new URL('../dist/', import.meta.url);
const read = (file) => readFileSync(new URL(file, dist), 'utf8');
const pageFile = (path) => `${path.replace(/^\//, '').replace(/\/$/, '')}${path === '/' ? '' : '/'}index.html`;
const attributes = (tag) =>
  Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map((match) => [match[1], match[2]]));
const graph = (html) =>
  [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap((match) => {
    const data = JSON.parse(match[1]);
    return data['@graph'] || [data];
  });
const sitemap = read('sitemap-0.xml');
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => new URL(match[1]));
assert.ok(urls.length > 10, 'Expected the generated page sitemap');
assert.ok(
  urls.every((url) => !/^\/(?:tag|components|Changelog)(?:\/|$)/.test(url.pathname)),
  'No noindex previews or archives in sitemap'
);

for (const url of urls) {
  const html = read(pageFile(url.pathname));
  const links = [...html.matchAll(/<link\b[^>]*>/g)].map((match) => attributes(match[0]));
  const canonical = links.filter((link) => link.rel === 'canonical');
  assert.equal(canonical.length, 1, `One canonical: ${url.pathname}`);
  assert.equal(canonical[0].href.replace(/\/$/, ''), url.href.replace(/\/$/, ''), `Self-canonical: ${url.pathname}`);
  const metas = [...html.matchAll(/<meta\b[^>]*>/g)].map((match) => attributes(match[0]));
  assert.ok(
    metas.some((meta) => meta.name === 'description' && meta.content.length > 30),
    `Useful description: ${url.pathname}`
  );
  assert.ok(
    !metas.some((meta) => meta.name === 'robots' && /noindex/.test(meta.content)),
    `Indexable sitemap entry: ${url.pathname}`
  );
  for (const node of graph(html)) {
    if (node.logo?.url?.startsWith('https://hachipoo.com/')) {
      assert.ok(existsSync(new URL(`.${new URL(node.logo.url).pathname}`, dist)), `Logo exists: ${node.logo.url}`);
    }
    if (node['@type'] === 'BlogPosting') {
      assert.ok(!node.keywords?.includes('[object Object]'), 'Real article keywords');
      assert.ok(
        node.author.name !== 'Hachipoo Apps' || node.author['@type'] === 'Organization',
        'Studio authorship is an organization'
      );
    }
  }
}
const appHtml = read('dockside-app/index.html');
const appGraph = graph(appHtml);
const software = appGraph.find((node) => node['@type'] === 'SoftwareApplication');
assert.equal(software.name, 'Dockside');
assert.ok(software.alternateName.includes('Dockside for Mac'));
assert.equal(software.offers.price, '5.99');
assert.equal(software.offers.priceCurrency, 'USD');
assert.ok(software.review.length > 0, 'Existing visible reviews support app markup');
for (const review of software.review) {
  assert.ok(
    appHtml.includes(review.author.name) && appHtml.includes(review.reviewBody),
    'Every marked-up review is visible'
  );
  assert.equal(review.reviewRating.ratingValue, 5);
}
assert.ok(
  appGraph.some((node) => node['@type'] === 'BreadcrumbList'),
  'Product breadcrumb'
);
assert.ok(
  graph(read('features/index.html')).some((node) => node['@type'] === 'BreadcrumbList'),
  'Feature breadcrumb'
);
assert.ok(
  appHtml.includes('href="/download"') && appHtml.includes('href="/features"'),
  'Product links to important landing pages'
);
assert.ok(appHtml.includes('best shelf app for Mac?'), 'Relevant query in product description');
assert.ok(existsSync(new URL('favicon.png', dist)), 'Stable PNG favicon');
assert.ok(appHtml.includes('type="image/png"'), 'PNG favicon has the correct MIME type');
assert.ok(read('download/index.html').includes('brew install --cask dockside'), 'Crawlable installation instructions');
console.log(
  `SEO checks passed: ${urls.length} indexable canonical pages, product/review schema, breadcrumbs, logo assets and installation guide.`
);
console.log(`Build: ${fileURLToPath(dist)}`);
