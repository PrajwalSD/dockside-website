/** Switch only supported embedded players into their interactive playback mode. */
export function fullscreenVideoUrl(source: string): string | undefined {
  try {
    const url = new URL(source);
    if (url.protocol !== 'https:') return;
    if (url.hostname === 'player.vimeo.com') {
      url.searchParams.set('background', '0');
      url.searchParams.set('controls', '1');
      url.searchParams.set('autoplay', '1');
      url.searchParams.set('muted', '0');
      url.searchParams.set('loop', '0');
    } else if (
      ['www.youtube-nocookie.com', 'youtube-nocookie.com', 'www.youtube.com'].includes(url.hostname) &&
      url.pathname.startsWith('/embed/')
    ) {
      url.searchParams.set('autoplay', '1');
      url.searchParams.set('controls', '1');
      url.searchParams.set('playsinline', '0');
      url.searchParams.set('fs', '1');
    } else return;
    return url.href;
  } catch {
    return;
  }
}
