const modes = [
  ['Anatomical surface', 'The contours of the cortex, cerebellum and brainstem.'],
  ['Vascular network', 'Cerebral arteries, veins and venous sinuses.'],
  ['X-ray', 'Vessels in context with the surrounding anatomy.'],
  ['Vascular pulse', 'An illustrative light sweep through the vascular network.'],
];

const status = document.querySelector('#status');
const heading = document.querySelector('#heading');
const description = document.querySelector('#desc');
const controls = document.querySelector('#controls');
const fallback = document.querySelector('#fallback');
let mode = 0;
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

  const canvas = document.querySelector('#view');
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.localClippingEnabled = true;

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(29, 1, .01, 100);
  camera.position.set(6.6, 1, 3.8);
  const orbit = new OrbitControls(camera, canvas);
  orbit.enableZoom = false;
  orbit.enablePan = false;

  scene.add(new T.HemisphereLight(0xc3baff, 0x170933, 1.15));
  for (const [color, intensity, position] of [
    [0x9ec9ff, 2.4, [0, 6, 5]],
    [0x746dff, 2.0, [-4, 3, -5]],
  ]) {
    const light = new T.DirectionalLight(color, intensity);
    light.position.set(...position);
    scene.add(light);
  }

  const root = new T.Group();
  scene.add(root);
  const draco = new DRACOLoader().setDecoderPath(
    'https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/libs/draco/gltf/',
  );
  const loader = new GLTFLoader().setDRACOLoader(draco);
  const clipPlane = new T.Plane(new T.Vector3(0, 1, 0), .85);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const sweep = { value: -1 };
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
    blending: T.AdditiveBlending,
    uniforms: { strength: { value: 1 } },
    vertexShader: `
      varying vec3 normalView;
      varying vec3 directionView;
      void main() {
        vec4 point = modelViewMatrix * vec4(position, 1.0);
        normalView = normalMatrix * normal;
        directionView = -point.xyz;
        gl_Position = projectionMatrix * point;
      }
    `,
    fragmentShader: `
      varying vec3 normalView;
      varying vec3 directionView;
      uniform float strength;
      void main() {
        vec3 normal = normalize(normalView);
        float edge = 1.0 - clamp(dot(normal, normalize(directionView)), 0.0, 1.0);
        float light = max(dot(normal, normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
        float rim = pow(edge, 2.5);
        float sheen = pow(max(dot(normal, normalize(vec3(-0.65, 0.7, 0.4))), 0.0), 5.0);
        float opacity = strength * (0.076 + 0.08 * light + 0.57 * rim + 0.08 * sheen);
        vec3 color = mix(vec3(0.16, 0.3, 0.74), vec3(0.48, 0.75, 1.0), max(rim, sheen));
        gl_FragColor = vec4(color, opacity);
      }
    `,
  });

  function vesselMaterial(color, emission, highlight, coreStrength) {
    const material = new T.MeshStandardMaterial({
      color, emissive: emission, emissiveIntensity: .12,
      roughness: .36, metalness: .19, clippingPlanes: [clipPlane],
    });
    material.customProgramCacheKey = () => String(highlight);
    material.onBeforeCompile = shader => {
      shader.uniforms.sweep = sweep;
      shader.uniforms.pulseColor = { value: new T.Color(highlight) };
      shader.uniforms.coreStrength = { value: coreStrength };
      shader.vertexShader = 'varying float vesselHeight;\n' + shader.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nvesselHeight = (modelMatrix * vec4(transformed, 1.0)).y;',
      );
      shader.fragmentShader = `
        uniform float sweep;
        uniform vec3 pulseColor;
        uniform float coreStrength;
        varying float vesselHeight;
      ` + shader.fragmentShader.replace('#include <emissivemap_fragment>', `
        #include <emissivemap_fragment>
        float face = clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
        float core = pow(face, 5.0);
        float band = abs(vesselHeight - sweep);
        float pulse = exp(-band * band * 25.0);
        totalEmissiveRadiance += pulseColor * (core * coreStrength + pulse * (0.32 + core * 0.65));
      `);
    };
    return material;
  }

  const artery = vesselMaterial(0x9951c1, 0x692d9f, 0xffb6f2, .37);
  const vein = vesselMaterial(0x4f5596, 0x382e71, 0xaba5ff, .12);

  function draw(time) {
    frame = 0;
    sweep.value = mode === 3 && !reducedMotion.matches
      ? -1.32 + ((time - pulseStart) % 3100) / 3100 * 3.05
      : -4;
    renderer.render(scene, camera);
    if (anatomy && mode === 3 && !reducedMotion.matches) invalidate();
  }

  function invalidate() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  updateView = () => {
    if (anatomy) {
      for (const { mesh, depth } of anatomy.tissue) {
        mesh.visible = mode !== 1;
        mesh.material = ghost;
        depth.visible = mode !== 1;
      }
      for (const mesh of anatomy.vessels) mesh.visible = mode !== 0;
    }
    ghost.uniforms.strength.value = [1.7, 0, 1.25, 1.05][mode];
    artery.emissiveIntensity = vein.emissiveIntensity = mode >= 2 ? .69 : .48;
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
          mesh.material = layer === 'arteries' ? artery : vein;
          layers.vessels.push(mesh);
        } else {
          mesh.visible = false;
        }
      });
      if (box.isEmpty() || !layers.vessels.length) throw new Error('No recognised anatomy layers');
      const center = box.getCenter(new T.Vector3());
      const radius = box.getBoundingSphere(new T.Sphere()).radius;
      for (const layer of layers.tissue) {
        const { mesh } = layer;
        const depth = new T.Mesh(mesh.geometry, tissueDepth);
        depth.renderOrder = 1;
        mesh.renderOrder = 2;
        mesh.add(depth);
        layer.depth = depth;
      }
      model.position.sub(center);
      root.clear();
      root.add(model);
      root.scale.setScalar(1.85 / (radius || 1));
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
    camera.aspect = width / height;
    const horizontalLimit = T.MathUtils.radToDeg(2 * Math.atan(.214 / camera.aspect));
    camera.fov = Math.max(29, horizontalLimit);
    camera.updateProjectionMatrix();
    invalidate();
  }).observe(canvas);

  orbit.addEventListener('change', invalidate);
  reducedMotion.addEventListener('change', updateView);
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
