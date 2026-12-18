/**
 * Formats seconds as MM:SS for audio time readouts.
 *
 * @param {number} seconds
 * @returns {string}
 */
export function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '00:00';
  }
  const totalSeconds = Math.floor(seconds);
  const minutes = Math.floor(totalSeconds / 60);
  const remainder = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
}

/**
 * Formats zero-based page index and total page count as "01 / 04".
 *
 * @param {number} pageIndex
 * @param {number} totalPages
 * @returns {string}
 */
export function formatPageCounter(pageIndex, totalPages) {
  const safeTotal = Math.max(1, totalPages);
  const clamped = Math.max(0, Math.min(safeTotal - 1, pageIndex));
  const currentStr = String(clamped + 1).padStart(2, '0');
  const totalStr = String(safeTotal).padStart(2, '0');
  return `${currentStr} / ${totalStr}`;
}

/**
 * Creates a DOM element safely without HTML string interpolation.
 *
 * @template {keyof HTMLElementTagNameMap} K
 * @param {K} tag
 * @param {{ className?: string, textContent?: string, attrs?: Record<string, string> }} [options]
 * @returns {HTMLElementTagNameMap[K]}
 */
export function createElement(tag, { className, textContent, attrs } = {}) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (textContent !== undefined) el.textContent = textContent;
  if (attrs) {
    for (const [key, value] of Object.entries(attrs)) {
      el.setAttribute(key, value);
    }
  }
  return el;
}
