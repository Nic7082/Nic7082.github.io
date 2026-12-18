/**
 * @typedef {Object} PipelineStage
 * @property {string} badge - Stage identifier label (e.g., "01 // ACOUSTIC CAPTURE").
 * @property {string} title - Human-readable subsystem title.
 * @property {string} summary - Architectural explanation of the stage.
 * @property {string} spec - Key component and operating parameters.
 */

/**
 * @typedef {Object} ProjectAssets
 * @property {string} model3d - Path to the glTF/GLB PCB assembly model.
 * @property {string} rawAudio - Path to the unprocessed hardware WAV capture.
 * @property {string} denoisedAudio - Path to the spectral-subtracted WAV output.
 */

/** @type {PipelineStage[]} */
export const PIPELINE_STAGES = [
  {
    badge: '01 // ACOUSTIC CAPTURE',
    title: 'MAX4466 Electret Preamp',
    summary:
      'Captures speech via an adjustable-gain electret module powered from a 16 Hz RC-filtered analog rail (3V3 A) to block digital switching ripple.',
    spec: 'Supply: 3V3 A (R201 100 Ω + C202 100 µF)\nBias: Centered near VCC / 2 (~1.65 V)\nConnector: J201 1×3 Pin Socket',
  },
  {
    badge: '02 // ANALOG CONDITIONING',
    title: '4th-Order Sallen-Key Bandpass',
    summary:
      'Cascades a 2nd-order unity-gain Butterworth high-pass (fc ≈ 95 Hz, Q 0.71) with a 2nd-order low-pass anti-aliasing filter (fc ≈ 3.6 kHz, Q 0.71) for ±40 dB/decade stopband roll-off.',
    spec: 'HPF: R103 33 kΩ, R104 12 kΩ, C101 0.15 µF, C102 0.047 µF\nLPF: R101 180 kΩ, R102 10 kΩ, C104 3.3 nF, C103 0.33 nF\nReference: Vbias = 1.65 V (R105/R106 10 kΩ divider)',
  },
  {
    badge: '03 // ADC & PING-PONG DMA',
    title: 'RP2040 12-Bit ADC & Ping-Pong DMA',
    summary:
      'GPIO26 (ADC0) samples continuously at 16 kHz (clkdiv = 2999) while chained dual DMA channels alternate between 320-sample buffers (20 ms each) with zero CPU polling or gaps.',
    spec: 'ADC: GPIO26 / ADC0, 12-bit unsigned @ 16,000 Hz\nBuffers: 2 × 320 × uint16 (20 ms per frame)\nMechanism: DREQ_ADC + channel_config_set_chain_to',
  },
  {
    badge: '04 // BINARY TRANSPORT',
    title: 'USB CDC Checksummed Packets',
    summary:
      'Each 20 ms buffer is serialized little-endian into a 648-byte frame with 0xAA55 magic header, sequence number for loss tracking, and CRC-16/CCITT-FALSE.',
    spec: 'Packet Size: 648 bytes @ 50 packets/s (~32 KB/s)\nHeader: Magic 0xAA55 + seq + payload len (640)\nIntegrity: CRC-16/CCITT-FALSE (poly 0x1021)',
  },
  {
    badge: '05 // REAL-TIME DSP',
    title: 'DC Blocker & Spectral Subtraction',
    summary:
      'Threaded Python DSP strips residual DC offset below 20 Hz and suppresses stationary background noise via 32 ms 50% overlap-add Hann spectral subtraction.',
    spec: 'DC Block: y[n] = x[n] − x[n−1] + R·y[n−1] (20 Hz)\nDenoiser: 32 ms Hann OLA (16 ms hop), floor 0.15\nNoise Estimate: 0.6 / 0.4 smoothed magnitude',
  },
  {
    badge: '06 // SPEECH TRANSCRIPTION',
    title: 'WhisperLive Streaming ASR',
    summary:
      'Batches denoised audio into 100 ms float32 frames over a dedicated queue and streams them via WebSocket to a local WhisperLive server for live speech-to-text output.',
    spec: 'Chunk Size: 100 ms float32 mono (1,600 samples)\nTransport: WebSocket client inside 3-thread pipeline\nBuffering Floor: 20 ms + 16 ms + 100 ms = 136 ms',
  },
];

/** @type {{ id: string, title: string, assets: ProjectAssets, stages: PipelineStage[] }} */
export const LIVESCRIBE_PROJECT = {
  id: 'livescribe',
  title: 'LiveScribe',
  assets: {
    model3d: './assets/projects/livescribe/livescribe-pcb.glb',
    rawAudio: './assets/projects/livescribe/audio/raw_pico.wav',
    denoisedAudio: './assets/projects/livescribe/audio/denoised_pico.wav',
  },
  stages: PIPELINE_STAGES,
};
