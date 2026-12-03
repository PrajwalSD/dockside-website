import getReadingTime from 'reading-time';
import { toString } from 'mdast-util-to-string';
import { visit } from 'unist-util-visit';
import type { RehypePlugin, RemarkPlugin } from '@astrojs/markdown-remark';

type FileAstroData = { frontmatter: Record<string, unknown> };

export const readingTimeRemarkPlugin: RemarkPlugin = () => {
  return function (tree, file) {
    const textOnPage = toString(tree);
    const readingTime = Math.ceil(getReadingTime(textOnPage).minutes);

    const astro = file.data.astro as FileAstroData | undefined;
    if (astro?.frontmatter) {
      astro.frontmatter.readingTime = readingTime;
      // Use actual opening prose when an article has no hand-written summary.
      const opening = tree.children.find(
        (node) =>
          node.type === 'paragraph' && node.children.some((child) => child.type !== 'image' && toString(child).trim())
      );
      if (opening) {
        const text = toString(opening).replace(/\s+/g, ' ').trim();
        astro.frontmatter.openingExcerpt = text.length > 280 ? `${text.slice(0, 280).replace(/\s+\S*$/, '')}…` : text;
      }
    }
  };
};

export const responsiveTablesRehypePlugin: RehypePlugin = () => {
  return function (tree) {
    if (!tree.children) return;

    for (let i = 0; i < tree.children.length; i++) {
      const child = tree.children[i];

      if (child.type === 'element' && child.tagName === 'table') {
        tree.children[i] = {
          type: 'element',
          tagName: 'div',
          properties: {
            style: 'overflow:auto',
          },
          children: [child],
        };

        i++;
      }
    }
  };
};

export const lazyImagesRehypePlugin: RehypePlugin = () => {
  return function (tree) {
    if (!tree.children) return;

    visit(tree, 'element', function (node) {
      if (node.tagName === 'img') {
        node.properties.loading = 'lazy';
        node.properties.decoding = 'async';
      }
    });
  };
};
