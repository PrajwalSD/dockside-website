/** A draggable comparison with a one-time, interruptible hint when it enters view. */
export class PixelThemeCompare extends HTMLElement {
  private events?: AbortController;
  private observer?: IntersectionObserver;
  private hint = 0;
  private dragging = false;
  private topImage?: HTMLElement;
  private handle?: HTMLElement;
  private position = 50;

  connectedCallback() {
    this.events?.abort();
    this.events = new AbortController();
    this.topImage = this.querySelector<HTMLElement>('.pixel-compare-top') ?? undefined;
    this.handle = this.querySelector<HTMLElement>('.pixel-compare-handle') ?? undefined;
    const { signal } = this.events;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const stop = () => cancelAnimationFrame(this.hint);
    const point = (x: number) => {
      const rect = this.getBoundingClientRect();
      this.setPosition(((x - rect.left) / rect.width) * 100);
    };
    this.addEventListener(
      'pointerdown',
      (event) => {
        stop();
        this.observer?.disconnect();
        this.dragging = true;
        this.setPointerCapture(event.pointerId);
        point(event.clientX);
      },
      { signal }
    );
    this.addEventListener(
      'pointermove',
      (event) => {
        if (this.dragging) point(event.clientX);
      },
      { signal }
    );
    this.addEventListener(
      'pointerup',
      () => {
        this.dragging = false;
      },
      { signal }
    );
    this.addEventListener(
      'pointercancel',
      () => {
        this.dragging = false;
      },
      { signal }
    );
    this.addEventListener(
      'keydown',
      (event) => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        stop();
        this.observer?.disconnect();
        this.setPosition(
          event.key === 'Home' ? 0 : event.key === 'End' ? 100 : this.position + (event.key === 'ArrowLeft' ? -5 : 5)
        );
      },
      { signal }
    );
    motion.addEventListener(
      'change',
      () => {
        if (motion.matches) {
          stop();
          this.setPosition(50);
        }
      },
      { signal }
    );
    if (!motion.matches) {
      this.observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          this.observer?.disconnect();
          const start = performance.now();
          const animate = (now: number) => {
            const t = Math.min(1, (now - start) / 1500);
            this.setPosition(50 + Math.sin(t * Math.PI * 2) * 18 * Math.sin(t * Math.PI));
            if (t < 1) this.hint = requestAnimationFrame(animate);
          };
          this.hint = requestAnimationFrame(animate);
        },
        { threshold: 0.7 }
      );
      this.observer.observe(this);
    }
  }
  private setPosition(value: number) {
    this.position = Math.max(0, Math.min(100, value));
    if (this.topImage) this.topImage.style.clipPath = `inset(0 ${100 - this.position}% 0 0)`;
    if (this.handle) this.handle.style.left = `${this.position}%`;
    this.setAttribute('aria-valuenow', String(Math.round(this.position)));
  }
  disconnectedCallback() {
    this.events?.abort();
    this.observer?.disconnect();
    cancelAnimationFrame(this.hint);
  }
}
