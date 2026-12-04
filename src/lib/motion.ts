export const prefersReducedMotion = (): boolean =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Calls cb whenever el enters or leaves the viewport. */
export function onVisible(el: Element, cb: (visible: boolean) => void): void {
  new IntersectionObserver((entries) => cb(entries[0].isIntersecting)).observe(
    el,
  );
}
