import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { LIVESCRIBE_PROJECT } from '../data/projects.js';
import { observeVisibility } from '../utils/visibility.js';

/**
 * Calibrated PBR overrides keyed by KiCad glTF material slot names so the
 * board matches physical FR-4 soldermask, ENIG pads, and silkscreen contrast.
 */
const PCB_MATERIAL_SLOTS = {
  SOLDERMASK_TOP: 'mat_24',
  SOLDERMASK_BOTTOM: 'mat_25',
  BOARD_CORE: 'mat_26',
  ENIG_GOLD: 'mat_21',
  SOLDER_TIN: 'mat_22',
  SILKSCREEN: 'mat_23',
};

function applyPcbMaterialCalibration(mesh) {
  const mat = mesh.material;
  if (!mat) return;

  const slot = mat.name || '';
  if (slot === PCB_MATERIAL_SLOTS.SOLDERMASK_TOP || slot === PCB_MATERIAL_SLOTS.SOLDERMASK_BOTTOM) {
    mesh.material = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x0f2f1b),
      transparent: true,
      opacity: 0.85,
      roughness: 0.44,
      metalness: 0.02,
      clearcoat: 0.14,
      clearcoatRoughness: 0.38,
      envMapIntensity: 0.05,
      side: mat.side,
    });
  } else if (slot === PCB_MATERIAL_SLOTS.BOARD_CORE) {
    mat.color.setHex(0x1b2416);
    mat.roughness = 0.88;
    mat.metalness = 0.0;
    mat.envMapIntensity = 0.0;
  } else if (slot === PCB_MATERIAL_SLOTS.ENIG_GOLD) {
    mat.color.setHex(0xd6b026);
    mat.metalness = 0.84;
    mat.roughness = 0.25;
    mat.envMapIntensity = 0.72;
  } else if (slot === PCB_MATERIAL_SLOTS.SOLDER_TIN) {
    mat.metalness = 0.82;
    mat.roughness = 0.32;
    mat.envMapIntensity = 0.65;
  } else if (slot === PCB_MATERIAL_SLOTS.SILKSCREEN) {
    mat.color.setHex(0xf4f5f2);
    mat.roughness = 0.88;
    mat.metalness = 0.0;
    mat.envMapIntensity = 0.0;
  } else {
    mat.envMapIntensity = 0.06;
    if (typeof mat.roughness === 'number') {
      mat.roughness = Math.max(mat.roughness, 0.44);
    }
  }
}

/**
 * Floating, transparent-background interactive 3D PCB viewer with calibrated
 * PBR materials and direct page-level shadow projection.
 */
export function initPcb3D() {
  const canvas = document.getElementById('pcb3dCanvas');
  const stage = document.getElementById('pcb3dStage');
  const loadingEl = document.getElementById('pcb3dLoading');
  if (!canvas || !stage) return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.88;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  scene.environment = pmrem.fromScene(roomEnv, 0.04).texture;
  roomEnv.dispose();
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(34, 1, 0.01, 50);
  camera.position.set(1.52, 1.38, 1.75);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.minDistance = 0.85;
  controls.maxDistance = 4.2;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.85;

  const hemiLight = new THREE.HemisphereLight(0xdbe2f0, 0x15181e, 0.36);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfffaf2, 1.48);
  keyLight.position.set(1.7, 4.0, 1.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 12;
  keyLight.shadow.camera.left = -2.2;
  keyLight.shadow.camera.right = 2.2;
  keyLight.shadow.camera.top = 2.2;
  keyLight.shadow.camera.bottom = -2.2;
  keyLight.shadow.radius = 4;
  keyLight.shadow.bias = -0.0003;
  keyLight.shadow.normalBias = 0.006;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xeef4ff, 0.32);
  rimLight.position.set(-2.5, 2.2, -2.0);
  scene.add(rimLight);

  const bottomFill = new THREE.DirectionalLight(0xc8d4eb, 0.55);
  bottomFill.position.set(-1.5, -3.5, -1.2);
  scene.add(bottomFill);

  const shadowGeo = new THREE.PlaneGeometry(14, 14);
  const shadowMat = new THREE.ShadowMaterial({ opacity: 0.2 });
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -0.14;
  shadowPlane.receiveShadow = true;
  scene.add(shadowPlane);

  let isVisible = false;
  let rafId = null;

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (w <= 0 || h <= 0) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  function startRenderLoop() {
    if (rafId !== null) return;
    const tick = () => {
      if (!isVisible) {
        rafId = null;
        return;
      }
      controls.update();
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  function stopRenderLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(resize);
    ro.observe(stage);
  } else {
    window.addEventListener('resize', resize);
  }

  observeVisibility(stage, (visible) => {
    isVisible = visible;
    if (visible) {
      resize();
      startRenderLoop();
    } else {
      stopRenderLoop();
    }
  });

  const loader = new GLTFLoader();
  loader.load(
    LIVESCRIBE_PROJECT.assets.model3d,
    (gltf) => {
      const model = gltf.scene;

      model.traverse((obj) => {
        if (!obj.isMesh) return;
        obj.castShadow = true;
        obj.receiveShadow = true;
        applyPcbMaterialCalibration(obj);
      });

      const box = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const scale = 1.42 / maxDim;
      model.scale.setScalar(scale);
      model.position.sub(center.multiplyScalar(scale));

      const scaledBox = new THREE.Box3().setFromObject(model);
      shadowPlane.position.y = scaledBox.min.y - 0.055;

      scene.add(model);
      if (loadingEl) loadingEl.style.display = 'none';
      resize();
      if (isVisible) {
        renderer.render(scene, camera);
      }
    },
    undefined,
    () => {
      if (loadingEl) loadingEl.textContent = '3D MODEL UNAVAILABLE';
    }
  );
}
