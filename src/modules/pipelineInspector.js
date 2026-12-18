import { PIPELINE_STAGES } from '../data/projects.js';
import { createElement } from '../utils/dom.js';

/**
 * Interactive 6-stage signal-chain inspector.
 * Safely constructs DOM nodes without innerHTML interpolation.
 */
export function initPipelineSection() {
  const stageButtons = Array.from(document.querySelectorAll('.p-node'));
  const inspector = document.getElementById('stageInspector');
  if (!stageButtons.length || !inspector) return;

  function renderStage(index) {
    const stage = PIPELINE_STAGES[index];
    if (!stage) return;

    stageButtons.forEach((button, i) => {
      const selected = i === index;
      button.classList.toggle('is-selected', selected);
      button.setAttribute('aria-pressed', String(selected));
    });

    const summaryColumn = createElement('div');
    summaryColumn.append(
      createElement('span', { className: 'mono-meta accent-text', textContent: stage.badge }),
      createElement('h4', { textContent: stage.title }),
      createElement('p', { textContent: stage.summary })
    );

    const specColumn = createElement('div', {
      className: 'inspector-spec',
      textContent: stage.spec,
    });

    inspector.replaceChildren(summaryColumn, specColumn);
  }

  stageButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const stageIndex = Number(button.dataset.stage);
      if (Number.isInteger(stageIndex)) {
        renderStage(stageIndex);
      }
    });
  });

  renderStage(0);
}
