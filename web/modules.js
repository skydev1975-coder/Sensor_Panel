/* Sensor_Panel - item defaults, ready-made modules and property forms */
(function () {
  'use strict';
  const SP = window.SP;
  SP.uid = () => 'i' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3);

  // ------------------------------------------------------------ item types (Add tab)
  SP.TYPES = {
    sensor: { name: 'Sensor Value', ic: 'value' },
    text: { name: 'Text / Label', ic: 'text' },
    gauge: { name: 'Gauge', ic: 'gauge' },
    bar: { name: 'Bar', ic: 'bar' },
    graph: { name: 'Graph', ic: 'graph' },
    multibar: { name: 'Multi Bar', ic: 'bars' },
    image: { name: 'Image', ic: 'image' },
    imggauge: { name: 'Image Gauge', ic: 'imggauge' },
    shape: { name: 'Shape / Frame', ic: 'shape' },
    icon: { name: 'Icon', ic: 'star' },
  };

  // presets shown in the Add tab: [label, icon, type, props]
  SP.PRESETS = [
    ['Basics', [
      ['Sensor Value', 'value', 'sensor', { w: 260, h: 40, sensor: '@cpu.temp' }],
      ['Text', 'text', 'text', { w: 220, h: 44, text: 'TEXT' }],
      ['Clock', 'clock', 'text', { w: 240, h: 70, text: '{HH}:{mm}', font: 'Orbitron', size: 54, weight: 900, align: 'center', name: 'Clock' }],
      ['Date', 'cal', 'text', { w: 240, h: 30, text: '{dddd} {DD} {MMM}', size: 20, color: '#a1a1ab', align: 'center', upper: true, spacing: 2, name: 'Date' }],
      ['Digital Value', 'digit', 'sensor', { w: 200, h: 70, sensor: '@cpu.temp', layout: 'value', valueFont: 'DSEG7', valueSize: 48, valueItalic: true, valueColor: 'accent', valueTextGlow: 8, unitSize: 18, name: 'Digital value' }],
      ['Image / Logo', 'image', 'image', { w: 200, h: 120 }],
      ['Icon', 'star', 'icon', { w: 48, h: 48, icon: 'cpu' }],
    ]],
    ['Gauges', [
      ['Ring Gauge', 'gauge', 'gauge', { w: 200, h: 200, sensor: '@cpu.temp', segments: 40, segGap: 2.2, glow: 6, label: 'CPU', thickness: 14 }],
      ['Smooth Ring', 'ring', 'gauge', { w: 200, h: 200, sensor: '@gpu.load', sweep: 300, thickness: 12, rounded: true, colorMode: 'gradient', color: 'accent', color2: 'accent2', endDot: true, glow: 5, label: 'GPU LOAD' }],
      ['Half Gauge', 'half', 'gauge', { w: 260, h: 150, sensor: '@cpu.load', sweep: 180, thickness: 18, segments: 24, segGap: 2, colorMode: 'gradient3', color: '#22c55e', color2: '#facc15', color3: '#ef4444', label: 'CPU LOAD', valueOffset: -18 }],
      ['Needle Dial', 'dial', 'gauge', { w: 220, h: 220, sensor: '@cpu.clock', convert: 'mhz-ghz', min: 0, max: 6, style: 'needle', sweep: 260, thickness: 5, ticks: 7, minorTicks: 4, tickLabels: true, tickFontSize: 13, colorMode: 'gradient3', color: 'accent', color2: '#facc15', color3: '#ef4444', needleColor: '#ff2a3d', label: 'GHz', decimals: 2, showUnit: false }],
      ['Image Gauge', 'imggauge', 'imggauge', { w: 200, h: 200, sensor: '@cpu.temp' }],
    ]],
    ['Bars & Graphs', [
      ['Bar', 'bar', 'bar', { w: 300, h: 14, sensor: '@ram.load', glow: 4 }],
      ['LED Bar', 'led', 'bar', { w: 300, h: 18, sensor: '@cpu.load', segments: 24, segGap: 3, colorMode: 'gradient3', color: '#22c55e', color2: '#facc15', color3: '#ef4444', peak: true }],
      ['Slanted Bar', 'skew', 'bar', { w: 300, h: 18, sensor: '@gpu.load', segments: 16, segGap: 4, skew: 25, glow: 5 }],
      ['Vertical Bar', 'vbar', 'bar', { w: 26, h: 160, sensor: '@gpu.temp', dir: 'up', colorMode: 'gradient3', color: 'accent', color2: '#facc15', color3: '#ef4444' }],
      ['Line Graph', 'graph', 'graph', { w: 360, h: 120, sensor: '@cpu.load', gridH: 4, gridV: 6 }],
      ['Histogram', 'hist', 'graph', { w: 360, h: 120, sensor: '@gpu.load', style: 'bars', points: 50, barGradient: true, colorMode: 'gradient3', color: '#22c55e', color2: '#facc15', color3: '#ef4444' }],
      ['CPU Cores', 'bars', 'multibar', { w: 320, h: 130, list: '@cpu.cores', showLabels: true, segments: 12, colorMode: 'gradient', color: 'accent', color2: 'accent2' }],
    ]],
    ['Frames & Decor', [
      ['Panel', 'shape', 'shape', { w: 320, h: 220, shape: 'cut', cut: 20, fill: 'rgba(12,16,24,0.88)', stroke: 'rgba(255,255,255,0.12)', strokeWidth: 1, topBar: 3 }],
      ['Glass Card', 'glass', 'shape', { w: 300, h: 200, shape: 'rect', radius: 16, fill: 'rgba(255,255,255,0.06)', stroke: 'rgba(255,255,255,0.18)', strokeWidth: 1, blur: 12 }],
      ['HUD Brackets', 'bracket', 'shape', { w: 300, h: 200, shape: 'bracket', cut: 22, strokeWidth: 2, stroke: 'accent', fill: 'none' }],
      ['Hazard Stripes', 'stripes', 'shape', { w: 60, h: 10, shape: 'stripes', stroke: 'accent', strokeWidth: 3, stripeGap: 8, fill: 'none' }],
      ['Line', 'line', 'shape', { w: 300, h: 6, shape: 'line', stroke: 'accent', strokeWidth: 2 }],
      ['Hex Badge', 'hex', 'shape', { w: 160, h: 56, shape: 'hex', cut: 18, fill: 'accent', strokeWidth: 0 }],
    ]],
  ];

  // ------------------------------------------------------------ modules (groups of items)
  // each returns items positioned from (0,0); editor offsets and selects them
  const P = (o) => Object.assign({ id: SP.uid() }, o);
  SP.MODULES = [
    ['CPU Module', 'cpu', () => [
      P({ type: 'shape', name: 'CPU frame', x: 0, y: 0, w: 300, h: 340, shape: 'cut', cut: 20, fill: 'rgba(12,16,24,0.88)', stroke: 'rgba(255,255,255,0.10)', strokeWidth: 1, topBar: 3 }),
      P({ type: 'icon', name: 'CPU icon', x: 16, y: 16, w: 26, h: 26, icon: 'cpu' }),
      P({ type: 'text', name: 'CPU title', x: 50, y: 14, w: 234, h: 30, text: '{@cpu.name}', size: 15, color: '#a1a1ab', upper: true }),
      P({ type: 'gauge', name: 'CPU gauge', x: 50, y: 50, w: 200, h: 200, sensor: '@cpu.temp', sensor2: '@cpu.load', segments: 40, segGap: 2.2, glow: 6, thickness: 14, label: 'LOAD {@cpu.load}%', labelSize: 14, warn: 80, warnColor: '#ffb020', crit: 90, critColor: '#ff2a3d' }),
      P({ type: 'sensor', name: 'CPU clock', x: 16, y: 262, w: 130, h: 56, sensor: '@cpu.clock', convert: 'mhz-ghz', label: 'CLOCK', layout: 'stack', align: 'center', labelSize: 13, valueSize: 22 }),
      P({ type: 'sensor', name: 'CPU power', x: 154, y: 262, w: 130, h: 56, sensor: '@cpu.power', label: 'POWER', layout: 'stack', align: 'center', labelSize: 13, valueSize: 22 }),
    ]],
    ['GPU Module', 'gpu', () => [
      P({ type: 'shape', name: 'GPU frame', x: 0, y: 0, w: 300, h: 340, shape: 'cut', cut: 20, fill: 'rgba(12,16,24,0.88)', stroke: 'rgba(255,255,255,0.10)', strokeWidth: 1, topBar: 3 }),
      P({ type: 'icon', name: 'GPU icon', x: 16, y: 16, w: 26, h: 26, icon: 'gpu' }),
      P({ type: 'text', name: 'GPU title', x: 50, y: 14, w: 234, h: 30, text: '{@gpu.name}', size: 15, color: '#a1a1ab', upper: true }),
      P({ type: 'gauge', name: 'GPU gauge', x: 50, y: 50, w: 200, h: 200, sensor: '@gpu.temp', sensor2: '@gpu.load', segments: 40, segGap: 2.2, glow: 6, thickness: 14, label: 'LOAD {@gpu.load}%', labelSize: 14, warn: 80, warnColor: '#ffb020', crit: 90, critColor: '#ff2a3d' }),
      P({ type: 'sensor', name: 'GPU clock', x: 16, y: 262, w: 86, h: 56, sensor: '@gpu.clock', convert: 'mhz-ghz', label: 'CLOCK', layout: 'stack', align: 'center', labelSize: 13, valueSize: 20 }),
      P({ type: 'sensor', name: 'GPU power', x: 107, y: 262, w: 86, h: 56, sensor: '@gpu.power', label: 'POWER', layout: 'stack', align: 'center', labelSize: 13, valueSize: 20 }),
      P({ type: 'sensor', name: 'GPU hot spot', x: 198, y: 262, w: 86, h: 56, sensor: '@gpu.hotspot', label: 'HOTSPOT', layout: 'stack', align: 'center', labelSize: 13, valueSize: 20, warn: 85, warnColor: '#ffb020', crit: 100, critColor: '#ff2a3d' }),
    ]],
    ['Memory Bars', 'ram', () => [
      P({ type: 'sensor', name: 'RAM', x: 0, y: 0, w: 320, h: 44, sensor: '@ram.load', label: 'RAM  {@ram.used:1} / {@ram.total} GB', bar: 'bottom', barHeight: 10, barGlow: 6, valueSize: 22 }),
      P({ type: 'sensor', name: 'VRAM', x: 0, y: 56, w: 320, h: 44, sensor: '@gpu.vram.load', label: 'VRAM', bar: 'bottom', barHeight: 10, barGlow: 6, valueSize: 22 }),
    ]],
    ['Drives', 'drive', () => {
      const out = [];
      for (let i = 1; i <= 3; i++) {
        const y = (i - 1) * 48;
        out.push(P({ type: 'sensor', name: `Drive ${i}`, x: 0, y, w: 320, h: 28, sensor: `@drive${i}.temp`, label: `{@drive${i}.name}`, labelSize: 15, valueSize: 18 }));
        out.push(P({ type: 'bar', name: `Drive ${i} used`, x: 0, y: y + 30, w: 320, h: 6, sensor: `@drive${i}.used`, color: '#e8e8ee', warn: 90, warnColor: '#ff2a3d' }));
      }
      return out;
    }],
    ['Fans', 'fan', () => {
      const out = [];
      const keys = ['@fan.cpu', '@fan.pump', '@fan3', '@fan4'];
      const names = ['CPU FAN', 'PUMP', 'FAN 3', 'FAN 4'];
      keys.forEach((k, i) => {
        const y = i * 40;
        out.push(P({ type: 'icon', name: `${names[i]} icon`, x: 0, y: y + 2, w: 28, h: 28, icon: i === 1 ? 'pump' : 'fan', spinSensor: i === 1 ? '' : k, spinMax: 2500 }));
        out.push(P({ type: 'sensor', name: names[i], x: 38, y, w: 282, h: 32, sensor: k, label: names[i], valueSize: 20, labelSize: 15 }));
      });
      return out;
    }],
    ['Network', 'net', () => [
      P({ type: 'graph', name: 'Network graph', x: 0, y: 36, w: 320, h: 100, sensor: '@net.down', sensor2: '@net.up', autoscale: true, gridH: 4, style: 'area', dash2: true }),
      P({ type: 'sensor', name: 'Download', x: 0, y: 0, w: 155, h: 30, sensor: '@net.down', convert: 'bytes', label: '▼', labelColor: 'accent', valueSize: 20, layout: 'row', align: 'left' }),
      P({ type: 'sensor', name: 'Upload', x: 165, y: 0, w: 155, h: 30, sensor: '@net.up', convert: 'bytes', label: '▲', labelColor: 'accent2', valueSize: 20, layout: 'row', align: 'left' }),
    ]],
    ['Clock & Date', 'clock', () => [
      P({ type: 'text', name: 'Clock', x: 0, y: 0, w: 300, h: 80, text: '{HH}:{mm}', font: 'Orbitron', size: 64, weight: 900, align: 'center', textGlow: 10, color: '#ffffff' }),
      P({ type: 'text', name: 'Date', x: 0, y: 80, w: 300, h: 30, text: '{dddd} · {DD} {MMMM}', size: 18, color: 'accent', align: 'center', upper: true, spacing: 2 }),
    ]],
    ['CPU Cores', 'bars', () => [
      P({ type: 'text', name: 'Cores title', x: 0, y: 0, w: 320, h: 26, text: 'CPU CORES', size: 15, color: '#a1a1ab', spacing: 2 }),
      P({ type: 'multibar', name: 'Core bars', x: 0, y: 30, w: 320, h: 120, list: '@cpu.cores', showLabels: true, segments: 14, segGap: 2, colorMode: 'gradient3', color: 'accent', color2: '#facc15', color3: '#ef4444' }),
    ]],
    ['Header Bar', 'head', () => [
      P({ type: 'shape', name: 'Header frame', x: 0, y: 0, w: 980, h: 56, shape: 'cut', cut: 14, fill: 'rgba(12,16,24,0.9)', stroke: 'rgba(255,255,255,0.1)', strokeWidth: 1 }),
      P({ type: 'text', name: 'Title', x: 20, y: 8, w: 400, h: 40, text: '{host}', font: 'Orbitron', size: 20, weight: 900, spacing: 3, upper: true }),
      P({ type: 'text', name: 'Header clock', x: 700, y: 8, w: 260, h: 40, text: '{HH}:{mm}  {ddd} {DD} {MMM}', size: 20, align: 'right', color: '#a1a1ab', upper: true }),
      P({ type: 'shape', name: 'Header stripes', x: 440, y: 23, w: 70, h: 10, shape: 'stripes', stroke: 'accent', strokeWidth: 3, fill: 'none' }),
    ]],
  ];

  // ------------------------------------------------------------ property forms
  const SENSOR = (k, l) => ({ k, l: l || 'Sensor', t: 'sensor', full: true });
  const COLOR = (k, l, full) => ({ k, l, t: 'color', full });
  const N = (k, l, o) => Object.assign({ k, l, t: 'num' }, o || {});
  const RANGE = (k, l, min, max, step, def) => ({ k, l, t: 'range', min, max, step: step || 1, def: def === undefined ? min : def, full: true });
  const CHK = (k, l, o) => Object.assign({ k, l, t: 'check' }, o || {});
  const SEL = (k, l, o, x) => Object.assign({ k, l, t: 'select', o }, x || {});
  const TXT = (k, l, o) => Object.assign({ k, l, t: 'text' }, o || {});
  const convertOpts = Object.keys(SP.CONVERT).map((k) => [k, SP.CONVERT[k].label]);
  const fontOpts = () => [['', 'Panel font']].concat(SP.allFonts().map((f) => [f, f]));
  SP.allFonts = () => SP.FONTS.concat(((SP.currentTheme && SP.currentTheme.fonts) || []).map((f) => f.family));

  function textGroup(p, title, defSize, open) {
    const k = (s) => (p ? p + s[0].toUpperCase() + s.slice(1) : s);
    return { g: title, open, f: [
      { k: k('font'), l: 'Font', t: 'select', o: fontOpts, full: true },
      N(k('size'), 'Size', { min: 4, max: 400, ph: defSize || 'auto' }), SEL(k('weight'), 'Weight', [['', 'Bold'], ['400', 'Regular'], ['500', 'Medium'], ['600', 'Semi bold'], ['800', 'Extra bold'], ['900', 'Black']]),
      COLOR(k('color'), 'Color'), COLOR(k('color2'), 'Gradient to'),
      N(k('spacing'), 'Letter spacing', { step: 0.5 }), N(k('textGlow'), 'Text glow', { min: 0, max: 60 }),
      CHK(k('italic'), 'Italic'), CHK(k('upper'), 'UPPERCASE'), CHK(k('shadow'), 'Drop shadow'),
      N(k('stroke'), 'Outline', { min: 0, max: 10, step: 0.5 }), COLOR(k('strokeColor'), 'Outline color'),
    ] };
  }
  const alerts = { g: 'Alert colors', f: [
    { t: 'hint', l: 'Color changes when the value reaches these numbers.' },
    N('warn', 'Warn at'), COLOR('warnColor', 'Warn color'), N('crit', 'Critical at'), COLOR('critColor', 'Critical color'),
  ] };
  const format = (extra) => ({ g: 'Number format', f: [
    SEL('convert', 'Convert', convertOpts, { full: true }), N('decimals', 'Decimals', { min: 0, max: 4, ph: 'auto' }), TXT('unit', 'Unit text', { ph: 'auto' }),
  ].concat(extra || []) });
  const colorsFor = { g: 'Colors', open: true, f: [
    SEL('colorMode', 'Color mode', [['solid', 'Solid'], ['gradient', '2-color gradient'], ['gradient3', '3-color gradient'], ['steps', 'Steps (warn / critical)']], { full: true }),
    COLOR('color', 'Color 1'), COLOR('color2', 'Color 2', false), COLOR('color3', 'Color 3'), COLOR('track', 'Track'),
  ] };
  const position = { g: 'Position & effects', f: [
    TXT('name', 'Layer name', { full: true }),
    N('x', 'X'), N('y', 'Y'), N('w', 'Width', { min: 1 }), N('h', 'Height', { min: 1 }),
    N('rot', 'Rotate °', { min: -360, max: 360 }), N('opacity', 'Opacity', { min: 0, max: 1, step: 0.05, ph: 1 }),
    RANGE('glow', 'Glow', 0, 40, 1, 0), COLOR('glowColor', 'Glow color'),
    SEL('blend', 'Blend', [['normal', 'Normal'], ['screen', 'Screen (light)'], ['lighten', 'Lighten'], ['multiply', 'Multiply'], ['overlay', 'Overlay'], ['color-dodge', 'Color dodge']]),
    CHK('hideIfMissing', 'Hide if sensor missing', { def: true, full: true }),
    SENSOR('needs', 'Only show if this sensor exists'),
  ] };

  SP.FIELDS = {
    sensor: [
      { g: 'Sensor', open: true, f: [SENSOR('sensor'), TXT('label', 'Label', { ph: 'auto', full: true, tokens: true }),
        SEL('layout', 'Layout', [['row', 'Label  ·  Value'], ['stack', 'Label over value'], ['valueTop', 'Value over label'], ['value', 'Value only']]),
        SEL('align', 'Align', [['', 'Auto'], ['between', 'Spread'], ['left', 'Left'], ['center', 'Center'], ['right', 'Right']]),
        SEL('valign', 'Vertical', [['middle', 'Middle'], ['top', 'Top'], ['bottom', 'Bottom']]), N('gap', 'Line gap'),
        CHK('showLabel', 'Show label', { def: true }), CHK('showUnit', 'Show unit', { def: true })] },
      format([N('pad', 'Min digits', { min: 0, max: 8 })]),
      textGroup('value', 'Value text', 28, true),
      textGroup('label', 'Label text', 16),
      { g: 'Unit text', f: [{ k: 'unitFont', l: 'Font', t: 'select', o: fontOpts, full: true }, N('unitSize', 'Size'), COLOR('unitColor', 'Color'), N('unitGap', 'Gap')] },
      alerts,
      { g: 'Built-in bar', f: [SEL('bar', 'Bar', [['none', 'None'], ['bottom', 'Under the text']], { full: true }), N('min', 'Min', { ph: 0 }), N('max', 'Max', { ph: 100 }),
        N('barHeight', 'Height'), N('barGap', 'Gap'), COLOR('barColor', 'Bar color'), COLOR('barTrack', 'Track'), N('barRadius', 'Rounding'), N('barGlow', 'Bar glow')] },
      position,
    ],
    text: [
      { g: 'Text', open: true, f: [{ k: 'text', l: 'Text', t: 'textarea', full: true, tokens: true },
        { t: 'hint', l: 'Live tokens: <code>{HH}:{mm}:{ss}</code> <code>{hh}</code> <code>{A}</code> <code>{dddd}</code> <code>{ddd}</code> <code>{DD}</code> <code>{MMMM}</code> <code>{MMM}</code> <code>{YYYY}</code> <code>{uptime}</code> <code>{host}</code> <code>{ip}</code> <code>{@cpu.name}</code> <code>{@gpu.name}</code> <code>{@drive1.name}</code> or any smart sensor like <code>{@cpu.temp}</code>. Add <code>:1</code> for one decimal, like <code>{@ram.used:1}</code>.' },
        SEL('align', 'Align', [['left', 'Left'], ['center', 'Center'], ['right', 'Right']]), SEL('valign', 'Vertical', [['middle', 'Middle'], ['top', 'Top'], ['bottom', 'Bottom']]),
        N('lineHeight', 'Line height', { step: 0.05, ph: 1.1 })] },
      textGroup('', 'Text style', 24, true),
      position,
    ],
    gauge: [
      { g: 'Sensor', open: true, f: [SENSOR('sensor'), N('min', 'Min', { ph: 0 }), N('max', 'Max', { ph: 100 })] },
      { g: 'Shape', open: true, f: [
        SEL('style', 'Style', [['arc', 'Arc / ring'], ['needle', 'Needle dial']]), RANGE('sweep', 'Sweep °', 30, 360, 1, 270),
        RANGE('rotate', 'Rotate °', -180, 180, 1, 0), RANGE('thickness', 'Thickness', 1, 80, 1, 14),
        N('segments', 'Segments', { min: 0, max: 200, ph: '0 = smooth' }), N('segGap', 'Segment gap °', { step: 0.5, min: 0 }),
        N('trackThickness', 'Track thickness', { ph: 'same' }), CHK('rounded', 'Rounded ends'), CHK('reverse', 'Reverse direction'), CHK('endDot', 'Bright end dot')] },
      colorsFor, alerts,
      { g: 'Center value', f: [CHK('showValue', 'Show value', { def: true }), CHK('showUnit', 'Show unit', { def: true }),
        TXT('label', 'Label', { full: true, tokens: true }), SEL('labelPos', 'Label', [['bottom', 'Under value'], ['top', 'Above value']]), N('valueOffset', 'Move text up/down'),
        SEL('convert', 'Convert', convertOpts, { full: true }), N('decimals', 'Decimals', { ph: 'auto' }), TXT('unit', 'Unit text', { ph: 'auto' })] },
      textGroup('value', 'Value text', 0),
      textGroup('label', 'Label text', 0),
      { g: 'Unit text', f: [N('unitSize', 'Size'), COLOR('unitColor', 'Color')] },
      { g: 'Ticks & numbers', f: [N('ticks', 'Major ticks', { min: 0, max: 60 }), N('minorTicks', 'Minor ticks', { min: 0, max: 20 }), N('tickLength', 'Length'), N('tickWidth', 'Width'),
        COLOR('tickColor', 'Color'), CHK('tickInside', 'Inside'), CHK('tickLabels', 'Show numbers'), N('tickFontSize', 'Number size')] },
      { g: 'Needle', f: [COLOR('needleColor', 'Needle'), N('needleWidth', 'Width'), N('needleLength', 'Length (0-1)', { step: 0.05 }), N('hubSize', 'Hub size'), COLOR('hubColor', 'Hub color'),
        CHK('needleArc', 'Show arc too', { def: true }), N('needleArcWidth', 'Arc width')] },
      { g: 'Inner ring (2nd sensor)', f: [SENSOR('sensor2', 'Second sensor'), N('min2', 'Min', { ph: 0 }), N('max2', 'Max', { ph: 100 }), COLOR('color4', 'Color'), N('thickness2', 'Thickness'), N('gap2', 'Gap')] },
      position,
    ],
    bar: [
      { g: 'Sensor', open: true, f: [SENSOR('sensor'), N('min', 'Min', { ph: 0 }), N('max', 'Max', { ph: 100 }),
        SEL('dir', 'Direction', [['', 'Auto'], ['right', 'Left → right'], ['left', 'Right → left'], ['up', 'Bottom → top'], ['down', 'Top → bottom']]), SEL('convert', 'Convert', convertOpts)] },
      { g: 'Style', open: true, f: [N('segments', 'Segments', { min: 0, max: 200, ph: '0 = solid' }), N('segGap', 'Segment gap'), N('radius', 'Rounding'), RANGE('skew', 'Slant °', -45, 45, 1, 0),
        CHK('gradFull', 'Gradient spans full bar', { def: true, full: true }), N('frameWidth', 'Frame'), COLOR('frameColor', 'Frame color'), CHK('peak', 'Peak marker'), COLOR('peakColor', 'Peak color')] },
      colorsFor, alerts, position,
    ],
    graph: [
      { g: 'Sensors', open: true, f: [SENSOR('sensor', 'Sensor 1'), COLOR('color', 'Color 1', true), SENSOR('sensor2', 'Sensor 2'), COLOR('color2', 'Color 2', true), SENSOR('sensor3', 'Sensor 3'), COLOR('color3', 'Color 3', true)] },
      { g: 'Style', open: true, f: [SEL('style', 'Style', [['area', 'Area'], ['line', 'Line'], ['step', 'Step'], ['bars', 'Histogram']]), N('points', 'History (seconds)', { min: 5, max: 900, ph: 60 }),
        N('lineWidth', 'Line width', { step: 0.5 }), N('fillOpacity', 'Fill strength', { step: 0.05, min: 0, max: 1 }), CHK('smooth', 'Smooth curve', { def: true }), CHK('lastDot', 'Dot on newest'),
        CHK('dash2', 'Dashed 2nd line'), N('barGap', 'Bar gap'), CHK('barGradient', 'Bars use color mode'), SEL('colorMode', 'Bar colors', [['solid', 'Solid'], ['gradient', '2 colors'], ['gradient3', '3 colors']])] },
      { g: 'Scale', f: [CHK('autoscale', 'Auto-scale'), SEL('convert', 'Convert', convertOpts), N('min', 'Min', { ph: 0 }), N('max', 'Max', { ph: 100 })] },
      { g: 'Grid & frame', f: [N('gridH', 'Rows'), N('gridV', 'Columns'), COLOR('gridColor', 'Grid color'), COLOR('bg', 'Background'), N('frameWidth', 'Frame'), COLOR('frameColor', 'Frame color')] },
      position,
    ],
    multibar: [
      { g: 'Sensors', open: true, f: [SEL('list', 'Group', [['@cpu.cores', 'CPU cores (load)'], ['', 'My own list']], { full: true }),
        TXT('sensors', 'Sensor IDs (comma separated)', { full: true, show: (it) => !it.list }), N('min', 'Min', { ph: 0 }), N('max', 'Max', { ph: 100 }), N('maxBars', 'Max bars', { ph: 64 })] },
      { g: 'Style', open: true, f: [SEL('dir', 'Direction', [['up', 'Vertical'], ['right', 'Horizontal']]), N('gap', 'Gap'), N('segments', 'Segments', { ph: '0 = solid' }), N('segGap', 'Segment gap'),
        N('radius', 'Rounding'), CHK('showLabels', 'Numbers'), N('labelSize', 'Number size'), COLOR('labelColor', 'Number color')] },
      colorsFor, alerts, position,
    ],
    image: [
      { g: 'Image', open: true, f: [{ k: 'src', l: 'Image', t: 'image', full: true }, SEL('fit', 'Fit', [['contain', 'Fit inside'], ['cover', 'Fill (crop)'], ['fill', 'Stretch']]), CHK('flipX', 'Mirror')] },
      { g: 'Spin', f: [N('spin', 'Spin speed °/s'), SENSOR('spinSensor', 'Spin with sensor (fan RPM)'), N('spinMax', 'RPM for full speed', { ph: 2500 }), N('spinSpeed', 'Full speed °/s', { ph: 720 })] },
      { g: 'Recolor', f: [RANGE('hue', 'Hue shift', -180, 180, 1, 0), N('brightness', 'Brightness %', { ph: 100 }), N('saturate', 'Saturation %', { ph: 100 })] },
      position,
    ],
    imggauge: [
      { g: 'Sensor', open: true, f: [SENSOR('sensor'), N('min', 'Min', { ph: 0 }), N('max', 'Max', { ph: 100 }), SEL('convert', 'Convert', convertOpts, { full: true })] },
      { g: 'Images', open: true, f: [SEL('mode', 'Type', [['frames', 'State images (any number)'], ['rotate', 'Rotating needle image'], ['reveal', 'Reveal one image (fill)']], { full: true }),
        { k: 'frames', l: 'State images (lowest → highest)', t: 'images', full: true, show: (it) => (it.mode || 'frames') === 'frames' },
        { k: 'src', l: 'Needle / fill image', t: 'image', full: true, show: (it) => it.mode === 'rotate' || it.mode === 'reveal' },
        { k: 'face', l: 'Background (dial face)', t: 'image', full: true },
        N('angleMin', 'Angle at min', { ph: -135, show: (it) => it.mode === 'rotate' }), N('angleMax', 'Angle at max', { ph: 135, show: (it) => it.mode === 'rotate' }),
        N('pivotX', 'Pivot X %', { ph: 50, show: (it) => it.mode === 'rotate' }), N('pivotY', 'Pivot Y %', { ph: 50, show: (it) => it.mode === 'rotate' }),
        SEL('dir', 'Fill direction', [['right', 'Left → right'], ['left', 'Right → left'], ['up', 'Bottom → top'], ['down', 'Top → bottom']], { show: (it) => it.mode === 'reveal' }),
        { t: 'hint', l: 'AIDA64 gauges need 16 pictures. Here you can use any number, one rotating needle, or one picture that fills up.' }] },
      position,
    ],
    shape: [
      { g: 'Shape', open: true, f: [SEL('shape', 'Shape', [['rect', 'Rectangle'], ['cut', 'Cut corners'], ['cut4', 'Cut 4 corners'], ['hex', 'Hexagon'], ['para', 'Slanted'], ['tab', 'Tab'], ['circle', 'Circle / oval'], ['bracket', 'HUD brackets'], ['stripes', 'Hazard stripes'], ['line', 'Line']], { full: true }),
        N('radius', 'Rounding', { show: (it) => (it.shape || 'rect') === 'rect' }), N('cut', 'Corner / bracket size'),
        COLOR('fill', 'Fill'), COLOR('fill2', 'Gradient to'), SEL('gradType', 'Gradient type', [['linear', 'Straight'], ['radial', 'Round (glow)']]), RANGE('gradAngle', 'Gradient angle', 0, 360, 1, 90),
        COLOR('stroke', 'Border'), N('strokeWidth', 'Border width', { step: 0.5 }), TXT('dash', 'Dashes (e.g. 6 4)'),
        N('stripeGap', 'Stripe spacing', { show: (it) => it.shape === 'stripes' }), N('stripeAngle', 'Stripe angle', { show: (it) => it.shape === 'stripes' }),
        RANGE('blur', 'Glass blur', 0, 40, 1, 0), N('topBar', 'Top accent bar'), COLOR('topBarColor', 'Accent bar color')] },
      position,
    ],
    icon: [
      { g: 'Icon', open: true, f: [{ k: 'icon', l: 'Icon', t: 'icon', full: true }, COLOR('color', 'Color'), N('strokeWidth', 'Line width', { step: 0.1, ph: 1.8 }), CHK('filled', 'Filled')] },
      { g: 'Spin', f: [N('spin', 'Spin speed °/s'), SENSOR('spinSensor', 'Spin with sensor (fan RPM)'), N('spinMax', 'RPM for full speed', { ph: 2500 }), N('spinSpeed', 'Full speed °/s', { ph: 720 })] },
      position,
    ],
  };

  SP.SIZES = [
    [800, 480, '800 × 480 (5" / 7")'], [1024, 600, '1024 × 600 (7")'], [1280, 480, '1280 × 480 (8.8" bar)'], [1280, 400, '1280 × 400 (bar)'],
    [1920, 480, '1920 × 480 (9.2" bar)'], [1920, 440, '1920 × 440 (bar)'], [480, 320, '480 × 320 (3.5")'], [320, 480, '320 × 480 (3.5" portrait)'],
    [480, 1920, '480 × 1920 (portrait bar)'], [600, 1024, '600 × 1024 (portrait)'], [1280, 720, '1280 × 720'], [1920, 1080, '1920 × 1080 (full monitor)'],
    [2560, 720, '2560 × 720 (ultra-wide bar)'], [2560, 1440, '2560 × 1440'], [480, 480, '480 × 480 (round)'],
  ];

  SP.PANEL_FIELDS = (t) => [
    { g: 'Panel', open: true, f: [
      { k: '__size', l: 'Screen size preset', t: 'select', full: true, o: () => [['', 'Custom']].concat(SP.SIZES.map((s) => [s[0] + 'x' + s[1], s[2]])) },
      N('width', 'Width', { min: 40, max: 8000 }), N('height', 'Height', { min: 40, max: 8000 }),
      CHK('__scale', 'Scale items when size changes', { def: true, full: true }),
      COLOR('accent', 'Accent 1'), COLOR('accent2', 'Accent 2'), COLOR('accent3', 'Accent 3'),
      { k: 'font', l: 'Panel font', t: 'select', o: () => SP.allFonts().map((f) => [f, f]) },
      CHK('smooth', 'Smooth animation', { def: true }), CHK('hideMissing', 'Hide missing sensors', { def: true }),
      { t: 'hint', l: 'Colors set to <code>accent</code> follow Accent 1, so you can recolor the whole panel at once.' }] },
    { g: 'Background', open: true, f: [
      COLOR('bg.color', 'Color'), SEL('bg.gradient', 'Gradient', [['', 'None'], ['linear', 'Linear'], ['radial', 'Spotlight']]),
      COLOR('bg.color2', 'Gradient color'), N('bg.angle', 'Angle / spot Y%'),
      { k: 'bg.image', l: 'Background image', t: 'image', full: true },
      SEL('bg.fit', 'Image fit', [['cover', 'Fill (crop)'], ['contain', 'Fit inside'], ['fill', 'Stretch']]), N('bg.imageOpacity', 'Image opacity', { step: 0.05, min: 0, max: 1, ph: 1 }),
      SEL('bg.pattern', 'Pattern', [['none', 'None'], ['grid', 'Grid'], ['dots', 'Dots'], ['hex', 'Hexagons'], ['carbon', 'Carbon fiber'], ['lines', 'Lines'], ['diagonal', 'Diagonal']]),
      COLOR('bg.patternColor', 'Pattern color'), N('bg.patternOpacity', 'Pattern strength', { step: 0.01, min: 0, max: 1, ph: 0.07 }), N('bg.patternSize', 'Pattern size', { ph: 28 }),
      CHK('bg.scanlines', 'CRT scan lines'), N('bg.scanOpacity', 'Scan line strength', { step: 0.01, ph: 0.035 }), RANGE('bg.vignette', 'Dark edges', 0, 200, 1, 0)] },
    { g: 'Overlay (on top of everything)', f: [{ k: 'overlay', l: 'Overlay image (transparent PNG)', t: 'image', full: true },
      { t: 'hint', l: 'Great for glass reflections, bezels and frame art.' }] },
    { g: 'Custom fonts', f: [{ t: 'fonts', full: true }] },
  ];
})();
