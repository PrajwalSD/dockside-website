interface ShelfMotion {
  from: number;
  to: number;
  startedAt: number;
  duration: number;
}

/** One position drives both the slow loop and explicit navigation. */
export class ShelfScreenshotStrip extends HTMLElement {
  private viewport?: HTMLElement;
  private track?: HTMLElement;
  private cards: HTMLElement[] = [];
  private sourceButtons: HTMLButtonElement[] = [];
  private events?: AbortController;
  private visibilityObserver?: IntersectionObserver;
  private resizeObserver?: ResizeObserver;
  private reducedMotion?: MediaQueryList;
  private frame?: number;
  private resumeTimer?: number;
  private lastFrame?: number;
  private motion?: ShelfMotion;
  private offset = 0;
  private step = 0;
  private groupWidth = 0;
  private centrePadding = 0;
  private activeIndex = 0;
  private visible = false;
  private hovered = false;
  private focused = false;
  private manualUntil = 0;
  private renderScale = 1;
  private pixelLimit = 0;
  private userPaused = false;

  connectedCallback() {
    this.viewport = this.querySelector<HTMLElement>('.shelf-strip') ?? undefined;
    this.track = this.querySelector<HTMLElement>('.shelf-track') ?? undefined;
    this.cards = Array.from(this.querySelectorAll<HTMLElement>('.shelf-group[data-primary] .shelf-shot'));
    this.sourceButtons = Array.from(this.querySelectorAll<HTMLButtonElement>('[data-shelf-index]'));
    if (!this.viewport || !this.track || !this.cards.length) return;

    this.events?.abort();
    this.events = new AbortController();
    const { signal } = this.events;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.watchPixelRatio();
    this.hovered = this.viewport.matches(':hover');
    this.focused = this.hasKeyboardFocus();

    this.addEventListener(
      'click',
      (event) => {
        if (!(event.target instanceof Element)) return;
        const button = event.target.closest<HTMLButtonElement>('button');
        if (!button || !this.contains(button)) return;
        if (button.dataset.shelfDirection) {
          this.move(Number(button.dataset.shelfDirection));
        } else if (button.dataset.shelfIndex !== undefined) {
          this.show(Number(button.dataset.shelfIndex));
          this.viewport?.scrollIntoView({
            behavior: this.reducedMotion?.matches ? 'instant' : 'smooth',
            block: 'nearest',
          });
        } else if (button.hasAttribute('data-shelf-pause')) {
          this.userPaused = !this.userPaused;
          button.setAttribute('aria-pressed', String(this.userPaused));
          button.setAttribute('aria-label', this.userPaused ? 'Resume feature scrolling' : 'Pause feature scrolling');
          this.wake();
        }
      },
      { signal }
    );

    this.viewport.addEventListener(
      'keydown',
      (event) => {
        if (event.target !== this.viewport) return;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          this.move(event.key === 'ArrowRight' ? 1 : -1);
        } else if (event.key === 'Home' || event.key === 'End') {
          event.preventDefault();
          this.show(event.key === 'Home' ? 0 : this.cards.length - 1);
        }
      },
      { signal }
    );

    this.viewport.addEventListener(
      'pointerenter',
      (event) => {
        if (event.pointerType === 'mouse') {
          this.hovered = true;
          this.wake();
        }
      },
      { signal }
    );
    this.viewport.addEventListener(
      'pointerleave',
      () => {
        this.hovered = false;
        this.wake();
      },
      { signal }
    );
    this.addEventListener(
      'pointerdown',
      () => {
        this.focused = false;
        this.wake();
      },
      { signal }
    );
    this.addEventListener(
      'keydown',
      () => {
        this.focused = true;
        this.wake();
      },
      { signal }
    );
    this.addEventListener(
      'focusin',
      () => {
        this.focused = this.hasKeyboardFocus();
        this.wake();
      },
      { signal }
    );
    this.addEventListener(
      'focusout',
      () => {
        queueMicrotask(() => {
          if (!this.isConnected) return;
          this.focused = this.hasKeyboardFocus();
          this.wake();
        });
      },
      { signal }
    );
    document.addEventListener('visibilitychange', () => this.wake(), { signal });
    this.reducedMotion.addEventListener(
      'change',
      () => {
        if (this.reducedMotion?.matches && this.motion) {
          this.offset = this.motion.to;
          this.finishMotion();
          this.render();
        }
        this.wake();
      },
      { signal }
    );

    this.measure();
    this.resizeObserver = new ResizeObserver(() => this.measure());
    this.resizeObserver.observe(this.viewport);
    this.visibilityObserver = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      this.wake();
    });
    this.visibilityObserver.observe(this.viewport);
  }

  disconnectedCallback() {
    this.events?.abort();
    this.visibilityObserver?.disconnect();
    this.resizeObserver?.disconnect();
    if (this.frame !== undefined) cancelAnimationFrame(this.frame);
    if (this.resumeTimer !== undefined) window.clearTimeout(this.resumeTimer);
    this.frame = this.resumeTimer = this.lastFrame = undefined;
    this.motion = undefined;
    this.visible = false;
    this.viewport = this.track = undefined;
    this.cards = [];
    this.sourceButtons = [];
  }

  private measure() {
    if (!this.viewport || !this.track || !this.cards.length) return;
    const group = this.querySelector<HTMLElement>('.shelf-group[data-primary]');
    if (!group) return;
    const position = this.step ? (this.offset + this.centrePadding) / this.step : 0;
    // Layout widths retain subpixels without incorporating the section's reveal transform.
    const cardWidth = Number.parseFloat(getComputedStyle(this.cards[0]).width);
    const viewportWidth = Number.parseFloat(getComputedStyle(this.viewport).width);
    const groupStyle = getComputedStyle(group);
    const gap = Number.parseFloat(groupStyle.columnGap) || 0;
    const nextStep = cardWidth + gap;
    if (!Number.isFinite(nextStep) || nextStep <= 0 || !Number.isFinite(viewportWidth)) return;
    const nextPadding = (viewportWidth - cardWidth) / 2;
    this.groupWidth =
      cardWidth * this.cards.length +
      gap * (this.cards.length - 1) +
      (Number.parseFloat(groupStyle.paddingLeft) || 0) +
      (Number.parseFloat(groupStyle.paddingRight) || 0);
    if (nextStep !== this.step || nextPadding !== this.centrePadding) {
      this.offset = (this.motion ? this.activeIndex : position) * nextStep - nextPadding;
      this.step = nextStep;
      this.centrePadding = nextPadding;
      this.finishMotion();
    }
    this.render();
    this.wake();
  }

  private watchPixelRatio() {
    if (!this.events || !this.cards.length) return;
    this.renderScale = Math.max(1, window.devicePixelRatio || 1);
    const image = this.cards[0].querySelector<HTMLImageElement>('img');
    const sourceWidth = image?.naturalWidth || Number(image?.getAttribute('width')) || 950;
    const limit = Math.floor(sourceWidth / this.renderScale);
    if (limit !== this.pixelLimit) {
      this.pixelLimit = limit;
      this.style.setProperty('--shelf-native-max', `${limit}px`);
    }
    // Browser zoom and moving between displays can change the physical pixel budget.
    window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`).addEventListener(
      'change',
      () => {
        if (!this.isConnected) return;
        this.watchPixelRatio();
        this.measure();
      },
      { once: true, signal: this.events.signal }
    );
  }

  private move(direction: number) {
    if (!this.step) return;
    // Accumulate rapid presses against the pending destination, not an in-flight frame.
    const destination = this.motion?.to ?? this.offset;
    const index = Math.round((destination + this.centrePadding) / this.step) + direction;
    this.animateTo(index * this.step - this.centrePadding, this.wrap(index, this.cards.length));
  }

  private show(index: number) {
    if (!this.step || !Number.isInteger(index) || index < 0 || index >= this.cards.length) return;
    const current = (this.offset + this.centrePadding) / this.step;
    const nearest = index + Math.round((current - index) / this.cards.length) * this.cards.length;
    this.animateTo(nearest * this.step - this.centrePadding, index);
  }

  private animateTo(destination: number, index: number) {
    const now = performance.now();
    this.activeIndex = index;
    this.updateButtons(index);
    this.manualUntil = now + 6000;
    if (this.resumeTimer !== undefined) window.clearTimeout(this.resumeTimer);
    this.resumeTimer = window.setTimeout(() => {
      this.resumeTimer = undefined;
      this.wake();
    }, 6000);

    if (this.reducedMotion?.matches || Math.abs(destination - this.offset) < 0.5) {
      this.offset = destination;
      this.finishMotion();
      this.render();
    } else {
      this.motion = { from: this.offset, to: destination, startedAt: now, duration: 420 };
      this.viewport?.setAttribute('aria-busy', 'true');
    }
    this.wake();
  }

  private finishMotion() {
    this.motion = undefined;
    this.viewport?.setAttribute('aria-busy', 'false');
    if (this.cards[this.activeIndex]) {
      const id = this.cards[this.activeIndex].dataset.shelfId ?? '';
      if (this.viewport) this.viewport.dataset.activeShelf = id;
      const status = this.querySelector<HTMLElement>('[data-shelf-status]');
      const button = this.sourceButtons[this.activeIndex];
      const label = button?.textContent?.trim() || button?.getAttribute('aria-label')?.replace(/^Show /, '') || '';
      if (status) status.textContent = `Showing ${label}.`;
    }
  }

  private canDrift(now: number) {
    return (
      this.visible &&
      !document.hidden &&
      !this.hovered &&
      !this.focused &&
      !this.userPaused &&
      !this.reducedMotion?.matches &&
      now >= this.manualUntil
    );
  }

  private hasKeyboardFocus() {
    return this.contains(document.activeElement) && document.activeElement?.matches(':focus-visible') === true;
  }

  private wake() {
    if (this.frame !== undefined) cancelAnimationFrame(this.frame);
    this.frame = undefined;
    this.lastFrame = undefined;
    if (this.visible && !document.hidden && (this.motion || this.canDrift(performance.now()))) {
      this.frame = requestAnimationFrame(this.tick);
    }
  }

  private tick = (now: number) => {
    this.frame = undefined;
    if (!this.visible || document.hidden) {
      this.lastFrame = undefined;
      return;
    }
    if (this.motion) {
      const progress = Math.min(1, (now - this.motion.startedAt) / this.motion.duration);
      const eased = 1 - (1 - progress) ** 3;
      this.offset = this.motion.from + (this.motion.to - this.motion.from) * eased;
      if (progress === 1) this.finishMotion();
    } else if (this.canDrift(now)) {
      this.offset += Math.min(50, this.lastFrame === undefined ? 0 : now - this.lastFrame) * 0.014;
      const index = this.wrap(Math.round((this.offset + this.centrePadding) / this.step), this.cards.length);
      if (index !== this.activeIndex) {
        this.activeIndex = index;
        this.updateButtons(index);
      }
    }
    this.lastFrame = now;
    this.render();
    if (this.motion || this.canDrift(now)) this.frame = requestAnimationFrame(this.tick);
    else this.lastFrame = undefined;
  };

  private render() {
    if (!this.track || !this.groupWidth) return;
    const offset = this.groupWidth + this.wrap(this.offset + this.centrePadding, this.groupWidth) - this.centrePadding;
    const aligned = Math.round(-offset * this.renderScale) / this.renderScale;
    this.track.style.transform = `translate3d(${aligned}px, 0, 0)`;
  }

  private updateButtons(index: number) {
    this.sourceButtons.forEach((button, position) => button.setAttribute('aria-pressed', String(position === index)));
    const button = this.sourceButtons[index];
    const rail = button?.closest<HTMLElement>('.shelf-sources');
    if (!rail || rail.scrollWidth <= rail.clientWidth) return;
    const bounds = rail.getBoundingClientRect();
    const selected = button.getBoundingClientRect();
    if (selected.left < bounds.left || selected.right > bounds.right) {
      rail.scrollTo({
        left: rail.scrollLeft + selected.left - bounds.left - (rail.clientWidth - selected.width) / 2,
        behavior: this.reducedMotion?.matches ? 'instant' : 'smooth',
      });
    }
  }

  private wrap(value: number, length: number) {
    return ((value % length) + length) % length;
  }
}
