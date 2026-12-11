/* Sensor_Panel renderer - draws every item as crisp vector SVG/HTML.
   Shared by the editor and the panel display. */
(function () {
  'use strict';
  const SP = (window.SP = window.SP || {});

  // ------------------------------------------------------------ helpers
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const num = (v, d) => { const n = parseFloat(v); return Number.isFinite(n) ? n : d; };
  const has = (v) => v !== undefined && v !== null && v !== '' && Number.isFinite(parseFloat(v));
  const r2 = (v) => Math.round(v * 100) / 100;
  SP.esc = esc; SP.clamp = clamp; SP.num = num;

  SP.FONTS = ['Rajdhani', 'Orbitron', 'Saira Condensed', 'Teko', 'Exo 2', 'Share Tech Mono', 'Audiowide', 'DSEG7', 'DSEG14',
    'Segoe UI', 'Arial', 'Bahnschrift', 'Consolas', 'Impact', 'Verdana'];

  function parseColor(c) {
    if (!c) return null;
    c = String(c).trim();
    let m = c.match(/^#([0-9a-f]{3,8})$/i);
    if (m) {
      let h = m[1];
      if (h.length === 3 || h.length === 4) h = h.split('').map((x) => x + x).join('');
      const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
      return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), a];
    }
    m = c.match(/^rgba?\(([^)]+)\)$/i);
    if (m) {
      const p = m[1].split(/[ ,/]+/).filter(Boolean).map(parseFloat);
      return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
    }
    return null;
  }
  function mix(a, b, t) {
    const A = parseColor(a), B = parseColor(b);
    if (!A || !B) return t < 0.5 ? a : b;
    const k = (i) => A[i] + (B[i] - A[i]) * t;
    return `rgba(${Math.round(k(0))},${Math.round(k(1))},${Math.round(k(2))},${r2(k(3))})`;
  }
  function alpha(c, a) {
    const A = parseColor(c);
    if (!A) return c;
    return `rgba(${A[0]},${A[1]},${A[2]},${r2(A[3] * a)})`;
  }
  SP.parseColor = parseColor; SP.mix = mix; SP.alpha = alpha;

  // theme color tokens: "accent", "accent2", "accent3"
  function col(ctx, c, fallback) {
    if (c === undefined || c === null || c === '') c = fallback;
    if (c === 'accent') return ctx.theme.accent || '#22d3ee';
    if (c === 'accent2') return ctx.theme.accent2 || '#f472b6';
    if (c === 'accent3') return ctx.theme.accent3 || '#e2e8f0';
    return c || 'transparent';
  }
  SP.col = col;

  // ------------------------------------------------------------ data
  // ctx.D = payload from /api/sensors, prepared with SP.prepare()
  SP.prepare = function (P) {
    const byId = {};
    (P.sensors || []).forEach((s) => (byId[s.id] = s));
    P.byId = byId;
    return P;
  };

  // returns {value, unit, label, text, missing}
  SP.read = function (ctx, key) {
    const D = ctx.D;
    if (!key) return { missing: true, value: 0, unit: '', label: '' };
    if (!D) return { missing: true, value: 0, unit: '', label: key };
    if (key[0] === '@') {
      const s = D.smart && D.smart[key];
      if (!s) return { missing: true, value: 0, unit: '', label: SP.smartLabel(key) };
      const live = s.id && D.byId[s.id];
      return { value: live ? live.value : s.value, unit: live ? live.unit : s.unit, label: s.label, text: s.text, key, missing: false };
    }
    const s = D.byId[key];
    if (!s) return { missing: true, value: 0, unit: '', label: key.split('/').pop() };
    return { value: s.value, unit: s.unit, label: s.name, hw: s.hw, key, missing: false };
  };

  SP.SMART_LABELS = {
    '@cpu.temp': 'CPU Temperature', '@cpu.load': 'CPU Load', '@cpu.clock': 'CPU Clock', '@cpu.power': 'CPU Power', '@cpu.voltage': 'CPU Voltage',
    '@gpu.temp': 'GPU Temperature', '@gpu.hotspot': 'GPU Hot Spot', '@gpu.load': 'GPU Load', '@gpu.clock': 'GPU Clock', '@gpu.memclock': 'GPU Memory Clock',
    '@gpu.power': 'GPU Power', '@gpu.fan': 'GPU Fan', '@gpu.vram.load': 'VRAM Load', '@gpu.vram.used': 'VRAM Used', '@gpu.vram.total': 'VRAM Total',
    '@ram.load': 'RAM Load', '@ram.used': 'RAM Used', '@ram.free': 'RAM Available', '@ram.total': 'RAM Total',
    '@gpu.vram.used.gb': 'VRAM Used (GB)', '@gpu.vram.total.gb': 'VRAM Total (GB)', '@board.temp': 'Motherboard Temp', '@fan.cpu': 'CPU Fan', '@fan.pump': 'Pump',
    '@net.down': 'Download', '@net.up': 'Upload',
  };
  for (let i = 1; i <= 6; i++) {
    SP.SMART_LABELS[`@drive${i}.temp`] = `Drive ${i} Temp`; SP.SMART_LABELS[`@drive${i}.used`] = `Drive ${i} Used`;
    SP.SMART_LABELS[`@drive${i}.read`] = `Drive ${i} Read`; SP.SMART_LABELS[`@drive${i}.write`] = `Drive ${i} Write`;
  }
  for (let i = 1; i <= 8; i++) SP.SMART_LABELS[`@fan${i}`] = `Fan ${i}`;
  SP.smartLabel = (k) => SP.SMART_LABELS[k] || k;

  // smooth animation of values
  SP.Anim = function () {
    this.shown = {};
    this.target = {};
  };
  SP.Anim.prototype.get = function (key, target, smooth, dt) {
    if (!Number.isFinite(target)) return target;
    if (!smooth) { this.shown[key] = target; return target; }
    const cur = this.shown[key];
    if (cur === undefined || !Number.isFinite(cur)) { this.shown[key] = target; return target; }
    const k = 1 - Math.exp(-dt * 7);
    const v = cur + (target - cur) * k;
    this.shown[key] = Math.abs(v - target) < 1e-4 * Math.max(1, Math.abs(target)) ? target : v;
    return this.shown[key];
  };

  // value history for graphs
  SP.History = function (cap) {
    this.cap = cap || 900;
    this.data = {};
  };
  SP.History.prototype.push = function (D) {
    const add = (k, v) => {
      if (!Number.isFinite(v)) return;
      const a = this.data[k] || (this.data[k] = []);
      a.push(v);
      if (a.length > this.cap) a.splice(0, a.length - this.cap);
    };
    (D.sensors || []).forEach((s) => add(s.id, s.value));
    Object.keys(D.smart || {}).forEach((k) => { const s = D.smart[k]; if (s.id && D.byId[s.id]) add(k, D.byId[s.id].value); });
  };
  SP.History.prototype.get = function (k) { return this.data[k] || []; };

  // ------------------------------------------------------------ formatting
  SP.CONVERT = {
    none: { label: 'No change' },
    'mhz-ghz': { label: 'MHz → GHz', f: (v) => v / 1000, unit: 'GHz', dec: 2 },
    'mb-gb': { label: 'MB → GB', f: (v) => v / 1024, unit: 'GB', dec: 1 },
    'gb-tb': { label: 'GB → TB', f: (v) => v / 1024, unit: 'TB', dec: 2 },
    'c-f': { label: '°C → °F', f: (v) => v * 9 / 5 + 32, unit: '°F', dec: 0 },
    'bytes': { label: 'B/s → auto (KB/MB/GB)', auto: true },
    'bits': { label: 'B/s → auto bits (Mbps)', autoBits: true },
    'rpm-pct': { label: 'RPM → % of Max', f: (v, it) => (v / Math.max(1, num(it.max, 3000))) * 100, unit: '%', dec: 0 },
  };

  // returns {num (number used for gauges, after convert), text, unit}
  SP.fmt = function (it, raw, unit) {
    let v = raw;
    let u = unit || '';
    let dec = has(it.decimals) ? parseInt(it.decimals) : null;
    const cv = SP.CONVERT[it.convert || 'none'];
    if (cv && cv.f) { v = cv.f(raw, it); u = cv.unit; if (dec === null) dec = cv.dec; }
    else if (cv && (cv.auto || cv.autoBits)) {
      const bits = !!cv.autoBits;
      let x = bits ? raw * 8 : raw;
      const units = bits ? ['bps', 'Kbps', 'Mbps', 'Gbps'] : ['B/s', 'KB/s', 'MB/s', 'GB/s'];
      let i = 0;
      while (Math.abs(x) >= 1000 && i < 3) { x /= bits ? 1000 : 1024; i++; }
      u = units[i];
      if (dec === null) dec = x < 10 && i > 0 ? 1 : 0;
      return { num: raw, text: x.toFixed(dec), unit: it.unit ? it.unit : u };
    }
    if (has(it.scale) && parseFloat(it.scale) !== 1) v = v * parseFloat(it.scale);
    if (dec === null) dec = Math.abs(v) < 10 && u !== '%' && u !== 'RPM' ? 1 : 0;
    if (u === 'RPM' || u === '%' || u === 'MHz') dec = has(it.decimals) ? dec : 0;
    if (it.unit !== undefined && it.unit !== '') u = it.unit;
    let text = Number.isFinite(v) ? v.toFixed(dec) : '--';
    if (it.pad && has(it.pad)) text = text.padStart(parseInt(it.pad), it.padChar === 'space' ? ' ' : (it.padChar || '0'));
    return { num: v, text, unit: u };
  };

  function alertColor(it, v, base) {
    if (has(it.crit) && v >= parseFloat(it.crit) && it.critColor) return it.critColor;
    if (has(it.warn) && v >= parseFloat(it.warn) && it.warnColor) return it.warnColor;
    return base;
  }
  SP.alertColor = alertColor;

  // color along a scale position t (0..1) for gradient modes
  function scaleColor(ctx, it, t, v) {
    const c1 = col(ctx, it.color, 'accent'), c2 = col(ctx, it.color2, '#ffb020'), c3 = col(ctx, it.color3, '#ff2a3d');
    const mode = it.colorMode || 'solid';
    let c = c1;
    if (mode === 'gradient') c = mix(c1, c2, t);
    else if (mode === 'gradient3') c = t < 0.5 ? mix(c1, c2, t * 2) : mix(c2, c3, (t - 0.5) * 2);
    else if (mode === 'steps') {
      const lo = num(it.min, 0), hi = num(it.max, 100), sv = lo + (hi - lo) * t;
      c = has(it.crit) && sv >= parseFloat(it.crit) ? c3 : has(it.warn) && sv >= parseFloat(it.warn) ? c2 : c1;
    }
    if (mode !== 'steps' && v !== undefined) c = alertColor(it, v, c);
    return c;
  }

  // text style helper: prefix "label" | "value" | "unit" | "" (plain text items)
  function textStyle(ctx, it, p, defSize, defColor, colorOverride) {
    const g = (k) => it[p ? p + k[0].toUpperCase() + k.slice(1) : k];
    const font = g('font') || ctx.theme.font || 'Rajdhani';
    const size = num(g('size'), defSize);
    const color = colorOverride || col(ctx, g('color'), defColor);
    let s = `font-family:'${esc(font).replace(/'/g, '')}',sans-serif;font-size:${size}px;color:${color};font-weight:${g('weight') || 700};`;
    if (g('italic')) s += 'font-style:italic;';
    if (has(g('spacing'))) s += `letter-spacing:${num(g('spacing'), 0)}px;`;
    if (g('upper')) s += 'text-transform:uppercase;';
    if (g('shadow')) s += `text-shadow:0 2px 3px rgba(0,0,0,.85);`;
    if (num(g('textGlow'), 0) > 0) s += `text-shadow:0 0 ${num(g('textGlow'), 0)}px ${color};`;
    if (num(g('stroke'), 0) > 0) s += `-webkit-text-stroke:${num(g('stroke'), 0)}px ${col(ctx, g('strokeColor'), '#000')};paint-order:stroke fill;`;
    if (g('color2')) s += `background:linear-gradient(${num(g('gradAngle'), 180)}deg,${color},${col(ctx, g('color2'))});-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;`;
    return s;
  }
  SP.textStyle = textStyle;

  // ------------------------------------------------------------ tokens
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const p2 = (n) => String(n).padStart(2, '0');
  SP.tokens = function (ctx, text) {
    const d = new Date(ctx.now || Date.now());
    const M = (ctx.D && ctx.D.meta) || {};
    const h = d.getHours();
    const up = num(M.uptime, 0);
    const map = {
      HH: p2(h), H: String(h), hh: p2(h % 12 || 12), h: String(h % 12 || 12), mm: p2(d.getMinutes()), ss: p2(d.getSeconds()),
      A: h < 12 ? 'AM' : 'PM', a: h < 12 ? 'am' : 'pm', dddd: DAYS[d.getDay()], ddd: DAYS[d.getDay()].slice(0, 3),
      DD: p2(d.getDate()), D: String(d.getDate()), MMMM: MONTHS[d.getMonth()], MMM: MONTHS[d.getMonth()].slice(0, 3),
      MM: p2(d.getMonth() + 1), M: String(d.getMonth() + 1), YYYY: String(d.getFullYear()), YY: String(d.getFullYear()).slice(2),
      host: M.host || '', ip: M.ip || '',
      uptime: `${Math.floor(up / 86400)}d ${p2(Math.floor((up % 86400) / 3600))}:${p2(Math.floor((up % 3600) / 60))}`,
    };
    return String(text || '').replace(/\{([^{}]+)\}/g, (all, k) => {
      if (map[k] !== undefined) return map[k];
      if (k[0] === '@') {
        // {@ram.used:1} = one decimal place
        const m = k.match(/^(.*?):(\d)$/);
        const key = m ? m[1] : k;
        const r = SP.read(ctx, key);
        if (r.text) return r.text;
        if (r.missing) return '--';
        return SP.fmt(m ? { decimals: m[2] } : {}, r.value, r.unit).text;
      }
      return all;
    });
  };

  // ------------------------------------------------------------ icons (24x24 stroke)
  SP.ICONS = {
    cpu: '<rect x="6" y="6" width="12" height="12" rx="1.5"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',
    gpu: '<rect x="2" y="6" width="20" height="11" rx="1.5"/><circle cx="9" cy="11.5" r="3"/><circle cx="16.5" cy="11.5" r="1.5"/><path d="M5 17v3M2 9H0.5M2 14H0.5"/>',
    ram: '<rect x="2" y="7" width="20" height="9" rx="1"/><path d="M6 10v3M10 10v3M14 10v3M18 10v3M4 16v3M8 16v3M12 16v3M16 16v3M20 16v3"/>',
    drive: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="12" cy="11" r="4"/><circle cx="12" cy="11" r="0.8"/><path d="M7 17h2"/>',
    ssd: '<rect x="2" y="8" width="20" height="8" rx="1"/><path d="M6 11h7M6 13h5M17 10v4M19 10v4"/>',
    fan: '<circle cx="12" cy="12" r="2"/><path d="M12 10c0-4 1-7 4-7 2.5 0 3 3 0 5l-2 1.5M14 12c4 0 7 1 7 4 0 2.5-3 3-5 0l-1.5-2M12 14c0 4-1 7-4 7-2.5 0-3-3 0-5l2-1.5M10 12c-4 0-7-1-7-4 0-2.5 3-3 5 0l1.5 2"/>',
    temp: '<path d="M14 14.5V5a2 2 0 0 0-4 0v9.5a4 4 0 1 0 4 0z"/><path d="M12 9v7"/>',
    power: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    volt: '<path d="M4 4l8 16 8-16"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    net: '<path d="M7 17V7M4 10l3-3 3 3M17 7v10M14 14l3 3 3-3"/>',
    wifi: '<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r="1"/>',
    battery: '<rect x="2" y="7" width="18" height="10" rx="2"/><path d="M22 10v4M5 10v4M8 10v4"/>',
    monitor: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
    gamepad: '<path d="M6 8h12a4 4 0 0 1 4 4v1a4 4 0 0 1-7 2.6L14 14h-4l-1 1.6A4 4 0 0 1 2 13v-1a4 4 0 0 1 4-4z"/><path d="M7 10v4M5 12h4"/><circle cx="16" cy="11" r=".8"/><circle cx="18" cy="13" r=".8"/>',
    pump: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M9 15a3 3 0 0 0 3 3"/>',
    gauge: '<path d="M3.5 17a9 9 0 1 1 17 0"/><path d="M12 14l4-5"/><circle cx="12" cy="14" r="1.4"/>',
    chip: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 8h8v8H8z"/>',
    board: '<rect x="3" y="3" width="18" height="18" rx="1.5"/><rect x="6" y="6" width="6" height="6"/><path d="M15 6h3M15 9h3M6 15h12M6 18h8"/>',
    speaker: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
    flame: '<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-3-1-6 1-9z"/>',
    snow: '<path d="M12 2v20M4 7l16 10M20 7L4 17M9 3l3 3 3-3M9 21l3-3 3 3"/>',
    heart: '<path d="M12 20s-8-4.7-8-10a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.3-8 10-8 10z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
    cloud: '<path d="M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9z"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2l1.5 2.6 3-.6.6 3 2.6 1.5-1.2 2.5 1.2 2.5-2.6 1.5-.6 3-3-.6L12 22l-1.5-2.6-3 .6-.6-3L4.3 15.5 5.5 13 4.3 10.5 6.9 9l.6-3 3 .6z"/>',
    wave: '<path d="M2 12h3l2-6 4 12 3-9 2 3h6"/>',
    mouse: '<rect x="6" y="2" width="12" height="20" rx="6"/><path d="M12 6v4"/>',
    keyboard: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
    home: '<path d="M3 11l9-8 9 8M5 9.5V21h14V9.5"/>',
    bolt2: '<circle cx="12" cy="12" r="9"/><path d="M13 6l-5 7h4l-1 5 5-7h-4z"/>',
    shield: '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/>',
    star: '<path d="M12 2l3 6.5 7 1-5 5 1.2 7L12 18l-6.2 3.5L7 14.5l-5-5 7-1z"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    skull: '<path d="M12 3a8 8 0 0 0-8 8c0 3 1.5 5 3.5 6v3h9v-3c2-1 3.5-3 3.5-6a8 8 0 0 0-8-8z"/><circle cx="9" cy="11" r="1.6"/><circle cx="15" cy="11" r="1.6"/><path d="M10 20v-2M14 20v-2"/>',
    rocket: '<path d="M12 2c4 3 5 8 4 13H8C7 10 8 5 12 2z"/><circle cx="12" cy="9" r="1.8"/><path d="M8 15l-3 4h4M16 15l3 4h-4M10 19l2 3 2-3"/>',
  };

  // ------------------------------------------------------------ geometry
  const rad = (d) => (d * Math.PI) / 180;
  const pt = (cx, cy, r, a) => [cx + r * Math.cos(rad(a)), cy + r * Math.sin(rad(a))];
  function arcPath(cx, cy, r, a0, a1) {
    if (a1 - a0 >= 359.99) a1 = a0 + 359.99;
    const [x0, y0] = pt(cx, cy, r, a0), [x1, y1] = pt(cx, cy, r, a1);
    const large = a1 - a0 > 180 ? 1 : 0;
    return `M${r2(x0)} ${r2(y0)}A${r2(r)} ${r2(r)} 0 ${large} 1 ${r2(x1)} ${r2(y1)}`;
  }
  // fit an arc (unit radius around 0,0) into w x h
  function fitArc(w, h, a0, sweep, pad, withCenter) {
    let minx = withCenter ? 0 : 1e9, maxx = withCenter ? 0 : -1e9, miny = withCenter ? 0 : 1e9, maxy = withCenter ? 0 : -1e9;
    for (let i = 0; i <= 72; i++) {
      const a = rad(a0 + (sweep * i) / 72);
      const x = Math.cos(a), y = Math.sin(a);
      minx = Math.min(minx, x); maxx = Math.max(maxx, x); miny = Math.min(miny, y); maxy = Math.max(maxy, y);
    }
    const bw = maxx - minx, bh = maxy - miny;
    const r = Math.max(4, Math.min((w - pad * 2) / bw, (h - pad * 2) / bh));
    const cx = w / 2 - ((minx + maxx) / 2) * r, cy = h / 2 - ((miny + maxy) / 2) * r;
    return { r, cx, cy };
  }

  // quoted font name for SVG text (names like 'Exo 2' break without quotes)
  const svgFont = (f) => `'${esc(String(f || 'Rajdhani').replace(/'/g, ''))}', sans-serif`;

  function glowFilter(ctx, it, color) {
    const g = num(it.glow, 0);
    if (g <= 0) return '';
    const c = col(ctx, it.glowColor, color || 'accent');
    return `drop-shadow(0 0 ${r2(g / 2)}px ${c}) drop-shadow(0 0 ${g}px ${alpha(c, 0.7)})`;
  }

  function rangeFrac(it, v) {
    const lo = num(it.min, 0), hi = num(it.max, 100);
    return hi === lo ? 0 : clamp((v - lo) / (hi - lo), 0, 1);
  }

  // value with smoothing + convert; returns {f, r, shown, F}
  function valueOf(ctx, it, key, suffix) {
    const r = SP.read(ctx, key);
    let raw = r.missing ? NaN : r.value;
    const shown = ctx.anim ? ctx.anim.get(it.id + (suffix || '') + key, raw, ctx.smooth, ctx.dt) : raw;
    const F = SP.fmt(it, Number.isFinite(shown) ? shown : 0, r.unit);
    if (!Number.isFinite(shown)) F.text = '--';
    return { r, shown, F };
  }

  // ------------------------------------------------------------ items
  const R = {};

  R.text = function (ctx, it) {
    const s = textStyle(ctx, it, '', 24, '#ffffff');
    const just = { left: 'flex-start', center: 'center', right: 'flex-end' }[it.align || 'left'];
    const al = { top: 'flex-start', middle: 'center', bottom: 'flex-end' }[it.valign || 'middle'];
    const lh = num(it.lineHeight, 1.1);
    return `<div style="width:100%;height:100%;display:flex;align-items:${al};justify-content:${just};text-align:${it.align || 'left'};white-space:pre;line-height:${lh};${s}">${esc(SP.tokens(ctx, it.text))}</div>`;
  };

  R.sensor = function (ctx, it) {
    const { r, shown, F } = valueOf(ctx, it, it.sensor);
    const label = it.label !== undefined && it.label !== '' ? SP.tokens(ctx, it.label) : r.label || 'Sensor';
    const vcol = alertColor(it, F.num, col(ctx, it.valueColor, '#ffffff'));
    const lay = it.layout || 'row';
    const ls = textStyle(ctx, it, 'label', 16, '#a1a1ab');
    const vs = textStyle(ctx, it, 'value', 28, '#ffffff', vcol);
    const us = textStyle(ctx, it, 'unit', Math.round(num(it.valueSize, 28) * 0.55), '#a1a1ab');
    const unitHtml = it.showUnit === false || !F.unit ? '' : `<span style="${us}margin-left:${num(it.unitGap, 3)}px">${esc(F.unit)}</span>`;
    const valHtml = `<span style="white-space:pre;${vs}">${esc(F.text)}${unitHtml}</span>`;
    const labHtml = it.showLabel === false ? '' : `<span style="white-space:pre;overflow:hidden;text-overflow:ellipsis;${ls}">${esc(label)}</span>`;
    let inner;
    const al = it.align || (lay === 'row' ? 'between' : 'left');
    const ai = { left: 'flex-start', center: 'center', right: 'flex-end', between: 'flex-start' }[al];
    if (lay === 'row') inner = `<div style="display:flex;align-items:baseline;justify-content:${al === 'between' ? 'space-between' : ai};gap:8px;width:100%">${labHtml}${valHtml}</div>`;
    else if (lay === 'value') inner = `<div style="display:flex;justify-content:${ai};width:100%">${valHtml}</div>`;
    else if (lay === 'valueTop') inner = `<div style="display:flex;flex-direction:column;align-items:${ai};gap:${num(it.gap, 0)}px">${valHtml}${labHtml}</div>`;
    else inner = `<div style="display:flex;flex-direction:column;align-items:${ai};gap:${num(it.gap, 0)}px">${labHtml}${valHtml}</div>`;
    let bar = '';
    if (it.bar && it.bar !== 'none') {
      const f = rangeFrac(it, F.num);
      const bc = alertColor(it, F.num, col(ctx, it.barColor, 'accent'));
      const bh = num(it.barHeight, 6);
      bar = `<div style="position:relative;height:${bh}px;background:${col(ctx, it.barTrack, 'rgba(255,255,255,.1)')};border-radius:${num(it.barRadius, 0)}px;overflow:hidden;margin-top:${num(it.barGap, 4)}px"><div style="position:absolute;left:0;top:0;bottom:0;width:${r2(f * 100)}%;background:${bc};border-radius:${num(it.barRadius, 0)}px;box-shadow:0 0 ${num(it.barGlow, 0)}px ${bc}"></div></div>`;
    }
    const vj = { top: 'flex-start', middle: 'center', bottom: 'flex-end' }[it.valign || 'middle'];
    return `<div style="width:100%;height:100%;display:flex;flex-direction:column;justify-content:${vj};line-height:1.05">${inner}${bar}</div>`;
  };

  R.bar = function (ctx, it, W, H) {
    const { r, shown, F } = valueOf(ctx, it, it.sensor);
    const f = rangeFrac(it, F.num);
    const dir = it.dir || (W >= H ? 'right' : 'up');
    const horiz = dir === 'right' || dir === 'left';
    const L = horiz ? W : H, T = horiz ? H : W;
    const n = Math.max(0, parseInt(it.segments || 0));
    const gap = num(it.segGap, 2);
    const rr = num(it.radius, 0);
    const track = col(ctx, it.track, 'rgba(255,255,255,0.08)');
    const id = 'g' + it.id;
    let out = '';
    const place = (a, len) => {
      // a,len along the bar axis -> rect x,y,w,h
      if (dir === 'right') return [a, 0, len, T];
      if (dir === 'left') return [L - a - len, 0, len, T];
      if (dir === 'up') return [0, L - a - len, T, len];
      return [0, a, T, len];
    };
    const rect = (x, y, w, h, fill, extra) => `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(Math.max(0, w))}" height="${r2(Math.max(0, h))}" rx="${rr}" fill="${fill}" ${extra || ''}/>`;
    if (n > 0) {
      const seg = (L - gap * (n - 1)) / n;
      const lit = f * n;
      for (let i = 0; i < n; i++) {
        const [x, y, w, h] = place(i * (seg + gap), seg);
        const t = n === 1 ? 1 : i / (n - 1);
        const on = i < Math.floor(lit + 1e-6);
        const part = !on && i < lit ? lit - i : 0;
        out += rect(x, y, w, h, track);
        if (on || part > 0.02) {
          const c = it.colorMode === 'steps' || it.colorMode === 'solid' || !it.colorMode ? alertColor(it, F.num, scaleColor(ctx, it, it.colorMode === 'steps' ? f : t)) : scaleColor(ctx, it, t, F.num);
          out += rect(x, y, w, h, c, on ? '' : `opacity="${r2(part)}"`);
        }
      }
    } else {
      const [tx, ty, tw, th] = place(0, L);
      out += rect(tx, ty, tw, th, track);
      const [x, y, w, h] = place(0, L * f);
      let fill;
      const mode = it.colorMode || 'solid';
      if (mode === 'gradient' || mode === 'gradient3') {
        const full = it.gradFull !== false; // gradient spans the whole bar (reveal) or just the filled part
        const [gx1, gy1, gx2, gy2] = dir === 'right' ? [0, 0, 1, 0] : dir === 'left' ? [1, 0, 0, 0] : dir === 'up' ? [0, 1, 0, 0] : [0, 0, 0, 1];
        const stops = mode === 'gradient'
          ? `<stop offset="0" stop-color="${col(ctx, it.color, 'accent')}"/><stop offset="1" stop-color="${col(ctx, it.color2, '#ffb020')}"/>`
          : `<stop offset="0" stop-color="${col(ctx, it.color, 'accent')}"/><stop offset=".5" stop-color="${col(ctx, it.color2, '#ffb020')}"/><stop offset="1" stop-color="${col(ctx, it.color3, '#ff2a3d')}"/>`;
        const coords = full
          ? `x1="${gx1 * W}" y1="${gy1 * H}" x2="${gx2 * W}" y2="${gy2 * H}" gradientUnits="userSpaceOnUse"`
          : `x1="${gx1}" y1="${gy1}" x2="${gx2}" y2="${gy2}"`;
        out = `<defs><linearGradient id="${id}" ${coords}>${stops}</linearGradient></defs>` + out;
        fill = `url(#${id})`;
      } else fill = alertColor(it, F.num, scaleColor(ctx, it, f));
      if (f > 0) out += rect(x, y, w, h, fill);
    }
    if (it.peak) {
      const st = ctx.state[it.id] || (ctx.state[it.id] = { peak: f, t: ctx.now });
      if (f >= st.peak) { st.peak = f; st.t = ctx.now; } else if (ctx.now - st.t > 1500) st.peak = Math.max(f, st.peak - ctx.dt * 0.15);
      const pw = Math.max(2, num(it.peakSize, 3));
      const [x, y, w, h] = place(clamp(st.peak * L - pw, 0, L - pw), pw);
      out += `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" fill="${col(ctx, it.peakColor, '#ffffff')}"/>`;
    }
    if (num(it.frameWidth, 0) > 0) {
      const fw = num(it.frameWidth, 1);
      out += `<rect x="${fw / 2}" y="${fw / 2}" width="${W - fw}" height="${H - fw}" rx="${rr}" fill="none" stroke="${col(ctx, it.frameColor, 'accent')}" stroke-width="${fw}"/>`;
    }
    const sk = num(it.skew, 0);
    return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="overflow:visible;${sk ? `transform:skewX(${-sk}deg);` : ''}">${out}</svg>`;
  };

  R.gauge = function (ctx, it, W, H) {
    const { r: rd, F } = valueOf(ctx, it, it.sensor);
    const f = rangeFrac(it, F.num);
    const sweep = clamp(num(it.sweep, 270), 10, 360);
    const a0 = 90 + (360 - sweep) / 2 + num(it.rotate, 0);
    const th = num(it.thickness, 14);
    const style = it.style || 'arc';
    const needle = style === 'needle';
    const pad = th / 2 + num(it.glow, 0) * 0.6 + 2 + (it.tickLabels ? num(it.tickFontSize, 11) * 1.6 : 0);
    const { r, cx, cy } = fitArc(W, H, a0, sweep, pad, needle);
    const track = col(ctx, it.track, 'rgba(255,255,255,0.08)');
    const tth = num(it.trackThickness, 0) || th;
    const n = Math.max(0, parseInt(it.segments || 0));
    const gapDeg = num(it.segGap, 2);
    const round = !!it.rounded;
    const reverse = !!it.reverse;
    let svg = '';
    let vsvg = '';
    const stroke = (path, color, w, extra) => `<path d="${path}" fill="none" stroke="${color}" stroke-width="${r2(w)}" ${extra || ''}/>`;
    const A = (t) => (reverse ? a0 + sweep - sweep * t : a0 + sweep * t);
    const arcT = (t0, t1, rr) => (reverse ? arcPath(cx, cy, rr, A(t1), A(t0)) : arcPath(cx, cy, rr, A(t0), A(t1)));

    // ticks
    const tickCount = parseInt(it.ticks || 0);
    const minor = parseInt(it.minorTicks || 0);
    const tickColor = col(ctx, it.tickColor, 'rgba(255,255,255,.55)');
    const tr = r + (it.tickInside ? -(th / 2 + 4) : th / 2 + 4);
    const tl = num(it.tickLength, 8);
    const sgn = it.tickInside ? -1 : 1;
    if (tickCount > 1) {
      for (let i = 0; i < tickCount; i++) {
        const t = i / (tickCount - 1);
        const a = A(t);
        const [x0, y0] = pt(cx, cy, tr, a), [x1, y1] = pt(cx, cy, tr + sgn * tl, a);
        svg += `<line x1="${r2(x0)}" y1="${r2(y0)}" x2="${r2(x1)}" y2="${r2(y1)}" stroke="${tickColor}" stroke-width="${num(it.tickWidth, 2)}"/>`;
        if (minor > 0 && i < tickCount - 1) {
          for (let j = 1; j <= minor; j++) {
            const am = A(t + j / (minor + 1) / (tickCount - 1));
            const [m0x, m0y] = pt(cx, cy, tr, am), [m1x, m1y] = pt(cx, cy, tr + sgn * tl * 0.55, am);
            svg += `<line x1="${r2(m0x)}" y1="${r2(m0y)}" x2="${r2(m1x)}" y2="${r2(m1y)}" stroke="${tickColor}" stroke-width="1" opacity=".7"/>`;
          }
        }
        if (it.tickLabels) {
          const lo = num(it.min, 0), hi = num(it.max, 100);
          const lv = lo + (hi - lo) * t;
          const [lx, ly] = pt(cx, cy, tr + sgn * (tl + num(it.tickFontSize, 11) * 0.9), a);
          svg += `<text x="${r2(lx)}" y="${r2(ly)}" fill="${tickColor}" font-size="${num(it.tickFontSize, 11)}" font-family="${svgFont(it.tickFont || ctx.theme.font)}" font-weight="700" text-anchor="middle" dominant-baseline="central">${esc(r2(lv))}</text>`;
        }
      }
    }

    // track
    const segAngle = n > 0 ? (sweep - gapDeg * (n - 1)) / n : 0;
    const showArc = !needle || it.needleArc !== false;
    if (showArc) {
      if (n > 0) {
        for (let i = 0; i < n; i++) {
          const s0 = (i * (segAngle + gapDeg)) / sweep, s1 = (i * (segAngle + gapDeg) + segAngle) / sweep;
          svg += stroke(arcT(s0, s1, r), track, tth);
        }
      } else svg += stroke(arcT(0, 1, r), track, tth, round ? 'stroke-linecap="round"' : '');

      // value
      const valW = needle ? num(it.needleArcWidth, th) : th;
      if (n > 0) {
        const lit = f * n;
        for (let i = 0; i < n; i++) {
          const s0 = (i * (segAngle + gapDeg)) / sweep, s1 = (i * (segAngle + gapDeg) + segAngle) / sweep;
          const on = i < Math.floor(lit + 1e-6);
          const part = !on && i < lit ? lit - i : 0;
          if (!on && part <= 0.02) continue;
          const t = n === 1 ? 1 : i / (n - 1);
          const c = it.colorMode === 'gradient' || it.colorMode === 'gradient3' ? scaleColor(ctx, it, t, F.num) : alertColor(it, F.num, scaleColor(ctx, it, f));
          vsvg += stroke(arcT(s0, s1, r), c, valW, on ? '' : `opacity="${r2(part)}"`);
        }
      } else if (f > 0.0005) {
        if (it.colorMode === 'gradient' || it.colorMode === 'gradient3') {
          const slices = Math.max(2, Math.ceil(f * 90));
          for (let i = 0; i < slices; i++) {
            const t0 = (f * i) / slices, t1 = Math.min(f, (f * (i + 1)) / slices + 0.004);
            vsvg += stroke(arcT(t0, t1, r), scaleColor(ctx, it, (t0 + t1) / 2, F.num), valW, round && (i === 0 || i === slices - 1) ? 'stroke-linecap="round"' : '');
          }
        } else {
          vsvg += stroke(arcT(0, f, r), alertColor(it, F.num, scaleColor(ctx, it, f)), valW, round ? 'stroke-linecap="round"' : '');
        }
        if (it.endDot) {
          const [ex, ey] = pt(cx, cy, r, A(f));
          vsvg += `<circle cx="${r2(ex)}" cy="${r2(ey)}" r="${r2(valW * 0.42)}" fill="#fff"/>`;
        }
      }
    }

    // inner ring (second sensor)
    if (it.sensor2) {
      const v2 = valueOf(ctx, { ...it, convert: it.convert2 || 'none', id: it.id }, it.sensor2, '#2');
      const lo = num(it.min2, 0), hi = num(it.max2, 100);
      const f2 = hi === lo ? 0 : clamp((v2.F.num - lo) / (hi - lo), 0, 1);
      const th2 = num(it.thickness2, Math.max(3, th * 0.4));
      const r2_ = r - th / 2 - num(it.gap2, 6) - th2 / 2;
      if (r2_ > 4) {
        svg += stroke(arcT(0, 1, r2_), track, th2, round ? 'stroke-linecap="round"' : '');
        if (f2 > 0.0005) vsvg += stroke(arcT(0, f2, r2_), col(ctx, it.color4, '#e2e8f0'), th2, round ? 'stroke-linecap="round"' : '');
      }
    }

    // needle
    if (needle) {
      const a = A(f);
      const nl = r * num(it.needleLength, 0.9);
      const nw = num(it.needleWidth, 4);
      const nc = col(ctx, it.needleColor, '#ff2a3d');
      const [tx, ty] = pt(cx, cy, nl, a);
      const [bx1, by1] = pt(cx, cy, nw, a + 90), [bx2, by2] = pt(cx, cy, nw, a - 90);
      const [tx2, ty2] = pt(cx, cy, -nl * 0.15, a);
      vsvg += `<polygon points="${r2(bx1)},${r2(by1)} ${r2(tx)},${r2(ty)} ${r2(bx2)},${r2(by2)} ${r2(tx2)},${r2(ty2)}" fill="${nc}"/>`;
      const hub = num(it.hubSize, 8);
      if (hub > 0) svg += `<circle cx="${r2(cx)}" cy="${r2(cy)}" r="${hub}" fill="${col(ctx, it.hubColor, '#1a1a1f')}" stroke="${nc}" stroke-width="2"/>`;
    }

    // center text
    let txt = '';
    if (it.showValue !== false) {
      const vcol = alertColor(it, F.num, col(ctx, it.valueColor, '#ffffff'));
      const vs = textStyle(ctx, it, 'value', Math.round(r * 0.42), '#ffffff', vcol);
      const us = textStyle(ctx, it, 'unit', Math.round(num(it.valueSize, r * 0.42) * 0.42), '#a1a1ab');
      const ls = textStyle(ctx, it, 'label', Math.round(r * 0.16), '#a1a1ab');
      const label = it.label !== undefined && it.label !== '' ? SP.tokens(ctx, it.label) : '';
      const unitHtml = it.showUnit === false || !F.unit ? '' : `<span style="${us}margin-left:2px">${esc(F.unit)}</span>`;
      const ty = cy + num(it.valueOffset, needle ? r * 0.45 : 0);
      txt = `<div style="position:absolute;left:0;width:100%;top:${r2(ty)}px;transform:translateY(-50%);display:flex;flex-direction:column;align-items:center;line-height:1;pointer-events:none">
        ${it.labelPos === 'top' && label ? `<span style="${ls}margin-bottom:4px">${esc(label)}</span>` : ''}
        <span style="white-space:pre;${vs}">${esc(F.text)}${unitHtml}</span>
        ${it.labelPos !== 'top' && label ? `<span style="${ls}margin-top:${num(it.labelGap, 4)}px">${esc(label)}</span>` : ''}</div>`;
    }
    const gf = glowFilter(ctx, it, it.color || 'accent');
    return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="position:absolute;inset:0;overflow:visible">${svg}<g ${gf ? `style="filter:${gf}"` : ''}>${vsvg}</g></svg>${txt}`;
  };

  R.graph = function (ctx, it, W, H) {
    const keys = [it.sensor, it.sensor2, it.sensor3].filter(Boolean);
    const colors = [col(ctx, it.color, 'accent'), col(ctx, it.color2, 'accent2'), col(ctx, it.color3, '#ffb020')];
    const N = clamp(parseInt(it.points || 60), 5, 900);
    const lw = num(it.lineWidth, 2);
    const style = it.style || 'area';
    let lo = num(it.min, 0), hi = num(it.max, 100);
    const series = keys.map((k) => {
      let a = ctx.hist ? ctx.hist.get(k).slice(-N) : [];
      a = a.map((v) => SP.fmt({ ...it, decimals: 3 }, v, '').num);
      return a;
    });
    if (it.autoscale) {
      let mn = Infinity, mx = -Infinity;
      series.forEach((a) => a.forEach((v) => { mn = Math.min(mn, v); mx = Math.max(mx, v); }));
      if (Number.isFinite(mn)) { const pad = (mx - mn) * 0.1 || 1; lo = it.autoMin === false ? lo : mn - pad; hi = mx + pad; if (num(it.min, 0) === 0 && it.zeroBase !== false) lo = Math.min(0, lo); }
    }
    const yOf = (v) => H - clamp((v - lo) / (hi - lo || 1), 0, 1) * (H - lw) - lw / 2;
    let svg = '';
    if (it.bg) svg += `<rect width="${W}" height="${H}" fill="${col(ctx, it.bg)}"/>`;
    const gc = col(ctx, it.gridColor, 'rgba(255,255,255,0.08)');
    const gh = parseInt(it.gridH || 0), gv = parseInt(it.gridV || 0);
    for (let i = 1; i < gh; i++) svg += `<line x1="0" x2="${W}" y1="${r2((H * i) / gh)}" y2="${r2((H * i) / gh)}" stroke="${gc}" stroke-width="1"/>`;
    for (let i = 1; i < gv; i++) svg += `<line y1="0" y2="${H}" x1="${r2((W * i) / gv)}" x2="${r2((W * i) / gv)}" stroke="${gc}" stroke-width="1"/>`;
    let ssvg = '';
    series.forEach((a, si) => {
      if (a.length < 2) return;
      const c = colors[si];
      const step = W / (N - 1);
      const x0 = W - (a.length - 1) * step;
      const P = a.map((v, i) => [x0 + i * step, yOf(v)]);
      const gid = `gg${it.id}_${si}`;
      if (style === 'bars') {
        const bw = Math.max(1, step - num(it.barGap, 1));
        a.forEach((v, i) => {
          const y = yOf(v);
          ssvg += `<rect x="${r2(P[i][0] - bw / 2)}" y="${r2(y)}" width="${r2(bw)}" height="${r2(H - y)}" fill="${it.barGradient ? scaleColor(ctx, it, clamp((v - lo) / (hi - lo || 1), 0, 1)) : c}" opacity="${si ? 0.75 : 1}"/>`;
        });
        return;
      }
      let d;
      if (style === 'step') d = P.map((p, i) => (i ? `H${r2(p[0])}V${r2(p[1])}` : `M${r2(p[0])} ${r2(p[1])}`)).join('');
      else if (it.smooth !== false) {
        d = `M${r2(P[0][0])} ${r2(P[0][1])}`;
        for (let i = 0; i < P.length - 1; i++) {
          const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2;
          const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
          const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
          d += `C${r2(c1[0])} ${r2(clamp(c1[1], 0, H))} ${r2(c2[0])} ${r2(clamp(c2[1], 0, H))} ${r2(p2[0])} ${r2(p2[1])}`;
        }
      } else d = P.map((p, i) => `${i ? 'L' : 'M'}${r2(p[0])} ${r2(p[1])}`).join('');
      if (style === 'area') {
        ssvg += `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity="${num(it.fillOpacity, 0.45)}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs>`;
        ssvg += `<path d="${d}L${r2(P[P.length - 1][0])} ${H}L${r2(P[0][0])} ${H}Z" fill="url(#${gid})"/>`;
      }
      ssvg += `<path d="${d}" fill="none" stroke="${c}" stroke-width="${lw}" stroke-linejoin="round" stroke-linecap="round" ${si && it.dash2 ? 'stroke-dasharray="6 4"' : ''}/>`;
      if (it.lastDot) { const L = P[P.length - 1]; ssvg += `<circle cx="${r2(L[0])}" cy="${r2(L[1])}" r="${lw + 1.5}" fill="${c}"/>`; }
    });
    if (num(it.frameWidth, 0) > 0) svg += `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" fill="none" stroke="${col(ctx, it.frameColor, 'rgba(255,255,255,.2)')}" stroke-width="${num(it.frameWidth, 1)}"/>`;
    const gf = glowFilter(ctx, it, it.color || 'accent');
    return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="overflow:hidden;display:block">${svg}<g ${gf ? `style="filter:${gf}"` : ''}>${ssvg}</g></svg>`;
  };

  function imgUrl(ctx, src) {
    if (!src) return '';
    if (/^(https?:|data:|\/)/.test(src)) return src;
    return (ctx.base || '') + src.split('/').map(encodeURIComponent).join('/');
  }
  SP.imgUrl = imgUrl;

  function spinAngle(ctx, it) {
    let speed = num(it.spin, 0);
    if (it.spinSensor) {
      const r = SP.read(ctx, it.spinSensor);
      const frac = r.missing ? 0 : clamp(r.value / Math.max(1, num(it.spinMax, 2500)), 0, 1.5);
      speed = frac * num(it.spinSpeed, 720);
    }
    if (!speed) return 0;
    const st = ctx.state[it.id] || (ctx.state[it.id] = {});
    st.angle = ((st.angle || 0) + speed * (ctx.dt || 0)) % 360;
    return st.angle;
  }

  R.image = function (ctx, it) {
    if (!it.src) return `<div class="sp-empty">Image</div>`;
    const ang = spinAngle(ctx, it);
    const fx = [];
    if (num(it.hue, 0)) fx.push(`hue-rotate(${num(it.hue, 0)}deg)`);
    if (has(it.brightness) && num(it.brightness, 100) !== 100) fx.push(`brightness(${num(it.brightness, 100)}%)`);
    if (has(it.saturate) && num(it.saturate, 100) !== 100) fx.push(`saturate(${num(it.saturate, 100)}%)`);
    const tf = [];
    if (ang) tf.push(`rotate(${r2(ang)}deg)`);
    if (it.flipX) tf.push('scaleX(-1)');
    return `<img src="${esc(imgUrl(ctx, it.src))}" draggable="false" style="width:100%;height:100%;object-fit:${it.fit || 'contain'};display:block;${fx.length ? `filter:${fx.join(' ')};` : ''}${tf.length ? `transform:${tf.join(' ')};` : ''}">`;
  };

  R.imggauge = function (ctx, it, W, H) {
    const { F } = valueOf(ctx, it, it.sensor);
    const f = rangeFrac(it, F.num);
    const mode = it.mode || 'frames';
    let out = '';
    if (it.face) out += `<img src="${esc(imgUrl(ctx, it.face))}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain">`;
    if (mode === 'frames') {
      const frames = it.frames || [];
      if (!frames.length) return out + `<div class="sp-empty">Add state images</div>`;
      const i = Math.min(frames.length - 1, Math.round(f * (frames.length - 1)));
      out += `<img src="${esc(imgUrl(ctx, frames[i]))}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain">`;
    } else if (mode === 'rotate') {
      if (!it.src) return out + `<div class="sp-empty">Add a needle image</div>`;
      const a = num(it.angleMin, -135) + (num(it.angleMax, 135) - num(it.angleMin, -135)) * f;
      out += `<img src="${esc(imgUrl(ctx, it.src))}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;transform-origin:${num(it.pivotX, 50)}% ${num(it.pivotY, 50)}%;transform:rotate(${r2(a)}deg)">`;
    } else {
      if (!it.src) return out + `<div class="sp-empty">Add a full-state image</div>`;
      const dir = it.dir || 'right';
      const p = r2((1 - f) * 100);
      const clip = dir === 'right' ? `inset(0 ${p}% 0 0)` : dir === 'left' ? `inset(0 0 0 ${p}%)` : dir === 'up' ? `inset(${p}% 0 0 0)` : `inset(0 0 ${p}% 0)`;
      out += `<img src="${esc(imgUrl(ctx, it.src))}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:fill;clip-path:${clip}">`;
    }
    return out;
  };

  function shapePoints(kind, W, H, c) {
    c = Math.min(c, W / 2, H / 2);
    if (kind === 'cut') return `0,0 ${W - c},0 ${W},${c} ${W},${H} ${c},${H} 0,${H - c}`;
    if (kind === 'cut4') return `${c},0 ${W - c},0 ${W},${c} ${W},${H - c} ${W - c},${H} ${c},${H} 0,${H - c} 0,${c}`;
    if (kind === 'hex') return `${c},0 ${W - c},0 ${W},${H / 2} ${W - c},${H} ${c},${H} 0,${H / 2}`;
    if (kind === 'para') return `${c},0 ${W},0 ${W - c},${H} 0,${H}`;
    if (kind === 'tab') return `0,0 ${W * 0.4},0 ${W * 0.4 + c},${c} ${W},${c} ${W},${H} 0,${H}`;
    return null;
  }

  R.shape = function (ctx, it, W, H) {
    const kind = it.shape || 'rect';
    const sw = num(it.strokeWidth, 0);
    const stroke = sw > 0 ? col(ctx, it.stroke, 'accent') : 'none';
    const id = 'sg' + it.id;
    let fill = it.fill === '' || it.fill === 'none' ? 'none' : col(ctx, it.fill, 'rgba(10,14,20,0.85)');
    let defs = '';
    if (it.fill2 && fill !== 'none') {
      if (it.gradType === 'radial') {
        defs = `<defs><radialGradient id="${id}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${fill}"/><stop offset="1" stop-color="${col(ctx, it.fill2)}"/></radialGradient></defs>`;
      } else {
        const a = rad(num(it.gradAngle, 90) - 90);
        const x2 = 0.5 + Math.cos(a) / 2, y2 = 0.5 + Math.sin(a) / 2;
        defs = `<defs><linearGradient id="${id}" x1="${r2(1 - x2)}" y1="${r2(1 - y2)}" x2="${r2(x2)}" y2="${r2(y2)}"><stop offset="0" stop-color="${fill}"/><stop offset="1" stop-color="${col(ctx, it.fill2)}"/></linearGradient></defs>`;
      }
      fill = `url(#${id})`;
    }
    const h = sw / 2;
    const dash = it.dash ? `stroke-dasharray="${esc(it.dash)}"` : '';
    let body = '';
    let clip = '';
    const cut = num(it.cut, 18);
    if (kind === 'rect') {
      const rr = num(it.radius, 0);
      body = `<rect x="${h}" y="${h}" width="${Math.max(0, W - sw)}" height="${Math.max(0, H - sw)}" rx="${rr}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${dash}/>`;
      clip = rr ? `border-radius:${rr}px;` : '';
    } else if (kind === 'circle') {
      body = `<ellipse cx="${W / 2}" cy="${H / 2}" rx="${Math.max(0, W / 2 - h)}" ry="${Math.max(0, H / 2 - h)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${dash}/>`;
      clip = 'border-radius:50%;';
    } else if (kind === 'line') {
      const lw = Math.max(1, sw || num(it.lineWidth, 2));
      body = `<line x1="0" y1="${H / 2}" x2="${W}" y2="${H / 2}" stroke="${col(ctx, it.stroke, 'accent')}" stroke-width="${lw}" ${dash}/>`;
    } else if (kind === 'bracket') {
      const L = Math.min(num(it.cut, 20), W / 2, H / 2);
      const s = col(ctx, it.stroke, 'accent');
      const w = Math.max(1, sw || 2), o = w / 2;
      body = `${fill !== 'none' && it.fill ? `<rect width="${W}" height="${H}" fill="${fill}"/>` : ''}<path d="M${o} ${L}V${o}H${L}M${W - L} ${o}H${W - o}V${L}M${W - o} ${H - L}V${H - o}H${W - L}M${L} ${H - o}H${o}V${H - L}" fill="none" stroke="${s}" stroke-width="${w}"/>`;
    } else if (kind === 'stripes') {
      const s = col(ctx, it.stroke, 'accent');
      const sp = Math.max(3, num(it.stripeGap, 8)), w = Math.max(1, sw || 3);
      body = `<defs><pattern id="${id}p" width="${sp}" height="${sp}" patternUnits="userSpaceOnUse" patternTransform="rotate(${num(it.stripeAngle, -45)})"><rect width="${w}" height="${sp}" fill="${s}"/></pattern></defs>${it.fill ? `<rect width="${W}" height="${H}" fill="${fill}"/>` : ''}<rect width="${W}" height="${H}" fill="url(#${id}p)"/>`;
    } else {
      const pts = shapePoints(kind, W, H, cut);
      body = `<polygon points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="miter" ${dash}/>`;
      clip = `clip-path:polygon(${pts.split(' ').map((p) => p.split(',').map((v, i) => `${r2((v / (i ? H : W)) * 100)}%`).join(' ')).join(',')});`;
    }
    let glass = '';
    if (num(it.blur, 0) > 0) glass = `<div style="position:absolute;inset:0;backdrop-filter:blur(${num(it.blur, 0)}px);-webkit-backdrop-filter:blur(${num(it.blur, 0)}px);${clip}"></div>`;
    let accentBar = '';
    if (num(it.topBar, 0) > 0) accentBar = `<div style="position:absolute;left:0;right:0;top:0;height:${num(it.topBar, 0)}px;background:${col(ctx, it.topBarColor, 'accent')};${clip}"></div>`;
    return `${glass}<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="position:absolute;inset:0;overflow:visible">${defs}${body}</svg>${accentBar}`;
  };

  R.icon = function (ctx, it, W, H) {
    const p = SP.ICONS[it.icon || 'cpu'] || SP.ICONS.cpu;
    const c = col(ctx, it.color, 'accent');
    const ang = spinAngle(ctx, it);
    return `<svg width="${W}" height="${H}" viewBox="0 0 24 24" fill="${it.filled ? c : 'none'}" stroke="${c}" stroke-width="${num(it.strokeWidth, 1.8)}" stroke-linecap="round" stroke-linejoin="round" style="display:block;${ang ? `transform:rotate(${r2(ang)}deg);` : ''}">${p}</svg>`;
  };

  R.multibar = function (ctx, it, W, H) {
    let keys = [];
    if (it.list && ctx.D && ctx.D.lists && ctx.D.lists[it.list]) keys = ctx.D.lists[it.list].slice(0, parseInt(it.maxBars || 64));
    else if (it.sensors) keys = it.sensors.split(',').map((s) => s.trim()).filter(Boolean);
    if (!keys.length) keys = Array.from({ length: 8 }, (_, i) => '?' + i);
    const n = keys.length;
    const vertical = (it.dir || 'up') === 'up';
    const labels = !!it.showLabels;
    const lh = labels ? num(it.labelSize, 11) + 4 : 0;
    const gap = num(it.gap, 4);
    const L = vertical ? W : H;
    const bw = (L - gap * (n - 1)) / n;
    const segN = Math.max(0, parseInt(it.segments || 0));
    const sg = num(it.segGap, 2);
    const track = col(ctx, it.track, 'rgba(255,255,255,0.08)');
    const rr = num(it.radius, 0);
    let svg = '';
    keys.forEach((k, i) => {
      const r = SP.read(ctx, k);
      const shown = ctx.anim ? ctx.anim.get(it.id + k, r.missing ? 0 : r.value, ctx.smooth, ctx.dt) : r.value;
      const f = rangeFrac(it, shown || 0);
      const p = i * (bw + gap);
      const len = vertical ? H - lh : W - lh;
      const rect = (a, l, fill, op) => vertical
        ? `<rect x="${r2(p)}" y="${r2(len - a - l)}" width="${r2(bw)}" height="${r2(l)}" rx="${rr}" fill="${fill}" ${op ? `opacity="${op}"` : ''}/>`
        : `<rect x="${r2(lh + a)}" y="${r2(p)}" width="${r2(l)}" height="${r2(bw)}" rx="${rr}" fill="${fill}" ${op ? `opacity="${op}"` : ''}/>`;
      if (segN > 0) {
        const sl = (len - sg * (segN - 1)) / segN;
        for (let j = 0; j < segN; j++) {
          svg += rect(j * (sl + sg), sl, track);
          if (j < Math.round(f * segN)) svg += rect(j * (sl + sg), sl, scaleColor(ctx, it, segN === 1 ? 1 : j / (segN - 1), shown));
        }
      } else {
        svg += rect(0, len, track);
        svg += rect(0, len * f, alertColor(it, shown, scaleColor(ctx, it, f)));
      }
      if (labels) {
        const lc = col(ctx, it.labelColor, '#a1a1ab');
        const t = esc(String(i + 1));
        svg += vertical
          ? `<text x="${r2(p + bw / 2)}" y="${H - 2}" text-anchor="middle" font-size="${num(it.labelSize, 11)}" fill="${lc}" font-family="${svgFont(ctx.theme.font)}" font-weight="700">${t}</text>`
          : `<text x="${lh - 4}" y="${r2(p + bw / 2)}" text-anchor="end" dominant-baseline="central" font-size="${num(it.labelSize, 11)}" fill="${lc}" font-family="${svgFont(ctx.theme.font)}" font-weight="700">${t}</text>`;
      }
    });
    return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="display:block;overflow:visible">${svg}</svg>`;
  };

  SP.RENDERERS = R;

  // which sensor keys an item uses (for "hide if missing")
  SP.itemKeys = (it) => (it.needs ? [it.needs] : [it.sensor, it.sensor2, it.sensor3, it.spinSensor]).filter(Boolean);

  // ------------------------------------------------------------ background
  SP.bgCss = function (ctx) {
    const b = ctx.theme.bg || {};
    const layers = [];
    const pc = alpha(col(ctx, b.patternColor, 'accent'), num(b.patternOpacity, 0.07));
    const ps = num(b.patternSize, 28);
    const pat = b.pattern || 'none';
    if (pat === 'grid') layers.push([`linear-gradient(${pc} 1px,transparent 1px),linear-gradient(90deg,${pc} 1px,transparent 1px)`, `${ps}px ${ps}px`]);
    if (pat === 'dots') layers.push([`radial-gradient(${pc} 1.2px,transparent 1.6px)`, `${ps}px ${ps}px`]);
    if (pat === 'carbon') layers.push([`repeating-linear-gradient(45deg,${pc} 0 2px,transparent 2px 6px),repeating-linear-gradient(-45deg,rgba(0,0,0,.35) 0 2px,transparent 2px 6px)`, 'auto']);
    if (pat === 'lines') layers.push([`repeating-linear-gradient(0deg,${pc} 0 1px,transparent 1px ${ps}px)`, 'auto']);
    if (pat === 'diagonal') layers.push([`repeating-linear-gradient(-45deg,${pc} 0 1px,transparent 1px ${ps / 2}px)`, 'auto']);
    if (pat === 'hex') {
      const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${ps}' height='${r2(ps * 1.732)}'><path d='M${ps / 2} 0L${ps} ${r2(ps * 0.289)}V${r2(ps * 0.866)}L${ps / 2} ${r2(ps * 1.155)}L0 ${r2(ps * 0.866)}V${r2(ps * 0.289)}Z M${ps / 2} ${r2(ps * 1.155)}V${r2(ps * 1.732)}' fill='none' stroke='${pc}' stroke-width='1'/></svg>`;
      layers.push([`url("data:image/svg+xml,${encodeURIComponent(svg)}")`, `${ps}px ${r2(ps * 1.732)}px`]);
    }
    const c1 = col(ctx, b.color, '#05070b');
    let base = c1;
    if (b.gradient === 'linear') base = `linear-gradient(${num(b.angle, 180)}deg,${c1},${col(ctx, b.color2, '#000')})`;
    if (b.gradient === 'radial') base = `radial-gradient(circle at 50% ${num(b.angle, 30)}%,${col(ctx, b.color2, '#1a2a3a')},${c1} 70%)`;
    const imgs = layers.map((l) => l[0]);
    const sizes = layers.map((l) => l[1]);
    if (base !== c1) { imgs.push(base); sizes.push('100% 100%'); }
    return `background-color:${c1};${imgs.length ? `background-image:${imgs.join(',')};background-size:${sizes.join(',')};` : ''}`;
  };

  // ------------------------------------------------------------ stage
  // Renders a theme into a container. Only touches DOM nodes that change.
  SP.Stage = function (el, opts) {
    this.el = el;
    this.opts = opts || {};
    this.nodes = {};
    this.state = {};
    this.anim = new SP.Anim();
    this.cache = {};
    this.el.classList.add('sp-stage');
    this.bg = document.createElement('div');
    this.bg.className = 'sp-bg';
    this.bgImg = document.createElement('img');
    this.bgImg.className = 'sp-bgimg';
    this.bgImg.draggable = false;
    this.layer = document.createElement('div');
    this.layer.className = 'sp-layer';
    this.fx = document.createElement('div');
    this.fx.className = 'sp-fx';
    this.overlay = document.createElement('img');
    this.overlay.className = 'sp-overlay';
    this.overlay.draggable = false;
    el.append(this.bg, this.bgImg, this.layer, this.fx, this.overlay);
    this.fontStyle = document.createElement('style');
    document.head.appendChild(this.fontStyle);
    this.fontKey = '';
  };

  SP.Stage.prototype.render = function (theme, D, hist, now, dt) {
    const ctx = {
      theme, D, hist, now: now || Date.now(), dt: dt || 0, anim: this.anim, state: this.state,
      smooth: theme.smooth !== false, base: this.opts.base || '', editor: !!this.opts.editor,
    };
    this.ctx = ctx;
    const W = theme.width || 1024, H = theme.height || 600;
    this.el.style.width = W + 'px';
    this.el.style.height = H + 'px';
    // custom fonts
    const fk = JSON.stringify(theme.fonts || []) + ctx.base;
    if (fk !== this.fontKey) {
      this.fontKey = fk;
      this.fontStyle.textContent = (theme.fonts || []).map((f) => `@font-face{font-family:'${String(f.family).replace(/'/g, '')}';src:url('${imgUrl(ctx, f.src)}');font-display:block}`).join('\n');
    }
    const bgc = SP.bgCss(ctx);
    if (this.cache.bg !== bgc) { this.bg.style.cssText = bgc; this.cache.bg = bgc; }
    const b = theme.bg || {};
    const bi = b.image ? imgUrl(ctx, b.image) : '';
    if (this.cache.bi !== bi + (b.fit || '') + b.imageOpacity) {
      this.cache.bi = bi + (b.fit || '') + b.imageOpacity;
      if (bi) { this.bgImg.src = bi; this.bgImg.style.display = 'block'; } else { this.bgImg.removeAttribute('src'); this.bgImg.style.display = 'none'; }
      this.bgImg.style.objectFit = b.fit || 'cover';
      this.bgImg.style.opacity = num(b.imageOpacity, 1);
    }
    const fx = `${b.scanlines ? `background-image:repeating-linear-gradient(0deg,rgba(255,255,255,${num(b.scanOpacity, 0.035)}) 0 1px,transparent 1px 3px);` : ''}${num(b.vignette, 0) > 0 ? `box-shadow:inset 0 0 ${num(b.vignette, 0) * 1.5}px rgba(0,0,0,.8);` : ''}`;
    if (this.cache.fx !== fx) { this.fx.style.cssText = fx; this.cache.fx = fx; }
    const ov = theme.overlay ? imgUrl(ctx, theme.overlay) : '';
    if (this.cache.ov !== ov) { this.cache.ov = ov; if (ov) { this.overlay.src = ov; this.overlay.style.display = 'block'; } else this.overlay.style.display = 'none'; }

    const seen = {};
    const items = theme.items || [];
    items.forEach((it, z) => {
      seen[it.id] = true;
      let n = this.nodes[it.id];
      if (!n) {
        n = document.createElement('div');
        n.className = 'sp-it';
        n.dataset.id = it.id;
        this.nodes[it.id] = n;
        n._html = n._css = null;
      }
      if (n.parentNode !== this.layer || this.layer.children[z] !== n) {
        const ref = this.layer.children[z] || null;
        if (ref !== n) this.layer.insertBefore(n, ref);
      }
      const w = Math.max(1, Math.round(num(it.w, 100))), h = Math.max(1, Math.round(num(it.h, 40)));
      const missing = theme.hideMissing !== false && it.hideIfMissing !== false && SP.itemKeys(it).length > 0 &&
        D && D.sensors && D.sensors.length > 0 && SP.itemKeys(it).every((k) => SP.read(ctx, k).missing);
      let hidden = it.hidden || (missing && !ctx.editor);
      let css = `left:${r2(num(it.x, 0))}px;top:${r2(num(it.y, 0))}px;width:${w}px;height:${h}px;`;
      if (num(it.rot, 0)) css += `transform:rotate(${num(it.rot, 0)}deg);`;
      if (has(it.opacity) && num(it.opacity, 1) < 1) css += `opacity:${num(it.opacity, 1)};`;
      if (missing && ctx.editor) css += 'outline:1px dashed rgba(255,80,80,.6);';
      const fl = it.type === 'gauge' || it.type === 'graph' ? '' : glowFilter(ctx, it, it.type === 'shape' ? it.stroke || 'accent' : it.color || it.valueColor || 'accent');
      if (fl) css += `filter:${fl};`;
      if (it.blend && it.blend !== 'normal') css += `mix-blend-mode:${it.blend};`;
      if (hidden) css += 'display:none;';
      if (n._css !== css) { n.style.cssText = css; n._css = css; }
      if (hidden) return;
      let html;
      try {
        const fn = R[it.type];
        html = fn ? fn(ctx, it, w, h) : `<div class="sp-empty">${esc(it.type)}</div>`;
      } catch (e) {
        html = `<div class="sp-empty">Error: ${esc(e.message)}</div>`;
      }
      if (n._html !== html) { n.innerHTML = html; n._html = html; }
    });
    Object.keys(this.nodes).forEach((id) => {
      if (!seen[id]) { this.nodes[id].remove(); delete this.nodes[id]; delete this.state[id]; }
    });
  };

  // ------------------------------------------------------------ data feed
  // polls /api/sensors once per second
  SP.Feed = function (onData) {
    this.onData = onData;
    this.D = null;
    this.hist = new SP.History(900);
    this.busy = false;
    this.fails = 0;
  };
  SP.Feed.prototype.start = function (ms) {
    const tick = async () => {
      if (this.busy) return;
      this.busy = true;
      try {
        const r = await fetch('/api/sensors', { cache: 'no-store' });
        const P = SP.prepare(await r.json());
        this.D = P;
        this.hist.push(P);
        this.fails = 0;
        this.onData && this.onData(P, null);
      } catch (e) {
        this.fails++;
        this.onData && this.onData(this.D, e);
      } finally {
        this.busy = false;
      }
    };
    tick();
    this.timer = setInterval(tick, ms || 1000);
  };
})();
