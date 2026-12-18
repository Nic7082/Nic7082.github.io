import { formatPageCounter } from '../utils/dom.js';

const WHEEL_NAV_COOLDOWN_MS = 650;
const WHEEL_MIN_DELTA_X = 36;
const WHEEL_AXIS_RATIO = 1.6;
const TOUCH_MIN_DELTA_X = 55;
const TOUCH_AXIS_RATIO = 1.4;
const SUB_SCROLL_DELAY_MS = 280;

/**
 * Clamps a page index to valid bounds [0, totalPages - 1].
 *
 * @param {number} index
 * @param {number} totalPages
 * @returns {number}
 */
export function clampPageIndex(index, totalPages) {
  if (totalPages <= 0) return 0;
  return Math.max(0, Math.min(totalPages - 1, index));
}

/**
 * Resolves a URL hash into a target page index and optional nested anchor ID.
 *
 * @param {string} hash
 * @param {string[]} sectionIds
 * @param {(anchorId: string) => number} [findContainingPage]
 * @returns {{ pageIndex: number, subTargetId: string | null } | null}
 */
export function resolveHashTarget(hash, sectionIds, findContainingPage) {
  const clean = (hash || '').replace(/^#/, '').toLowerCase();
  if (!clean) {
    return { pageIndex: 0, subTargetId: null };
  }

  const directIndex = sectionIds.indexOf(clean);
  if (directIndex >= 0) {
    return { pageIndex: directIndex, subTargetId: null };
  }

  if (typeof findContainingPage === 'function') {
    const nestedIndex = findContainingPage(clean);
    if (Number.isInteger(nestedIndex) && nestedIndex >= 0 && nestedIndex < sectionIds.length) {
      return { pageIndex: nestedIndex, subTargetId: clean };
    }
  }

  return null;
}

/**
 * Initializes left-to-right horizontal folio navigation derived dynamically
 * from `.folio-section` elements in the DOM.
 */
export function initHorizontalNavigation() {
  const viewport = document.getElementById('folioViewport');
  const track = document.getElementById('folioTrack');
  const sections = Array.from(document.querySelectorAll('.folio-section'));
  const prevBtn = document.getElementById('prevPageBtn');
  const nextBtn = document.getElementById('nextPageBtn');
  const counter = document.getElementById('pageCounter');
  const liveRegion = document.getElementById('pageLiveRegion');
  if (!track || !sections.length) return;

  const sectionIds = sections.map((sec, idx) => (sec.id || `page-${idx + 1}`).toLowerCase());
  const sectionLabels = sections.map(
    (sec, idx) => sec.dataset.navTitle || sec.getAttribute('aria-label') || `Page ${idx + 1}`
  );

  let currentPage = 0;
  let lastWheelNav = 0;
  let hasInitialized = false;
  let scrollTimer = null;

  function goToPage(idx, { updateHash = true, subTargetId = null } = {}) {
    const clamped = clampPageIndex(idx, sections.length);
    const pageChanged = clamped !== currentPage;
    currentPage = clamped;

    if (viewport) viewport.scrollLeft = 0;
    track.style.transform = `translate3d(-${clamped * 100}vw, 0, 0)`;

    sections.forEach((sec, i) => {
      const inactive = i !== clamped;
      sec.inert = inactive;
      sec.setAttribute('aria-hidden', String(inactive));
    });

    if (counter) {
      counter.textContent = formatPageCounter(clamped, sections.length);
    }

    if (prevBtn) {
      prevBtn.disabled = clamped === 0;
      const prevLabel = clamped > 0 ? `Previous page: ${sectionLabels[clamped - 1]}` : 'No previous page';
      prevBtn.setAttribute('aria-label', prevLabel);
      prevBtn.title = clamped > 0 ? `${prevLabel} (←)` : prevLabel;
    }

    if (nextBtn) {
      nextBtn.disabled = clamped === sections.length - 1;
      const nextLabel =
        clamped < sections.length - 1 ? `Next page: ${sectionLabels[clamped + 1]}` : 'No next page';
      nextBtn.setAttribute('aria-label', nextLabel);
      nextBtn.title = clamped < sections.length - 1 ? `${nextLabel} (→)` : nextLabel;
    }

    if (liveRegion && hasInitialized && pageChanged) {
      liveRegion.textContent = `Page ${clamped + 1} of ${sections.length}: ${sectionLabels[clamped]}`;
    }
    hasInitialized = true;

    if (updateHash) {
      const targetHash = `#${subTargetId || sectionIds[clamped]}`;
      if (window.location.hash !== targetHash) {
        history.replaceState(null, '', targetHash);
      }
    }

    if (scrollTimer) {
      clearTimeout(scrollTimer);
      scrollTimer = null;
    }

    const activeSection = sections[clamped];
    if (subTargetId && activeSection) {
      const subEl = document.getElementById(subTargetId);
      if (subEl) {
        const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        scrollTimer = setTimeout(() => {
          const offsetWithinSection =
            subEl.getBoundingClientRect().top -
            activeSection.getBoundingClientRect().top +
            activeSection.scrollTop;
          activeSection.scrollTo({
            top: Math.max(0, offsetWithinSection - 24),
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
          });
          scrollTimer = null;
        }, SUB_SCROLL_DELAY_MS);
      }
    } else if (activeSection) {
      activeSection.scrollTop = 0;
    }
  }

  function navigateToHash(hashStr, updateHash = true) {
    const resolved = resolveHashTarget(hashStr, sectionIds, (anchorId) => {
      const el = document.getElementById(anchorId);
      const parentSection = el?.closest('.folio-section');
      return parentSection ? sections.indexOf(parentSection) : -1;
    });

    if (resolved) {
      goToPage(resolved.pageIndex, {
        updateHash: hashStr ? updateHash : false,
        subTargetId: resolved.subTargetId,
      });
    }
  }

  document.addEventListener('click', (e) => {
    const anchor = e.target.closest('a[href^="#"]');
    if (!anchor) return;
    const href = anchor.getAttribute('href');
    if (!href || href === '#') return;
    e.preventDefault();
    navigateToHash(href, true);
  });

  prevBtn?.addEventListener('click', () => goToPage(currentPage - 1));
  nextBtn?.addEventListener('click', () => goToPage(currentPage + 1));

  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    if (e.key === 'ArrowRight') {
      goToPage(currentPage + 1);
    } else if (e.key === 'ArrowLeft') {
      goToPage(currentPage - 1);
    } else if (/^[1-9]$/.test(e.key)) {
      const targetIndex = Number(e.key) - 1;
      if (targetIndex < sections.length) {
        goToPage(targetIndex);
      }
    }
  });

  window.addEventListener(
    'wheel',
    (e) => {
      if (e.target.closest('.pcb-3d-stage')) return;
      if (
        Math.abs(e.deltaX) > WHEEL_MIN_DELTA_X &&
        Math.abs(e.deltaX) > Math.abs(e.deltaY) * WHEEL_AXIS_RATIO
      ) {
        const now = Date.now();
        if (now - lastWheelNav < WHEEL_NAV_COOLDOWN_MS) return;
        lastWheelNav = now;
        goToPage(e.deltaX > 0 ? currentPage + 1 : currentPage - 1);
      }
    },
    { passive: true }
  );

  let touchStart = null;
  window.addEventListener(
    'touchstart',
    (e) => {
      if (e.target.closest('.pcb-3d-stage') || e.touches.length !== 1) return;
      touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    },
    { passive: true }
  );

  window.addEventListener(
    'touchend',
    (e) => {
      if (!touchStart || e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - touchStart.x;
      const dy = e.changedTouches[0].clientY - touchStart.y;
      touchStart = null;
      if (Math.abs(dx) > TOUCH_MIN_DELTA_X && Math.abs(dx) > Math.abs(dy) * TOUCH_AXIS_RATIO) {
        goToPage(dx < 0 ? currentPage + 1 : currentPage - 1);
      }
    },
    { passive: true }
  );

  viewport?.addEventListener('scroll', () => {
    if (viewport.scrollLeft !== 0) viewport.scrollLeft = 0;
  });

  window.addEventListener('hashchange', () => navigateToHash(window.location.hash, false));

  navigateToHash(window.location.hash, false);
}
