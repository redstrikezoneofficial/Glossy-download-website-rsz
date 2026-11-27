import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const _targetPointer = { x: 0, y: 0 };

function detectSoftwareGl() {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const rendererStr = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
  } catch {
    return true;
  }
}

function createStudioRenderer(container, isSoftwareGl) {
  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.22;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(container.clientWidth || 480, container.clientHeight || 420, false);
  renderer.shadowMap.enabled = !isSoftwareGl;
  if (!isSoftwareGl) {
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }
  return renderer;
}

/**
 * Loads the official GLOSSY logo into a reusable Image element
 */
function loadOfficialLogo(onReady) {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => onReady(img);
  img.src = '/assets/glossy-logo.png';
}

/**
 * Creates the Aurora OLED Smartphone Screen CanvasTexture displaying the EXACT original GLOSSY logo
 */
function createSmartphoneScreenTexture(maxAnisotropy = 4) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  const drawScreen = (logoImg) => {
    const bg = ctx.createLinearGradient(0, 0, 512, 1024);
    bg.addColorStop(0, '#160d36');
    bg.addColorStop(0.38, '#2b145e');
    bg.addColorStop(0.72, '#133163');
    bg.addColorStop(1, '#1f103d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 1024);

    // Aurora cyan + violet + pink radial blooms on OLED glass
    const bloomCyan = ctx.createRadialGradient(340, 290, 12, 340, 290, 260);
    bloomCyan.addColorStop(0, 'rgba(34, 211, 238, 0.56)');
    bloomCyan.addColorStop(0.55, 'rgba(59, 130, 246, 0.22)');
    bloomCyan.addColorStop(1, 'rgba(22, 13, 54, 0)');
    ctx.fillStyle = bloomCyan;
    ctx.fillRect(0, 40, 512, 540);

    const bloomPink = ctx.createRadialGradient(170, 460, 14, 170, 460, 240);
    bloomPink.addColorStop(0, 'rgba(244, 114, 182, 0.48)');
    bloomPink.addColorStop(0.55, 'rgba(139, 92, 246, 0.24)');
    bloomPink.addColorStop(1, 'rgba(22, 13, 54, 0)');
    ctx.fillStyle = bloomPink;
    ctx.fillRect(0, 200, 512, 560);

    // Status bar time
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.font = '600 22px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('9:41', 42, 56);

    // Exact original white GLOSSY logo (drawn cleanly without altering shape/proportions)
    if (logoImg) {
      ctx.save();
      ctx.shadowColor = 'rgba(34, 211, 238, 0.85)';
      ctx.shadowBlur = 28;
      ctx.drawImage(logoImg, 126, 224, 260, 260);
      ctx.restore();
    }

    // GLOSSY title & subtitle
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 48px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GLOSSY', 256, 540);

    // Colorful Aurora horizontal soundwave bars
    const barCount = 21;
    const barW = 8;
    const gap = 8;
    const startX = 256 - ((barCount * (barW + gap)) - gap) / 2;
    const waveGrad = ctx.createLinearGradient(startX, 0, startX + barCount * (barW + gap), 0);
    waveGrad.addColorStop(0, '#c084fc');
    waveGrad.addColorStop(0.38, '#38bdf8');
    waveGrad.addColorStop(0.7, '#22d3ee');
    waveGrad.addColorStop(1, '#f472b6');

    ctx.fillStyle = waveGrad;
    for (let i = 0; i < barCount; i++) {
      const norm = Math.sin((i / (barCount - 1)) * Math.PI);
      const h = 16 + norm * 72 * (0.6 + 0.4 * Math.cos(i * 1.5));
      const x = startX + i * (barW + gap);
      const y = 720 - h / 2;
      ctx.beginPath();
      ctx.roundRect(x, y, barW, h, 4);
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(240, 244, 255, 0.82)';
    ctx.font = '500 21px system-ui, sans-serif';
    ctx.fillText('Music Beyond Limits', 256, 845);
  };

  drawScreen(null);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;

  loadOfficialLogo((img) => {
    drawScreen(img);
    texture.needsUpdate = true;
  });

  return texture;
}

/**
 * Creates an iridescent Aurora earcup medallion texture featuring the exact GLOSSY logo
 */
function createEarcupEmblemTexture(maxAnisotropy = 4) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const drawCap = (logoImg) => {
    const grad = ctx.createLinearGradient(0, 0, 256, 256);
    grad.addColorStop(0, '#2e1664');
    grad.addColorStop(0.5, '#192a66');
    grad.addColorStop(1, '#4c1861');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    const glow = ctx.createRadialGradient(128, 128, 8, 128, 128, 118);
    glow.addColorStop(0, 'rgba(34, 211, 238, 0.35)');
    glow.addColorStop(0.65, 'rgba(139, 92, 246, 0.12)');
    glow.addColorStop(1, 'rgba(15, 12, 34, 0.5)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 256, 256);

    if (logoImg) {
      ctx.save();
      ctx.shadowColor = 'rgba(34, 211, 238, 0.85)';
      ctx.shadowBlur = 16;
      ctx.drawImage(logoImg, 48, 48, 160, 160);
      ctx.restore();
    }
  };

  drawCap(null);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;

  loadOfficialLogo((img) => {
    drawCap(img);
    texture.needsUpdate = true;
  });

  return texture;
}

function createRoundedRectShape(width, height, radius) {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

/**
 * Composite Aurora 3D Smartphone
 */
function createSmartphoneGroup(screenTexture) {
  const phone = new THREE.Group();

  const bodyShape = createRoundedRectShape(1.48, 3.0, 0.21);
  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 0.13,
    bevelEnabled: true,
    bevelThickness: 0.028,
    bevelSize: 0.024,
    bevelSegments: 4,
  });
  bodyGeo.center();

  const chassisMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6e0ff,
    metalness: 0.78,
    roughness: 0.2,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12,
    iridescence: 0.65,
  });
  phone.add(new THREE.Mesh(bodyGeo, chassisMat));

  // Brushed electric violet-blue mid-frame rail
  const railShape = createRoundedRectShape(1.52, 3.04, 0.22);
  const railGeo = new THREE.ExtrudeGeometry(railShape, {
    depth: 0.04,
    bevelEnabled: false,
  });
  railGeo.center();
  const railMat = new THREE.MeshStandardMaterial({
    color: 0x6d28d9,
    metalness: 0.85,
    roughness: 0.22,
  });
  phone.add(new THREE.Mesh(railGeo, railMat));

  // Front OLED Glass Display
  const screenShape = createRoundedRectShape(1.36, 2.84, 0.16);
  const screenGeo = new THREE.ShapeGeometry(screenShape);
  const posAttr = screenGeo.attributes.position;
  const uvs = new Float32Array(posAttr.count * 2);
  for (let i = 0; i < posAttr.count; i++) {
    uvs[i * 2] = (posAttr.getX(i) + 0.68) / 1.36;
    uvs[i * 2 + 1] = (posAttr.getY(i) + 1.42) / 2.84;
  }
  screenGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));

  const screenMat = new THREE.MeshStandardMaterial({
    map: screenTexture,
    emissive: new THREE.Color(0x1f1244),
    emissiveMap: screenTexture,
    emissiveIntensity: 0.82,
    roughness: 0.1,
    metalness: 0.08,
  });
  const screenMesh = new THREE.Mesh(screenGeo, screenMat);
  screenMesh.position.z = 0.098;
  phone.add(screenMesh);

  // Dynamic Island speaker pill
  const pillGeo = new THREE.CapsuleGeometry(0.03, 0.22, 6, 12);
  pillGeo.rotateZ(Math.PI / 2);
  const topSpeaker = new THREE.Mesh(
    pillGeo,
    new THREE.MeshStandardMaterial({ color: 0x110c24, roughness: 0.18, metalness: 0.4 }),
  );
  topSpeaker.position.set(0, 1.28, 0.102);
  phone.add(topSpeaker);

  // Luminous cyan side button
  const powerBtn = new THREE.Mesh(
    new THREE.BoxGeometry(0.032, 0.26, 0.042),
    new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.7,
      metalness: 0.75,
      roughness: 0.2,
    }),
  );
  powerBtn.position.set(0.77, 0.34, 0);
  phone.add(powerBtn);

  return phone;
}

/**
 * Colorful Aurora Studio 3D Over-Ear Headphones (Iridescent Pearl + Violet + Cyan + Pink LEDs)
 */
function createAuroraHeadphonesGroup(scale = 1, emblemTexture = null) {
  const hp = new THREE.Group();

  const pearlIridescent = new THREE.MeshPhysicalMaterial({
    color: 0xd8cffc,
    metalness: 0.84,
    roughness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
    iridescence: 1.0,
    iridescenceIOR: 1.42,
  });

  const auroraShell = new THREE.MeshPhysicalMaterial({
    color: 0x4c2889,
    metalness: 0.88,
    roughness: 0.16,
    clearcoat: 0.95,
    clearcoatRoughness: 0.1,
    iridescence: 0.95,
  });

  const satinSilver = new THREE.MeshStandardMaterial({
    color: 0xcbd5f5,
    metalness: 0.9,
    roughness: 0.22,
  });

  const softCushion = new THREE.MeshStandardMaterial({
    color: 0x2a1f47,
    metalness: 0.08,
    roughness: 0.82,
  });

  const cyanLed = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x06b6d4,
    emissiveIntensity: 1.75,
    roughness: 0.14,
    metalness: 0.28,
  });

  const pinkAccent = new THREE.MeshStandardMaterial({
    color: 0xf472b6,
    emissive: 0xec4899,
    emissiveIntensity: 1.15,
    metalness: 0.6,
    roughness: 0.18,
  });

  const emblemMat = emblemTexture
    ? new THREE.MeshStandardMaterial({
        map: emblemTexture,
        emissive: 0x1d1340,
        emissiveMap: emblemTexture,
        emissiveIntensity: 0.68,
        roughness: 0.2,
        metalness: 0.42,
      })
    : auroraShell;

  // 1. Sculpted pearl-iridescent outer headband arch
  const archCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.96, 0.28, 0),
    new THREE.Vector3(-0.84, 0.92, 0),
    new THREE.Vector3(-0.46, 1.24, 0),
    new THREE.Vector3(0, 1.34, 0),
    new THREE.Vector3(0.46, 1.24, 0),
    new THREE.Vector3(0.84, 0.92, 0),
    new THREE.Vector3(0.96, 0.28, 0),
  ]);
  const bandGeo = new THREE.TubeGeometry(archCurve, 56, 0.072, 16, false);
  bandGeo.scale(1, 1, 1.45);
  hp.add(new THREE.Mesh(bandGeo, pearlIridescent));

  // 2. Soft pink/violet luminous crown strip
  const crownCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.62, 1.13, 0),
    new THREE.Vector3(0, 1.36, 0),
    new THREE.Vector3(0.62, 1.13, 0),
  ]);
  const crownRim = new THREE.Mesh(
    new THREE.TubeGeometry(crownCurve, 32, 0.018, 10, false),
    pinkAccent,
  );
  crownRim.position.y = 0.055;
  hp.add(crownRim);

  // 3. Soft contoured inner headband cushion
  const padCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.68, 1.0, 0),
    new THREE.Vector3(0, 1.27, 0),
    new THREE.Vector3(0.68, 1.0, 0),
  ]);
  const padGeo = new THREE.TubeGeometry(padCurve, 32, 0.076, 14, false);
  padGeo.scale(1, 1, 1.3);
  hp.add(new THREE.Mesh(padGeo, softCushion));

  // Lathe profile for sculpted luxury acoustic earcups
  const cupProfile = [
    new THREE.Vector2(0.0, 0.22),
    new THREE.Vector2(0.28, 0.22),
    new THREE.Vector2(0.4, 0.18),
    new THREE.Vector2(0.48, 0.08),
    new THREE.Vector2(0.49, -0.06),
    new THREE.Vector2(0.45, -0.14),
    new THREE.Vector2(0.0, -0.14),
  ];
  const cupLatheGeo = new THREE.LatheGeometry(cupProfile, 40);

  // 4-14. Left & Right Articulated Ear Assemblies
  [-1, 1].forEach((side) => {
    const ear = new THREE.Group();
    ear.position.set(side * 0.94, -0.22, 0);
    ear.rotation.z = side * -0.12;

    // Brushed satin silver slider collar
    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.062, 0.068, 0.16, 18),
      satinSilver,
    );
    collar.position.set(side * 0.03, 0.56, 0);
    ear.add(collar);

    // Dual curved gimbal yokes
    const yokeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.03, 0.48, 0),
      new THREE.Vector3(side * 0.16, 0.3, 0.18),
      new THREE.Vector3(side * 0.21, 0.02, 0.38),
    ]);
    ear.add(new THREE.Mesh(new THREE.TubeGeometry(yokeCurve, 20, 0.028, 12, false), satinSilver));

    const yokeCurveBack = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.03, 0.48, 0),
      new THREE.Vector3(side * 0.16, 0.3, -0.18),
      new THREE.Vector3(side * 0.21, 0.02, -0.38),
    ]);
    ear.add(new THREE.Mesh(new THREE.TubeGeometry(yokeCurveBack, 20, 0.028, 12, false), satinSilver));

    // Iridescent violet-blue acoustic cup shell
    const cup = new THREE.Mesh(cupLatheGeo, auroraShell);
    cup.rotation.z = side * -Math.PI / 2;
    cup.scale.set(1.0, 1.0, 1.12);
    cup.position.x = side * 0.06;
    ear.add(cup);

    // Electric Cyan LED Acoustic Halo Ring
    const ledRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.39, 0.022, 16, 48),
      cyanLed,
    );
    ledRing.rotation.y = Math.PI / 2;
    ledRing.scale.set(1.12, 1.0, 1.0);
    ledRing.position.x = side * 0.265;
    ear.add(ledRing);

    // Secondary soft pink luminous bevel accent ring
    const pinkRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.45, 0.014, 12, 48),
      pinkAccent,
    );
    pinkRing.rotation.y = Math.PI / 2;
    pinkRing.scale.set(1.12, 1.0, 1.0);
    pinkRing.position.x = side * 0.2;
    ear.add(pinkRing);

    // Outer metallic faceplate with GLOSSY emblem
    const capGeo = new THREE.CircleGeometry(0.28, 36);
    const cap = new THREE.Mesh(capGeo, emblemMat);
    cap.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
    cap.position.x = side * 0.286;
    ear.add(cap);

    // Plush deep indigo-plum ear cushion
    const cushion = new THREE.Mesh(
      new THREE.TorusGeometry(0.37, 0.135, 22, 44),
      softCushion,
    );
    cushion.rotation.y = Math.PI / 2;
    cushion.scale.set(1.12, 1.0, 1.0);
    cushion.position.x = side * -0.1;
    ear.add(cushion);

    hp.add(ear);
  });

  hp.scale.setScalar(scale);
  return hp;
}

/**
 * Floating Beveled 3D Music Note
 */
function createMusicNoteMesh(colorHex = 0x7c3aed) {
  const shape = new THREE.Shape();
  shape.absellipse(0, 0, 0.1, 0.075, 0, Math.PI * 2, false, 0.3);
  const noteGroup = new THREE.Group();

  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.55,
    metalness: 0.62,
    roughness: 0.2,
  });

  const headGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.04,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.014,
    bevelSegments: 2,
  });
  headGeo.center();
  noteGroup.add(new THREE.Mesh(headGeo, mat));

  const stem = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.32, 0.038), mat);
  stem.position.set(0.075, 0.15, 0);
  noteGroup.add(stem);

  const flag = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.038), mat);
  flag.position.set(0.13, 0.28, 0);
  flag.rotation.z = -0.35;
  noteGroup.add(flag);

  return noteGroup;
}

function setupLightingAndEnvironment(scene, renderer, isSoftwareGl) {
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  pmremGenerator.dispose();

  const hemi = new THREE.HemisphereLight(0xf5f0ff, 0x38bdf8, 1.25);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.15);
  keyLight.position.set(4, 5.5, 6);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
  }
  scene.add(keyLight);

  const cyanRim = new THREE.PointLight(0x22d3ee, 11.0, 18, 1.4);
  cyanRim.position.set(-3.4, 1.6, 2.8);
  scene.add(cyanRim);

  const violetRim = new THREE.PointLight(0x8b5cf6, 10.5, 18, 1.4);
  violetRim.position.set(3.4, 0.6, 2.4);
  scene.add(violetRim);

  const pinkRim = new THREE.PointLight(0xf472b6, 8.5, 18, 1.4);
  pinkRim.position.set(0.2, -2.2, 2.2);
  scene.add(pinkRim);
}

function createLoopController(renderer, scene, camera, isSoftwareGl, onFrame) {
  let frameId = 0;
  let active = true;
  let inView = true;
  const startMs = performance.now();
  let lastMs = startMs;

  function afterDraw(cb) {
    const gl = renderer.getContext();
    if (!gl || typeof gl.fenceSync !== 'function') {
      frameId = window.setTimeout(cb, 110);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (!active) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 8);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 110);
      }
    };
    frameId = window.setTimeout(poll, 8);
  }

  function tick() {
    if (!active || !inView) return;
    const now = performance.now();
    const dt = Math.min((now - lastMs) / 1000, 0.05);
    lastMs = now;
    const elapsed = (now - startMs) / 1000;
    onFrame(dt, elapsed);
    renderer.render(scene, camera);
    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = window.requestAnimationFrame(tick);
    }
  }

  onFrame(0.016, 0);
  renderer.render(scene, camera);

  return {
    setInView(visible) {
      if (visible && !inView) {
        inView = true;
        lastMs = performance.now();
        tick();
      } else if (!visible) {
        inView = false;
        window.cancelAnimationFrame(frameId);
        window.clearTimeout(frameId);
      }
    },
    start() {
      if (inView) {
        if (isSoftwareGl) {
          afterDraw(tick);
        } else {
          frameId = window.requestAnimationFrame(tick);
        }
      }
    },
    destroy() {
      active = false;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      renderer.dispose();
    },
  };
}

export function initHero3DScene(mountEl) {
  if (!mountEl) return () => {};
  const isSoftwareGl = detectSoftwareGl();

  let renderer;
  try {
    renderer = createStudioRenderer(mountEl, isSoftwareGl);
  } catch {
    return () => {};
  }

  mountEl.classList.add('has-webgl');
  mountEl.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50);

  setupLightingAndEnvironment(scene, renderer, isSoftwareGl);

  const rootGroup = new THREE.Group();
  scene.add(rootGroup);

  const maxAniso = isSoftwareGl ? 1 : Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
  const screenTex = createSmartphoneScreenTexture(maxAniso);
  const emblemTex = createEarcupEmblemTexture(maxAniso);

  // Smartphone positioned cleanly on front-left of the glowing Aurora pedestal
  const phone = createSmartphoneGroup(screenTex);
  phone.position.set(-0.42, 0.1, 0.35);
  phone.rotation.set(0.05, 0.2, -0.06);
  rootGroup.add(phone);

  // Colorful Aurora Studio Headphones cradled cleanly on the right
  const headphones = createAuroraHeadphonesGroup(0.86, emblemTex);
  headphones.position.set(0.95, 0.15, -0.25);
  headphones.rotation.set(0.14, -0.52, -0.08);
  rootGroup.add(headphones);

  // Glowing Aurora Pedestal Rings
  const pedestalCyan = new THREE.Mesh(
    new THREE.TorusGeometry(1.75, 0.032, 14, 72),
    new THREE.MeshBasicMaterial({ color: 0x06b6d4, transparent: true, opacity: 0.78 }),
  );
  pedestalCyan.rotation.set(Math.PI / 2 - 0.14, 0, 0);
  pedestalCyan.position.set(0.15, -1.35, 0);
  rootGroup.add(pedestalCyan);

  const pedestalViolet = new THREE.Mesh(
    new THREE.TorusGeometry(2.05, 0.022, 14, 72),
    new THREE.MeshBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.65 }),
  );
  pedestalViolet.rotation.set(Math.PI / 2 - 0.14, 0, 0);
  pedestalViolet.position.set(0.15, -1.44, 0);
  rootGroup.add(pedestalViolet);

  const orbitRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.1, 0.016, 12, 72),
    new THREE.MeshBasicMaterial({ color: 0xf472b6, transparent: true, opacity: 0.5 }),
  );
  orbitRing.rotation.set(1.18, 0.42, 0);
  rootGroup.add(orbitRing);

  // Floating 3D Aurora Music Notes
  const notes = [
    { mesh: createMusicNoteMesh(0x7c3aed), base: [-1.72, 1.05, 0.45], phase: 0 },
    { mesh: createMusicNoteMesh(0x06b6d4), base: [1.78, 1.15, 0.25], phase: 1.8 },
    { mesh: createMusicNoteMesh(0xec4899), base: [-1.55, -0.65, 0.6], phase: 3.1 },
  ];
  notes.forEach(({ mesh, base }) => {
    mesh.position.set(base[0], base[1], base[2]);
    rootGroup.add(mesh);
  });

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  const handleResize = () => {
    const w = mountEl.clientWidth || 340;
    const h = mountEl.clientHeight || 320;
    const aspect = w / h;
    camera.aspect = aspect;
    camera.position.set(0.1, 0.0, aspect < 1.05 ? 7.8 / Math.max(aspect, 0.72) : 7.4);
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };
  handleResize();
  window.addEventListener('resize', handleResize);
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
  ro?.observe(mountEl);

  const handlePointer = (e) => {
    const rect = mountEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    _targetPointer.x = THREE.MathUtils.clamp((e.clientX - cx) / (window.innerWidth * 0.5), -1, 1);
    _targetPointer.y = THREE.MathUtils.clamp((e.clientY - cy) / (window.innerHeight * 0.5), -1, 1);
  };
  window.addEventListener('pointermove', handlePointer, { passive: true });

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const loop = createLoopController(renderer, scene, camera, isSoftwareGl, (dt, elapsed) => {
    const t = reducedMotion ? 0 : elapsed;
    phone.position.y = 0.1 + Math.sin(t * 1.3) * 0.09;
    phone.rotation.y = THREE.MathUtils.damp(
      phone.rotation.y,
      0.2 + _targetPointer.x * 0.22 + Math.sin(t * 0.65) * 0.06,
      4.5,
      dt,
    );
    phone.rotation.x = THREE.MathUtils.damp(
      phone.rotation.x,
      0.05 + _targetPointer.y * 0.12,
      4.5,
      dt,
    );

    headphones.position.y = 0.15 + Math.sin(t * 1.1 + 1.0) * 0.1;
    headphones.rotation.y = -0.52 + Math.cos(t * 0.55) * 0.14;

    orbitRing.rotation.z = t * 0.32;
    pedestalCyan.rotation.z = t * 0.25;
    pedestalViolet.rotation.z = -t * 0.2;

    notes.forEach(({ mesh, base, phase }) => {
      mesh.position.y = base[1] + Math.sin(t * 1.45 + phase) * 0.14;
      mesh.rotation.y = t * 0.85 + phase;
    });
  });

  const io = new IntersectionObserver(
    (entries) => {
      loop.setInView(entries[0]?.isIntersecting ?? true);
    },
    { threshold: 0.05 },
  );
  io.observe(mountEl);

  loop.start();

  return () => {
    io.disconnect();
    ro?.disconnect();
    window.removeEventListener('resize', handleResize);
    window.removeEventListener('pointermove', handlePointer);
    loop.destroy();
  };
}

export function initDownload3DScene(mountEl) {
  if (!mountEl) return () => {};
  const isSoftwareGl = detectSoftwareGl();

  let renderer;
  try {
    renderer = createStudioRenderer(mountEl, isSoftwareGl);
  } catch {
    return () => {};
  }

  mountEl.classList.add('has-webgl');
  mountEl.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);

  setupLightingAndEnvironment(scene, renderer, isSoftwareGl);

  const stage = new THREE.Group();
  scene.add(stage);

  const maxAniso = isSoftwareGl ? 1 : Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
  const emblemTex = createEarcupEmblemTexture(maxAniso);
  const heroHeadphones = createAuroraHeadphonesGroup(1.06, emblemTex);
  heroHeadphones.position.set(0, 0.14, 0);
  heroHeadphones.rotation.set(0.14, -0.38, 0.05);
  stage.add(heroHeadphones);

  // Dual glowing Aurora orbital rings
  const ringCyan = new THREE.Mesh(
    new THREE.TorusGeometry(1.75, 0.022, 14, 72),
    new THREE.MeshBasicMaterial({ color: 0x06b6d4, transparent: true, opacity: 0.78 }),
  );
  ringCyan.rotation.set(1.26, 0.24, 0);
  ringCyan.position.y = -0.18;
  stage.add(ringCyan);

  const ringPink = new THREE.Mesh(
    new THREE.TorusGeometry(2.02, 0.017, 14, 72),
    new THREE.MeshBasicMaterial({ color: 0xf472b6, transparent: true, opacity: 0.62 }),
  );
  ringPink.rotation.set(-1.12, -0.32, 0.18);
  ringPink.position.y = -0.18;
  stage.add(ringPink);

  const noteLeft = createMusicNoteMesh(0x7c3aed);
  noteLeft.position.set(-1.55, 0.92, 0.3);
  stage.add(noteLeft);

  const noteRight = createMusicNoteMesh(0x0284c7);
  noteRight.position.set(1.52, -0.42, 0.4);
  stage.add(noteRight);

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  const handleResize = () => {
    const w = mountEl.clientWidth || 340;
    const h = mountEl.clientHeight || 300;
    const aspect = w / h;
    camera.aspect = aspect;
    camera.position.set(0, 0.05, aspect < 1.05 ? 6.9 / Math.max(aspect, 0.76) : 6.1);
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };
  handleResize();
  window.addEventListener('resize', handleResize);
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
  ro?.observe(mountEl);

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const loop = createLoopController(renderer, scene, camera, isSoftwareGl, (_dt, elapsed) => {
    const t = reducedMotion ? 0 : elapsed;
    heroHeadphones.position.y = 0.14 + Math.sin(t * 1.15) * 0.08;
    heroHeadphones.rotation.y = -0.38 + Math.sin(t * 0.55) * 0.28;
    ringCyan.rotation.z = t * 0.3;
    ringPink.rotation.z = -t * 0.22;
    noteLeft.position.y = 0.92 + Math.sin(t * 1.4) * 0.12;
    noteLeft.rotation.y = t * 0.8;
    noteRight.position.y = -0.42 + Math.sin(t * 1.4 + 1.5) * 0.12;
    noteRight.rotation.y = -t * 0.7;
  });

  const io = new IntersectionObserver(
    (entries) => {
      loop.setInView(entries[0]?.isIntersecting ?? true);
    },
    { threshold: 0.05 },
  );
  io.observe(mountEl);

  loop.start();

  return () => {
    io.disconnect();
    ro?.disconnect();
    window.removeEventListener('resize', handleResize);
    loop.destroy();
  };
}
