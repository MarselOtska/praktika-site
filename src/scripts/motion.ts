// Decorative layers only. Keep the original text selectable and accessible.
const ease = 'cubic-bezier(.16,1,.3,1)';
export function introduceTitle() {
  const desktop = matchMedia('(min-width: 900px) and (prefers-reduced-motion: no-preference)');
  if (!desktop.matches || !Element.prototype.animate) return;
  document.querySelectorAll<HTMLElement>('.hero__title > *').forEach((line, i) => {
    const wrap = document.createElement('span');
    wrap.style.cssText = 'display:block;position:relative';
    line.before(wrap);
    wrap.append(line);
    const layers = [-1, 1].map(side => {
      const layer = line.cloneNode(true) as HTMLElement;
      layer.setAttribute('aria-hidden', 'true');
      Object.assign(layer.style, {
        position: 'absolute', inset: '0', pointerEvents: 'none', userSelect: 'none',
        clipPath: side < 0 ? 'inset(-25% -10% 50%)' : 'inset(50% -10% -25%)',
      });
      wrap.append(layer);
      return layer.animate([
        { transform: 'translate(' + side * 18 + 'px,-16px)', opacity: 0 },
        { transform: 'translate(0,0)', opacity: 1 },
      ], { duration: 840, delay: i * 135, easing: ease, fill: 'both' });
    });
    line.style.opacity = '0';
    const restore = () => {
      desktop.removeEventListener('change', restore);
      line.style.removeProperty('opacity');
      wrap.replaceWith(line);
    };
    desktop.addEventListener('change', restore);
    Promise.allSettled(layers.map(a => a.finished)).then(() => {
      if (wrap.isConnected) restore();
    });
  });
}

// Invert the destination's position back to the source, then release it.
export function transfer(source: HTMLElement, target: HTMLElement) {
  const a = source.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const dx = a.left + a.width / 2 - b.left - b.width / 2;
  const dy = a.top + a.height / 2 - b.top - b.height / 2;
  return target.animate([
    { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.74)', opacity: 0 },
    { opacity: 1, offset: .55 },
    { transform: 'none', opacity: 1 },
  ], { duration: 580, easing: ease });
}
