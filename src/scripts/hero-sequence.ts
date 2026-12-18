// Hero signature sequence (DESIGN.md section 7). Runs once on load; the
// final state is the default markup, so no-JS and reduced-motion users see it.

const STEPS: Array<[cls: string, at: number]> = [
  ['s1', 250], // teal underline under line 2 (400ms)
  ['s2', 650], // connector draws to the decision card (500ms)
  ['s3', 1100], // decision card rises in
  ['s4', 1650], // amber "needs review" turns teal "confirmed" (180ms)
  ['s5', 1900], // email slides up
  ['s6', 2180], // stamp presses in (220ms)
];
const ALL = STEPS.map(([c]) => c);

function drawWire(fig: HTMLElement): void {
  const path = fig.querySelector<SVGPathElement>('[data-wire]');
  const dot = fig.querySelector<SVGCircleElement>('[data-wire-dot]');
  const hl = fig.querySelector<HTMLElement>('[data-hl]');
  const card = fig.querySelector<HTMLElement>('[data-card]');
  const sheet = fig.querySelector<HTMLElement>('.demo__sheet');
  if (!path || !dot || !hl || !card || !sheet) return;

  const box = fig.getBoundingClientRect();
  const rects = hl.getClientRects();
  const last = rects[rects.length - 1];
  if (!last) return;
  // offset* ignores transforms, so the card's resting position is measured
  // even while it is translated for its entrance.
  const sheetRight = sheet.offsetLeft + sheet.offsetWidth;
  const cardTop = card.offsetTop;
  const cardRight = card.offsetLeft + card.offsetWidth;

  const x1 = last.right - box.left + 4;
  const y1 = last.bottom - box.top;
  const xr = Math.min(sheetRight + 14, box.width - 4, cardRight - 16);
  const r = 6;
  const d = `M${x1} ${y1} H${xr - r} Q${xr} ${y1} ${xr} ${y1 + r} V${cardTop}`;
  path.setAttribute('d', d);
  dot.setAttribute('cx', String(x1));
  dot.setAttribute('cy', String(y1));
  const len = Math.ceil(path.getTotalLength());
  fig.style.setProperty('--len', String(len));
}

export function initHeroSequence(): void {
  const fig = document.querySelector<HTMLElement>('[data-hero-demo]');
  if (!fig) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let timers: number[] = [];

  const finish = () => {
    fig.classList.add(...ALL, 'is-done');
    fig.dataset.done = 'true';
  };

  const run = () => {
    timers.forEach(clearTimeout);
    timers = [];
    delete fig.dataset.done;
    fig.classList.remove(...ALL, 'is-done');
    drawWire(fig);
    if (reduce.matches) {
      finish();
      return;
    }
    void fig.offsetWidth; // commit the reset state before animating
    for (const [cls, at] of STEPS) timers.push(window.setTimeout(() => fig.classList.add(cls), at));
    timers.push(window.setTimeout(finish, 2450));
  };

  let raf = 0;
  const redraw = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => drawWire(fig));
  };
  window.addEventListener('resize', redraw, { passive: true });
  document.fonts?.ready.then(redraw);

  fig.querySelector('[data-replay]')?.addEventListener('click', run);
  run();
}
