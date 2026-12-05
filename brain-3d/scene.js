import { smoothTissue } from './smooth-tissue.js';

const modes = [
  ['Anatomical surface', 'The contours of the cortex, cerebellum and brainstem.'],
  ['Vascular network', 'Cerebral arteries, veins and venous sinuses.'],
  ['X-ray', 'Vessels in context with the surrounding anatomy.'],
  ['Vascular pulse', 'An illustrative light sweep through the vascular network.'],
];

// Each view shares the same palette and geometry, with its own optical balance.
const looks = [
  { tissue: [0.33, 0.92, 0.13], artery: 0, vein: 0 },
  { tissue: [0, 0, 0], artery: .83, vein: .38 },
  { tissue: [0.19, 1.15, 0.84], artery: .13, vein: .11 },
  { tissue: [0.16, 0.98, 0.93], artery: .14, vein: .10 },
];

const status = document.querySelector('#status');
const heading = document.querySelector('#heading');
const description = document.querySelector('#desc');
const controls = document.querySelector('#controls');
const fallback = document.querySelector('#fallback');
let mode = 2;
let updateView;

modes.forEach(([label, detail], index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.setAttribute('aria-pressed', String(index === mode));
  button.addEventListener('click', () => {
    mode = index;
    heading.textContent = label;
    description.textContent = detail;
    for (const [position, control] of [...controls.children].entries()) {
      control.setAttribute('aria-pressed', String(position === index));
    }
    updateView?.();
  });
  controls.append(button);
});

try {
  const T = await import('three');
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
  const { DRACOLoader } = await import('three/addons/loaders/DRACOLoader.js');
  const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');

  const { UnrealBloomPass } = await import('three/addons/postprocessing/UnrealBloomPass.js');
  const { FullScreenQuad } = await import('three/addons/postprocessing/Pass.js');

  const canvas = document.querySelector('#view');
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.localClippingEnabled = true;

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(29, 1, .01, 100);
  camera.position.set(-7.35, 0.55, 2.1);
  const base = new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType, samples: Math.min(4, renderer.capabilities.maxSamples),
  });
  const emission = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType });
  const bloom = new UnrealBloomPass(new T.Vector2(1, 1), .92, .45, .085);
  // The combined blur texture in Three.js r169 contains only the halo.
  const blurTexture = bloom.renderTargetsHorizontal[0].texture;
  const composite = new FullScreenQuad(new T.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: {
      baseImage: { value: base.texture },
      glowImage: { value: blurTexture },
      glowMix: { value: 0 },
    },
    vertexShader: `
      varying vec2 uvScreen;
      void main() {
        uvScreen = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 uvScreen;
      uniform sampler2D baseImage;
      uniform sampler2D glowImage;
      uniform float glowMix;
      void main() {
        vec4 image = texture2D(baseImage, uvScreen);
        vec2 inset = min(uvScreen, 1.0 - uvScreen);
        // Keep the low-energy outer halo seamless against the page background.
        float edgeFade = smoothstep(0.0, 0.1, min(inset.x, inset.y));
        vec3 glow = texture2D(glowImage, uvScreen).rgb * glowMix * edgeFade;
        float coverage = clamp(max(glow.r, max(glow.g, glow.b)) * 1.8, 0.0, 1.0);
        float alpha = image.a + coverage * (1.0 - image.a);
        gl_FragColor = vec4((image.rgb + glow) / max(alpha, 0.001), alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor.rgb *= alpha;
      }
    `,
  }));

  const orbit = new OrbitControls(camera, canvas);
  orbit.enableZoom = false;
  orbit.enablePan = false;

  scene.add(camera);
  const keyDirection = new T.Vector3(-0.53, 0.8, 0.29).normalize();
  scene.add(new T.HemisphereLight(0xc3baff, 0x170933, 1.15));
  for (const [color, intensity, position] of [
    [0x9ec9ff, 2.25, keyDirection],
    [0x8077dc, 1.15, new T.Vector3(0.65, 0.22, -0.65)],
  ]) {
    const light = new T.DirectionalLight(color, intensity);
    light.position.copy(position);
    light.target = camera;
    camera.add(light);
  }

  const root = new T.Group();
  scene.add(root);
  const draco = new DRACOLoader().setDecoderPath(
    'https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/libs/draco/gltf/',
  );
  const loader = new GLTFLoader().setDRACOLoader(draco);
  const clipPlane = new T.Plane(new T.Vector3(0, 1, 0), .85);
  const vesselBase = { value: -.85 };
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const rotation = document.querySelector('#rotation');
  let rotate = !reducedMotion.matches;
  let previousFrame = 0;
  orbit.autoRotateSpeed = .36;

  function setRotation(enabled) {
    rotate = enabled;
    rotation.setAttribute('aria-pressed', String(enabled));
    invalidate();
  }

  rotation.addEventListener('click', () => setRotation(!rotate));
  orbit.addEventListener('start', () => setRotation(false));
  rotation.setAttribute('aria-pressed', String(rotate));

  const sweep = { value: -4 };
  const pulseGain = { value: 0 };
  const emissionOnly = { value: false };
  const vesselFocus = { value: 0 };
  let anatomy;
  let frame = 0;
  let pulseStart = 0;
  let request = 0;

  // After the vessels draw, keep only the foremost tissue for the ghost overlay.
  const tissueDepth = new T.MeshBasicMaterial({
    transparent: true, colorWrite: false, depthWrite: true,
  });
  const ghost = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    premultipliedAlpha: true,
    uniforms: { tissueLook: { value: new T.Vector3() }, keyDirection: { value: keyDirection }, emissionOnly },
    vertexShader: `
      varying vec3 normalView;
      varying vec3 directionView;
      varying vec3 tissuePoint;
      void main() {
        vec4 point = modelViewMatrix * vec4(position, 1.0);
        normalView = normalMatrix * normal;
        directionView = -point.xyz;
        tissuePoint = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * point;
      }
    `,
    fragmentShader: `
      varying vec3 normalView;
      varying vec3 directionView;
      varying vec3 tissuePoint;
      uniform vec3 tissueLook;
      uniform vec3 keyDirection;
      uniform bool emissionOnly;

      float grain(vec3 point) {
        vec3 cell = floor(point);
        vec3 blend = smoothstep(0.0, 1.0, fract(point));
        vec4 rowA = vec4(0.0, 1.0, 57.0, 58.0);
        vec4 rowB = rowA + 113.0;
        float seed = dot(cell, vec3(1.0, 57.0, 113.0));
        vec4 noise = mix(fract(sin(seed + rowA) * 43758.5453),
                         fract(sin(seed + rowB) * 43758.5453), blend.z);
        return mix(mix(noise.x, noise.y, blend.x), mix(noise.z, noise.w, blend.x), blend.y);
      }

      void main() {
        vec3 normal = normalize(normalView);
        float facing = clamp(dot(normal, normalize(directionView)), 0.0, 1.0);
        float rim = pow(1.0 - facing, 2.15);
        float key = max(dot(normal, keyDirection), 0.0);
        float transmission = exp(-tissueLook.z * (0.25 + 2.2 * facing));
        float detail = grain(tissuePoint * 27.0 + grain(tissuePoint * 8.0) * 2.0);
        float textureLight = 0.025 * smoothstep(0.48, 0.59, detail) * (0.35 + 0.65 * key);
        float body = tissueLook.x * (0.24 + 0.76 * key) * transmission;
        float edgeLight = tissueLook.y * rim * (0.25 + 0.75 * key) + tissueLook.y * 0.1 * pow(key, 5.0);
        float opacity = clamp(body + edgeLight + textureLight, 0.0, 0.94);
        vec3 color = mix(vec3(0.009, 0.024, 0.22), vec3(0.18, 0.58, 1.35), max(rim, key * 0.72));
        if (emissionOnly) {
          float silhouette = pow(1.0 - facing, 3.0) * (0.25 + 0.75 * key);
          gl_FragColor = vec4(vec3(0.08, 0.30, 0.95) * silhouette * 0.72, silhouette);
        } else {
          // A shallow blue coating absorbs a little of the light behind it.
          float coverage = clamp(0.055 + body * 0.72 + edgeLight * 0.42, 0.0, 0.48);
          gl_FragColor = vec4(color * opacity * 0.72, coverage);
        }
      }
    `,
  });

  const fadeLength = .34;

  function vesselMaterial(color, emission, highlight, coreStrength, terminal = false) {
    const material = new T.MeshStandardMaterial({
      color, emissive: emission, emissiveIntensity: .12,
      roughness: .45, metalness: .08, clippingPlanes: [clipPlane], transparent: terminal, depthWrite: !terminal,
    });
    material.customProgramCacheKey = () => `${highlight}-${terminal}`;
    material.onBeforeCompile = shader => {
      shader.uniforms.sweep = sweep;
      shader.uniforms.vesselBase = vesselBase;
      shader.uniforms.fadeLength = { value: fadeLength };
      shader.uniforms.pulseGain = pulseGain;
      shader.uniforms.emissionOnly = emissionOnly;
      shader.uniforms.vesselFocus = vesselFocus;
      shader.uniforms.pulseColor = { value: new T.Color(highlight) };
      shader.uniforms.coreStrength = { value: coreStrength };
      shader.vertexShader = 'varying float vesselPosition;\nvarying vec3 vesselPoint;\n' + shader.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nvesselPoint = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvesselPosition = dot(vesselPoint, vec3(0.16, 0.96, -0.22));',
      );
      shader.fragmentShader = `
        uniform float sweep;
        uniform float vesselBase;
        uniform float fadeLength;
        uniform float pulseGain;
        uniform bool emissionOnly;
        uniform float vesselFocus;
        uniform vec3 pulseColor;
        uniform float coreStrength;
        varying float vesselPosition;
        varying vec3 vesselPoint;
      ` + shader.fragmentShader.replace('#include <alphahash_fragment>', `
        float transition = vesselBase + fadeLength;
        ${terminal
          ? 'if (vesselPoint.y >= transition) discard; diffuseColor.a *= smoothstep(vesselBase, transition, vesselPoint.y);'
          : 'if (vesselPoint.y < transition) discard;'}
        #include <alphahash_fragment>
      `).replace('#include <emissivemap_fragment>', `
        #include <emissivemap_fragment>
        float face = clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
        float core = pow(face, mix(5.0, 7.5, vesselFocus));
        float band = abs(vesselPosition - sweep);
        float pulse = pulseGain * (0.78 * exp(-band * band * 38.0) + 0.22 * exp(-band * band * 7.0));
        vec3 fromCenter = (vesselPoint - vec3(0.0, -0.13, 0.15)) * vec3(1.05, 2.75, 0.82);
        float focus = exp(-dot(fromCenter, fromCenter));
        float hotCore = mix(1.0, 0.11 + 2.6 * focus, vesselFocus);
        totalEmissiveRadiance += pulseColor * (core * coreStrength * hotCore + pulse * (0.32 + core * 0.65));
      `).replace('#include <opaque_fragment>', `
        if (emissionOnly) {
          outgoingLight = totalEmissiveRadiance;
        } else {
          vec3 coolEdge = vec3(0.045, 0.105, 0.27) * pow(1.0 - face, 2.2);
          outgoingLight = mix(outgoingLight, totalEmissiveRadiance, vesselFocus * 0.58);
          outgoingLight += coolEdge * mix(0.36, 0.21, vesselFocus);
        }
        #include <opaque_fragment>
      `);
    };
    return material;
  }

  const arterialFinish = [0x542a8e, 0x4519a5, 0xff8fc8, .47];
  const venousFinish = [0x4f5596, 0x382e71, 0xaba5ff, .12];
  const artery = vesselMaterial(...arterialFinish);
  const vein = vesselMaterial(...venousFinish);
  const arteryEnd = vesselMaterial(...arterialFinish, true);
  const veinEnd = vesselMaterial(...venousFinish, true);

  function draw(time) {
    frame = 0;
    const delta = previousFrame ? Math.min((time - previousFrame) / 1000, .1) : 0;
    previousFrame = time;
    orbit.autoRotate = Boolean(anatomy) && rotate;
    if (orbit.autoRotate) orbit.update(delta);
    const animated = mode === 3 && !reducedMotion.matches;
    const phase = animated ? ((time - pulseStart) % 3900) / 3900 : 0;
    sweep.value = -1.12 + phase * 2.62;
    pulseGain.value = animated
      ? T.MathUtils.smoothstep(phase, 0, .14) * (1 - T.MathUtils.smoothstep(phase, .76, 1))
      : 0;
    const bloomVisible = Boolean(anatomy);
    if (bloomVisible) {
      // Bloom receives vessel emission and the illuminated tissue rims.
      const cameraLayers = camera.layers.mask;
      camera.layers.set(1);
      emissionOnly.value = true;
      ghost.blending = T.AdditiveBlending;
      renderer.setRenderTarget(emission);
      renderer.render(scene, camera);
      bloom.render(renderer, null, emission, 0, false);
      camera.layers.mask = cameraLayers;
      emissionOnly.value = false;
      ghost.blending = T.NormalBlending;
    }
    renderer.setRenderTarget(base);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    composite.material.uniforms.glowMix.value = bloomVisible ? [0.72, 1, 1, 0.8][mode] : 0;
    composite.render(renderer);
    if (anatomy && (animated || rotate)) invalidate();
  }

  function invalidate() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  updateView = () => {
    if (anatomy) {
      for (const { mesh, depth } of anatomy.tissue) {
        mesh.visible = mode !== 1;
        depth.visible = mode !== 1;
      }
      for (const mesh of anatomy.vessels) mesh.visible = mode !== 0;
    }
    const look = looks[mode];
    ghost.uniforms.tissueLook.value.fromArray(look.tissue);
    vesselFocus.value = mode >= 2 ? 1 : 0;
    artery.emissiveIntensity = look.artery;
    vein.emissiveIntensity = look.vein;
    arteryEnd.emissiveIntensity = look.artery;
    veinEnd.emissiveIntensity = look.vein;
    pulseStart = performance.now();
    invalidate();
  };

  function category(object) {
    for (let node = object; node; node = node.parent) {
      if (node.userData.bx_cat) return node.userData.bx_cat;
    }
    return '';
  }

  async function load(url) {
    const attempt = ++request;
    status.textContent = 'Loading anatomy…';
    fallback.hidden = true;
    try {
      const { scene: model } = await loader.loadAsync(url);
      if (attempt !== request) return;
      const layers = { tissue: [], vessels: [] };
      const box = new T.Box3();
      model.updateMatrixWorld(true);
      model.traverse(mesh => {
        if (!mesh.isMesh) return;
        const layer = category(mesh);
        if (['cortex', 'cerebellum', 'brainstem'].includes(layer)) {
          box.expandByObject(mesh);
          layers.tissue.push({ mesh });
        } else if (layer === 'arteries' || layer === 'veins_sinuses') {
          mesh.layers.enable(1);
          mesh.material = layer === 'arteries' ? artery : vein;
          layers.vessels.push(mesh);
        } else {
          mesh.visible = false;
        }
      });
      if (box.isEmpty() || !layers.vessels.length) throw new Error('No recognised anatomy layers');
      const center = box.getCenter(new T.Vector3());
      const radius = box.getBoundingSphere(new T.Sphere()).radius;
      const scale = 1.85 / (radius || 1);
      // The atlas has neck arteries below the brain. Align their visible extent to the stem.
      vesselBase.value = (box.min.y - center.y) * scale - .035;
      clipPlane.constant = -vesselBase.value;
      const bounds = new T.Box3();
      for (const mesh of layers.vessels) {
        if (mesh.isSkinnedMesh) continue;
        bounds.setFromObject(mesh);
        const low = (bounds.min.y - center.y) * scale;
        if (low >= vesselBase.value + fadeLength) continue;
        const end = new T.Mesh(mesh.geometry, mesh.material === artery ? arteryEnd : veinEnd);
        end.layers.enable(1);
        mesh.add(end);
      }
      const smoothed = new Map();
      for (const layer of layers.tissue) {
        const { mesh } = layer;
        if (!mesh.isSkinnedMesh) {
          const source = mesh.geometry;
          if (!smoothed.has(source)) smoothed.set(source, smoothTissue(source));
          mesh.geometry = smoothed.get(source);
        }
        const depth = new T.Mesh(mesh.geometry, tissueDepth);
        depth.renderOrder = 1;
        mesh.layers.enable(1);
        depth.layers.enable(1);
        mesh.material = ghost;
        mesh.renderOrder = 2;
        mesh.add(depth);
        layer.depth = depth;
      }
      model.position.sub(center);
      root.clear();
      root.add(model);
      root.scale.setScalar(scale);
      root.rotation.y = Math.PI;
      anatomy = layers;
      updateView();
      status.textContent = '';
    } catch (error) {
      if (attempt !== request) return;
      fallback.hidden = false;
      status.textContent = 'Model load failed. Open a local brain model to try again.';
      console.error(error);
    }
  }

  new ResizeObserver(() => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    const pixelRatio = renderer.getPixelRatio();
    base.setSize(Math.round(width * pixelRatio), Math.round(height * pixelRatio));
    const glowWidth = Math.max(2, Math.round(width * pixelRatio * .66));
    const glowHeight = Math.max(2, Math.round(height * pixelRatio * .66));
    emission.setSize(glowWidth, glowHeight);
    bloom.setSize(glowWidth, glowHeight);
    camera.aspect = width / height;
    const horizontalLimit = T.MathUtils.radToDeg(2 * Math.atan(.187 / camera.aspect));
    camera.fov = Math.max(23.5, horizontalLimit);
    camera.updateProjectionMatrix();
    invalidate();
  }).observe(canvas);

  orbit.addEventListener('change', invalidate);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) setRotation(false);
    updateView();
  });
  document.querySelector('#file').addEventListener('change', async event => {
    if (!event.target.files[0]) return;
    const url = URL.createObjectURL(event.target.files[0]);
    try {
      await load(url);
    } finally {
      URL.revokeObjectURL(url);
    }
  });
  await load('https://raw.githubusercontent.com/itayinbarr/brainproject/2929e94f521a8ddceab26bc100a98dc06b0da060/brain-atlas/models/brain.glb');
} catch (error) {
  status.textContent = '3D engine failed to start.';
  console.error(error);
}
