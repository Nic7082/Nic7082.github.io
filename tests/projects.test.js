import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { LIVESCRIBE_PROJECT, PIPELINE_STAGES } from '../src/data/projects.js';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

function resolvePublicAsset(assetPath) {
  const normalized = assetPath.replace(/^\.\//, '');
  return path.join(PUBLIC_DIR, normalized);
}

test('LiveScribe pipeline stages have complete metadata', () => {
  assert.equal(PIPELINE_STAGES.length, 6);
  for (const stage of PIPELINE_STAGES) {
    assert.ok(stage.badge.trim().length > 0);
    assert.ok(stage.title.trim().length > 0);
    assert.ok(stage.summary.trim().length > 0);
    assert.ok(stage.spec.trim().length > 0);
  }
});

test('All configured project and site assets exist in public/', () => {
  for (const assetPath of Object.values(LIVESCRIBE_PROJECT.assets)) {
    const resolved = resolvePublicAsset(assetPath);
    assert.ok(fs.existsSync(resolved), `Missing project asset: ${resolved}`);
  }

  const siteConfig = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'src/config/site.json'), 'utf8'));
  assert.match(siteConfig.email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  assert.match(siteConfig.universityEmail, /^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  assert.ok(siteConfig.github.startsWith('https://'));
  assert.ok(siteConfig.linkedin.startsWith('https://'));
  assert.ok(fs.existsSync(resolvePublicAsset(siteConfig.resumePath)), 'Missing resume PDF in public/assets');
});

test('index.html references modular src/ entry points rather than legacy paths', () => {
  const html = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
  assert.match(html, /href="\.\/src\/styles\/main\.css"/);
  assert.match(html, /src="\.\/src\/main\.js"/);
  assert.doesNotMatch(html, /"\.\/css\/style\.css"/);
  assert.doesNotMatch(html, /"\.\/js\/script\.js"/);
});
