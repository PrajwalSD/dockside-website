/** Intentional previews only: no timers, transitions or automatic cycling. */
export class ShelfMaterialsPreview extends HTMLElement {
  private events?: AbortController;
  private buttons: HTMLButtonElement[] = [];
  private previews: HTMLElement[] = [];
  private hovered?: number;
  private pinned?: number;
  private revision = 0;

  connectedCallback() {
    this.events?.abort();
    this.events = new AbortController();
    const { signal } = this.events;
    this.buttons = [...this.querySelectorAll<HTMLButtonElement>('[data-material]')];
    this.previews = [...this.querySelectorAll<HTMLElement>('[data-material-preview]')];
    this.hovered = this.pinned = undefined;
    this.show();
    this.buttons.forEach((button, index) => {
      button.addEventListener(
        'pointerenter',
        (event) => {
          if (event.pointerType === 'touch') return;
          this.hovered = index;
          this.show(index);
        },
        { signal }
      );
      button.addEventListener(
        'focus',
        () => {
          this.buttons.forEach((item) => {
            item.tabIndex = item === button ? 0 : -1;
          });
          this.show(index);
        },
        { signal }
      );
      button.addEventListener(
        'click',
        () => {
          this.pinned = this.pinned === index ? undefined : index;
          this.show(this.pinned);
        },
        { signal }
      );
      button.addEventListener(
        'keydown',
        (event) => {
          if (event.key === 'Escape') {
            this.hovered = this.pinned = undefined;
            this.show();
            return;
          }
          if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
          event.preventDefault();
          const next =
            event.key === 'Home'
              ? 0
              : event.key === 'End'
                ? this.buttons.length - 1
                : (index + (event.key === 'ArrowLeft' ? -1 : 1) + this.buttons.length) % this.buttons.length;
          this.buttons[next]?.focus();
        },
        { signal }
      );
    });
    this.addEventListener(
      'pointerleave',
      () => {
        this.hovered = undefined;
        const focused = this.buttons.findIndex((button) => button.matches(':focus-visible'));
        this.show(focused < 0 ? this.pinned : focused);
      },
      { signal }
    );
    this.addEventListener(
      'focusout',
      (event) => {
        if (!(event.relatedTarget instanceof Node) || !this.contains(event.relatedTarget)) {
          this.pinned = undefined;
          this.show(this.hovered);
        }
      },
      { signal }
    );
  }

  private async show(index?: number) {
    const revision = ++this.revision;
    const image = index === undefined ? undefined : this.previews[index]?.querySelector('img');
    if (image && (!image.complete || !image.naturalWidth)) {
      try {
        await image.decode();
      } catch {
        return;
      }
      if (revision !== this.revision || !this.isConnected) return;
    }
    this.previews.forEach((preview, item) => {
      preview.dataset.active = String(item === index);
    });
    this.buttons.forEach((button, item) => {
      button.setAttribute('aria-pressed', String(item === index));
    });
    const status = this.querySelector('[data-material-status]');
    if (status)
      status.textContent =
        index === undefined
          ? ''
          : (this.buttons[index]?.getAttribute('aria-label')?.replace('Preview', 'Showing') ?? '');
  }

  disconnectedCallback() {
    this.events?.abort();
    this.revision++;
  }
}
