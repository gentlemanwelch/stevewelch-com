// Scene set-up shared by the page.  1 model unit = 1 metre; origin is the north-west corner of the garage at slab level.
const FT = .3048;
const VIEWS = {                       // camera position and target, in feet: east, up, south (from the garage slab)
  front:  [[-110, 12, 16], [6, 24.5, 17.5]],
  street: [[-98, 13, 80], [9, 24.5, 18]],
  entry:  [[-37, 7, 36], [4, 11, 25]],
  pool:   [[116, 42, -54], [34, 20, 13]],
  water:  [[71, 27, -23], [47, 2.5, -4], 44],
  ocean:  [[158, 26, 40], [36, 23, 17]],
  lawn:   [[164, 58, 34], [66, 2, -14], 52],
  lawntop:[[78, 150, 4], [77.9, 0, -8], 60],
  above:  [[-66, 122, 84], [20, 12, 14]],
  south:  [[4, 23, 134], [20, 25.5, 36]],
  over:   [[-262, 190, 150], [34, 4, 6]],
  row:    [[-215, 34, 22], [10, 20, 12]],
  beach:  [[300, 24, 26], [40, 20, 10]],
  gap:    [[-46, 24, 56], [30, 20, 47]],
  walkway:[[104, 17, 47], [40, 17, 46]], bstair:[[81, 20, 17], [60.8, 5.6, 35]],
  aerial: [[70, 420, 30], [69.9, 0, 16]],
  floor3: [[22, 101, 74], [27, 30, 19]],
  floor2: [[22, 90, 76], [27, 17, 19]],
  floor1: [[24, 78, 78], [29, 4, 19]],
};
// Standing inside: eye position and look-at point, in feet.  Eye height is 5'-5" above the finished floor.
const ROOMS = {
  garage:  [[3.2, 5.6, 2.6], [17.5, 6.6, 17.0], 78],
  loftst:  [[29.6, 9.6, 14.6], [21.5, 8.6, 14.2], 80],
  loft:    [[18.6, 14.6, 19.6], [6.2, 11.6, 13.6], 84],
  loftf:   [[6.0, 14.6, 19.6], [19.0, 11.4, 13.4], 84],
  entry:   [[11.2, 9.4, 25.2], [22, 13.2, 36]],
  entry2:  [[23.4, 9.4, 29.6], [14.2, 8.1, 21.6], 66],
  bunkliv: [[41.6, 9.4, 25.4], [31.2, 6.2, 33.6], 68],
  play:    [[51.9, 9.7, 24.5], [50.5, 7.6, 34], 74],
  play2:   [[51.0, 9.6, 31.6], [55.0, 7.9, 23.2], 62],
  bunkbath:[[44.8, 9.4, 20.2], [56, 6.2, 19.0], 74],
  poolp:   [[33.2, 8.2, 13.2], [51, 4.6, 5.2], 64],
  lawn1:   [[84.0, 7.4, 30.0], [70, 3.2, -30], 74],
  pool2:   [[33.0, 8.6, -2.6], [50, 2.6, -6.6], 74],
  pool3:   [[59.0, 8.4, 1.1], [50.6, 2.4, -7.0], 82],
  pool4:   [[47.9, 8.2, 8.4], [45.4, 2.4, -7.0], 76],
  stair:   [[24, 22.3, 24.6], [13, 20.6, 34]],
  bed1:    [[2.2, 22.3, 16.4], [8.4, 19.2, 2.5], 66],
  bath1:   [[20.6, 22.3, 5.2], [17.6, 18.0, 9.8], 80],
  laundry: [[17.4, 22.3, 21.4], [16.6, 18.8, 11], 66],
  bed2:    [[57.4, 22.3, 15.2], [44.8, 20.3, 5.4], 66],
  bath2:   [[39.2, 22.3, 12.2], [34.0, 19.8, 1.6], 76],
  bed3:    [[44.4, 22.3, 28.2], [37.2, 19.6, 18], 68],
  bath3:   [[36.6, 22.3, 31.6], [44.8, 20.2, 33.4], 74],
  porch:   [[57.6, 22.3, 20.4], [49.6, 23.2, 31.6], 64],
  bed4:    [[13.7, 35.1, 11.2], [5.2, 32.0, 3.4], 72],
  bath4:   [[18.3, 35.1, 7.3], [17.4, 31.2, 1.2], 80],
  powder:  [[20.3, 35.1, 18.1], [16.9, 32.2, 14.9], 84],
  office:  [[10.0, 35.1, 13.6], [3.4, 32.0, 20.4], 70],
  kitchen: [[43.6, 35.1, 19.4], [33.6, 33.4, 3]],
  kit2:    [[42.9, 35.1, 5.6], [34.6, 33.3, 1.6], 70],
  kit3:    [[34.6, 35.1, 5.3], [25.4, 33.4, 9.6], 74],
  dining:  [[28.2, 35.1, 19.7], [38.4, 32.0, 13.6], 68],
  living:  [[28.4, 35.1, 21.2], [38.8, 32.6, 32.6], 68],
  porch3:  [[58.8, 35.1, 28.6], [52.0, 32.0, 14.0], 70],
  // the chandelier: standing in the well, then at the rail on each floor above
  rain1:   [[18.2, 9.4, 28.3], [18.2, 32, 33.9], 84],
  rain2:   [[17.4, 22.3, 24.2], [18.3, 21.6, 32], 84],
  rain3:   [[24.2, 35.1, 25.0], [17.6, 30.2, 31], 80],
  // looking out: standing at a window or rail, facing the house next door or the Gulf
  w_st2:   [[18.0, 22.3, 26.1], [17.4, 21.6, 66], 72],
  w_st3:   [[18.0, 35.1, 26.1], [17.4, 29.5, 66], 72],
  w_liv:   [[40.4, 35.1, 34.1], [41.4, 30.5, 70], 78],
  w_por2:  [[55.6, 22.3, 34.6], [54.4, 20.5, 75], 74],
  w_por3:  [[55.8, 35.1, 34.1], [55.2, 27.5, 75], 74],
  w_bed1:  [[2.9, 22.3, 3.4], [4.6, 20.5, -43], 74],
  w_bed2:  [[45.9, 22.3, 3.2], [44.5, 20.5, -43], 76],
  w_kit:   [[41.0, 35.1, 3.9], [38.5, 32.5, -43], 72],
  w_bed4:  [[12.4, 35.1, 3.6], [12.4, 31.0, -43], 74],
  w_sea:   [[58.6, 35.1, 26.0], [200, 29, 30], 80],
};
const CUT = { 1: 10.5, 2: 23.3333, 3: 36.1667 };      // lift-off height for each story: 6'-6" above its floor
const INDOOR = /^([tfn]_\w+|poly|teaktop|paint|itrim|ceil|oak|tread|steelblk|steel|cab|cabblue|cablaun|linen|fabric|blue|wood2|pine|pineb|quartz|white|shadow|black|tile|tile2|epoxy|rug|shade|art|mirror|cable|drop|dropcore|gold|shiplap|shipv|shipceil|seam|nickel|accentdk|accent|uphol|throw|stripe|sea|rugblue|rugtan)$/;
const HOUSE = /^(house|roof|stairin|railglass|railcable|furn|porchf|stair|dr\d+|o_\w+)$/, WILD = /^(area|far|yard|hoodS|hoodN|pcrown|ptrunk|shrub)$/;
function makeScene(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); r.localClippingEnabled = true;
  r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.LinearToneMapping; r.toneMappingExposure = 1;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .5, 4600);
  // sky: a painted gradient, also used for reflections in the glass and pool
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 512);
  [[0, '#6ba3cb'], [.3, '#a5c9de'], [.485, '#e6edec'], [.5, '#ebece4'], [.52, '#cfc3a6'], [1, '#a5977a']].forEach(s => g.addColorStop(...s)); x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
  const sky = new THREE.CanvasTexture(c); sky.mapping = THREE.EquirectangularReflectionMapping; sky.encoding = THREE.sRGBEncoding;
  const cb = document.createElement('canvas'); cb.width = 64; cb.height = 1024; const xb = cb.getContext('2d'), gb = xb.createLinearGradient(0, 0, 0, 1024);
  [[0, '#5f9aca'], [.3, '#93bfdc'], [.46, '#d3e4ea'], [.499, '#e4eceb'], [.503, '#dde8e8'], [1, '#c9d9d8']].forEach(s => gb.addColorStop(...s)); xb.fillStyle = gb; xb.fillRect(0, 0, 64, 1024);
  const back = new THREE.CanvasTexture(cb); back.mapping = THREE.EquirectangularReflectionMapping; back.encoding = THREE.sRGBEncoding;
  scene.background = back; scene.fog = new THREE.Fog('#dfe9e9', 700, 5200); const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromEquirectangular(sky).texture;
  // indoor light: soft white from above, brighter toward the south and east glass, warm bounce off the floors
  const c2 = document.createElement('canvas'); c2.width = 1024; c2.height = 512; const y = c2.getContext('2d'), h = y.createLinearGradient(0, 0, 0, 512);
  [[0, '#fbfaf6'], [.42, '#efede7'], [.58, '#dcd8ce'], [1, '#c3b8a4']].forEach(s => h.addColorStop(...s)); y.fillStyle = h; y.fillRect(0, 0, 1024, 512);
  for (const [u, k, a] of [[512, 230, .55], [768, 230, .8], [1024 * .06, 150, .25]]) { const q = y.createRadialGradient(u, 235, 10, u, 235, k); q.addColorStop(0, `rgba(255,255,252,${a})`); q.addColorStop(1, 'rgba(255,255,252,0)'); y.fillStyle = q; y.fillRect(0, 0, 1024, 512); }
  for (const u of [250, 1010]) { const q = y.createRadialGradient(u, 250, 10, u, 250, 210); q.addColorStop(0, 'rgba(120,116,108,.38)'); q.addColorStop(1, 'rgba(120,116,108,0)'); y.fillStyle = q; y.fillRect(0, 0, 1024, 512); }
  const roomT = new THREE.CanvasTexture(c2); roomT.mapping = THREE.EquirectangularReflectionMapping; roomT.encoding = THREE.sRGBEncoding; const room = pm.fromEquirectangular(roomT).texture;
  const sun = new THREE.DirectionalLight('#fff8ee', .84);  sun.target.position.set(8, 2, 6); sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096); const s = sun.shadow.camera; s.left = -46; s.right = 46; s.top = 46; s.bottom = -46; s.near = 1; s.far = 170; sun.shadow.bias = -.0004; sun.shadow.normalBias = .04;
  scene.add(sun, sun.target, new THREE.HemisphereLight('#dfeaf2', '#b9ae98', .2));
  // open Gulf beyond the surf photo, at sea level (8.75 ft below the garage slab)
  const deep = new THREE.MeshStandardMaterial({ color: '#6fb6b8', roughness: 1, metalness: 0, envMapIntensity: .3 });
  for (const [x0, x1, z0, z1] of [[1418, 14000, -14000, 14000], [590, 1418, 1500, 14000], [590, 1418, -14000, -1500]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry((x1 - x0) * FT, (z1 - z0) * FT), deep); m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2 * FT, -8.8 * FT, (z0 + z1) / 2 * FT); scene.add(m); }
  const setSun = am => sun.position.set(...(am ? [69, 52, -36] : [-49, 57, 38])); setSun(false);
  const blade = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1e4);
  return { r, scene, cam, sun, setSun, blade, room };
}
// A soft warm glow at each crystal: one point per droplet, found from the glowing cores
function halo(o, S, parts) {
  const p = o.geometry.attributes.position, per = 54, n = p.count / per, at = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) for (let j = 0; j < per; j++) { at[i * 3] += p.getX(i * per + j) / per; at[i * 3 + 1] += p.getY(i * per + j) / per; at[i * 3 + 2] += p.getZ(i * per + j) / per; }
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,206,120,.7)'); r.addColorStop(.3, 'rgba(255,196,104,.27)'); r.addColorStop(1, 'rgba(255,190,100,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(at, 3));
  const m = new THREE.Points(geo, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(c), size: 1.15 * FT, transparent: true, depthWrite: false, clippingPlanes: [S.blade] })); m.name = 'stairin__halo'; m.renderOrder = 1; m.raycast = () => {}; o.add(m);
}
function lift(S, parts, n) {           // n = story to look down on, 0 = whole house
  S.blade.constant = n ? CUT[n] * FT : 1e4;
  for (const k of [1, 2, 3]) (parts['cap' + k] || []).forEach(o => o.visible = k === n);
}
// The pool sits on the shaded north side: its finishes carry a little of their own light so they read in the colors of the pool company's drawing.
const LIFT = { marina: [.30, .36, .38], marinalt: [.36, .36, .35], ptile_a: [.10, .10, .11], ptile_b: [.2, .2, .22], ledge: [.19, .15, .12], coping: [.42, .36, .27], pdeck: [.27, .22, .15], mulch: [.12, .10, .09], shipceil: [.24, .24, .235], shiplap: [.05, .05, .05], shipv: [.05, .05, .05], lid: [.3, .26, .18], shellb: [.32, .265, .165] };
let ripple;
function ripples(n = 128) {        // tileable small waves for the pool surface
  if (ripple) return ripple; const d = new Uint8Array(n * n * 4), W = [[2, 1, .9, 0], [-1, 3, .8, 1.3], [4, -2, .5, 2.1], [3, 5, .35, .4], [-6, 2, .3, 3.3], [7, 6, .18, 5]];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let a = 0, b = 0; for (const [i, j, k, p] of W) { const c = Math.cos(2 * Math.PI * (i * x + j * y) / n + p) * k; a += c * i; b += c * j; } const l = Math.hypot(a, b, 9), o = (y * n + x) * 4; d[o] = 127.5 + 127.5 * a / l; d[o + 1] = 127.5 + 127.5 * b / l; d[o + 2] = 127.5 + 127.5 * 9 / l; d[o + 3] = 255; }
  ripple = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); ripple.wrapS = ripple.wrapT = THREE.RepeatWrapping; ripple.magFilter = THREE.LinearFilter; ripple.minFilter = THREE.LinearMipmapLinearFilter; ripple.generateMipmaps = true; ripple.needsUpdate = true; return ripple;
}
function dress(root, S) {
  const parts = {}, twin = {};
  root.traverse(o => {
    if (!o.isMesh) return;
    const n = o.name.split('__')[0]; (parts[n] = parts[n] || []).push(o);
    if (HOUSE.test(n)) { const k = o.material.name; if (!twin[k]) { twin[k] = o.material.clone(); twin[k].name = k; twin[k].clippingPlanes = [S.blade]; twin[k].clipShadows = true; } o.material = twin[k]; }
    const m = o.material, clear = /^(glass|railglass|glassedge|glow|drop|dropcore|poolwater|poolfilm|fall|spill|foam)$/.test(m.name);
    o.castShadow = n !== 'far' && !clear && !/water|street|paver|bed|dune|surf|farland|grass|lawn|pavers|concrete$|led|cable|^cap/.test(m.name) && !/^cap/.test(n); o.receiveShadow = !clear;
    m.envMapIntensity = /^(glass|railglass)$/.test(m.name) ? 3.2 : /mirror|steel$|water/.test(m.name) ? 1.05 : .5; if (m.map) m.map.anisotropy = S.r.capabilities.getMaxAnisotropy();
    if (INDOOR.test(m.name)) { m.envMap = S.room; m.envMapIntensity = /^gold$/.test(m.name) ? 1.25 : /mirror|steel$|cable/.test(m.name) ? .9 : /steelblk|black/.test(m.name) ? .75 : .6; }
    if (/^(dune|surf)$/.test(m.name)) m.envMapIntensity = .42;
    if (m.name === 'drop') { m.envMapIntensity = 1.6; m.depthWrite = false; m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <output_fragment>', 'float rim = 1. - abs(dot(normal, normalize(vViewPosition))); diffuseColor.a = mix(.10, .80, rim * rim);\n#include <output_fragment>'); }; }
    if (m.name === 'dropcore') halo(o, S, parts);
    if (LIFT[m.name]) { m.emissiveMap = m.map; m.emissive.setRGB(...LIFT[m.name]); }
    if (/^pool(water|film)$/.test(m.name)) { m.normalMap = ripples(); m.normalScale.set(.22, .22); m.envMapIntensity = .9; m.depthWrite = false; }
    if (/^(fall|spill|foam)$/.test(m.name)) { m.depthWrite = false; m.envMapIntensity = .8; }
    if (m.name === 'glow') { m.polygonOffset = true; m.polygonOffsetFactor = -2; }
    o.renderOrder = /^(glow|poolwater|poolfilm)$/.test(m.name) ? 1 : /^(drop|fall|spill|foam)$/.test(m.name) ? 2 : m.name === 'railglass' ? 3 : m.name === 'glass' ? 4 : 0;
  });
  lift(S, parts, 0); (parts.railcable || []).forEach(o => o.visible = false); for (const k in parts) if (/^o_.*_b$/.test(k)) parts[k].forEach(o => o.visible = false); paintWall(parts, 'wall2', 'cel');
  return parts;
}

// Palms and shrubs: one small mesh each, drawn many times where the drone photos show them.  Rows: kind, group, x, s, z, height, radius, turn, tone
const TONES = [['#a9a94e', '#8f9a47', '#b9b057', '#7f8c45', '#9b9150'], ['#7fae4e', '#6b9a42', '#8dbb58', '#5f8a3c']];
function plant(root, parts, inst) {
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), K = new THREE.Vector3(), col = new THREE.Color();
  for (const tag of ['a', 'n', 's', 'u']) for (const kind of ['fan', 'shrub']) {
    const L = inst.filter(i => i[0] === kind && i[1] === tag); if (!L.length) continue;
    for (const src of kind === 'fan' ? ['pcrown', 'ptrunk'] : [tag === 'a' ? 'shrub' : 'shrub2']) for (const o of parts[src] || []) {
      const m = new THREE.InstancedMesh(o.geometry, o.material, L.length); m.name = 'p_' + tag; m.frustumCulled = false; m.receiveShadow = true; m.castShadow = src !== 'shrub';
      L.forEach(([, , x, s, z, h, r, turn, tone], i) => { Q.setFromAxisAngle(UP, turn);
        if (src === 'pcrown') { P.set(x, z + h - 8.75, s); K.set(r, r, r); } else if (src === 'ptrunk') { P.set(x, z - 8.75, s); K.set(.62, h, .62); } else { P.set(x, z - 8.75, s); K.set(r, h, r * .9); }
        m.setMatrixAt(i, M4.compose(P.multiplyScalar(FT), Q, K.multiplyScalar(FT))); if (kind === 'shrub') m.setColorAt(i, col.set(TONES[tone || 0][i % TONES[tone || 0].length]).convertSRGBToLinear()); });
      root.add(m); (parts['p_' + tag] = parts['p_' + tag] || []).push(m); } }
  for (const k of ['pcrown', 'ptrunk', 'shrub', 'shrub2']) (parts[k] || []).forEach(o => o.visible = false);
}
const WALLS = { wall2: { cel: ['#98b3d0', '#7089a6'], pic: ['#7d97a9', '#566d7d'] }, wall3: { white: ['#f7f6f2'], wish: ['#d8dde6'], brea: ['#c7d1e1'] }, rain: { a: ['#d9bd85'], b: ['#d5d4d0'] } };      // accent walls: bedroom 2 (SW 6808 Celestial, or the photo's blue) and bedroom 3 (SW 6813 or SW 6814)
const WMAT = { wall2: ['accent', 'accentdk'], wall3: ['n_wall3'], rain: ['gold'] };
function paintWall(parts, w, k) { [...(parts.furn || []), ...(parts.stairin || []), ...(parts.o_rcnt_a || [])].forEach(o => { const i = WMAT[w].indexOf(o.material.name); if (i >= 0) o.material.color.set(WALLS[w][k][i]).convertSRGBToLinear(); }); }
// Room names, first match wins: name, floor height range (ft above sea level), east and south extents
const PLACES = [
  ['Garage', 8, 12.6, .3, 31, .3, 21.4], ['Garage loft', 17.5, 18, 4.6, 21, 10.8, 21.4], ['Garage loft stairs', 12.9, 17.6, 18.5, 26, 12, 16.6], ['Garage steps', 8.6, 13, 25.6, 31.2, 5, 16.3], ['Entry porch', 11.8, 13, .9, 9.2, 22, 36.2], ['Covered pool porch', 11, 13, 31, 61.8, 0, 15.9],
  ['First floor bath', 12.6, 13, 40.3, 59, 16.4, 23.8], ['Play room', 12.6, 13, 42.7, 59, 20.7, 35.2], ['First floor living room', 12.6, 13, 26.4, 42.7, 16.8, 35.2], ['Entry', 12.6, 13, 9.4, 26.5, 22, 37.2],
  ['Bedroom 1', 25, 26, .9, 12.4, .9, 21.3], ['Bath 1', 25, 26, 12.4, 21.6, .9, 10.5], ['Laundry', 25, 26, 12.4, 21.3, 10.5, 21.9], ['Bedroom 2 closet', 25, 26, 21.8, 26.8, .9, 11.5], ['Bath 2', 25, 26, 26.8, 42, .9, 13.3], ['Bedroom 2', 25, 26, 42.1, 60.4, .9, 16.4],
  ['Bedroom 2 hall', 25, 26, 26.3, 45.3, 11.5, 19.6], ['Bedroom 3', 25, 26, 32.9, 45.6, 17.6, 29.9], ['Bath 3', 25, 26, 27, 45.4, 29.9, 35.1], ['Second floor hall', 25, 26, 9.4, 32.9, 17, 37.2], ['Ocean porch', 25, 26, 45.6, 60, 16.4, 36], ['Bedroom 1 balcony', 25, 26, -3.1, .9, -.2, 22.3], ['Front porch, second floor', 25, 26, .9, 9.4, 22, 36],
  ['Office', 38, 39, .9, 11, 11.4, 21.4], ['Bedroom 4', 38, 39, .9, 15.3, .9, 15.5], ['Bath 4', 38, 39, 15.3, 21.2, .9, 14.2], ['Powder room', 38, 39, 15.3, 21.2, 14.2, 19.7], ['Bedroom 4 closet', 38, 39, 21.2, 24.5, 6.9, 14], ['Pantry', 38, 39, 20.2, 26.8, .9, 6], ['Kitchen', 38, 39, 26.8, 47.4, .9, 12.6], ['Dining', 38, 39, 26.8, 45.4, 12.6, 20.3], ['Living room', 38, 39, 26.8, 45.5, 20.3, 37.4], ['Third floor hall', 38, 39, 9.4, 26.8, 15.5, 37.2],
  ['Third floor porch', 38, 39, 45.5, 61.8, -.2, 36], ['Bedroom 4 balcony', 38, 39, -3.1, .9, -.2, 22.3], ['Front porch, third floor', 38, 39, .9, 9.4, 22, 36],
  ['Stairs', 12.8, 38.3, 9.4, 26.8, 26.5, 36], ['Spiral stair', 25.7, 38.3, 46.5, 52.2, 29, 34.7], ['Outside stair', 9, 25.5, 46, 74, 34, 58], ['Pool deck', 10, 13.5, 26, 64, -11, 3], ['Lawn', 10, 11.6, 59, 95, -14.5, 40], ['Outside', 0, 99, -999, 999, -999, 999],
];
const placeAt = (x, s, h) => PLACES.find(p => h >= p[1] && h <= p[2] && x >= p[3] && x <= p[4] && s >= p[5] && s <= p[6])[0];
