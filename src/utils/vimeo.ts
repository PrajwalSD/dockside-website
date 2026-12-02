/** Build one valid player URL, even when the original Vimeo link already has parameters. */
export function vimeoDemoUrl(input: string, options: { loop?: boolean } = {}): string {
  const url = new URL(input);
  if (!['vimeo.com', 'www.vimeo.com', 'player.vimeo.com'].includes(url.hostname)) {
    throw new Error('Expected a Vimeo video URL');
  }
  const id = url.pathname.match(/(?:^|\/)(\d+)(?:\/|$)/)?.[1];
  if (!id) throw new Error('Missing Vimeo video ID');
  url.protocol = 'https:';
  url.hostname = 'player.vimeo.com';
  url.pathname = `/video/${id}`;
  const parameters = {
    background: '1',
    controls: '0',
    autoplay: '0',
    muted: '1',
    loop: options.loop === false ? '0' : '1',
    title: '0',
    byline: '0',
    portrait: '0',
    badge: '0',
    pip: '0',
    initial_quality: '1080p',
    min_quality: '1080p',
    quality: '1080p',
  };
  for (const [key, value] of Object.entries(parameters)) url.searchParams.set(key, value);
  return url.toString();
}
