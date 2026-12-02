/** Select complete native shelf examples without sliding or clipping their edges. */
export class ShelfTypeSelector extends HTMLElement {
  private scenes: HTMLElement[] = [];
  private buttons: HTMLButtonElement[] = [];
  private events?: AbortController;
  private observer?: IntersectionObserver;
  private motion?: MediaQueryList;
  private timer?: number;
  private index = 0;
  private visible = false;
  private hovered = false;
  private focused = false;
  private paused = false;
  private cycle = 0;
  private remaining = 0;
  private startedAt = 0;

  connectedCallback() {
    this.events?.abort();
    this.observer?.disconnect();
    this.scenes = [...this.querySelectorAll<HTMLElement>('.shelf-scene')];
    this.buttons = [...this.querySelectorAll<HTMLButtonElement>('[data-shelf-type]')];
    if (!this.scenes.length) return;
    this.events = new AbortController();
    const { signal } = this.events;
    this.motion = matchMedia('(prefers-reduced-motion: reduce)');
    this.show(0);
    this.syncResolution();
    this.addEventListener(
      'click',
      (event) => {
        if (!(event.target instanceof Element)) return;
        const button = event.target.closest<HTMLButtonElement>('button');
        if (!button || !this.contains(button)) return;
        if (button.dataset.shelfType !== undefined) this.show(Number(button.dataset.shelfType), true);
        if (button.hasAttribute('data-shelf-type-pause')) {
          this.paused = !this.paused;
          button.setAttribute('aria-pressed', String(this.paused));
          const label = this.dataset.sequenceLabel || 'shelf examples';
          button.setAttribute('aria-label', `${this.paused ? 'Resume' : 'Pause'} ${label}`);
        }
        this.schedule();
      },
      { signal }
    );
    this.addEventListener(
      'keydown',
      (event) => {
        if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
        if (!(event.target instanceof Element) || !event.target.closest('[data-shelf-type]')) return;
        event.preventDefault();
        const next =
          event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? this.scenes.length - 1
              : (this.index + (['ArrowLeft', 'ArrowUp'].includes(event.key) ? -1 : 1) + this.scenes.length) %
                this.scenes.length;
        this.show(next, true);
        this.buttons[next]?.focus();
        this.schedule();
      },
      { signal }
    );
    this.addEventListener(
      'pointerenter',
      (event) => {
        if (event.pointerType === 'mouse') {
          this.hovered = true;
          this.schedule();
        }
      },
      { signal }
    );
    this.addEventListener(
      'pointerleave',
      () => {
        this.hovered = false;
        this.schedule();
      },
      { signal }
    );
    this.addEventListener(
      'focusin',
      () => {
        this.focused = this.hasKeyboardFocus();
        this.schedule();
      },
      { signal }
    );
    this.addEventListener(
      'focusout',
      () =>
        queueMicrotask(() => {
          if (!this.isConnected) return;
          this.focused = this.hasKeyboardFocus();
          this.schedule();
        }),
      { signal }
    );
    document.addEventListener('visibilitychange', () => this.schedule(), { signal });
    this.motion.addEventListener('change', () => this.schedule(), { signal });
    window.addEventListener('resize', () => this.syncResolution(), { signal });
    this.observer = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      this.schedule();
    });
    this.observer.observe(this);
  }
  disconnectedCallback() {
    this.events?.abort();
    this.observer?.disconnect();
    if (this.timer !== undefined) window.clearTimeout(this.timer);
    this.timer = undefined;
  }
  private syncResolution() {
    this.style.setProperty('--capture-width', `${Math.floor(938 / Math.max(1, window.devicePixelRatio || 1))}px`);
  }
  private hasKeyboardFocus() {
    return this.contains(document.activeElement) && document.activeElement?.matches(':focus-visible') === true;
  }
  private show(index: number, announce = false) {
    if (!Number.isInteger(index) || index < 0 || index >= this.scenes.length) return;
    if (this.timer !== undefined) window.clearTimeout(this.timer);
    this.timer = undefined;
    const requestedDelay = Number(this.dataset.sequenceDelay);
    this.remaining = Number.isFinite(requestedDelay) && requestedDelay >= 2000 ? requestedDelay : 6500;
    this.dataset.cycle = String(++this.cycle % 2);
    this.index = index;
    this.dataset.activeShelf = String(index);
    this.scenes.forEach((scene, position) => {
      const active = index === position;
      scene.dataset.active = String(active);
      scene.setAttribute('aria-hidden', String(!active));
      scene.inert = !active;
    });
    this.buttons.forEach((button, position) => button.setAttribute('aria-pressed', String(index === position)));
    const selected = this.buttons[index];
    const rail = selected?.parentElement;
    if (rail && selected && rail.scrollWidth > rail.clientWidth) {
      const parent = rail.getBoundingClientRect();
      const item = selected.getBoundingClientRect();
      if (item.left < parent.left || item.right > parent.right) {
        rail.scrollTo({
          left: rail.scrollLeft + item.left - parent.left - (rail.clientWidth - item.width) / 2,
          behavior: this.motion?.matches ? 'instant' : 'smooth',
        });
      }
    }
    if (announce) {
      const status = this.querySelector<HTMLElement>('[data-shelf-type-status]');
      if (status) status.textContent = `Showing ${this.buttons[index]?.textContent?.trim() || 'shelf example'}.`;
    }
  }
  private schedule() {
    if (this.timer !== undefined) {
      window.clearTimeout(this.timer);
      this.remaining = Math.max(0, this.remaining - (Date.now() - this.startedAt));
    }
    this.timer = undefined;
    this.dataset.running = 'false';
    if (!this.visible || document.hidden || this.hovered || this.focused || this.paused || this.motion?.matches) return;
    this.dataset.running = 'true';
    this.startedAt = Date.now();
    this.timer = window.setTimeout(() => {
      this.timer = undefined;
      this.show((this.index + 1) % this.scenes.length);
      this.schedule();
    }, this.remaining);
  }
}
