import { observeVisibility } from '../utils/visibility.js';

const INK_COLOR = '#1f2328';

/**
 * Monochrome architectural cover illustration: silhouette standing atop a craggy
 * mountain summit holding up a portable RF antenna with radiating EM waves.
 */
export function initCoverCanvas() {
  const canvas = document.getElementById('coverCanvas');
  const coverSection = document.getElementById('cover');
  if (!canvas || !coverSection) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const pointer = { x: 0.5, tx: 0.5 };
  let isVisible = true;
  let rafId = null;

  coverSection.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width) return;
    pointer.tx = (e.clientX - rect.left) / rect.width;
    if (prefersReducedMotion && isVisible) {
      drawFrame(performance.now());
    }
  });

  function resize() {
    const container = canvas.parentElement;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (isVisible) {
      drawFrame(performance.now());
    }
  }

  /**
   * Draw distant pale ridge layers behind the main peak for atmospheric depth.
   */
  function drawBackgroundRidges(w, h, shift) {
    ctx.save();
    ctx.fillStyle = 'rgba(31, 35, 40, 0.05)';
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h * 0.78);
    ctx.lineTo(w * 0.14 + shift * 0.25, h * 0.65);
    ctx.lineTo(w * 0.26 + shift * 0.25, h * 0.74);
    ctx.lineTo(w * 0.44 + shift * 0.25, h * 0.56);
    ctx.lineTo(w * 0.6 + shift * 0.25, h * 0.69);
    ctx.lineTo(w * 0.76 + shift * 0.25, h * 0.58);
    ctx.lineTo(w * 0.9 + shift * 0.25, h * 0.7);
    ctx.lineTo(w, h * 0.64);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(31, 35, 40, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.78);
    ctx.lineTo(w * 0.14 + shift * 0.25, h * 0.65);
    ctx.lineTo(w * 0.26 + shift * 0.25, h * 0.74);
    ctx.lineTo(w * 0.44 + shift * 0.25, h * 0.56);
    ctx.lineTo(w * 0.6 + shift * 0.25, h * 0.69);
    ctx.lineTo(w * 0.76 + shift * 0.25, h * 0.58);
    ctx.lineTo(w * 0.9 + shift * 0.25, h * 0.7);
    ctx.lineTo(w, h * 0.64);
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Draw a crisp craggy monochrome foreground mountain peak.
   */
  function drawForegroundMountain(w, h, peakX, peakY, shift) {
    ctx.save();
    const ox = shift * 0.55;

    ctx.fillStyle = INK_COLOR;
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h * 0.87);
    ctx.lineTo(w * 0.09 + ox, h * 0.78);
    ctx.lineTo(w * 0.19 + ox, h * 0.83);
    ctx.lineTo(peakX - w * 0.16, peakY + h * 0.22);
    ctx.lineTo(peakX - w * 0.075, peakY + h * 0.09);
    ctx.lineTo(peakX, peakY);
    ctx.lineTo(peakX + w * 0.045, peakY + h * 0.075);
    ctx.lineTo(peakX + w * 0.11, peakY + h * 0.13);
    ctx.lineTo(peakX + w * 0.19, peakY + h * 0.24);
    ctx.lineTo(w * 0.78 + ox, h * 0.78);
    ctx.lineTo(w * 0.89 + ox, h * 0.72);
    ctx.lineTo(w, h * 0.82);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Lit left-facing rock facet
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(peakX - w * 0.004, peakY + h * 0.015);
    ctx.lineTo(peakX - w * 0.068, peakY + h * 0.102);
    ctx.lineTo(peakX - w * 0.135, peakY + h * 0.215);
    ctx.lineTo(peakX - w * 0.185, h);
    ctx.lineTo(peakX - w * 0.042, h);
    ctx.lineTo(peakX - w * 0.048, peakY + h * 0.27);
    ctx.lineTo(peakX - w * 0.012, peakY + h * 0.16);
    ctx.lineTo(peakX - w * 0.025, peakY + h * 0.095);
    ctx.closePath();
    ctx.fill();

    // Secondary highlight rib on right flank
    ctx.beginPath();
    ctx.moveTo(w * 0.89 + ox - w * 0.003, h * 0.735);
    ctx.lineTo(w * 0.81 + ox, h * 0.79);
    ctx.lineTo(w * 0.76 + ox, h);
    ctx.lineTo(w * 0.83 + ox, h);
    ctx.lineTo(w * 0.845 + ox, h * 0.835);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  /**
   * Draw the engineer silhouette atop the peak holding an antenna skyward.
   */
  function drawSummitFigureAndAntenna(peakX, peakY, s) {
    ctx.save();
    ctx.translate(peakX, peakY);
    ctx.scale(s, s);
    ctx.fillStyle = INK_COLOR;
    ctx.strokeStyle = INK_COLOR;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.moveTo(-18, 12);
    ctx.lineTo(-13, 12);
    ctx.lineTo(-8, -14);
    ctx.lineTo(-2, -31);
    ctx.lineTo(7, -19);
    ctx.lineTo(5, 1);
    ctx.lineTo(10, 1);
    ctx.lineTo(12, -3);
    ctx.lineTo(9, -4);
    ctx.lineTo(12.5, -20.5);
    ctx.lineTo(5.5, -36);
    ctx.lineTo(7.5, -62);
    ctx.lineTo(2, -68);
    ctx.lineTo(-12, -67);
    ctx.quadraticCurveTo(-19, -66, -19.5, -56);
    ctx.lineTo(-20.5, -42);
    ctx.lineTo(-15, -38);
    ctx.lineTo(-21, -24);
    ctx.lineTo(-16.5, -22);
    ctx.lineTo(-11, -36);
    ctx.lineTo(-13.5, -14);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.arc(-2, -77, 7.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(2, -80);
    ctx.lineTo(10.5, -78.5);
    ctx.lineTo(4, -75.5);
    ctx.closePath();
    ctx.fill();

    ctx.lineWidth = 6.2;
    ctx.beginPath();
    ctx.moveTo(4.5, -63);
    ctx.quadraticCurveTo(13, -76, 15.5, -96);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(15.5, -97.5, 4.2, 0, Math.PI * 2);
    ctx.fill();

    const antX = 16.5;
    ctx.fillRect(antX - 3, -95, 5.5, 11);
    ctx.fillRect(antX - 2.3, -109, 4.2, 6);

    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(antX, -98);
    ctx.lineTo(antX, -158);
    ctx.stroke();

    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(antX - 11, -137);
    ctx.lineTo(antX + 11, -137);
    ctx.moveTo(antX - 8.5, -146);
    ctx.lineTo(antX + 8.5, -146);
    ctx.moveTo(antX - 5.5, -154);
    ctx.lineTo(antX + 5.5, -154);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(antX, -159, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  /**
   * Draw radiating electromagnetic waves expanding outward from the antenna feedpoint.
   */
  function drawEmWaves(originX, originY, w, h, t) {
    ctx.save();

    const haloR = Math.min(w, h) * 0.34;
    const grad = ctx.createRadialGradient(
      originX,
      originY + haloR * 0.25,
      0,
      originX,
      originY + haloR * 0.25,
      haloR
    );
    grad.addColorStop(0, 'rgba(31, 35, 40, 0.055)');
    grad.addColorStop(0.65, 'rgba(31, 35, 40, 0.02)');
    grad.addColorStop(1, 'rgba(31, 35, 40, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(originX, originY + haloR * 0.25, haloR, 0, Math.PI * 2);
    ctx.fill();

    const emitInterval = 3.0;
    const travelTime = 6.0;
    const waveCount = 2;

    const emitPhase = (t % emitInterval) / emitInterval;
    const pulseFlash = Math.exp(-emitPhase * 8);
    const pulseAlpha = 0.28 + 0.52 * pulseFlash;
    ctx.fillStyle = `rgba(31, 35, 40, ${pulseAlpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(originX, originY, 3.8 + pulseFlash * 3.0, 0, Math.PI * 2);
    ctx.fill();

    const maxR = Math.max(w * 0.52, h * 0.92);

    for (let i = 0; i < waveCount; i++) {
      const phase = (t / travelTime + i / waveCount) % 1;
      const r = 14 + phase * maxR;
      const fade = Math.pow(1 - phase, 1.3);
      const alpha = fade * 0.45;
      if (alpha < 0.015) continue;

      ctx.strokeStyle = `rgba(31, 35, 40, ${alpha.toFixed(3)})`;
      ctx.lineWidth = Math.max(0.9, 2.1 * (1 - phase * 0.5));

      ctx.beginPath();
      ctx.arc(originX, originY, r, -0.32 * Math.PI, 0.28 * Math.PI);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(originX, originY, r, 0.72 * Math.PI, 1.32 * Math.PI);
      ctx.stroke();

      if (i === 0) {
        ctx.save();
        ctx.strokeStyle = `rgba(31, 35, 40, ${(alpha * 0.42).toFixed(3)})`;
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.arc(originX, originY, r, -0.72 * Math.PI, -0.32 * Math.PI);
        ctx.stroke();
        ctx.restore();
      }
    }

    ctx.restore();
  }

  function drawFrame(now) {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (w <= 0 || h <= 0) return;

    ctx.clearRect(0, 0, w, h);
    pointer.x += (pointer.tx - pointer.x) * 0.05;
    const t = prefersReducedMotion ? 0.45 : now * 0.001;
    const shift = (pointer.x - 0.5) * 14;

    const peakX = w * 0.44 + shift;
    const peakY = h * 0.67;
    const figScale = Math.max(0.72, Math.min(1.18, h / 320));

    const feedOrigin = {
      x: peakX + 16.5 * figScale,
      y: peakY - 146 * figScale,
    };

    drawBackgroundRidges(w, h, shift);
    drawEmWaves(feedOrigin.x, feedOrigin.y, w, h, t);
    drawForegroundMountain(w, h, peakX, peakY, shift);
    drawSummitFigureAndAntenna(peakX, peakY, figScale);
  }

  function startLoop() {
    if (rafId !== null || prefersReducedMotion) return;
    const tick = (now) => {
      if (!isVisible) {
        rafId = null;
        return;
      }
      drawFrame(now);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  if (typeof ResizeObserver !== 'undefined' && canvas.parentElement) {
    const ro = new ResizeObserver(resize);
    ro.observe(canvas.parentElement);
  } else {
    window.addEventListener('resize', resize);
  }

  observeVisibility(coverSection, (visible) => {
    isVisible = visible;
    if (visible) {
      resize();
      drawFrame(performance.now());
      startLoop();
    } else {
      stopLoop();
    }
  });

  resize();
  drawFrame(performance.now());
  startLoop();
}
