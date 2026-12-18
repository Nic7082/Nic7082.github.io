/**
 * Observes element visibility using IntersectionObserver so off-screen
 * animations and heavy resources can pause or lazy-initialize.
 *
 * @param {Element | null} element
 * @param {(isVisible: boolean, entry?: IntersectionObserverEntry) => void} onChange
 * @param {{ threshold?: number, rootMargin?: string }} [options]
 * @returns {() => void} Cleanup function to stop observing.
 */
export function observeVisibility(element, onChange, { threshold = 0.02, rootMargin = '0px' } = {}) {
  if (!element || typeof onChange !== 'function') {
    return () => {};
  }

  if (typeof IntersectionObserver === 'undefined') {
    onChange(true);
    return () => {};
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        onChange(entry.isIntersecting, entry);
      }
    },
    { threshold, rootMargin }
  );

  observer.observe(element);
  return () => observer.disconnect();
}
