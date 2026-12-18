/**
 * Architectural Engineering Portfolio — Application Entry Point
 * Author: Nicholas A. Jennings
 */

import { initAudioLab } from './modules/audioLab.js';
import { initContact } from './modules/contact.js';
import { initCoverCanvas } from './modules/coverCanvas.js';
import { initHorizontalNavigation } from './modules/navigation.js';
import { initPipelineSection } from './modules/pipelineInspector.js';
import { observeVisibility } from './utils/visibility.js';

function initLazyPcbViewer() {
  const stage = document.getElementById('pcb3dStage');
  if (!stage) return;

  let loaded = false;
  const stopObserving = observeVisibility(
    stage,
    async (visible) => {
      if (!visible || loaded) return;
      loaded = true;
      stopObserving();
      const { initPcb3D } = await import('./modules/pcbViewer3d.js');
      initPcb3D();
    },
    { rootMargin: '240px' }
  );
}

initHorizontalNavigation();
initCoverCanvas();
initPipelineSection();
initAudioLab();
initContact();
initLazyPcbViewer();
