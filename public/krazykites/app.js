{
const $ = i => document.getElementById(i), stage = $('stage'), canvas = $('c'), SIZE = 4952524;
const fail = t => { $('msg').textContent = t; $('pct').parentNode.style.display = 'none'; };
const TABS = {
  out:   ['Outside', { front: 'Front', street: 'Street corner', entry: 'Entry', south: 'South windows', pool: 'Pool side', water: 'Pool from above', ocean: 'Ocean side', lawn: 'Lawn', lawntop: 'Lawn from above', above: 'Above' }],
  area:  ['Neighbors', { over: 'From above', row: 'From the street', gap: 'Between the houses', beach: 'From the dunes', walkway: 'Beach walkway', aerial: 'Straight down' }],
  floors:['Floor by floor', { floor3: 'Third floor', floor2: 'Second floor', floor1: 'First floor' }],
  in:    ['Step inside', {
    'First floor': { entry: 'Entry', entry2: 'Entry, long wall', bunkliv: 'Living room', play: 'Play room', play2: 'Play room, north side', bunkbath: 'Bunk bath', poolp: 'Pool porch' },
    'Garage': { garage: 'Garage', loftst: 'Loft gate and stairs', loft: 'Storage loft' },
    'Pool': { pool2: 'Fountain wall', pool4: 'Shelf between the posts', pool3: 'Spa', lawn1: 'Lawn' },
    'Second floor': { stair: 'Stair hall', bed1: 'Bedroom 1', bath1: 'Bath 1', laundry: 'Laundry', bed2: 'Bedroom 2', bath2: 'Bath 2', bed3: 'Bedroom 3', bath3: 'Bath 3', porch: 'Ocean porch' },
    'Third floor': { kitchen: 'Kitchen', kit2: 'Kitchen, range', kit3: 'Kitchen, refrigerator', dining: 'Dining', living: 'Living room', porch3: 'Ocean porch', bed4: 'Bedroom 4', bath4: 'Bath 4', powder: 'Powder room', office: 'Office' },
    'Chandelier': { rain1: 'From the entry, looking up', rain2: 'From the second floor', rain3: 'From the third floor, looking down' },
    'Looking out': { w_st2: 'Stair hall, second floor', w_st3: 'Stair hall, third floor', w_liv: 'Living room, south', w_por2: 'Second floor porch, south', w_por3: 'Third floor porch, south', w_bed1: 'Bedroom 1, north', w_bed2: 'Bedroom 2, north', w_kit: 'Kitchen, north', w_bed4: 'Bedroom 4, north', w_sea: 'Third floor porch, ocean' } }],
};
// The designer's either/or choices, shown in the room they belong to
const PICKS = {
  ptile: ['Pool tile', { a: 'As drawn (discontinued)', b: 'Melody Cobalt' }, /^(Covered pool porch|Pool deck)$/], pdk: ['Open pool deck', { a: 'TimberTech boards', b: 'Shell Beige stone' }, /^(Covered pool porch|Pool deck)$/, ['water']],
  lawn: ['Grass depth', { a: 'In line with next door', b: 'Shorter lawn' }, /^(Lawn|Ocean porch|Third floor porch)$/, ['lawn', 'lawntop', 'ocean']], elap: ['Entry wall', { a: 'White shiplap', b: 'Plain' }, /^Entry$/],
  ecab: ['Upper cabinets beside the ocean windows', { a: 'None, as on the plan', b: 'Both sides' }, /^(Kitchen|Dining)$/],
  stool: ['Island stools', { a: 'A: rope back', b: 'C: cane back' }, /^(Kitchen|Dining)$/], cof: ['Coffee table', { a: 'A: block', b: 'B: open shelf' }, /^Living room$/], cons: ['TV console', { a: 'A: blue', b: 'B: burl wood' }, /^Living room$/],
  pdin: ['Porch table', { a: 'A: round, 8 chairs', b: 'B: long, with bench' }, /^Third floor porch$/], plng: ['Porch seating', { a: 'Sofa set', b: 'Sectional' }, /^Third floor porch$/], bed1: ['On the bath wall', { a: 'Dresser', b: 'Desk' }, /^Bedroom 1$/],
  rcnt: ['Chandelier', { a: '60 lights', b: '48 lights' }, /^(Entry|Stairs|Second floor hall|Third floor hall)$/], rain: ['Finish', { a: 'Gold', b: 'Nickel' }, /^(Entry|Stairs|Second floor hall|Third floor hall)$/],
  wall2: ['Wall color', { cel: 'Celestial', pic: 'As in the photo' }, /^Bedroom 2$/], wall3: ['Shiplap color', { white: 'White', wish: 'Wishful Blue', brea: 'Breathtaking' }, /^Bedroom 3$/],
};
const chosen = Object.fromEntries(Object.entries(PICKS).map(([k, p]) => [k, Object.keys(p[1])[0]]));
const QS = typeof ASKS === 'undefined' ? [] : ASKS;
$('tabs').innerHTML = Object.entries(TABS).map(([k, [n]]) => `<button role="tab" data-tab="${k}" aria-selected="false">${n}</button>`).join('');
let S; try { S = makeScene(canvas); } catch (e) { fail('This browser can’t show 3D graphics. Try another browser or device.'); }
if (S) {
  S.r.shadowMap.autoUpdate = false;
  const ctl = new THREE.OrbitControls(S.cam, canvas), V = p => new THREE.Vector3(...p.map(n => n * FT)), EYE = 5.42 * FT;
  let parts = {}, fly = null, due = false, tab = '', cur = '', inside = false, cut = 0, lens = 60, yaw = 0, pitch = 0; const on = { fence: true, plants: true, near: true }; let block = ''; const HOOD = !window.PUBLIC, rail = { v: 'glass' }; let sharp = 2;
  ctl.maxPolarAngle = 1.545; ctl.minDistance = 3; ctl.maxDistance = 200; ctl.zoomSpeed = .8;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const aim = () => S.cam.rotation.set(pitch, yaw, 0, 'YXZ');
  const face = d => { yaw = Math.atan2(-d.x, -d.z); pitch = Math.asin(Math.max(-1, Math.min(1, d.y / d.length()))); };
  const pins = QS.map((a, i) => { const b = document.createElement('button'); b.className = 'pin'; b.textContent = i + 1; b.hidden = true; b.setAttribute('aria-label', a.n); b.onclick = () => go('q' + (i + 1)); $('pins').append(b); return b; });
  const place = () => { const w = stage.clientWidth, h = stage.clientHeight; pins.forEach((b, i) => { const v = V(QS[i].pin).project(S.cam), ok = tab === 'ask' && v.z < 1 && Math.abs(v.x) < .98 && Math.abs(v.y) < .96 && cur === 'q' + (i + 1); b.hidden = !ok; b.setAttribute('aria-pressed', cur === 'q' + (i + 1)); b.style.transform = `translate(${(v.x + 1) / 2 * w}px,${(1 - v.y) / 2 * h}px)`; }); };
  const draw = t => { due = false;
    if (tick(t)) ask();
    if (fly) { const k = Math.min(1, (t - fly.t) / fly.ms), e = k * k * (3 - 2 * k); S.cam.position.lerpVectors(fly.a, fly.b, e); if (fly.c) { ctl.target.lerpVectors(fly.c, fly.d, e); ctl.update(); } if (k === 1) fly = null; else ask(); }
    S.r.render(S.scene, S.cam); place(); };
  const ask = () => { if (!due) { due = true; requestAnimationFrame(draw); } };
  const show = () => { lift(S, parts, cut); const hidePlants = cut || (QS[cur.slice(1) - 1] || {}).hide && tab === 'ask';
    for (const [k, v] of Object.entries({ fence: on.fence, plants: on.plants && !hidePlants, p_u: on.plants && !hidePlants, hoodN: on.near && !cut && block !== 'n', p_n: on.near && !cut && block !== 'n', hoodS: on.near && !cut && block !== 's', p_s: on.near && !cut && block !== 's', railglass: rail.v === 'glass', railcable: rail.v === 'cable', ...Object.fromEntries(Object.keys(PICKS).filter(k => !WALLS[k]).flatMap(k => ['a', 'b'].map(o => [`o_${k}_${o}`, chosen[k] === o]))) })) (parts[k] || []).forEach(o => o.visible = v); S.r.shadowMap.needsUpdate = true; ask(); };
  ctl.addEventListener('change', ask); ctl.addEventListener('start', () => { fly = null; if (tab !== 'ask' && tab !== 'floors') press(''); });
  const press = v => { document.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); };
  const size = () => { const w = stage.clientWidth, h = stage.clientHeight, a = w / h; S.r.setPixelRatio(Math.min(devicePixelRatio || 1, sharp)); S.r.setSize(w, h, false); S.cam.aspect = a;
    S.cam.fov = inside ? (a > 1.2 ? lens : Math.min(80, lens * 1.2 / a)) : a > 1.35 ? 32 : Math.min(64, 2 * Math.atan(Math.tan(.279) * 1.35 / a) * 57.3); S.cam.near = inside ? .06 : .5; S.cam.updateProjectionMatrix(); ask(); };
  const go = (v, jump) => {
    const q = tab === 'ask' ? QS[v.slice(1) - 1] : null, was = inside, wasCut = cut; cur = v; press(v);
    const [p, t, wide] = q ? [q.p, q.t, q.f] : tab === 'in' ? ROOMS[v] : VIEWS[v]; inside = q ? !!q.in : tab === 'in'; block = inside || !HOOD ? '' : p[0] > -12 && p[0] < 80 && p[2] > 60 ? 's' : p[0] > -25 && p[0] < 70 && p[2] < -38 ? 'n' : ''; cut = tab === 'floors' ? +v.slice(5) : 0;
    S.setSun(/^lawn/.test(v) || v === 'pool' || v === 'ocean' || v === 'porch' || v === 'porch3' || v === 'poolp' || v === 'w_sea' || v === 'beach' || v === 'walkway'); S.r.toneMappingExposure = inside ? 1.2 : 1; ctl.enabled = !inside; fly = null; lens = wide || 60;
    if (inside) { S.cam.position.copy(V(p)); face(V(t).sub(V(p))); aim(); }
    else if (jump || calm || was || cut !== wasCut) { S.cam.position.copy(V(p)); ctl.target.copy(V(t)); ctl.update(); }
    else fly = { a: S.cam.position.clone(), b: V(p), c: ctl.target.clone(), d: V(t), t: performance.now(), ms: 900 };
    dressTab(q, v);
    $('ask').hidden = !q; if (q) $('ask').innerHTML = `<b>${v.slice(1)}. ${q.n}</b><p>${q.x}</p>`;
    if (inside) stand(); else me.on = false; shut(); $('pad').hidden = $('where').hidden = !inside; if (inside && N && me.on) $('where').textContent = placeAt(me.x, me.s, me.h); picks(q, v);
    size(); show(); };
  let shown = '';
  const picks = (q, v) => { // which switches belong to the spot you are standing in
    const w = inside ? $('where').textContent : '', ks = q ? [] : Object.keys(PICKS).filter(k => inside ? PICKS[k][2].test(w) : (PICKS[k][3] || []).includes(v)); $('seg').hidden = tab === 'area' || (q ? v !== 'q2' : inside && !/Entry|Stairs|hall|First floor living/.test(w));
    if (shown === ks.join()) return; shown = ks.join(); $('picks').innerHTML = ks.map(k => `<div class="seg"><span id="p-${k}">${PICKS[k][0]}</span><div role="group" aria-labelledby="p-${k}">${Object.entries(PICKS[k][1]).map(([o, n]) => `<button data-p="${k}" data-o="${o}" aria-pressed="${chosen[k] === o}">${n}</button>`).join('')}</div></div>`).join(''); };
  const TIPS = { out: 'Drag to turn the house. Scroll or pinch to zoom.', area: 'Drag to turn. Scroll or pinch to zoom.', floors: 'Everything above this floor is taken away. Tap any room to step inside it.', in: matchMedia('(pointer:coarse)').matches ? 'Push the round pad to walk. Drag anywhere else to look around.' : 'Walk with the arrow keys or the round pad. Drag to look around. Click the floor to go there.' };
  const dressTab = (q, v) => { $('under').hidden = tab === 'floors'; picks(q, v); const side = block && on.near && !cut && 'The house next door is hidden here so you can see this side.'; $('tip').hidden = !(side || TIPS[tab]); $('tip').textContent = side || TIPS[tab] || ''; $('tip').dataset.w = ''; $('tip').classList.toggle('top', tab === 'in'); };
  const mark = k => { tab = k; $('pick').textContent = { out: 'Pick a view', area: 'Pick a view', floors: 'Pick a floor', in: 'Pick a room', ask: 'Pick a question' }[k]; document.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === k));
    const bt = o => Object.entries(o).map(([v, n]) => `<button data-v="${v}" aria-pressed="false">${n}</button>`).join(''); $('views').classList.toggle('floors', k === 'in'); $('pick').hidden = k === 'in';
    $('views').innerHTML = k === 'in' ? Object.entries(TABS.in[1]).map(([f, o]) => `<div class="fl" role="group" aria-label="${f}"><span>${f}</span><div class="row">${bt(o)}</div></div>`).join('') : bt(TABS[k][1]); $('views').scrollLeft = 0; $('l-fence').hidden = $('l-plants').hidden = k !== 'out'; $('l-near').hidden = !HOOD || !/out|area|in/.test(k); };
  const setTab = (k, jump) => { mark(k); go(k === 'out' ? 'south' : Object.keys(k === 'in' ? ROOMS : TABS[k][1])[0], jump); };
  // ---- walking around inside: N holds every spot a person can stand, on a 3 inch grid
  const ray = new THREE.Raycaster(), WALK = /^(t_fl_\w+|f_rug_\w+|oak|pine|tread|tile|limestone|deck|trex|epoxy|rug|rugblue|rugtan|concrete|pavers|grass|sand|street2?)$/, SKIP = /^(railglass|glassedge|glow|drop|cable|led)$/;
  let N = null, dn = {}, moved = 0, gap = 0; const me = { x: 0, s: 0, h: 0, on: false }, held = new Set(), pad = { f: 0, r: 0 }; let slow = 0, route = [], last = 0, spd = 0, stuck = 0;
  const bytes = b => { const r = atob(b), u = new Uint8Array(r.length); for (let i = 0; i < r.length; i++) u[i] = r.charCodeAt(i); return u; };
  const useNav = j => { const c = bytes(j.c), h = new Uint16Array(bytes(j.h).buffer), st = new Uint32Array(c.length + 1); for (let i = 0; i < c.length; i++) st[i + 1] = st[i] + c[i]; const of = new Uint32Array(h.length); for (let i = 0; i < c.length; i++) for (let k = st[i]; k < st[i + 1]; k++) of[k] = i; N = { ...j, st, h, of, H: k => j.z0 + h[k] / 100 }; };
  const cell = (x, s) => { const i = Math.floor((x - N.x0) / N.cs), j = Math.floor((s - N.s0) / N.cs); return i < 0 || j < 0 || i >= N.nx || j >= N.ns ? -1 : i * N.ns + j; };
  const spot = (x, s, h, up = .85, down = 1) => { const c = cell(x, s); let best = -1, bd = 9; if (c >= 0) for (let k = N.st[c]; k < N.st[c + 1]; k++) { const d = N.H(k) - h; if (d <= up && d >= -down && Math.abs(d) < bd) { bd = Math.abs(d); best = k; } } return best; };
  const nearest = (x, s, h, tol = 1.6) => { for (let r = 0; r <= 5; r += .25) { let best = -1, bd = 99; for (let a = 0; a < 6.28; a += r ? .25 / Math.max(r, .25) * .9 : 9) { const u = x + r * Math.cos(a), v = s + r * Math.sin(a), k = spot(u, v, h, tol, tol); if (k >= 0) { const d = Math.abs(N.H(k) - h); if (d < bd) { bd = d; best = [u, v, k]; } } } if (best !== -1) return best; } return null; };
  const stand = () => { me.on = false; route = []; pad.f = pad.r = 0; held.clear(); if (!N) return; const c = S.cam.position, q = nearest(c.x / FT, c.z / FT, c.y / FT + 8.75 - 5.42); if (q) { me.x = q[0]; me.s = q[1]; me.h = N.H(q[2]); me.on = true; } };
  const walk = (dx, ds) => { let L = Math.hypot(dx, ds), go = false; const n = Math.ceil(L / .2); dx /= n; ds /= n;
    for (let i = 0; i < n; i++) { let ok = false; for (const a of [0, .45, -.45, .9, -.9, 1.3, -1.3]) { const c = Math.cos(a), q = Math.sin(a), u = (dx * c - ds * q) * c, v = (dx * q + ds * c) * c, k = spot(me.x + u, me.s + v, me.h); if (k >= 0) { me.x += u; me.s += v; me.h = N.H(k); ok = go = true; break; } } if (!ok) break; } return go; };
  const clear = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / .06); let h = a[2]; for (let i = 1; i <= n; i++) { const k = spot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, h); if (k < 0) return false; h = N.H(k); } return Math.abs(h - b[2]) < .3; };
  const findWay = (k0, k1) => { // shortest walk between two standing spots
    const M = N.h.length, g = new Float32Array(M).fill(1e9), from = new Int32Array(M).fill(-1), heap = [], xy = k => { const c = N.of[k]; return [Math.floor(c / N.ns), c % N.ns]; }, [tx, ty] = xy(k1), th = N.H(k1);
    const est = k => { const [i, j] = xy(k); return Math.max(Math.hypot(i - tx, j - ty), Math.abs(N.H(k) - th) * 5); };
    const push = e => { let i = heap.push(e) - 1; while (i) { const p = i - 1 >> 1; if (heap[p][0] <= e[0]) break; heap[i] = heap[p]; i = p; } heap[i] = e; };
    const pop = () => { const top = heap[0], e = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= e[0]) break; heap[i] = heap[c]; i = c; } heap[i] = e; } return top; };
    g[k0] = 0; push([est(k0), k0]);
    while (heap.length) { const [f, k] = pop(); if (k === k1) break; if (f > g[k] + est(k) + .01) continue; const [i, j] = xy(k), h = N.H(k);
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { if (!a && !b || i + a < 0 || j + b < 0 || i + a >= N.nx || j + b >= N.ns) continue; const c = (i + a) * N.ns + j + b; for (let q = N.st[c]; q < N.st[c + 1]; q++) { const d = N.H(q) - h; if (d > .85 || d < -1) continue; const w = g[k] + (a && b ? 1.414 : 1); if (w < g[q] - 1e-4) { g[q] = w; from[q] = k; push([w + est(q), q]); } } } }
    if (from[k1] < 0) return []; const P = []; for (let k = k1; k >= 0 && k !== k0; k = from[k]) { const [i, j] = xy(k); P.push([N.x0 + (i + .5) * N.cs, N.s0 + (j + .5) * N.cs, N.H(k)]); } P.reverse();
    const out = []; let at = [me.x, me.s, me.h], i = 0; while (i < P.length) { let m = i; for (let q = Math.min(P.length - 1, i + 70); q > i; q--) if (clear(at, P[q])) { m = q; break; } out.push(at = P[m]); i = m + 1; } return out; };
  const swing = (d, o) => { d.o = o; for (const m of parts[d.g] || []) { m.matrixAutoUpdate = false; if (d.slide) m.matrix.makeTranslation(d.slide[0] * o * FT, 0, d.slide[1] * o * FT); else m.matrix.makeTranslation(d.h[0] * FT, 0, d.h[1] * FT).multiply(new THREE.Matrix4().makeRotationY(d.r * o * 1.54)).multiply(new THREE.Matrix4().makeTranslation(-d.h[0] * FT, 0, -d.h[1] * FT)); m.matrixWorldNeedsUpdate = true; } };
  const shut = () => N && N.doors.forEach(d => { d.open = false; if (d.o) swing(d, 0); });
  const tick = t => { // one frame of walking; returns true while something is still moving
    const dt = Math.max(0, Math.min(.1, (t - last) / 1000 || 0)); last = t; if (!inside || !me.on) return false; let busy = false; const x0 = me.x, s0 = me.s; if (dt > .045 && spd > .9) { if (++slow > 12 && sharp > 1) { sharp = sharp > 1.5 ? 1.4 : 1; slow = 0; size(); } } else if (slow) slow -= .5;
    let f = pad.f + (held.has('f') - held.has('b')), side = held.has('d') - held.has('a'), turn = pad.r + (held.has('r') - held.has('l')); f = Math.max(-1, Math.min(1, f));
    if (turn) { yaw -= turn * 1.7 * dt; busy = true; }
    if (f || side) { route = []; spd = Math.min(1, spd + dt * 5); const v = (held.has('fast') ? 9 : 5) * spd * dt, c = Math.cos(yaw), q = Math.sin(yaw); walk((-q * f + c * side) * v, (-c * f - q * side) * v); busy = true; }
    else if (route.length) { busy = true; spd = Math.min(1, spd + dt * 4); let left = 6 * spd * dt; while (left > 0 && route.length) { const [u, v] = route[0], L = Math.hypot(u - me.x, v - me.s); if (L <= left || L < .05) { const k = spot(u, v, me.h); if (k < 0) { route = []; break; } me.x = u; me.s = v; me.h = N.H(k); left -= Math.max(L, .02); route.shift(); stuck = 0; } else { const w = Math.min(left, .2), k = spot(me.x + (u - me.x) / L * w, me.s + (v - me.s) / L * w, me.h); if (k >= 0) { me.x += (u - me.x) / L * w; me.s += (v - me.s) / L * w; me.h = N.H(k); } else if (!walk((u - me.x) / L * w, (v - me.s) / L * w) || ++stuck > 90) { if (L < .8 && spot(u, v, me.h) >= 0) { me.h = N.H(spot(u, v, me.h)); me.x = u; me.s = v; } else { route = []; break; } } left -= w; } }
      if (route.length && !Object.keys(dn).length) { const [u, v] = route[0]; if (Math.hypot(u - me.x, v - me.s) > .8) { let d = Math.atan2(-(u - me.x), -(v - me.s)) - yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); yaw += d * (1 - Math.exp(-dt * 2.6)); pitch += (-.04 - pitch) * (1 - Math.exp(-dt * 1.2)); } } }
    else spd = 0;
    const c = S.cam.position, X = me.x * FT, Y = (me.h - 8.75 + 5.42) * FT, Z = me.s * FT, e = 1 - Math.exp(-dt * 16), ey = 1 - Math.exp(-dt * 9); if (busy || me.go) { if (Math.abs(X - c.x) + Math.abs(Y - c.y) + Math.abs(Z - c.z) > .003) { c.x += (X - c.x) * e; c.y += (Y - c.y) * ey; c.z += (Z - c.z) * e; me.go = true; busy = true; } else me.go = false; }
    aim(); for (const d of N.doors) { const ax = d.c[0] - me.x, as = d.c[1] - me.s, L = Math.hypot(ax, as), vx = me.x - x0, vs = me.s - s0, v = Math.hypot(vx, vs), same = Math.abs(d.z - me.h) < 2; if (same && v > 0 && (L < 1.9 || (L < 5.4 && (vx * ax + vs * as) / (v * L) > .6))) d.open = true; else if (!same || L > 5.8) d.open = false; const o = Math.max(0, Math.min(1, (d.o || 0) + (d.open ? 1 : -1) * dt * 2.2)); if (o !== (d.o || 0)) { swing(d, o); busy = true; } }
    if (busy && $('tip').dataset.w !== '1' && (f || route.length)) { $('tip').dataset.w = '1'; setTimeout(() => { if (inside) $('tip').hidden = true; }, 2500); }
    const w = placeAt(me.x, me.s, me.h); if ($('where').textContent !== w) { $('where').textContent = w; if (busy) press(''); picks(tab === 'ask' && QS[cur.slice(1) - 1], cur); } return busy; };
  const step = d => { if (me.on) { route = []; walk(-Math.sin(yaw) * d / FT, -Math.cos(yaw) * d / FT); me.go = true; ask(); } };
  canvas.addEventListener('pointerdown', e => { if (!inside) return; canvas.setPointerCapture(e.pointerId); if (!Object.keys(dn).length) moved = 0; dn[e.pointerId] = [e.clientX, e.clientY]; gap = 0; });
  canvas.addEventListener('pointermove', e => { const o = dn[e.pointerId]; if (!inside || !o) return; const dx = e.clientX - o[0], dy = e.clientY - o[1]; moved += Math.abs(dx) + Math.abs(dy); o[0] = e.clientX; o[1] = e.clientY; const all = Object.values(dn);
    if (all.length > 1) { const g = Math.hypot(all[0][0] - all[1][0], all[0][1] - all[1][1]); if (gap) step((g - gap) * .012); gap = g; return; }
    const k = S.cam.fov / stage.clientHeight / 57.3; yaw += dx * k * 1.25; pitch = Math.max(-1.35, Math.min(1.35, pitch + dy * k * 1.25)); aim(); ask(); });
  const up = e => { if (!dn[e.pointerId]) return; const solo = Object.keys(dn).length === 1; delete dn[e.pointerId]; if (!inside || !me.on || !solo || moved > 8 || e.type === 'pointercancel') return;
    const b = canvas.getBoundingClientRect(); ray.setFromCamera({ x: (e.clientX - b.left) / b.width * 2 - 1, y: 1 - (e.clientY - b.top) / b.height * 2 }, S.cam);
    const list = []; for (const k of ['house', 'stairin', 'furn', 'porchf', 'site', 'area', 'fence', 'pool', 'stair', 'roof', ...Object.keys(parts).filter(n => n.startsWith('o_'))]) (parts[k] || []).forEach(o => { if (o.visible && !SKIP.test(o.material.name)) list.push(o); });
    const h = ray.intersectObjects(list, false)[0], k0 = spot(me.x, me.s, me.h); if (!h || k0 < 0) return; let u = h.point.x / FT, v = h.point.z / FT; const floor = WALK.test(h.object.material.name) && Math.abs(h.face.normal.y) > .7;
    if (!floor) { const L = Math.hypot(u - me.x, v - me.s), q = Math.max(0, L - 1.2) / (L || 1); u = me.x + (u - me.x) * q; v = me.s + (v - me.s) * q; } // a wall, window or piece of furniture: walk up to it
    const to = nearest(u, v, floor ? h.point.y / FT + 8.75 : me.h, .8); if (!to) return;
    if (calm) { me.x = to[0]; me.s = to[1]; me.h = N.H(to[2]); me.go = true; } else route = findWay(k0, to[2]); last = performance.now(); ask(); };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  // walk pad: push up to walk, sideways to turn
  const pd = $('pad'), knob = $('knob'), push = e => { const b = pd.getBoundingClientRect(), r = b.width / 2; let x = (e.clientX - b.left - r) / (r * .72), y = (e.clientY - b.top - r) / (r * .72); const L = Math.hypot(x, y); if (L > 1) { x /= L; y /= L; } knob.style.transform = `translate(${x * r * .55}px,${y * r * .55}px)`; pad.f = Math.abs(y) < .18 ? 0 : -y; pad.r = Math.abs(x) < .25 ? 0 : x * .9; if (!pad.on) { pad.on = true; last = performance.now(); } ask(); };
  const drop = () => { pad.f = pad.r = 0; pad.on = false; knob.style.transform = ''; };
  pd.addEventListener('pointerdown', e => { e.preventDefault(); pd.setPointerCapture(e.pointerId); push(e); }); pd.addEventListener('pointermove', e => { if (pad.on) push(e); }); pd.addEventListener('pointerup', drop); pd.addEventListener('pointercancel', drop); pd.addEventListener('lostpointercapture', drop);
  const KEYS = { ArrowUp: 'f', KeyW: 'f', ArrowDown: 'b', KeyS: 'b', ArrowLeft: 'l', ArrowRight: 'r', KeyA: 'a', KeyD: 'd', ShiftLeft: 'fast', ShiftRight: 'fast' };
  const seen = () => { const b = stage.getBoundingClientRect(); return b.bottom > innerHeight * .25 && b.top < innerHeight * .75; };
  addEventListener('keydown', e => { const k = KEYS[e.code]; if (!k || !inside || !me.on || e.ctrlKey || e.metaKey || e.altKey || !seen()) return; if (k !== 'fast') e.preventDefault(); if (!held.size) last = performance.now(); held.add(k); ask(); });
  addEventListener('keyup', e => { const k = KEYS[e.code]; if (k) held.delete(k); }); addEventListener('blur', () => { held.clear(); drop(); });
  // in a floor view, a tap drops you into that room
  let tap = null; canvas.addEventListener('pointerdown', e => { tap = tab === 'floors' && !tap ? [e.clientX, e.clientY] : null; });
  canvas.addEventListener('pointerup', e => { const o = tap; tap = null; if (!o || tab !== 'floors' || Math.hypot(e.clientX - o[0], e.clientY - o[1]) > 8) return;
    const b = canvas.getBoundingClientRect(); ray.setFromCamera({ x: (e.clientX - b.left) / b.width * 2 - 1, y: 1 - (e.clientY - b.top) / b.height * 2 }, S.cam);
    const list = []; for (const k of ['house', 'stairin', 'furn', 'porchf', ...Object.keys(parts).filter(n => n.startsWith('o_'))]) (parts[k] || []).forEach(m => { if (m.visible && !SKIP.test(m.material.name)) list.push(m); });
    const h = ray.intersectObjects(list, false).find(i => i.point.y < S.blade.constant - .02); if (!h) return;
    const soft = /^(furn|porchf|o_)/.test(h.object.name); if (Math.abs(h.face.normal.y) < .7 || !soft && !WALK.test(h.object.material.name)) return;
    const to = h.point.clone(); to.y = (soft ? (CUT[cut] - 6.5) * FT : h.point.y) + EYE; const d = h.point.clone().sub(S.cam.position); d.y = -.12 * Math.hypot(d.x, d.z);
    mark('in'); cur = ''; inside = true; cut = 0; fly = null; lens = 60; ctl.enabled = false; S.setSun(false); S.r.toneMappingExposure = 1.2; S.cam.position.copy(to); face(d); aim(); dressTab(null, ''); $('ask').hidden = true; stand(); if (me.on) { S.cam.position.set(me.x * FT, (me.h - 8.75) * FT + EYE, me.s * FT); $('where').textContent = placeAt(me.x, me.s, me.h); } picks(); $('pad').hidden = $('where').hidden = false; last = performance.now(); size(); show(); });
  canvas.addEventListener('wheel', e => { if (inside) { e.preventDefault(); step(Math.max(-.5, Math.min(.5, -e.deltaY * .003))); } }, { passive: false });
  canvas.addEventListener('keydown', e => { const d = { ArrowLeft: [-.12, 0], ArrowRight: [.12, 0], ArrowUp: [0, -.08], ArrowDown: [0, .08] }[e.key]; if (!d || inside) return; e.preventDefault();
    if (inside) return;
    const s = new THREE.Spherical().setFromVector3(S.cam.position.clone().sub(ctl.target)); s.theta += d[0]; s.phi = Math.max(.1, Math.min(1.54, s.phi + d[1])); S.cam.position.setFromSpherical(s).add(ctl.target); ctl.update(); ask(); });
  new ResizeObserver(size).observe(stage);
  $('tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) setTab(b.dataset.tab); });
  $('views').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) { go(b.dataset.v); if (e.detail && tab === 'in') { canvas.focus({ preventScroll: true }); if (innerWidth < 700) stage.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' }); } } });
  $('opts').addEventListener('change', e => { const k = e.target.dataset.t; if (k) { on[k] = e.target.checked; show(); } });
  $('opts').addEventListener('click', e => { const b = e.target.closest('[data-rail]'); if (b) { rail.v = b.dataset.rail; document.querySelectorAll('[data-rail]').forEach(o => o.setAttribute('aria-pressed', o === b)); show(); } });
  $('picks').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; const k = b.dataset.p; chosen[k] = b.dataset.o; $('picks').querySelectorAll(`[data-p=${k}]`).forEach(o => o.setAttribute('aria-pressed', o === b)); if (WALLS[k]) { paintWall(parts, k, chosen[k]); ask(); } else show(); });
  setTab('area', true);
  (async () => {
    let inst; const nav = window.NAV ? Promise.resolve(window.NAV) : fetch('nav.json').then(r => r.json());
    inst = await fetch('plants.json').then(r => r.json());
    const r = await fetch('model.bin'); if (!r.ok) throw 0; const rd = r.body.getReader(), buf = new Uint8Array(SIZE); let got = 0;   // model.bin is the gzipped glTF model
    for (;;) { const { done, value } = await rd.read(); if (done) break; buf.set(value, got); got += value.length; $('pct').style.width = Math.min(100, 100 * got / SIZE) + '%'; }
    useNav(await nav); const bin = fflate.gunzipSync(buf);
    window.createImageBitmap = undefined;   // makes the loader read its textures through <img>, which the page's security policy allows
    new THREE.GLTFLoader().parse(bin.buffer, '', g => { parts = dress(g.scene, S); plant(g.scene, parts, inst); S.scene.add(g.scene); $('load').remove(); if (inside) stand(); show(); window.modelReady = true; }, () => fail('The model didn’t load. Reload the page to try again.'));
  })().catch(() => fail('The model didn’t load. Reload the page to try again.'));
}
}
