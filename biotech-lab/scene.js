const modes = [
  ['Luminous tissue', 'Soft blue contours and dark biological depth.'],
  ['Vascular architecture', 'Isolated luminous vascular geometry.'],
  ['Deep reveal', 'Luminous vessels within a translucent blue silhouette.'],
  ['Living anatomy', 'An illustrative light sweep through the vascular network.'],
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

  const { EffectComposer } = await import('three/addons/postprocessing/EffectComposer.js');
  const { RenderPass } = await import('three/addons/postprocessing/RenderPass.js');
  const { UnrealBloomPass } = await import('three/addons/postprocessing/UnrealBloomPass.js');
  const { ShaderPass } = await import('three/addons/postprocessing/ShaderPass.js');
  const { OutputPass } = await import('three/addons/postprocessing/OutputPass.js');
  const canvas = document.querySelector('#view');
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.localClippingEnabled = true;

  const scene = new T.Scene(); scene.background = new T.Color(0x080e19);
  const camera = new T.PerspectiveCamera(29, 1, .01, 100);
  camera.position.set(7.5, 0.9, 2.8);
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene,camera));
  const bloom = new UnrealBloomPass(new T.Vector2(1,1), .95, .65, .28);
  const bloomComposer = new EffectComposer(renderer);
  bloomComposer.renderToScreen = false;
  bloomComposer.addPass(new RenderPass(scene,camera));
  bloomComposer.addPass(bloom);
  const composite = new ShaderPass({
    uniforms:{tDiffuse:{value:null},bloomTexture:{value:bloomComposer.renderTarget2.texture}},
    vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'uniform sampler2D tDiffuse; uniform sampler2D bloomTexture; varying vec2 vUv; void main(){vec4 base=texture2D(tDiffuse,vUv);vec3 glow=texture2D(bloomTexture,vUv).rgb;gl_FragColor=vec4(base.rgb+glow,base.a);}'
  });
  composer.addPass(composite);
  composer.addPass(new OutputPass());
  const orbit = new OrbitControls(camera, canvas);
  orbit.enableZoom = false;
  orbit.enablePan = false;

  scene.add(new T.HemisphereLight(0xc9e1d9, 0x3a4855, .76));
  for (const [color, intensity, position] of [
    [0xffe6d2, 2.45, [0, 6, 5]],
    [0x7cead2, 2.6, [-4, 3, -5]],
    [0x7b9ded, .52, [5, -2, -4]],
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
  const pulseWidth = {value:.18};
  let anatomy;
  let frame = 0;
  let pulseStart = 0;
  let request = 0;

  const params={tissue:'#376ab8',vessel:'#d593ff',vein:'#7968d5',opacity:.68,rim:2.1,scatter:.22,glow:1.55,bloom:.85,radius:.65,threshold:.3,speed:3.1,fade:.45,depth:.55,tissueBloom:.22,pulseWidth:.18};
  const defaults={...params};

  // After the vessels draw, keep only the foremost tissue for the ghost overlay.
  const tissueDepth = new T.MeshBasicMaterial({
    transparent: true, colorWrite: false, depthWrite: true,
  });
  const ghost = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { strength: { value: 1 }, tint:{value:new T.Color(params.tissue)}, power:{value:params.rim}, scatter:{value:params.scatter}, fade:{value:params.fade}, opticalDepth:{value:params.depth}, bloomWeight:{value:1} },
    vertexShader: `
      varying vec3 normalView;
      varying vec3 directionView;
      varying float worldHeight;
      void main() {
        vec4 point = modelViewMatrix * vec4(position, 1.0);
        normalView = normalMatrix * normal;
        directionView = -point.xyz;
        worldHeight = (modelMatrix * vec4(position,1.0)).y;
        gl_Position = projectionMatrix * point;
      }
    `,
    fragmentShader: `
      varying vec3 normalView;
      varying vec3 directionView;
      varying float worldHeight;
      uniform float strength; uniform vec3 tint; uniform float power; uniform float scatter; uniform float fade; uniform float opticalDepth; uniform float bloomWeight;
      void main() {
        vec3 normal = normalize(normalView);
        float edge = 1.0 - clamp(dot(normal, normalize(directionView)), 0.0, 1.0);
        float light = max(dot(normal, normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
        float rim = pow(edge,power);
        float mask = mix(1.0,smoothstep(-1.28,-.35,worldHeight),fade);
        float opacity = strength * (0.055 + scatter * light + .52 * rim) * mask;
        float facing=clamp(dot(normal,normalize(directionView)),0.,1.);
        float transmission=exp(-opticalDepth * (0.25 + 2.6*facing));
        vec3 interior=tint*vec3(.32,.44,.95);
        vec3 rimTint=mix(tint,vec3(.32,.65,1.0),.55);
        vec3 color=mix(interior*(.4+light*.7),rimTint*(1.0+1.5*light),rim);
        color*=mix(.48,1.,transmission);
        gl_FragColor=vec4(color*bloomWeight, opacity);
      }
    `,
  });

  function vesselMaterial(color, emission, highlight) {
    const material = new T.MeshStandardMaterial({
      color, emissive: emission, emissiveIntensity: .12,
      roughness: .36, metalness: .19, clippingPlanes: [clipPlane],
    });
    material.customProgramCacheKey = () => String(highlight);
    material.onBeforeCompile = shader => {
      shader.uniforms.sweep = sweep;
      shader.uniforms.pulseWidth = pulseWidth;
      shader.uniforms.pulseColor = { value: new T.Color(highlight) };
      shader.vertexShader = 'varying vec3 vesselPosition;\n' + shader.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nvesselPosition = (modelMatrix * vec4(transformed, 1.0)).xyz;',
      );
      shader.fragmentShader = `
        uniform float sweep;
        uniform vec3 pulseColor;
        uniform float pulseWidth;
        varying vec3 vesselPosition;
      ` + shader.fragmentShader.replace('#include <emissivemap_fragment>', `
        #include <emissivemap_fragment>
        float distanceFromBase=length((vesselPosition-vec3(0.,-.95,0.))*vec3(.78,1.,.78));
        float band=abs(distanceFromBase-sweep);
        totalEmissiveRadiance += pulseColor * exp(-pow(band/max(pulseWidth,.025),2.0)) * 1.8;
      `);
    };
    return material;
  }

  const artery = vesselMaterial(0xd593ff, 0xd593ff, 0xffddff);
  const vein = vesselMaterial(0x7968d5, 0x7968d5, 0xb9aaff);
  function refresh(){
    ghost.uniforms.tint.value.set(params.tissue); ghost.uniforms.power.value=params.rim;ghost.uniforms.scatter.value=params.scatter;ghost.uniforms.fade.value=params.fade;ghost.uniforms.opticalDepth.value=params.depth;pulseWidth.value=params.pulseWidth;
    artery.color.set(params.vessel);artery.emissive.set(params.vessel);vein.color.set(params.vein);vein.emissive.set(params.vein);
    bloom.strength=params.bloom;bloom.radius=params.radius;bloom.threshold=params.threshold;
    updateView?.();
  }
  const specs=[['tissue','Tissue color'],['vessel','Artery color'],['vein','Venous color'],['opacity','Tissue visibility',0,1.2,.01],['rim','Fresnel falloff',.5,5,.05],['scatter','Soft tissue lighting',0,.6,.01],['glow','Vessel emission',0,4,.05],['bloom','Bloom intensity',0,2,.05],['radius','Bloom radius',0,1,.01],['threshold','Bloom threshold',0,1,.01],['speed','Pulse cycle (s)',1,8,.1],['fade','Lower tissue fade',0,1,.01],['depth','Optical depth',0,2,.02],['tissueBloom','Tissue bloom contribution',0,1,.01],['pulseWidth','Pulse band width',.04,.5,.01]];
  const inputs=[];
  const presets={
    'Reference blue':{tissue:'#376ab8',vessel:'#d593ff',vein:'#7968d5',opacity:.68,rim:2.1,scatter:.22,glow:1.55,bloom:.85,radius:.65,threshold:.3,fade:.45},
    'Deep indigo':{tissue:'#2448a1',vessel:'#c67eff',vein:'#6677f0',opacity:.58,rim:3.1,scatter:.11,glow:2.2,bloom:1.1,radius:.72,threshold:.4,fade:.6},
    'Ice blue':{tissue:'#67aaff',vessel:'#d8c4ff',vein:'#669cff',opacity:.72,rim:2.5,scatter:.18,glow:1.4,bloom:.75,radius:.45,threshold:.35,fade:.5},
    'Emerald biotech':{tissue:'#278b99',vessel:'#a8f578',vein:'#52b9db',opacity:.64,rim:2.5,scatter:.16,glow:1.7,bloom:.85,radius:.55,threshold:.35,fade:.5}
  };
  function applySettings(values){
    for(const [key,,min,max] of specs){
      const v=values[key];if(min===undefined){if(typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v))params[key]=v;}
      else if(typeof v==='number'&&Number.isFinite(v))params[key]=Math.max(min,Math.min(max,v));
    }
    for(const {key,input,value} of inputs){input.value=params[key];value.textContent=input.value}
    refresh();
  }
  for(const [key,label,min,max,step] of specs){
    const row=document.createElement('label');row.className='param';const caption=document.createElement('span');caption.textContent=label;row.append(caption);
    const input=document.createElement('input');const value=document.createElement('output');
    input.type=min===undefined?'color':'range';if(min!==undefined){input.min=min;input.max=max;input.step=step;row.append(value);}
    input.value=params[key];value.textContent=input.value;row.append(input);
    input.addEventListener('input',()=>{params[key]=min===undefined?input.value:Number(input.value);value.textContent=input.value;refresh()});
    document.querySelector('#params').append(row);inputs.push({key,input,value});
  }
  document.querySelector('#reset').onclick=()=>applySettings(defaults);
  const presetBox=document.createElement('div');presetBox.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:12px 0';
  for(const [name,settings] of Object.entries(presets)){const b=document.createElement('button');b.textContent=name;b.onclick=()=>applySettings({...defaults,...settings});presetBox.append(b)}
  document.querySelector('#params').before(presetBox);
  const actions=document.createElement('div');actions.style.cssText='display:flex;flex-wrap:wrap;gap:8px;margin-top:12px';
  const notice=document.createElement('p');notice.setAttribute('role','status');notice.style.cssText='font-size:12px;color:#aabbd8;min-height:18px';
  function action(label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=fn;actions.append(b);}
  action('Save settings',()=>{try{localStorage.setItem('rapid-biotech-preset-v1',JSON.stringify(params));notice.textContent='Saved in this browser.'}catch(e){notice.textContent='Browser storage unavailable.'}});
  action('Restore saved',()=>{try{const data=localStorage.getItem('rapid-biotech-preset-v1');if(!data){notice.textContent='No saved settings.';return}applySettings(JSON.parse(data));notice.textContent='Saved settings restored.'}catch(e){notice.textContent='Could not restore settings.'}});
  action('Export JSON',()=>{const a=document.createElement('a');const url=URL.createObjectURL(new Blob([JSON.stringify({version:1,mode,material:params},null,2)],{type:'application/json'}));a.href=url;a.download='rapid-biotech-material.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notice.textContent='Material preset exported.'});
  const upload=document.createElement('input');upload.type='file';upload.accept='.json,application/json';upload.hidden=true;upload.onchange=async()=>{try{const data=JSON.parse(await upload.files[0].text());applySettings(data.material||data);if(Number.isInteger(data.mode)&&data.mode>=0&&data.mode<4)controls.children[data.mode].click();notice.textContent='Preset imported.'}catch(e){notice.textContent='Invalid preset file.'}upload.value=''};
  action('Import JSON',()=>upload.click());actions.append(upload);
  document.querySelector('#reset').after(actions,notice);



  function draw(time) {
    frame = 0;
    sweep.value = mode === 3 && !reducedMotion.matches
      ? ((time - pulseStart) % (params.speed*1000)) / (params.speed*1000) * 3.4
      : -4;
    ghost.uniforms.bloomWeight.value=params.tissueBloom;
    bloomComposer.render();
    ghost.uniforms.bloomWeight.value=1;
    composite.uniforms.bloomTexture.value=bloomComposer.renderTarget2.texture;
    composer.render();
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
    ghost.uniforms.strength.value = params.opacity * (mode === 0 ? 1.25 : mode === 3 ? .45 : 1);
    artery.emissiveIntensity = params.glow; vein.emissiveIntensity = params.glow*.52;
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
    renderer.setSize(width, height, false); composer.setSize(width,height); bloomComposer.setSize(width,height);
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
  refresh();
  await load('https://raw.githubusercontent.com/itayinbarr/brainproject/2929e94f521a8ddceab26bc100a98dc06b0da060/brain-atlas/models/brain.glb');
} catch (error) {
  status.textContent = '3D engine failed to start: '+(error.message||String(error));
  console.error(error);
}
