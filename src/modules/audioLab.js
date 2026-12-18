import { LIVESCRIBE_PROJECT } from '../data/projects.js';
import { formatDuration } from '../utils/dom.js';
import { observeVisibility } from '../utils/visibility.js';

const SPECTRUM_BINS = 52;
const FALLBACK_DURATION_SEC = 35;

/**
 * Synchronized A/B player for raw and spectral-subtracted Pico WAV recordings
 * with a Web Audio pen-plotter FFT spectrum canvas.
 */
export function initAudioLab() {
  const playBtn = document.getElementById('audioPlayBtn');
  const modeRawBtn = document.getElementById('modeRawBtn');
  const modeCleanBtn = document.getElementById('modeCleanBtn');
  const timeLabel = document.getElementById('audioTimeLabel');
  const statusCaption = document.getElementById('audioStatusCaption');
  const canvas = document.getElementById('audioSpectrumCanvas');
  if (!playBtn || !canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const rawAudio = new Audio(LIVESCRIBE_PROJECT.assets.rawAudio);
  const cleanAudio = new Audio(LIVESCRIBE_PROJECT.assets.denoisedAudio);
  rawAudio.preload = 'metadata';
  cleanAudio.preload = 'metadata';
  rawAudio.loop = true;
  cleanAudio.loop = true;

  let activeMode = 'raw';
  let isPlaying = false;
  let isVisible = false;
  let rafId = null;

  let audioCtx = null;
  let analyser = null;
  let frequencyData = null;
  let rawGain = null;
  let cleanGain = null;
  let graphInitialized = false;

  function resizeSpectrum() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (w <= 0 || h <= 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(w * dpr));
    canvas.height = Math.max(1, Math.floor(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawSpectrumFrame();
  }

  function setupWebAudio() {
    if (graphInitialized) return;
    const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextCtor) return;

    audioCtx = new AudioContextCtor();
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 128;
    frequencyData = new Uint8Array(analyser.frequencyBinCount);

    // Clear element-level muting so Web Audio GainNodes solely control A/B routing
    rawAudio.muted = false;
    cleanAudio.muted = false;

    const srcRaw = audioCtx.createMediaElementSource(rawAudio);
    const srcClean = audioCtx.createMediaElementSource(cleanAudio);
    rawGain = audioCtx.createGain();
    cleanGain = audioCtx.createGain();

    rawGain.gain.value = activeMode === 'raw' ? 1 : 0;
    cleanGain.gain.value = activeMode === 'clean' ? 1 : 0;

    srcRaw.connect(rawGain).connect(analyser);
    srcClean.connect(cleanGain).connect(analyser);
    analyser.connect(audioCtx.destination);
    graphInitialized = true;
  }

  function updateTimeDisplay() {
    if (!timeLabel) return;
    const duration = Number.isFinite(rawAudio.duration) ? rawAudio.duration : FALLBACK_DURATION_SEC;
    timeLabel.textContent = `${formatDuration(rawAudio.currentTime)} / ${formatDuration(duration)}`;
  }

  function setMode(mode) {
    activeMode = mode;
    modeRawBtn?.classList.toggle('is-active', mode === 'raw');
    modeCleanBtn?.classList.toggle('is-active', mode === 'clean');
    modeRawBtn?.setAttribute('aria-pressed', String(mode === 'raw'));
    modeCleanBtn?.setAttribute('aria-pressed', String(mode === 'clean'));

    if (graphInitialized && rawGain && cleanGain) {
      rawAudio.muted = false;
      cleanAudio.muted = false;
      const now = audioCtx?.currentTime ?? 0;
      rawGain.gain.setValueAtTime(mode === 'raw' ? 1 : 0, now);
      cleanGain.gain.setValueAtTime(mode === 'clean' ? 1 : 0, now);
    } else {
      rawAudio.muted = mode !== 'raw';
      cleanAudio.muted = mode !== 'clean';
    }

    if (isPlaying) {
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      if (rawAudio.paused) rawAudio.play().catch(() => {});
      if (cleanAudio.paused) cleanAudio.play().catch(() => {});
    }

    if (statusCaption) {
      statusCaption.textContent = isPlaying
        ? `STREAMING: ${mode === 'raw' ? 'A — RAW PICO 12-BIT ADC' : 'B — SPECTRAL SUBTRACTED PCM'}`
        : `READY (${mode === 'raw' ? 'RAW PICO' : 'SPECTRAL SUBTRACTED'}) — PRESS PLAY`;
    }

    drawSpectrumFrame();
  }

  function drawSpectrumFrame() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (w <= 0 || h <= 0) return;

    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(20, 24, 31, 0.08)';
    ctx.lineWidth = 1;
    for (let y = 36; y < h - 20; y += 36) {
      ctx.beginPath();
      ctx.moveTo(16, y);
      ctx.lineTo(w - 16, y);
      ctx.stroke();
    }

    if (analyser && frequencyData && isPlaying) {
      analyser.getByteFrequencyData(frequencyData);
    }

    const barSlotWidth = (w - 32) / SPECTRUM_BINS;
    ctx.fillStyle = activeMode === 'raw' ? '#6B7280' : '#1F2328';
    for (let i = 0; i < SPECTRUM_BINS; i++) {
      const value = frequencyData && isPlaying ? frequencyData[i] / 255 : 0.04;
      const barHeight = Math.max(2, value * (h - 54));
      ctx.fillRect(16 + i * barSlotWidth, h - 26 - barHeight, Math.max(2, barSlotWidth - 4), barHeight);
    }

    ctx.strokeStyle = 'rgba(20, 24, 31, 0.45)';
    ctx.beginPath();
    ctx.moveTo(16, h - 26);
    ctx.lineTo(w - 16, h - 26);
    ctx.stroke();

    ctx.fillStyle = '#5A6270';
    ctx.font = '600 11px monospace';
    ctx.fillText(
      activeMode === 'raw'
        ? 'TRACK A // RAW PICO WAV SPECTRUM'
        : 'TRACK B // SPECTRAL SUBTRACTED WAV SPECTRUM',
      16,
      20
    );
  }

  function syncAnimationLoop() {
    if (isVisible && isPlaying) {
      if (rafId !== null) return;
      const tick = () => {
        if (!isVisible || !isPlaying) {
          rafId = null;
          return;
        }
        drawSpectrumFrame();
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    } else if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  modeRawBtn?.addEventListener('click', () => setMode('raw'));
  modeCleanBtn?.addEventListener('click', () => setMode('clean'));

  playBtn.addEventListener('click', async () => {
    try {
      setupWebAudio();
      if (audioCtx && audioCtx.state === 'suspended') {
        await audioCtx.resume();
      }
      if (!isPlaying) {
        cleanAudio.currentTime = rawAudio.currentTime || 0;
        await Promise.all([rawAudio.play(), cleanAudio.play()]);
        isPlaying = true;
        playBtn.textContent = '⏸ Pause Recording';
        setMode(activeMode);
      } else {
        rawAudio.pause();
        cleanAudio.pause();
        isPlaying = false;
        playBtn.textContent = '▶ Play Recording';
        setMode(activeMode);
      }
      syncAnimationLoop();
    } catch {
      if (statusCaption) {
        statusCaption.textContent = 'AUDIO PLAYBACK BLOCKED — CLICK TO RETRY';
      }
    }
  });

  rawAudio.addEventListener('loadedmetadata', updateTimeDisplay);
  rawAudio.addEventListener('timeupdate', () => {
    updateTimeDisplay();
    if (isPlaying && Math.abs(rawAudio.currentTime - cleanAudio.currentTime) > 0.12) {
      cleanAudio.currentTime = rawAudio.currentTime;
    }
  });

  const handleAudioError = () => {
    if (statusCaption) {
      statusCaption.textContent = 'AUDIO ASSET UNAVAILABLE';
    }
  };
  rawAudio.addEventListener('error', handleAudioError);
  cleanAudio.addEventListener('error', handleAudioError);

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(resizeSpectrum);
    ro.observe(canvas);
  } else {
    window.addEventListener('resize', resizeSpectrum);
  }

  observeVisibility(canvas, (visible) => {
    isVisible = visible;
    if (visible) {
      resizeSpectrum();
    }
    syncAnimationLoop();
  });

  resizeSpectrum();
  setMode('raw');
}
