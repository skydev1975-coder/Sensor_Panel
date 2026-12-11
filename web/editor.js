/* Sensor_Panel editor */
(function () {
  'use strict';
  const SP = window.SP;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = SP.esc;
  const num = SP.num;
  const clone = (o) => JSON.parse(JSON.stringify(o));

  // ------------------------------------------------------------ UI icons
  const UI = {
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
    save: '<path d="M5 3h11l5 5v13H3V3z"/><path d="M7 3v6h9V3M7 21v-7h10v7"/>',
    dots: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>', redo: '<path d="M15 14l5-5-5-5"/><path d="M20 9H9a5 5 0 0 0 0 10h3"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M3 3l18 18M10.6 5.1A10.6 10.6 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7c1.7 0 3.2-.5 4.5-1.2"/>',
    screen: '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-2.7-1.1l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.6 1.6 0 0 0 3.6 14H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.1-2.7l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.6 1.6 0 0 0 10 3.6V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 2.7 1.1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0 1.1 2.7H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>',
    coffee: '<path d="M17 8h1a4 4 0 0 1 0 8h-1M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z"/><path d="M6 2v3M10 2v3M14 2v3"/>',
    front: '<rect x="8" y="8" width="13" height="13" rx="1"/><path d="M4 16V4h12"/>', back: '<rect x="3" y="3" width="13" height="13" rx="1"/><path d="M20 8v12H8"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>', down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15"/>',
    grid: '<path d="M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18"/>', magnet: '<path d="M6 3v8a6 6 0 0 0 12 0V3h-4v8a2 2 0 0 1-4 0V3z"/><path d="M6 7h4M14 7h4"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', unlock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/>',
    value: '<path d="M4 7h6M4 12h4M4 17h6"/><path d="M14 17V7l6 10V7"/>', text: '<path d="M4 6V4h16v2M12 4v16M9 20h6"/>',
    gauge: '<path d="M3.5 17a9 9 0 1 1 17 0"/><path d="M12 14l4-5"/><circle cx="12" cy="14" r="1.4"/>',
    ring: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 8 8"/>', half: '<path d="M3 17a9 9 0 0 1 18 0"/><path d="M7 17a5 5 0 0 1 10 0"/>',
    dial: '<circle cx="12" cy="12" r="9"/><path d="M12 12l-4 4M12 3v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M18.4 5.6L17 7"/>',
    bar: '<rect x="2" y="9" width="20" height="6" rx="1"/><path d="M2 12h12"/>', led: '<path d="M3 9v6M7 9v6M11 9v6M15 9v6M19 9v6"/>',
    skew: '<path d="M5 15l3-6h4l-3 6zM12 15l3-6h4l-3 6z"/>', vbar: '<rect x="9" y="2" width="6" height="20" rx="1"/><path d="M12 22V12"/>',
    graph: '<path d="M3 3v18h18"/><path d="M6 15l4-5 3 3 6-7"/>', hist: '<path d="M3 21h18M6 21v-6M10 21V9M14 21v-9M18 21V5"/>',
    bars: '<path d="M5 20V10M9 20V4M13 20v-8M17 20V7M21 20v-4"/>', image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>',
    imggauge: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 16a5 5 0 0 1 10 0M12 16l2-3"/>',
    shape: '<path d="M4 4h12l4 4v12H8l-4-4z"/>', glass: '<rect x="3" y="5" width="18" height="14" rx="4"/><path d="M7 9l3-2M7 13l6-4"/>',
    bracket: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>', stripes: '<path d="M3 15l6-6M8 15l6-6M13 15l6-6M3 9h18v6H3z"/>',
    line: '<path d="M3 12h18"/>', hex: '<path d="M7 4h10l5 8-5 8H7l-5-8z"/>', star: '<path d="M12 2l3 6.5 7 1-5 5 1.2 7L12 18l-6.2 3.5L7 14.5l-5-5 7-1z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    digit: '<path d="M7 4h10M6 5v6M18 5v6M7 12h10M6 13v6M18 13v6M7 20h10"/>',
    cpu: '<rect x="6" y="6" width="12" height="12" rx="1.5"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',
    gpu: '<rect x="2" y="6" width="20" height="11" rx="1.5"/><circle cx="9" cy="11.5" r="3"/>', ram: '<rect x="2" y="7" width="20" height="9" rx="1"/><path d="M6 10v3M10 10v3M14 10v3M18 10v3"/>',
    drive: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="12" cy="11" r="4"/>', fan: '<circle cx="12" cy="12" r="2"/><path d="M12 10c0-4 1-7 4-7 2.5 0 3 3 0 5M14 12c4 0 7 1 7 4 0 2.5-3 3-5 0M12 14c0 4-1 7-4 7-2.5 0-3-3 0-5M10 12c-4 0-7-1-7-4 0-2.5 3-3 5 0"/>',
    net: '<path d="M7 17V7M4 10l3-3 3 3M17 7v10M14 14l3 3 3-3"/>', head: '<rect x="2" y="4" width="20" height="6" rx="1"/><path d="M2 14h20M2 18h12"/>',
    alL: '<path d="M4 3v18M8 7h12v4H8zM8 14h7v4H8z"/>', alC: '<path d="M12 3v18M6 7h12v4H6zM8.5 14h7v4h-7z"/>', alR: '<path d="M20 3v18M4 7h12v4H4zM9 14h7v4H9z"/>',
    alT: '<path d="M3 4h18M7 8v12h4V8zM14 8v7h4V8z"/>', alM: '<path d="M3 12h18M7 6v12h4V6zM14 8.5v7h4v-7z"/>', alB: '<path d="M3 20h18M7 4v12h4V4zM14 9v7h4V9z"/>',
    dH: '<path d="M4 3v18M20 3v18M9 8h6v8H9z"/>', dV: '<path d="M3 4h18M3 20h18M8 9h8v6H8z"/>',
    folder: '<path d="M3 6a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>', phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  };
  const ic = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${UI[n] || ''}</svg>`;
  function paintIcons(root) {
    $$('[data-ic]', root).forEach((b) => {
      if (b._ic === b.dataset.ic) return;
      b._ic = b.dataset.ic;
      const old = b.querySelector('svg.ui');
      if (old) old.remove();
      b.insertAdjacentHTML('afterbegin', ic(b.dataset.ic).replace('<svg ', '<svg class="ui" '));
    });
  }

  // ------------------------------------------------------------ helpers
  async function api(path, opts) {
    const o = opts || {};
    const init = { method: o.method || (o.body !== undefined ? 'POST' : 'GET'), cache: 'no-store', headers: {} };
    if (o.body !== undefined) {
      if (o.raw) init.body = o.body;
      else { init.body = JSON.stringify(o.body); init.headers['Content-Type'] = 'application/json'; }
    }
    const r = await fetch(path, init);
    let j = {};
    try { j = await r.json(); } catch (e) { /* not json */ }
    if (!r.ok || j.error) throw new Error(j.error || 'Request failed (' + r.status + ')');
    return j;
  }
  let toastT;
  function toast(msg, err) {
    const t = $('#toast');
    t.textContent = msg;
    t.className = 'show' + (err ? ' err' : '');
    clearTimeout(toastT);
    toastT = setTimeout(() => (t.className = err ? 'err' : ''), err ? 4200 : 2200);
  }
  const getK = (o, k) => k.split('.').reduce((a, p) => (a == null ? undefined : a[p]), o);
  function setK(o, k, v) {
    const ps = k.split('.');
    let a = o;
    for (let i = 0; i < ps.length - 1; i++) { if (typeof a[ps[i]] !== 'object' || a[ps[i]] === null) a[ps[i]] = {}; a = a[ps[i]]; }
    if (v === '' || v === undefined || v === null) delete a[ps[ps.length - 1]];
    else a[ps[ps.length - 1]] = v;
  }

  // ------------------------------------------------------------ state
  const S = {
    theme: null, name: '', savedJson: '', sel: [], zoom: 1, live: true, preview: false,
    grid: localStorage.getItem('sp_grid') === '1', snap: localStorage.getItem('sp_snap') !== '0',
    gsize: parseInt(localStorage.getItem('sp_gsize') || '8'),
    autosave: localStorage.getItem('sp_autosave') !== '0',
    undo: [], redo: [], lastSnap: 0, lastSnapKey: '', rtab: 'item', themes: [],
  };
  const host = $('#host'), stageEl = $('#stage'), over = $('#over'), viewport = $('#viewport');
  const boxes = document.createElement('div');
  boxes.id = 'boxes';
  over.prepend(boxes);
  let stage = null;

  const feed = new SP.Feed(onData);
  function item(id) { return S.theme.items.find((i) => i.id === id); }
  function selItems() { return S.sel.map(item).filter(Boolean); }
  function isDirty() { return S.theme && JSON.stringify(S.theme) !== S.savedJson; }

  // undo -------------------------------------------------------
  function snap(key) {
    const now = Date.now();
    if (key && key === S.lastSnapKey && now - S.lastSnap < 900) { S.lastSnap = now; return; }
    S.undo.push(JSON.stringify(S.theme));
    if (S.undo.length > 150) S.undo.shift();
    S.redo = [];
    S.lastSnap = now;
    S.lastSnapKey = key || '';
  }
  function restore(json) {
    S.theme = JSON.parse(json);
    SP.currentTheme = S.theme;
    S.sel = S.sel.filter((id) => item(id));
    changed(true);
  }
  function undo() { if (!S.undo.length) return; S.redo.push(JSON.stringify(S.theme)); restore(S.undo.pop()); S.lastSnapKey = ''; }
  function redo() { if (!S.redo.length) return; S.undo.push(JSON.stringify(S.theme)); restore(S.redo.pop()); S.lastSnapKey = ''; }

  // change notifications ---------------------------------------
  let saveT, layersT;
  function changed(full) {
    document.body.classList.toggle('dirty', isDirty());
    $('#bUndo').disabled = !S.undo.length;
    $('#bRedo').disabled = !S.redo.length;
    drawOverlay();
    clearTimeout(layersT);
    layersT = setTimeout(renderLayers, 60);
    if (full) renderProps();
    status();
    if (S.autosave && isDirty()) { clearTimeout(saveT); saveT = setTimeout(() => save(true), 1500); }
  }

  // ------------------------------------------------------------ load / save
  async function loadList() {
    const L = await api('/api/themes');
    S.themes = L.themes;
    const sel = $('#themeSel');
    sel.innerHTML = L.themes.map((t) => `<option value="${esc(t.name)}">${esc(t.name)}${t.width ? ` · ${t.width}×${t.height}` : ''}</option>`).join('');
    sel.value = S.name;
    return L;
  }
  async function openTheme(name) {
    const t = await api('/api/theme/' + encodeURIComponent(name));
    t.items = t.items || [];
    t.items.forEach((i) => { if (!i.id) i.id = SP.uid(); });
    t.bg = t.bg || {};
    S.theme = t;
    SP.currentTheme = t;
    S.name = name;
    S.savedJson = JSON.stringify(t);
    S.sel = []; S.undo = []; S.redo = [];
    localStorage.setItem('sp_last', name);
    if (stage) { stage.layer.innerHTML = ''; stage.nodes = {}; stage.state = {}; }
    stage = stage || new SP.Stage(stageEl, { editor: true });
    stage.opts.base = '/themes/' + encodeURIComponent(name) + '/';
    $('#themeSel').value = name;
    $('#empty').style.display = 'none';
    document.title = name + ' · Sensor_Panel Editor';
    zoomFit();
    changed(true);
  }
  async function save(auto) {
    if (!S.theme) return;
    try {
      const json = JSON.stringify(S.theme);
      await api('/api/theme/' + encodeURIComponent(S.name), { body: S.theme });
      S.savedJson = json;
      document.body.classList.toggle('dirty', isDirty());
      $('#stSave').textContent = (auto ? 'Auto-saved ' : 'Saved ') + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      if (!auto) toast('Saved');
      loadList();
    } catch (e) { toast('Could not save: ' + e.message, true); }
  }

  // ------------------------------------------------------------ data + render loop
  function onData(D, err) {
    status();
    if (S.rtab === 'item' && S.sel.length === 1) refreshPickValues();
  }
  let lastT = performance.now();
  function frame(t) {
    const dt = Math.min(0.25, (t - lastT) / 1000);
    lastT = t;
    if (S.theme && stage) {
      stage.opts.editor = !S.preview;
      stage.render(S.theme, feed.D, feed.hist, Date.now(), dt);
    }
    requestAnimationFrame(frame);
  }

  function status() {
    const D = feed.D;
    const src = $('#stSrc');
    if (!D) src.innerHTML = '<span class="dot offline"></span>Not connected to Sensor_Panel';
    else if (D.source === 'lhm') src.innerHTML = `<span class="dot lhm"></span><b>LibreHardwareMonitor live</b> · ${D.sensors.length} sensors`;
    else if (D.source === 'offline') src.innerHTML = `<span class="dot offline"></span>LibreHardwareMonitor not answering · <a id="lhmHelp">How to fix</a>`;
    else src.innerHTML = `<span class="dot demo"></span><b>Demo values</b> · ${S.live ? `LHM not found · <a id="lhmHelp">Connect LHM</a>` : 'switch Data to Live for real sensors'}`;
    const h = $('#lhmHelp');
    if (h) h.onclick = openSettings;
    const it = selItems();
    $('#stSel').textContent = it.length === 1 ? `${it[0].name || SP.TYPES[it[0].type].name} · ${Math.round(it[0].x)}, ${Math.round(it[0].y)} · ${Math.round(it[0].w)} × ${Math.round(it[0].h)}` : it.length ? `${it.length} items selected` : '';
    $('#stZoom').textContent = Math.round(S.zoom * 100) + '%';
    $('#dLive').textContent = S.live ? 'Live' : 'Demo';
    $('#dLive').classList.toggle('on', S.live);
  }

  // ------------------------------------------------------------ zoom / grid
  function setZoom(z, anchor) {
    const old = S.zoom;
    S.zoom = Math.max(0.1, Math.min(6, z));
    const W = S.theme.width, H = S.theme.height;
    let ax, ay, sx, sy;
    if (anchor) {
      const r = host.getBoundingClientRect();
      ax = (anchor.x - r.left) / old; ay = (anchor.y - r.top) / old;
      sx = anchor.x; sy = anchor.y;
    }
    host.style.width = W * S.zoom + 'px';
    host.style.height = H * S.zoom + 'px';
    stageEl.style.transform = `scale(${S.zoom})`;
    if (anchor) {
      const r = host.getBoundingClientRect();
      viewport.scrollLeft += r.left + ax * S.zoom - sx;
      viewport.scrollTop += r.top + ay * S.zoom - sy;
    }
    drawGrid();
    drawOverlay();
    status();
  }
  function zoomFit() {
    if (!S.theme) return;
    const vw = viewport.clientWidth - 120, vh = viewport.clientHeight - 120;
    setZoom(Math.min(vw / S.theme.width, vh / S.theme.height, 2));
  }
  function drawGrid() {
    const c = $('#grid');
    c.classList.toggle('on', S.grid);
    $('#gShow').classList.toggle('on', S.grid);
    $('#gSnap').classList.toggle('on', S.snap);
    $('#gSize').value = S.gsize;
    if (!S.grid || !S.theme) return;
    const W = Math.round(S.theme.width * S.zoom), H = Math.round(S.theme.height * S.zoom);
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.clearRect(0, 0, W, H);
    const step = S.gsize * S.zoom;
    if (step < 3) return;
    for (let i = 0, x = 0; x <= W; i++, x = i * step) {
      g.fillStyle = i % 4 === 0 ? 'rgba(34,211,238,.22)' : 'rgba(255,255,255,.07)';
      g.fillRect(Math.round(x), 0, 1, H);
    }
    for (let i = 0, y = 0; y <= H; i++, y = i * step) {
      g.fillStyle = i % 4 === 0 ? 'rgba(34,211,238,.22)' : 'rgba(255,255,255,.07)';
      g.fillRect(0, Math.round(y), W, 1);
    }
  }

  // ------------------------------------------------------------ overlay
  function drawOverlay(guides) {
    if (!S.theme) return;
    const z = S.zoom;
    let h = '';
    if (!S.preview) {
      const its = selItems();
      its.forEach((it) => {
        const st = `left:${it.x * z}px;top:${it.y * z}px;width:${it.w * z}px;height:${it.h * z}px;${it.rot ? `transform:rotate(${it.rot}deg);` : ''}`;
        h += `<div class="selbox ${its.length > 1 ? 'multi' : ''} ${it.locked ? 'locked' : ''}" style="${st}"></div>`;
      });
      if (its.length === 1 && !its[0].locked) {
        const it = its[0];
        const pts = { nw: [0, 0], n: [0.5, 0], ne: [1, 0], e: [1, 0.5], se: [1, 1], s: [0.5, 1], sw: [0, 1], w: [0, 0.5] };
        const cur = { nw: 'nwse', se: 'nwse', ne: 'nesw', sw: 'nesw', n: 'ns', s: 'ns', e: 'ew', w: 'ew' };
        Object.keys(pts).forEach((k) => {
          h += `<div class="hd" data-h="${k}" style="left:${(it.x + it.w * pts[k][0]) * z}px;top:${(it.y + it.h * pts[k][1]) * z}px;cursor:${cur[k]}-resize"></div>`;
        });
      }
    }
    (guides || []).forEach((g) => {
      h += g.v ? `<div class="guide v" style="left:${g.v * z}px;top:0;bottom:0"></div>` : `<div class="guide h" style="top:${g.h * z}px;left:0;right:0"></div>`;
    });
    boxes.innerHTML = h;
  }

  // ------------------------------------------------------------ pointer interaction
  function toStage(e) {
    const r = host.getBoundingClientRect();
    return { x: (e.clientX - r.left) / S.zoom, y: (e.clientY - r.top) / S.zoom };
  }
  function hit(p) {
    const items = S.theme.items;
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      if (it.hidden || it.locked) continue;
      if (p.x >= it.x && p.x <= it.x + it.w && p.y >= it.y && p.y <= it.y + it.h) return it;
    }
    return null;
  }
  const gs = (v) => (S.snap ? Math.round(v / S.gsize) * S.gsize : Math.round(v));
  let drag = null;
  let spaceDown = false;

  viewport.addEventListener('pointerdown', (e) => {
    hideCtx();
    if (!S.theme) return;
    if (e.button === 1 || (e.button === 0 && spaceDown)) {
      drag = { mode: 'pan', sx: e.clientX, sy: e.clientY, sl: viewport.scrollLeft, st: viewport.scrollTop };
      viewport.classList.add('panning');
      viewport.setPointerCapture(e.pointerId);
      e.preventDefault();
      return;
    }
    if (e.button !== 0 || S.preview) return;
    const p = toStage(e);
    const hd = e.target.closest('.hd');
    if (hd) {
      const it = selItems()[0];
      snap('resize');
      drag = { mode: 'resize', h: hd.dataset.h, p0: p, r0: { x: it.x, y: it.y, w: it.w, h: it.h }, it };
    } else {
      const it = hit(p);
      if (it) {
        if (e.shiftKey || e.ctrlKey) {
          S.sel = S.sel.includes(it.id) ? S.sel.filter((i) => i !== it.id) : S.sel.concat(it.id);
        } else if (!S.sel.includes(it.id)) S.sel = [it.id];
        changed(true);
        const movable = selItems().filter((i) => !i.locked);
        if (S.sel.includes(it.id) && movable.length) {
          drag = { mode: 'move', p0: p, starts: movable.map((i) => ({ it: i, x: i.x, y: i.y })), moved: false };
        }
      } else {
        if (!e.shiftKey) S.sel = [];
        changed(true);
        drag = { mode: 'marquee', p0: p, base: e.shiftKey ? S.sel.slice() : [] };
      }
    }
    viewport.setPointerCapture(e.pointerId);
  });

  viewport.addEventListener('pointermove', (e) => {
    if (S.theme) {
      const p = toStage(e);
      $('#stPos').textContent = p.x >= 0 && p.y >= 0 && p.x <= S.theme.width && p.y <= S.theme.height ? `x ${Math.round(p.x)}  y ${Math.round(p.y)}` : '';
    }
    if (!drag) return;
    if (drag.mode === 'pan') {
      viewport.scrollLeft = drag.sl - (e.clientX - drag.sx);
      viewport.scrollTop = drag.st - (e.clientY - drag.sy);
      return;
    }
    const p = toStage(e);
    const tag = $('#sizeTag');
    if (drag.mode === 'move') {
      let dx = p.x - drag.p0.x, dy = p.y - drag.p0.y;
      if (!drag.moved && Math.hypot(dx, dy) * S.zoom < 3) return;
      if (!drag.moved) { snap('move'); drag.moved = true; }
      if (e.shiftKey) { if (Math.abs(dx) > Math.abs(dy)) dy = 0; else dx = 0; }
      // bounding box of moving items
      const b = bbox(drag.starts.map((s) => ({ x: s.x + dx, y: s.y + dy, w: s.it.w, h: s.it.h })));
      const guides = [];
      if (S.snap && !e.altKey) {
        const th = 6 / S.zoom;
        const others = S.theme.items.filter((i) => !S.sel.includes(i.id) && !i.hidden);
        const xs = [0, S.theme.width / 2, S.theme.width], ys = [0, S.theme.height / 2, S.theme.height];
        others.forEach((o) => { xs.push(o.x, o.x + o.w / 2, o.x + o.w); ys.push(o.y, o.y + o.h / 2, o.y + o.h); });
        const best = (cands, edges) => {
          let r = null;
          edges.forEach((ed) => cands.forEach((c) => { const d = c - ed; if (Math.abs(d) < th && (!r || Math.abs(d) < Math.abs(r.d))) r = { d, line: c }; }));
          return r;
        };
        const sx = best(xs, [b.x, b.x + b.w / 2, b.x + b.w]);
        const sy = best(ys, [b.y, b.y + b.h / 2, b.y + b.h]);
        if (sx) { dx += sx.d; guides.push({ v: sx.line }); } else dx += gs(b.x) - b.x;
        if (sy) { dy += sy.d; guides.push({ h: sy.line }); } else dy += gs(b.y) - b.y;
      }
      drag.starts.forEach((s) => { s.it.x = Math.round((s.x + dx) * 100) / 100; s.it.y = Math.round((s.y + dy) * 100) / 100; });
      drawOverlay(guides);
      const f = drag.starts[0].it;
      showTag(e, `${Math.round(f.x)}, ${Math.round(f.y)}`);
    } else if (drag.mode === 'resize') {
      const r = { ...drag.r0 }, h = drag.h;
      const dx = p.x - drag.p0.x, dy = p.y - drag.p0.y;
      if (h.includes('e')) r.w = drag.r0.w + dx;
      if (h.includes('s')) r.h = drag.r0.h + dy;
      if (h.includes('w')) { r.x = drag.r0.x + dx; r.w = drag.r0.w - dx; }
      if (h.includes('n')) { r.y = drag.r0.y + dy; r.h = drag.r0.h - dy; }
      if (e.shiftKey || drag.it.type === 'icon') {
        const ar = drag.r0.w / drag.r0.h;
        if (h === 'n' || h === 's') r.w = r.h * ar; else r.h = r.w / ar;
        if (h.includes('n')) r.y = drag.r0.y + drag.r0.h - r.h;
        if (h.includes('w')) r.x = drag.r0.x + drag.r0.w - r.w;
      }
      if (S.snap && !e.altKey) {
        if (h.includes('e')) r.w = gs(r.x + r.w) - r.x;
        if (h.includes('s')) r.h = gs(r.y + r.h) - r.y;
        if (h.includes('w')) { const nx = gs(r.x); r.w += r.x - nx; r.x = nx; }
        if (h.includes('n')) { const ny = gs(r.y); r.h += r.y - ny; r.y = ny; }
      }
      if (r.w < 4) { if (h.includes('w')) r.x -= 4 - r.w; r.w = 4; }
      if (r.h < 4) { if (h.includes('n')) r.y -= 4 - r.h; r.h = 4; }
      Object.assign(drag.it, { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.w), h: Math.round(r.h) });
      drawOverlay();
      showTag(e, `${Math.round(r.w)} × ${Math.round(r.h)}`);
    } else if (drag.mode === 'marquee') {
      const x = Math.min(p.x, drag.p0.x), y = Math.min(p.y, drag.p0.y), w = Math.abs(p.x - drag.p0.x), h = Math.abs(p.y - drag.p0.y);
      const m = $('#marquee');
      Object.assign(m.style, { display: 'block', left: x * S.zoom + 'px', top: y * S.zoom + 'px', width: w * S.zoom + 'px', height: h * S.zoom + 'px' });
      const inside = S.theme.items.filter((i) => !i.hidden && !i.locked && i.x < x + w && i.x + i.w > x && i.y < y + h && i.y + i.h > y).map((i) => i.id);
      S.sel = Array.from(new Set(drag.base.concat(inside)));
      drawOverlay();
    }
  });
  function showTag(e, t) {
    const tag = $('#sizeTag');
    const r = host.getBoundingClientRect();
    tag.style.display = 'block';
    tag.textContent = t;
    tag.style.left = e.clientX - r.left + 14 + 'px';
    tag.style.top = e.clientY - r.top + 14 + 'px';
  }
  viewport.addEventListener('pointerup', () => {
    if (!drag) return;
    const m = drag.mode;
    if (m === 'pan') viewport.classList.remove('panning');
    $('#marquee').style.display = 'none';
    $('#sizeTag').style.display = 'none';
    drag = null;
    if (m !== 'pan') changed(true);
  });
  viewport.addEventListener('dblclick', (e) => {
    const p = toStage(e);
    const it = hit(p);
    if (!it) return;
    S.sel = [it.id];
    setRTab('item');
    changed(true);
    const f = $('#props [data-k="text"], #props [data-k="label"], #props [data-k="sensor"]');
    if (f) { f.focus && f.focus(); if (f.classList.contains('pick')) f.click(); }
  });
  viewport.addEventListener('wheel', (e) => {
    if (!S.theme) return;
    if (e.ctrlKey) {
      e.preventDefault();
      setZoom(S.zoom * (e.deltaY < 0 ? 1.12 : 1 / 1.12), { x: e.clientX, y: e.clientY });
    }
  }, { passive: false });
  viewport.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    if (!S.theme || S.preview) return;
    const it = hit(toStage(e));
    if (it && !S.sel.includes(it.id)) { S.sel = [it.id]; changed(true); }
    showCtx(e.clientX, e.clientY);
  });
  // drop image files onto the canvas
  viewport.addEventListener('dragover', (e) => { e.preventDefault(); });
  viewport.addEventListener('drop', async (e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files || []).filter((f) => /^image\//.test(f.type) || /\.(svg|webp)$/i.test(f.name));
    if (!files.length) return;
    const p = toStage(e);
    snap();
    for (const f of files) {
      const src = await upload(f);
      if (!src) continue;
      const dims = await imgSize(f);
      const sc = Math.min(1, (S.theme.width * 0.8) / dims.w, (S.theme.height * 0.8) / dims.h);
      addItem('image', { src, w: Math.round(dims.w * sc), h: Math.round(dims.h * sc), x: Math.round(p.x), y: Math.round(p.y), name: f.name.replace(/\.[^.]+$/, '') }, true);
      p.x += 20; p.y += 20;
    }
  });
  function imgSize(file) {
    return new Promise((res) => {
      const u = URL.createObjectURL(file);
      const im = new Image();
      im.onload = () => { res({ w: im.naturalWidth || 200, h: im.naturalHeight || 120 }); URL.revokeObjectURL(u); };
      im.onerror = () => res({ w: 200, h: 120 });
      im.src = u;
    });
  }

  const bbox = (arr) => {
    const x = Math.min(...arr.map((a) => a.x)), y = Math.min(...arr.map((a) => a.y));
    return { x, y, w: Math.max(...arr.map((a) => a.x + a.w)) - x, h: Math.max(...arr.map((a) => a.y + a.h)) - y };
  };

  // ------------------------------------------------------------ item operations
  function addItem(type, props, noSnap) {
    if (!noSnap) snap();
    const it = Object.assign({ id: SP.uid(), type, name: '' }, props || {});
    if (!it.name) it.name = SP.TYPES[type].name;
    if (it.x === undefined) {
      // drop in the middle of what you can see
      const r = viewport.getBoundingClientRect(), hr = host.getBoundingClientRect();
      const cx = (r.left + r.width / 2 - hr.left) / S.zoom, cy = (r.top + r.height / 2 - hr.top) / S.zoom;
      it.x = Math.round(Math.max(0, Math.min(S.theme.width - it.w, cx - it.w / 2)) / 2) * 2;
      it.y = Math.round(Math.max(0, Math.min(S.theme.height - it.h, cy - it.h / 2)) / 2) * 2;
    }
    S.theme.items.push(it);
    S.sel = [it.id];
    setRTab('item');
    changed(true);
    return it;
  }
  function addModule(fn, name) {
    snap();
    const items = fn();
    const b = bbox(items);
    const r = viewport.getBoundingClientRect(), hr = host.getBoundingClientRect();
    const cx = (r.left + r.width / 2 - hr.left) / S.zoom, cy = (r.top + r.height / 2 - hr.top) / S.zoom;
    const ox = Math.round(Math.max(0, Math.min(S.theme.width - b.w, cx - b.w / 2))), oy = Math.round(Math.max(0, Math.min(S.theme.height - b.h, cy - b.h / 2)));
    items.forEach((i) => { i.id = SP.uid(); i.x += ox; i.y += oy; });
    S.theme.items.push(...items);
    S.sel = items.map((i) => i.id);
    changed(true);
    toast(`${name} added as ${items.length} separate items. Move them together, or click one to edit it.`);
  }
  function delSel() {
    if (!S.sel.length) return;
    snap();
    S.theme.items = S.theme.items.filter((i) => !S.sel.includes(i.id) || i.locked);
    S.sel = S.sel.filter((id) => item(id));
    changed(true);
  }
  function dupSel(offset) {
    const its = selItems();
    if (!its.length) return;
    snap();
    const copies = its.map((i) => Object.assign(clone(i), { id: SP.uid(), x: i.x + (offset ?? 16), y: i.y + (offset ?? 16), locked: false }));
    const maxZ = Math.max(...its.map((i) => S.theme.items.indexOf(i)));
    S.theme.items.splice(maxZ + 1, 0, ...copies);
    S.sel = copies.map((c) => c.id);
    changed(true);
  }
  function copySel() {
    const its = selItems();
    if (!its.length) return;
    localStorage.setItem('sp_clip', JSON.stringify(its));
    toast(`Copied ${its.length} item${its.length > 1 ? 's' : ''}`);
  }
  function paste() {
    let its;
    try { its = JSON.parse(localStorage.getItem('sp_clip') || '[]'); } catch (e) { its = []; }
    if (!its.length) return;
    snap();
    const copies = its.map((i) => Object.assign(i, { id: SP.uid(), x: i.x + 16, y: i.y + 16, locked: false }));
    S.theme.items.push(...copies);
    S.sel = copies.map((c) => c.id);
    localStorage.setItem('sp_clip', JSON.stringify(copies));
    changed(true);
  }
  function order(act) {
    const its = selItems();
    if (!its.length) return;
    snap();
    const arr = S.theme.items;
    const ids = new Set(S.sel);
    if (act === 'front') S.theme.items = arr.filter((i) => !ids.has(i.id)).concat(arr.filter((i) => ids.has(i.id)));
    else if (act === 'back') S.theme.items = arr.filter((i) => ids.has(i.id)).concat(arr.filter((i) => !ids.has(i.id)));
    else if (act === 'up') { for (let i = arr.length - 2; i >= 0; i--) if (ids.has(arr[i].id) && !ids.has(arr[i + 1].id)) [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]]; }
    else if (act === 'down') { for (let i = 1; i < arr.length; i++) if (ids.has(arr[i].id) && !ids.has(arr[i - 1].id)) [arr[i], arr[i - 1]] = [arr[i - 1], arr[i]]; }
    changed(true);
  }
  function nudge(dx, dy) {
    const its = selItems().filter((i) => !i.locked);
    if (!its.length) return;
    snap('nudge');
    its.forEach((i) => { i.x += dx; i.y += dy; });
    changed(false);
    renderPropsPosition();
  }
  function align(how) {
    const its = selItems().filter((i) => !i.locked);
    if (!its.length) return;
    snap();
    const b = its.length > 1 ? bbox(its) : { x: 0, y: 0, w: S.theme.width, h: S.theme.height };
    its.forEach((i) => {
      if (how === 'alL') i.x = b.x;
      if (how === 'alC') i.x = Math.round(b.x + b.w / 2 - i.w / 2);
      if (how === 'alR') i.x = b.x + b.w - i.w;
      if (how === 'alT') i.y = b.y;
      if (how === 'alM') i.y = Math.round(b.y + b.h / 2 - i.h / 2);
      if (how === 'alB') i.y = b.y + b.h - i.h;
    });
    if ((how === 'dH' || how === 'dV') && its.length > 2) {
      const h = how === 'dH';
      const s = its.slice().sort((a, c) => (h ? a.x - c.x : a.y - c.y));
      const total = s.reduce((a, i) => a + (h ? i.w : i.h), 0);
      const span = h ? b.w : b.h;
      const gap = (span - total) / (s.length - 1);
      let pos = h ? b.x : b.y;
      s.forEach((i) => { if (h) i.x = Math.round(pos); else i.y = Math.round(pos); pos += (h ? i.w : i.h) + gap; });
    }
    changed(true);
  }

  // ------------------------------------------------------------ context menu
  function showCtx(x, y) {
    const m = $('#ctx');
    const n = S.sel.length;
    const one = n === 1 ? selItems()[0] : null;
    const pasteOk = !!localStorage.getItem('sp_clip');
    m.innerHTML = (n ? `
      <button data-c="dup">Duplicate <kbd>Ctrl+D</kbd></button>
      <button data-c="copy">Copy <kbd>Ctrl+C</kbd></button>` : '') + (pasteOk ? `<button data-c="paste">Paste <kbd>Ctrl+V</kbd></button>` : '') + (n ? `
      <hr><button data-c="front">Bring to front <kbd>]</kbd></button><button data-c="back">Send to back <kbd>[</kbd></button>
      <hr><button data-c="lock">${one && one.locked ? 'Unlock' : 'Lock'}</button><button data-c="hide">Hide</button>
      <hr><button data-c="del">Delete <kbd>Del</kbd></button>` : '') + (!n && !pasteOk ? '<button data-c="none">Nothing selected</button>' : '');
    m.style.display = 'block';
    m.style.left = Math.min(x, innerWidth - 200) + 'px';
    m.style.top = Math.min(y, innerHeight - m.offsetHeight - 8) + 'px';
    m.onclick = (e) => {
      const c = e.target.closest('button');
      if (!c) return;
      const a = c.dataset.c;
      hideCtx();
      if (a === 'dup') dupSel();
      if (a === 'copy') copySel();
      if (a === 'paste') paste();
      if (a === 'front' || a === 'back') order(a);
      if (a === 'lock') { snap(); const v = !(one && one.locked); selItems().forEach((i) => (i.locked = v || undefined)); changed(true); }
      if (a === 'hide') { snap(); selItems().forEach((i) => (i.hidden = true)); S.sel = []; changed(true); }
      if (a === 'del') delSel();
    };
  }
  function hideCtx() { $('#ctx').style.display = 'none'; }
  document.addEventListener('pointerdown', (e) => { if (!e.target.closest('#ctx')) hideCtx(); });

  // ------------------------------------------------------------ left panel
  function renderAdd() {
    let h = '';
    SP.PRESETS.forEach(([title, list], gi) => {
      h += `<div class="pal-h">${esc(title)}</div><div class="pal">`;
      list.forEach((p, pi) => { h += `<button data-p="${gi}:${pi}" title="Add ${esc(p[0])}">${ic(p[1])}${esc(p[0])}</button>`; });
      h += '</div>';
    });
    h += `<div class="pal-h">Ready-made modules</div><div class="pal mod">`;
    SP.MODULES.forEach((m, i) => { h += `<button data-m="${i}" title="Add the ${esc(m[0])}: several items you can still edit one by one">${ic(m[1])}${esc(m[0])}</button>`; });
    h += `</div><div class="tip">Tip: drag your own PNG, GIF or logo files straight onto the panel.</div>`;
    const el = $('#tab-add');
    el.innerHTML = h;
    el.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b || !S.theme) return;
      if (b.dataset.p) {
        const [gi, pi] = b.dataset.p.split(':').map(Number);
        const p = SP.PRESETS[gi][1][pi];
        addItem(p[2], Object.assign(clone(p[3]), { name: p[3].name || p[0] }));
      } else if (b.dataset.m) {
        const m = SP.MODULES[+b.dataset.m];
        addModule(m[2], m[0]);
      }
    };
  }

  function renderLayers() {
    if (!S.theme) return;
    const el = $('#layers');
    const items = S.theme.items.slice().reverse();
    el.innerHTML = items.length ? items.map((it) => `
      <div class="layer ${S.sel.includes(it.id) ? 'sel' : ''} ${it.hidden ? 'hid' : ''}" data-id="${it.id}" draggable="true">
        <span class="ty">${ic((SP.TYPES[it.type] || {}).ic || 'shape')}</span>
        <span class="nm" title="Double-click to rename">${esc(it.name || (SP.TYPES[it.type] || {}).name || it.type)}</span>
        <button class="lb ${it.hidden ? 'act' : ''}" data-a="hide" title="${it.hidden ? 'Show' : 'Hide'}">${ic(it.hidden ? 'eyeoff' : 'eye')}</button>
        <button class="lb ${it.locked ? 'act' : ''}" data-a="lock" title="${it.locked ? 'Unlock' : 'Lock (can\'t be moved by mistake)'}">${ic(it.locked ? 'lock' : 'unlock')}</button>
      </div>`).join('') : '<div class="tip">No items yet. Add some from the Add tab.</div>';
    $('#layerTools').style.display = $('#tab-layers').style.display === 'none' ? 'none' : 'flex';
  }
  $('#layers').addEventListener('click', (e) => {
    const row = e.target.closest('.layer');
    if (!row) return;
    const it = item(row.dataset.id);
    const a = e.target.closest('[data-a]');
    if (a) {
      snap();
      if (a.dataset.a === 'hide') it.hidden = !it.hidden || undefined;
      if (a.dataset.a === 'lock') it.locked = !it.locked || undefined;
      changed(true);
      return;
    }
    if (e.shiftKey || e.ctrlKey) S.sel = S.sel.includes(it.id) ? S.sel.filter((i) => i !== it.id) : S.sel.concat(it.id);
    else S.sel = [it.id];
    setRTab('item');
    changed(true);
  });
  $('#layers').addEventListener('dblclick', (e) => {
    const nm = e.target.closest('.nm');
    if (!nm) return;
    const it = item(nm.parentNode.dataset.id);
    nm.innerHTML = `<input value="${esc(it.name || '')}">`;
    const inp = nm.querySelector('input');
    inp.focus(); inp.select();
    const done = () => { snap(); it.name = inp.value.trim() || it.name; changed(true); };
    inp.onkeydown = (ev) => { if (ev.key === 'Enter') inp.blur(); if (ev.key === 'Escape') { inp.value = it.name; inp.blur(); } ev.stopPropagation(); };
    inp.onblur = done;
  });
  // drag to reorder layers
  let dragRow = null;
  $('#layers').addEventListener('dragstart', (e) => { dragRow = e.target.closest('.layer'); });
  $('#layers').addEventListener('dragover', (e) => { e.preventDefault(); });
  $('#layers').addEventListener('drop', (e) => {
    e.preventDefault();
    const target = e.target.closest('.layer');
    if (!dragRow || !target || target === dragRow) return;
    snap();
    const arr = S.theme.items;
    const from = arr.findIndex((i) => i.id === dragRow.dataset.id);
    const [mv] = arr.splice(from, 1);
    const to = arr.findIndex((i) => i.id === target.dataset.id);
    const r = target.getBoundingClientRect();
    // list is reversed: dropping on the top half puts the item above (= later in array)
    arr.splice(e.clientY < r.top + r.height / 2 ? to + 1 : to, 0, mv);
    dragRow = null;
    changed(true);
  });
  $('#layerTools').addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const a = b.dataset.act;
    if (a === 'dup') dupSel(); else if (a === 'del') delSel(); else order(a);
  });
  $$('#left .tabs button').forEach((b) => (b.onclick = () => {
    $$('#left .tabs button').forEach((x) => x.classList.toggle('on', x === b));
    $('#tab-add').style.display = b.dataset.tab === 'add' ? '' : 'none';
    $('#tab-layers').style.display = b.dataset.tab === 'layers' ? '' : 'none';
    renderLayers();
  }));

  // ------------------------------------------------------------ properties
  function setRTab(t) {
    S.rtab = t;
    $$('#right .tabs button').forEach((x) => x.classList.toggle('on', x.dataset.rtab === t));
  }
  $$('#right .tabs button').forEach((b) => (b.onclick = () => { setRTab(b.dataset.rtab); renderProps(); }));

  function renderProps() {
    const el = $('#props');
    if (!S.theme) { el.innerHTML = ''; return; }
    const keepScroll = el.scrollTop;
    const openState = {};
    $$('details.grp', el).forEach((d) => (openState[d.dataset.g] = d.open));
    if (S.rtab === 'panel') {
      el.innerHTML = '';
      buildForm(el, S.theme, SP.PANEL_FIELDS(S.theme), openState, 'panel');
    } else {
      const its = selItems();
      el.innerHTML = '';
      if (!its.length) {
        el.innerHTML = `<div class="multi-note"><b>Nothing selected.</b><br>Click an item on the panel, or add one from the left. The <b>Panel</b> tab has the size, colors and background.</div>`;
      } else {
        el.insertAdjacentHTML('beforeend', `<div class="aligns">${['alL', 'alC', 'alR', 'alT', 'alM', 'alB', 'dH', 'dV'].map((a) => `<button class="btn sm" data-al="${a}" title="${{ alL: 'Align left', alC: 'Align center', alR: 'Align right', alT: 'Align top', alM: 'Align middle', alB: 'Align bottom', dH: 'Spread evenly across', dV: 'Spread evenly down' }[a]}${its.length === 1 ? ' (to the panel)' : ''}">${ic(a)}</button>`).join('')}</div>`);
        $$('[data-al]', el).forEach((b) => (b.onclick = () => align(b.dataset.al)));
        if (its.length > 1) {
          el.insertAdjacentHTML('beforeend', `<div class="multi-note"><b>${its.length} items selected.</b><br>Drag to move them together, use the align buttons above, or press Ctrl+D to duplicate them all.</div>`);
        } else {
          const it = its[0];
          el.insertAdjacentHTML('beforeend', `<div class="pal-h" style="padding-top:12px">${esc(SP.TYPES[it.type].name)}${it.locked ? ' · locked' : ''}</div>`);
          buildForm(el, it, SP.FIELDS[it.type] || [], openState, 'item');
        }
      }
    }
    paintIcons(el);
    el.scrollTop = keepScroll;
  }
  function renderPropsPosition() {
    const it = selItems()[0];
    if (!it || S.rtab !== 'item') return;
    ['x', 'y', 'w', 'h'].forEach((k) => {
      const inp = $(`#props input[data-k="${k}"]`);
      if (inp && document.activeElement !== inp) inp.value = Math.round(it[k] * 100) / 100;
    });
  }

  function buildForm(el, obj, groups, openState, scope) {
    groups.forEach((g) => {
      const d = document.createElement('details');
      d.className = 'grp';
      d.dataset.g = g.g;
      d.open = openState[g.g] !== undefined ? openState[g.g] : !!g.open;
      d.innerHTML = `<summary>${esc(g.g)}</summary><div class="fields"></div>`;
      const box = d.querySelector('.fields');
      g.f.forEach((f) => {
        if (f.show && !f.show(obj)) return;
        box.appendChild(field(obj, f, scope));
      });
      el.appendChild(d);
    });
  }

  function commit(obj, k, v, scope, rerender) {
    snap(scope + ':' + k);
    if (scope === 'panel' && (k === 'width' || k === 'height')) return resizePanel(k === 'width' ? num(v, S.theme.width) : S.theme.width, k === 'height' ? num(v, S.theme.height) : S.theme.height);
    setK(obj, k, v);
    if (k === 'convert' && v && SP.CONVERT[v] && SP.CONVERT[v].f && scope === 'item') {
      // sensible default ranges after converting units
      const defs = { 'mhz-ghz': [0, 6], 'c-f': [32, 212], 'rpm-pct': [0, 100] };
      if (defs[v] && obj.min === undefined && obj.max === undefined) { obj.min = defs[v][0]; obj.max = defs[v][1]; }
    }
    changed(rerender);
    if (k === 'x' || k === 'y' || k === 'w' || k === 'h' || k === 'name') drawOverlay();
  }

  function resizePanel(w, h) {
    w = Math.max(40, Math.min(8000, Math.round(w)));
    h = Math.max(40, Math.min(8000, Math.round(h)));
    const sx = w / S.theme.width, sy = h / S.theme.height;
    if (S.theme.__noScale !== true && localStorage.getItem('sp_scale') !== '0' && (sx !== 1 || sy !== 1)) {
      const sf = Math.min(sx, sy);
      const sizeKeys = ['size', 'valueSize', 'labelSize', 'unitSize', 'thickness', 'thickness2', 'barHeight', 'tickFontSize', 'cut', 'strokeWidth', 'topBar', 'gap2'];
      S.theme.items.forEach((i) => {
        i.x = Math.round(i.x * sx); i.y = Math.round(i.y * sy); i.w = Math.max(2, Math.round(i.w * sx)); i.h = Math.max(2, Math.round(i.h * sy));
        sizeKeys.forEach((k) => { if (typeof i[k] === 'number') i[k] = Math.round(i[k] * sf * 10) / 10; });
      });
    }
    S.theme.width = w;
    S.theme.height = h;
    zoomFit();
    changed(true);
  }

  function field(obj, f, scope) {
    const w = document.createElement('div');
    w.className = 'f' + (f.full || ['textarea', 'sensor', 'image', 'images', 'icon', 'hint', 'fonts', 'range'].includes(f.t) ? ' full' : '');
    if (f.t === 'hint') { w.className = 'hint'; w.innerHTML = f.l; return w; }
    if (f.t === 'fonts') return fontsField(w);
    const k = f.k;
    let v = getK(obj, k);
    const lab = `<label title="${esc(f.l)}">${esc(f.l)}</label>`;
    const set = (val, rr) => commit(obj, k, val, scope, rr);

    if (k === '__size') {
      const cur = S.theme.width + 'x' + S.theme.height;
      const opts = f.o();
      w.innerHTML = lab + `<select data-k="${k}">${opts.map(([a, b]) => `<option value="${a}" ${a === cur || (!a && !opts.some((o) => o[0] === cur)) ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select>`;
      w.querySelector('select').onchange = (e) => { if (!e.target.value) return; snap(); const [W, H] = e.target.value.split('x').map(Number); resizePanel(W, H); };
      return w;
    }
    if (k === '__scale') {
      const on = localStorage.getItem('sp_scale') !== '0';
      w.innerHTML = `<label class="chk"><input type="checkbox" ${on ? 'checked' : ''}> ${esc(f.l)}</label>`;
      w.querySelector('input').onchange = (e) => localStorage.setItem('sp_scale', e.target.checked ? '1' : '0');
      return w;
    }

    switch (f.t) {
      case 'num': {
        w.innerHTML = `<label class="scrub" title="${esc(f.l)} · drag left/right to change">${esc(f.l)}</label><input type="number" data-k="${k}" ${f.min !== undefined ? `min="${f.min}"` : ''} ${f.max !== undefined ? `max="${f.max}"` : ''} step="${f.step || 1}" placeholder="${esc(f.ph ?? '')}" value="${v ?? ''}">`;
        const inp = w.querySelector('input');
        const read = () => (inp.value === '' ? '' : parseFloat(inp.value));
        inp.oninput = () => { if (inp.value !== '' && !Number.isFinite(parseFloat(inp.value))) return; set(read(), false); };
        inp.onchange = () => set(read(), false);
        scrubber(w.querySelector('label'), inp, f, (val) => set(val, false));
        break;
      }
      case 'range': {
        const val = v ?? f.def ?? f.min ?? 0;
        w.innerHTML = lab + `<div class="rng"><input type="range" min="${f.min}" max="${f.max}" step="${f.step}" value="${val}"><input type="number" data-k="${k}" step="${f.step}" value="${v ?? ''}" placeholder="${f.def ?? val}"></div>`;
        const [r, n] = w.querySelectorAll('input');
        r.oninput = () => { n.value = r.value; set(parseFloat(r.value), false); };
        n.oninput = () => { if (n.value === '') return set('', false); if (Number.isFinite(parseFloat(n.value))) { r.value = n.value; set(parseFloat(n.value), false); } };
        break;
      }
      case 'text':
        w.innerHTML = lab + `<input type="text" data-k="${k}" value="${esc(v ?? '')}" placeholder="${esc(f.ph ?? '')}" spellcheck="false">`;
        w.querySelector('input').oninput = (e) => set(e.target.value, false);
        break;
      case 'textarea':
        w.innerHTML = lab + `<textarea data-k="${k}" spellcheck="false">${esc(v ?? '')}</textarea>`;
        w.querySelector('textarea').oninput = (e) => set(e.target.value, false);
        break;
      case 'check': {
        const on = v === undefined ? !!f.def : !!v;
        w.innerHTML = `<label class="chk" title="${esc(f.l)}"><input type="checkbox" data-k="${k}" ${on ? 'checked' : ''}> ${esc(f.l)}</label>`;
        w.querySelector('input').onchange = (e) => set(e.target.checked === !!f.def ? '' : e.target.checked, true);
        break;
      }
      case 'select': {
        const opts = typeof f.o === 'function' ? f.o() : f.o;
        const cur = v === undefined || v === null ? String(opts[0] ? opts[0][0] : '') : v;
        const known = opts.some(([a]) => String(a) === String(cur));
        w.innerHTML = lab + `<select data-k="${k}">${known ? '' : `<option value="${esc(cur)}" selected>${esc(cur)}</option>`}${opts.map(([a, b]) => `<option value="${esc(a)}" ${String(a) === String(cur) ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select>`;
        w.querySelector('select').onchange = (e) => set(e.target.value, true);
        break;
      }
      case 'color':
        colorField(w, f, v, set);
        break;
      case 'sensor': {
        w.innerHTML = lab + `<button class="pick" data-k="${k}" data-sensor="${esc(v || '')}"><span class="pv">${esc(sensorName(v))}</span><span class="pval"></span>${v ? '<span class="clr" title="Clear">✕</span>' : ''}</button>`;
        const b = w.querySelector('.pick');
        b.onclick = (e) => {
          if (e.target.classList.contains('clr')) { set('', true); return; }
          sensorPicker(v, (nv) => set(nv, true));
        };
        setTimeout(refreshPickValues, 0);
        break;
      }
      case 'image': {
        w.innerHTML = lab + `<button class="pick" data-k="${k}">${v ? `<img src="${esc(SP.imgUrl({ base: stage.opts.base }, v))}" style="width:22px;height:22px;object-fit:contain">` : ''}<span class="pv">${esc(v || 'Choose image…')}</span>${v ? '<span class="clr" title="Remove">✕</span>' : ''}</button>`;
        w.querySelector('.pick').onclick = (e) => {
          if (e.target.classList.contains('clr')) { set('', true); return; }
          imagePicker(false, v, (nv) => set(nv, true));
        };
        break;
      }
      case 'images': {
        const list = v || [];
        w.innerHTML = lab + `<button class="pick" data-k="${k}"><span class="pv">${list.length ? `${list.length} state images` : 'Choose state images…'}</span></button>` +
          (list.length ? `<div class="thumbs" style="margin-top:6px">${list.slice(0, 24).map((s) => `<img src="${esc(SP.imgUrl({ base: stage.opts.base }, s))}">`).join('')}</div>` : '');
        w.querySelector('.pick').onclick = () => imagePicker(true, list, (nv) => set(nv.length ? nv : '', true));
        break;
      }
      case 'icon': {
        w.innerHTML = lab + `<button class="pick" data-k="${k}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${SP.ICONS[v || 'cpu']}</svg><span class="pv">${esc(v || 'cpu')}</span></button>`;
        w.querySelector('.pick').onclick = () => iconPicker(v, (nv) => set(nv, true));
        break;
      }
    }
    return w;
  }

  function scrubber(label, inp, f, set) {
    let sx = 0, sv = 0, on = false;
    label.addEventListener('pointerdown', (e) => {
      on = true; sx = e.clientX; sv = parseFloat(inp.value || inp.placeholder) || 0;
      label.setPointerCapture(e.pointerId);
    });
    label.addEventListener('pointermove', (e) => {
      if (!on) return;
      const st = f.step || 1;
      let v = sv + Math.round((e.clientX - sx) / 3) * st * (e.shiftKey ? 10 : 1);
      if (f.min !== undefined) v = Math.max(f.min, v);
      if (f.max !== undefined) v = Math.min(f.max, v);
      v = Math.round(v * 1000) / 1000;
      inp.value = v;
      set(v);
    });
    label.addEventListener('pointerup', () => (on = false));
  }

  const COLOR_DEFAULTS = {
    color: 'accent', color2: '#ffb020', color3: '#ff2a3d', color4: '#e2e8f0', track: 'rgba(255,255,255,0.08)', valueColor: '#ffffff', labelColor: '#a1a1ab',
    unitColor: '#a1a1ab', barColor: 'accent', barTrack: 'rgba(255,255,255,0.1)', fill: 'rgba(10,14,20,0.85)', stroke: 'accent', glowColor: 'same as item',
    tickColor: 'rgba(255,255,255,0.55)', needleColor: '#ff2a3d', hubColor: '#1a1a1f', peakColor: '#ffffff', frameColor: 'accent', topBarColor: 'accent',
    gridColor: 'rgba(255,255,255,0.08)', warnColor: 'none', critColor: 'none', 'bg.color': '#05070b', 'bg.patternColor': 'accent', 'bg.color2': '#000000',
  };
  function colorField(w, f, v, set) {
    const one = S.rtab === 'item' ? selItems()[0] : null;
    let def = COLOR_DEFAULTS[f.k] || '';
    if (one && one.type === 'text' && f.k === 'color') def = '#ffffff';
    if (/color2$/i.test(f.k) && f.k !== 'color2' || (one && one.type === 'text' && f.k === 'color2') || f.k === 'fill2') def = '';
    const usable = /^(#|rgb|accent)/.test(def) ? def : '';
    const resolved = SP.col({ theme: S.theme }, v || usable, '');
    const pc = SP.parseColor(resolved);
    const hex = pc ? '#' + pc.slice(0, 3).map((x) => Math.round(x).toString(16).padStart(2, '0')).join('') : '#000000';
    w.innerHTML = `<label title="${esc(f.l)}">${esc(f.l)}</label><div class="colf">
      <span class="sw"><i style="background:${esc(resolved || 'transparent')}"></i><input type="color" value="${hex}"></span>
      <input type="text" data-k="${f.k}" value="${esc(v || '')}" placeholder="${esc(def || 'none')}" spellcheck="false">
      <button class="tok" data-t="accent" title="Use Accent 1" style="color:${esc(S.theme.accent || '#22d3ee')}">A1</button>
      <button class="tok" data-t="accent2" title="Use Accent 2" style="color:${esc(S.theme.accent2 || '#f472b6')}">A2</button></div>`;
    const [picker, txt] = w.querySelectorAll('input');
    const swatch = w.querySelector('.sw i');
    picker.oninput = () => {
      const a = pc ? pc[3] : 1;
      let out = picker.value;
      if (a < 1) { const p = SP.parseColor(out); out = `rgba(${p[0]},${p[1]},${p[2]},${a})`; }
      txt.value = out; swatch.style.background = out; set(out, false);
    };
    txt.oninput = () => { swatch.style.background = SP.col({ theme: S.theme }, txt.value, 'transparent'); set(txt.value.trim(), false); };
    w.querySelectorAll('.tok').forEach((b) => (b.onclick = () => { txt.value = b.dataset.t; swatch.style.background = SP.col({ theme: S.theme }, b.dataset.t); set(b.dataset.t, false); }));
  }

  function fontsField(w) {
    const fonts = S.theme.fonts || [];
    w.className = 'f full';
    w.innerHTML = `${fonts.map((f, i) => `<div class="pick" style="cursor:default"><span class="pv" style="font-family:'${esc(f.family)}'">${esc(f.family)}</span><span class="clr" data-i="${i}" title="Remove" style="cursor:pointer">✕</span></div>`).join('')}
      <button class="btn sm" id="addFont">${ic('plus')} Add font file (.ttf .otf .woff)</button>
      <div class="hint">Fonts you add travel with the theme when you export it.</div>`;
    w.querySelectorAll('.clr').forEach((b) => (b.onclick = () => { snap(); S.theme.fonts.splice(+b.dataset.i, 1); changed(true); }));
    w.querySelector('#addFont').onclick = () => { const fi = $('#fileFont'); fi.value = ''; fi.click(); };
    return w;
  }
  $('#fileFont').onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const src = await upload(f);
    if (!src) return;
    const family = prompt('Name for this font:', f.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' ')) || f.name;
    snap();
    S.theme.fonts = (S.theme.fonts || []).concat({ family: family.replace(/'/g, ''), src });
    changed(true);
    toast(`Font "${family}" added. Pick it in any Font list.`);
  };

  function sensorName(k) {
    if (!k) return 'Choose sensor…';
    if (k[0] === '@') return '★ ' + SP.smartLabel(k);
    const s = feed.D && feed.D.byId[k];
    return s ? `${s.hw} › ${s.name}` : k;
  }
  function refreshPickValues() {
    $$('#props .pick[data-sensor]').forEach((b) => {
      const k = b.dataset.sensor;
      const out = b.querySelector('.pval');
      if (!k || !out) return;
      const r = SP.read({ D: feed.D, theme: S.theme }, k);
      out.textContent = r.missing ? 'missing' : r.text || `${SP.fmt({}, r.value, r.unit).text} ${r.unit}`;
      out.style.color = r.missing ? 'var(--bad)' : '';
    });
  }

  // ------------------------------------------------------------ dialogs
  function modal(title, body, foot, wide) {
    const m = document.createElement('div');
    m.className = 'modal';
    m.innerHTML = `<div class="dlg ${wide ? 'wide' : ''}"><div class="dlg-h"><h2>${esc(title)}</h2><button class="btn sm icon" data-x>${ic('x')}</button></div><div class="dlg-b">${body}</div>${foot ? `<div class="dlg-f">${foot}</div>` : ''}</div>`;
    document.body.appendChild(m);
    const close = () => { m.remove(); document.removeEventListener('keydown', onKey, true); };
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    document.addEventListener('keydown', onKey, true);
    m.querySelector('[data-x]').onclick = close;
    m.addEventListener('pointerdown', (e) => { if (e.target === m) close(); });
    paintIcons(m);
    m.close = close;
    return m;
  }

  function sensorPicker(cur, done) {
    const D = feed.D;
    if (!D) return toast('Sensors are not loaded yet', true);
    const types = ['All', 'Temperature', 'Load', 'Clock', 'Power', 'Fan', 'Voltage', 'Data', 'SmallData', 'Throughput'];
    let ftype = 'All', q = '';
    const m = modal('Choose a sensor', `
      <input class="search" placeholder="Search: cpu, gpu temp, fan, core #3…" autofocus>
      <div class="chips">${types.map((t) => `<button class="chip ${t === 'All' ? 'on' : ''}" data-t="${t}">${t === 'SmallData' ? 'Memory MB' : t === 'Data' ? 'Memory GB' : t}</button>`).join('')}</div>
      <div class="slist"></div>`, '', true);
    const list = m.querySelector('.slist');
    const draw = () => {
      const ql = q.toLowerCase().split(/\s+/).filter(Boolean);
      const match = (txt) => ql.every((w) => txt.toLowerCase().includes(w));
      let h = '';
      const smartKeys = Object.keys(D.smart || {}).filter((k) => !D.smart[k].text);
      const sm = smartKeys.filter((k) => {
        const s = D.smart[k];
        const real = D.byId[s.id];
        return (ftype === 'All' || (real && real.type === ftype)) && match(s.label + ' ' + k + ' ' + (real ? real.hw : ''));
      });
      if (sm.length) {
        h += `<div class="sgrp">★ Smart sensors · work on any PC</div>`;
        sm.forEach((k) => {
          const s = D.smart[k], real = D.byId[s.id];
          h += `<div class="srow ${cur === k ? 'on' : ''}" data-k="${esc(k)}"><div><div class="sn">${esc(s.label)}</div><div class="sh">${esc(real ? real.hw + ' › ' + real.name : k)}</div></div><div class="sv">${esc(SP.fmt({}, s.value, s.unit).text)} ${esc(s.unit)}</div></div>`;
        });
      }
      const groups = {};
      D.sensors.forEach((s) => {
        if (ftype !== 'All' && s.type !== ftype) return;
        if (!match(`${s.hw} ${s.name} ${s.type}`)) return;
        (groups[s.hw] = groups[s.hw] || []).push(s);
      });
      Object.keys(groups).forEach((hw) => {
        h += `<div class="sgrp">${esc(hw)}</div>`;
        groups[hw].forEach((s) => {
          h += `<div class="srow ${cur === s.id ? 'on' : ''}" data-k="${esc(s.id)}"><div><div class="sn">${esc(s.name)}</div><div class="sh">${esc(s.type)}</div></div><div class="sv">${esc(SP.fmt({}, s.value, s.unit).text)} ${esc(s.unit)}</div></div>`;
        });
      });
      list.innerHTML = h || '<p>No sensors match.</p>';
    };
    draw();
    m.querySelector('.search').oninput = (e) => { q = e.target.value; draw(); };
    m.querySelector('.chips').onclick = (e) => {
      const c = e.target.closest('.chip');
      if (!c) return;
      ftype = c.dataset.t;
      $$('.chip', m).forEach((x) => x.classList.toggle('on', x === c));
      draw();
    };
    list.onclick = (e) => { const r = e.target.closest('.srow'); if (!r) return; m.close(); done(r.dataset.k); };
    setTimeout(() => m.querySelector('.search').focus(), 30);
  }

  async function upload(file) {
    try {
      const r = await api(`/api/upload?theme=${encodeURIComponent(S.name)}&file=${encodeURIComponent(file.name)}`, { body: file, raw: true });
      return r.src;
    } catch (e) { toast(`${file.name}: ${e.message}`, true); return null; }
  }

  async function imagePicker(multi, cur, done) {
    let files = [];
    let chosen = multi ? (cur || []).slice() : cur ? [cur] : [];
    const m = modal(multi ? 'Choose state images' : 'Choose an image', `
      <p>${multi ? 'Click images in order, from the <b>lowest</b> value to the <b>highest</b>. Upload many at once: they get sorted by file name.' : 'Pick an image from this theme, or upload a new one (PNG, JPG, GIF, WEBP, SVG).'}</p>
      <div style="display:flex;gap:8px;margin-bottom:12px"><button class="btn" data-up>${ic('plus')} Upload…</button>${multi ? '<button class="btn" data-clear>Clear order</button><button class="btn" data-all>Use all, sorted by name</button>' : ''}</div>
      <div class="imgs"></div>`, multi ? '<button class="btn primary" data-ok>Use these</button>' : '', true);
    const grid = m.querySelector('.imgs');
    const base = stage.opts.base;
    const draw = () => {
      grid.innerHTML = files.length ? files.map((f) => {
        const i = chosen.indexOf(f);
        return `<div class="imgc ${i >= 0 ? 'on' : ''}" data-f="${esc(f)}">${multi && i >= 0 ? `<span class="n">${i + 1}</span>` : ''}<img src="${esc(SP.imgUrl({ base }, f))}" loading="lazy"><span>${esc(f.split('/').pop())}</span></div>`;
      }).join('') : '<p>No images in this theme yet. Click Upload.</p>';
    };
    const load = async () => { const r = await api('/api/assets/' + encodeURIComponent(S.name)); files = r.files.filter((f) => f.startsWith('images/')); draw(); };
    await load();
    const natural = (a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
    m.querySelector('[data-up]').onclick = () => {
      const fi = $('#fileImg');
      fi.value = '';
      fi.multiple = true;
      fi.onchange = async () => {
        const list = Array.from(fi.files).sort((a, b) => natural(a.name, b.name));
        const added = [];
        for (const f of list) { const s = await upload(f); if (s) added.push(s); }
        await load();
        if (multi) { chosen = chosen.concat(added.filter((s) => !chosen.includes(s))); draw(); }
        else if (added[0]) { m.close(); done(added[0]); }
      };
      fi.click();
    };
    if (multi) {
      m.querySelector('[data-clear]').onclick = () => { chosen = []; draw(); };
      m.querySelector('[data-all]').onclick = () => { chosen = files.slice().sort(natural); draw(); };
      m.querySelector('[data-ok]').onclick = () => { m.close(); done(chosen); };
    }
    grid.onclick = (e) => {
      const c = e.target.closest('.imgc');
      if (!c) return;
      const f = c.dataset.f;
      if (!multi) { m.close(); done(f); return; }
      const i = chosen.indexOf(f);
      if (i >= 0) chosen.splice(i, 1); else chosen.push(f);
      draw();
    };
  }

  function iconPicker(cur, done) {
    const m = modal('Choose an icon', `<div class="iconsel">${Object.keys(SP.ICONS).map((k) => `<button class="${k === cur ? 'on' : ''}" data-i="${k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${SP.ICONS[k]}</svg>${k}</button>`).join('')}</div>
      <p style="margin-top:12px">Want a brand logo? Add it as an <b>Image</b> (drag the file onto the panel).</p>`, '', true);
    m.querySelector('.iconsel').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; m.close(); done(b.dataset.i); };
  }

  function newDialog() {
    const sizes = SP.SIZES.map((s) => `<option value="${s[0]}x${s[1]}" ${s[0] === 1024 && s[1] === 600 ? 'selected' : ''}>${esc(s[2])}</option>`).join('');
    const m = modal('New theme', `
      <div class="fields">
        <div class="f full"><label>Name</label><input type="text" id="nName" value="My Panel" spellcheck="false"></div>
        <div class="f full"><label>Screen size</label><select id="nSize">${sizes}</select></div>
      </div>
      <p style="margin:14px 0 8px"><b>Start from</b></p>
      <div class="tplgrid">${['', ...S.themes.map((t) => t.name)].map((n, i) => `<div class="tpl ${i === 0 ? 'on' : ''}" data-n="${esc(n)}"><b>${n ? esc(n) : 'Blank'}</b><span>${n ? 'copy of this theme' : 'empty dark panel'}</span></div>`).join('')}</div>`,
      '<button class="btn primary" data-ok>Create</button>');
    let from = '';
    m.querySelector('.tplgrid').onclick = (e) => { const t = e.target.closest('.tpl'); if (!t) return; from = t.dataset.n; $$('.tpl', m).forEach((x) => x.classList.toggle('on', x === t)); };
    m.querySelector('[data-ok]').onclick = async () => {
      const name = $('#nName', m).value.trim();
      if (!/^[A-Za-z0-9 _.\-]{1,60}$/.test(name)) return toast('Use letters, numbers, spaces, - _ or . in the name', true);
      if (S.themes.some((t) => t.name.toLowerCase() === name.toLowerCase())) return toast('That name is taken', true);
      const [W, H] = $('#nSize', m).value.split('x').map(Number);
      try {
        if (from) {
          await api('/api/theme-copy', { body: { from, to: name } });
          const t = await api('/api/theme/' + encodeURIComponent(name));
          if (t.width !== W || t.height !== H) {
            S.theme = t; // reuse the scaler
            const sx = W / t.width, sy = H / t.height, sf = Math.min(sx, sy);
            t.items.forEach((i) => {
              i.x = Math.round(i.x * sx); i.y = Math.round(i.y * sy); i.w = Math.round(i.w * sx); i.h = Math.round(i.h * sy);
              ['size', 'valueSize', 'labelSize', 'unitSize', 'thickness', 'thickness2', 'barHeight', 'tickFontSize', 'cut', 'topBar'].forEach((k) => { if (typeof i[k] === 'number') i[k] = Math.round(i[k] * sf * 10) / 10; });
            });
            t.width = W; t.height = H;
            await api('/api/theme/' + encodeURIComponent(name), { body: t });
          }
        } else {
          await api('/api/theme/' + encodeURIComponent(name), { body: { version: 1, width: W, height: H, accent: '#22d3ee', accent2: '#f472b6', accent3: '#e2e8f0', font: 'Rajdhani', bg: { color: '#05070b', pattern: 'grid', patternOpacity: 0.05 }, items: [] } });
        }
        m.close();
        await loadList();
        await openTheme(name);
        toast(`"${name}" created`);
      } catch (e) { toast(e.message, true); }
    };
    setTimeout(() => $('#nName', m).select(), 30);
  }

  function moreMenu() {
    const m = modal('Theme: ' + S.name, `
      <div class="mons">
        <button class="btn" data-a="saveas">${ic('copy')} Save as a new theme…</button>
        <button class="btn" data-a="rename">${ic('text')} Rename…</button>
        <button class="btn" data-a="export">${ic('down')} Export as .zip (to share or back up)</button>
        <button class="btn" data-a="import">${ic('up')} Import a theme .zip…</button>
        <button class="btn" data-a="folder">${ic('folder')} Open this theme's folder</button>
        <button class="btn danger" data-a="delete">${ic('trash')} Delete this theme</button>
      </div>`);
    m.querySelector('.mons').onclick = async (e) => {
      const b = e.target.closest('[data-a]');
      if (!b) return;
      const a = b.dataset.a;
      try {
        if (a === 'saveas' || a === 'rename') {
          const nn = (prompt(a === 'saveas' ? 'Name for the copy:' : 'New name:', S.name + (a === 'saveas' ? ' copy' : '')) || '').trim();
          if (!nn) return;
          if (!/^[A-Za-z0-9 _.\-]{1,60}$/.test(nn)) return toast('Use letters, numbers, spaces, - _ or . in the name', true);
          await save(true);
          await api(a === 'saveas' ? '/api/theme-copy' : '/api/theme-rename', { body: { from: S.name, to: nn } });
          m.close();
          await loadList();
          await openTheme(nn);
          toast(a === 'saveas' ? 'Saved as ' + nn : 'Renamed');
        }
        if (a === 'export') { await save(true); location.href = '/api/export/' + encodeURIComponent(S.name); toast('Downloading ' + S.name + '.sppanel.zip'); }
        if (a === 'import') { const fi = $('#fileZip'); fi.value = ''; fi.click(); m.close(); }
        if (a === 'folder') { await api('/api/open-folder', { body: { theme: S.name } }); m.close(); }
        if (a === 'delete') {
          if (S.themes.length < 2) return toast('Keep at least one theme', true);
          if (!confirm(`Delete "${S.name}"? It moves to the themes_deleted folder, so you can still get it back.`)) return;
          await api('/api/theme-delete', { body: { name: S.name } });
          m.close();
          S.savedJson = JSON.stringify(S.theme);
          const L = await loadList();
          await openTheme(L.themes[0].name);
          toast('Theme deleted');
        }
      } catch (err) { toast(err.message, true); }
    };
  }
  $('#fileZip').onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      const r = await api('/api/import', { body: f, raw: true });
      await loadList();
      await openTheme(r.name);
      toast('Imported "' + r.name + '"');
    } catch (err) { toast(err.message, true); }
  };

  async function showDialog() {
    const [M, info, st] = await Promise.all([api('/api/monitors'), api('/api/info'), api('/api/settings')]);
    let mon = st.monitor || 1;
    const phoneUrl = `http://${info.ip}:${info.port}/panel?theme=${encodeURIComponent(S.name)}`;
    const m = modal('Show panel', `
      <p>Shows <b>${esc(S.name)}</b> full screen. Changes you save show up on it right away.</p>
      <div class="mons">${M.monitors.map((x) => `<div class="mon ${x.index === mon ? 'on' : ''}" data-i="${x.index}"><div class="mi">${x.index}</div><div><b>${esc(x.label)}</b><div style="color:var(--dim)">position ${x.x}, ${x.y}</div></div></div>`).join('')}</div>
      <p style="margin-top:16px"><b>${ic('phone').replace('<svg', '<svg style="width:16px;height:16px;vertical-align:-3px"')} Phone or tablet</b></p>
      <label class="chk"><input type="checkbox" id="remoteOn" ${info.remote ? 'checked' : ''}> Let devices on my Wi-Fi open the panel</label>
      <div id="remoteBox" style="${info.remote ? '' : 'display:none'}"><p style="margin:6px 0">Open this address in the phone's browser, then tap twice for full screen:</p><div class="url"><span style="flex:1">${esc(phoneUrl)}</span><button class="btn sm" data-copy>Copy</button></div>
      <p style="margin-top:6px;font-size:12px">If it doesn't load, allow Python through Windows Firewall when Windows asks.</p></div>
      ${info.browser ? '' : '<p style="color:var(--warn)">Edge or Chrome was not found, so the panel opens in your default browser. Press F11 there for full screen.</p>'}`,
      '<button class="btn" data-close>Close panel</button><button class="btn primary" data-show>Show on screen</button>');
    m.querySelector('.mons').onclick = (e) => { const c = e.target.closest('.mon'); if (!c) return; mon = +c.dataset.i; $$('.mon', m).forEach((x) => x.classList.toggle('on', x === c)); };
    m.querySelector('[data-show]').onclick = async () => {
      await save(true);
      await api('/api/show', { body: { theme: S.name, monitor: mon } });
      toast('Panel opened on screen ' + mon + '. Wrong screen? Drag it over and double-click it. Alt+F4 closes it.');
      m.close();
    };
    m.querySelector('[data-close]').onclick = async () => { await api('/api/hide', { body: {} }); toast('Panel closed'); };
    const cb = $('#remoteOn', m);
    cb.onchange = async () => {
      await api('/api/settings', { body: { remote: cb.checked } });
      $('#remoteBox', m).style.display = cb.checked ? '' : 'none';
      toast(cb.checked ? 'Phones on your Wi-Fi can now open the panel' : 'Phone access turned off');
    };
    const cp = m.querySelector('[data-copy]');
    if (cp) cp.onclick = () => { navigator.clipboard.writeText(phoneUrl).then(() => toast('Address copied')); };
  }

  async function openSettings() {
    const st = await api('/api/settings');
    const info = await api('/api/info');
    const m = modal('Settings', `
      <p><b>Connect LibreHardwareMonitor:</b> open LHM, then click <b>Options › Remote Web Server › Run</b>. That's all.
      <a href="#" data-lhm style="color:var(--acc)">Get LibreHardwareMonitor</a></p>
      <div class="fields">
        <div class="f full"><label>LHM address</label><input type="text" id="sUrl" value="${esc(st.lhm_url)}" spellcheck="false"></div>
        <div class="f"><label>LHM user (if set)</label><input type="text" id="sUser" value="${esc(st.lhm_user || '')}"></div>
        <div class="f"><label>LHM password</label><input type="text" id="sPass" placeholder="${st.has_pass ? '(saved)' : ''}" style="-webkit-text-security:disc"></div>
        <div class="f"><label>Sensor data</label><select id="sSrc"><option value="auto">Live, demo if LHM is off</option><option value="lhm">Live only</option><option value="demo">Demo values</option></select></div>
        <div class="f"><label>App port</label><input type="number" id="sPort" value="${st.port}"></div>
        <div class="f full"><label class="chk"><input type="checkbox" id="sOpen" ${st.open_editor !== false ? 'checked' : ''}> Open the editor when Sensor_Panel starts</label></div>
        <div class="f full"><label class="chk"><input type="checkbox" id="sAuto" ${S.autosave ? 'checked' : ''}> Auto-save while I edit</label></div>
        <div class="f full"><label class="chk"><input type="checkbox" id="sBoot" ${st.autostart ? 'checked' : ''}> Start with Windows and show the panel</label></div>
      </div>
      <p style="margin-top:14px"><b>Status:</b> <span id="sStat">${esc(feed.D ? (feed.D.source === 'lhm' ? 'Connected to LHM' : feed.D.source === 'demo' ? 'Using demo values' : 'LHM not answering') : 'checking')}</span></p>
      <p style="font-size:12px;color:var(--dim)">${esc(info.app)} ${esc(info.version)} · by skyDev · Anti Ripple</p>`,
      '<button class="btn danger" data-quit>Quit Sensor_Panel</button><span class="grow"></span><button class="btn" data-test>Test connection</button><button class="btn primary" data-ok>Save</button>');
    $('#sSrc', m).value = st.source || 'auto';
    m.querySelector('[data-lhm]').onclick = (e) => { e.preventDefault(); api('/api/open-url', { body: { url: info.links.lhm } }); };
    const collect = () => {
      const b = { lhm_url: $('#sUrl', m).value.trim(), lhm_user: $('#sUser', m).value.trim(), source: $('#sSrc', m).value, open_editor: $('#sOpen', m).checked, autostart: $('#sBoot', m).checked };
      if ($('#sPass', m).value) b.lhm_pass = $('#sPass', m).value;
      const p = parseInt($('#sPort', m).value);
      if (p >= 1024 && p <= 65535) b.port = p;
      return b;
    };
    m.querySelector('[data-test]').onclick = async () => {
      await api('/api/settings', { body: collect() });
      const D = await api('/api/sensors');
      $('#sStat', m).textContent = D.source === 'lhm' ? `Connected to LHM · ${D.sensors.length} sensors` : D.source === 'demo' ? `LHM not found, using demo values (${D.error || 'no answer'})` : `LHM not answering (${D.error || 'no answer'})`;
    };
    m.querySelector('[data-ok]').onclick = async () => {
      const b = collect();
      S.autosave = $('#sAuto', m).checked;
      localStorage.setItem('sp_autosave', S.autosave ? '1' : '0');
      S.live = b.source !== 'demo';
      const r = await api('/api/settings', { body: b });
      m.close();
      if (b.port && b.port !== st.port) { toast('Restarting on the new port…'); setTimeout(() => (location.href = `http://127.0.0.1:${b.port}/editor`), 1500); }
      else toast('Settings saved');
      status();
    };
    m.querySelector('[data-quit]').onclick = async () => {
      if (isDirty()) await save(true);
      await api('/api/quit', { body: {} }).catch(() => {});
      document.body.innerHTML = '<div style="display:flex;height:100vh;align-items:center;justify-content:center;font:700 18px Rajdhani,sans-serif;color:#8b93a7">Sensor_Panel is closed. You can close this window.</div>';
    };
  }

  async function supportDialog() {
    const info = await api('/api/info');
    const L = info.links;
    const m = modal('Support skyDev', `
      <p>Sensor_Panel is free. If you enjoy it, a coffee keeps new features coming.</p>
      <div class="mons">
        <button class="btn primary" data-u="${esc(L.coffee)}">${ic('coffee')} Buy Me a Coffee</button>
        <button class="btn" data-u="${esc(L.card)}">Donate by card (Square)</button>
        <div class="url"><span style="flex:1">₿ ${esc(L.bitcoin)}</span><button class="btn sm" data-btc>Copy</button></div>
        <button class="btn" data-u="${esc(L.site)}">More free apps · Anti Ripple</button>
      </div>`);
    m.querySelector('.mons').onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.u) api('/api/open-url', { body: { url: b.dataset.u } });
      if (b.hasAttribute('data-btc')) navigator.clipboard.writeText(L.bitcoin).then(() => toast('Bitcoin address copied'));
    };
  }

  function helpDialog() {
    modal('Shortcuts & tips', `<div class="kbd">
      <kbd>Click / Shift+Click</kbd><span>Select / add to selection</span>
      <kbd>Drag on empty space</kbd><span>Select many with a box</span>
      <kbd>Arrows</kbd><span>Nudge 1 px · Shift = 10 px · Alt = 50 px</span>
      <kbd>Shift while dragging</kbd><span>Move straight / keep shape when resizing</span>
      <kbd>Alt while dragging</kbd><span>Turn off snapping for a moment</span>
      <kbd>Ctrl+C / Ctrl+V</kbd><span>Copy / paste (works between themes)</span>
      <kbd>Ctrl+D</kbd><span>Duplicate</span>
      <kbd>Del</kbd><span>Delete</span>
      <kbd>Ctrl+Z / Ctrl+Y</kbd><span>Undo / redo</span>
      <kbd>Ctrl+S</kbd><span>Save</span>
      <kbd>[ and ]</kbd><span>Send back / bring forward</span>
      <kbd>Ctrl+Wheel, + / -</kbd><span>Zoom · 0 = fit · 1 = 100%</span>
      <kbd>Space+Drag</kbd><span>Move around the canvas</span>
      <kbd>G</kbd><span>Show grid</span>
      <kbd>Double-click item</kbd><span>Edit its text or sensor</span>
      <kbd>Right-click</kbd><span>More options</span></div>
      <p style="margin-top:14px"><b>Smart sensors (★)</b> find your CPU, GPU, drives and fans on any PC, so themes work everywhere.
      <b>Drag image files</b> onto the panel to add backgrounds, logos and art. Drag a label left or right to change its number.</p>`);
  }

  // ------------------------------------------------------------ keyboard
  document.addEventListener('keydown', (e) => {
    if (e.key === ' ' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { spaceDown = true; viewport.classList.add('pan'); }
    if (document.querySelector('.modal')) return;
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    const ctrl = e.ctrlKey || e.metaKey;
    if (ctrl && e.key.toLowerCase() === 's') { e.preventDefault(); save(); return; }
    if (typing) return;
    if (!S.theme) return;
    const k = e.key;
    if (ctrl && k.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); }
    else if (ctrl && k.toLowerCase() === 'y') { e.preventDefault(); redo(); }
    else if (ctrl && k.toLowerCase() === 'd') { e.preventDefault(); dupSel(); }
    else if (ctrl && k.toLowerCase() === 'c') { copySel(); }
    else if (ctrl && k.toLowerCase() === 'x') { copySel(); delSel(); }
    else if (ctrl && k.toLowerCase() === 'v') { paste(); }
    else if (ctrl && k.toLowerCase() === 'a') { e.preventDefault(); S.sel = S.theme.items.filter((i) => !i.locked && !i.hidden).map((i) => i.id); changed(true); }
    else if (k === 'Delete' || k === 'Backspace') { e.preventDefault(); delSel(); }
    else if (k === 'Escape') { S.sel = []; changed(true); }
    else if (k.startsWith('Arrow')) {
      e.preventDefault();
      const st = e.altKey ? 50 : e.shiftKey ? 10 : 1;
      nudge(k === 'ArrowLeft' ? -st : k === 'ArrowRight' ? st : 0, k === 'ArrowUp' ? -st : k === 'ArrowDown' ? st : 0);
    }
    else if (k === ']') order(ctrl ? 'front' : 'up');
    else if (k === '[') order(ctrl ? 'back' : 'down');
    else if (k === '+' || k === '=') setZoom(S.zoom * 1.2);
    else if (k === '-') setZoom(S.zoom / 1.2);
    else if (k === '0') zoomFit();
    else if (k === '1') setZoom(1);
    else if (k.toLowerCase() === 'g') { S.grid = !S.grid; localStorage.setItem('sp_grid', S.grid ? '1' : '0'); drawGrid(); }
  });
  document.addEventListener('keyup', (e) => { if (e.key === ' ') { spaceDown = false; viewport.classList.remove('pan'); } });

  // ------------------------------------------------------------ top bar
  $('#bNew').onclick = newDialog;
  $('#bSave').onclick = () => save();
  $('#bMore').onclick = moreMenu;
  $('#bUndo').onclick = undo;
  $('#bRedo').onclick = redo;
  $('#bPreview').onclick = () => { S.preview = !S.preview; $('#bPreview').classList.toggle('on', S.preview); $('#bPreview').lastChild.textContent = S.preview ? 'Editing off' : 'Preview'; drawOverlay(); };
  $('#bShow').onclick = showDialog;
  $('#bSettings').onclick = openSettings;
  $('#bHelp').onclick = helpDialog;
  $('#bSupport').onclick = supportDialog;
  $('#themeSel').onchange = async (e) => {
    const n = e.target.value;
    if (isDirty()) await save(true);
    openTheme(n).catch((err) => toast(err.message, true));
  };
  $('#zIn').onclick = () => setZoom(S.zoom * 1.2);
  $('#zOut').onclick = () => setZoom(S.zoom / 1.2);
  $('#zFit').onclick = zoomFit;
  $('#z100').onclick = () => setZoom(1);
  $('#gShow').onclick = () => { S.grid = !S.grid; localStorage.setItem('sp_grid', S.grid ? '1' : '0'); drawGrid(); };
  $('#gSnap').onclick = () => { S.snap = !S.snap; localStorage.setItem('sp_snap', S.snap ? '1' : '0'); drawGrid(); };
  $('#gSize').onchange = (e) => { S.gsize = +e.target.value; localStorage.setItem('sp_gsize', S.gsize); drawGrid(); };
  $('#dLive').onclick = async () => {
    S.live = !S.live;
    await api('/api/settings', { body: { source: S.live ? 'auto' : 'demo' } });
    status();
  };
  addEventListener('resize', () => drawOverlay());
  addEventListener('beforeunload', (e) => { if (isDirty() && !S.autosave) { e.preventDefault(); e.returnValue = ''; } });

  // ------------------------------------------------------------ start
  async function init() {
    paintIcons(document);
    renderAdd();
    drawGrid();
    try {
      const st = await api('/api/settings');
      S.live = st.source !== 'demo';
      const L = await loadList();
      if (!L.themes.length) {
        await api('/api/theme/My Panel', { body: { version: 1, width: 1024, height: 600, accent: '#22d3ee', accent2: '#f472b6', font: 'Rajdhani', bg: { color: '#05070b' }, items: [] } });
        await loadList();
      }
      const want = localStorage.getItem('sp_last');
      const pickName = S.themes.some((t) => t.name === want) ? want : S.themes.some((t) => t.name === L.current) ? L.current : S.themes[0].name;
      await openTheme(pickName);
    } catch (e) {
      $('#empty').style.display = 'flex';
      $('#empty').textContent = 'Could not reach Sensor_Panel. Is it running? (' + e.message + ')';
    }
    feed.start(1000);
    requestAnimationFrame(frame);
  }
  init();
})();
