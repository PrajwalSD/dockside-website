/** Preserve Crisp's live DOM and stylesheet across Astro client-side navigation. */
export function mountCrispWidget(currentDocument: Document = document) {
  const host = currentDocument.getElementById('dockside-crisp-host');
  const widget = currentDocument.querySelector('body > .crisp-client');
  if (host && widget) host.append(widget);
}

export function preserveCrispStyles(nextDocument: Document, currentDocument: Document = document) {
  for (const stylesheet of currentDocument.head.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')) {
    if (new URL(stylesheet.href).hostname !== 'client.crisp.chat') continue;
    const exists = [...nextDocument.head.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].some(
      (link) => link.href === stylesheet.href
    );
    if (!exists) nextDocument.head.append(stylesheet.cloneNode(true));
  }
}
