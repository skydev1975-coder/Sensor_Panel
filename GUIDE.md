# Sensor_Panel Guide

Everything Sensor_Panel can do, and every setting, in one place.
New here? Read **1. Install** and **2. Connect LibreHardwareMonitor**. Then come back to the rest when you need it.

**Contents**

1. [Install](#1-install)
2. [Connect LibreHardwareMonitor](#2-connect-librehardwaremonitor)
3. [The editor at a glance](#3-the-editor-at-a-glance)
4. [Top bar](#4-top-bar)
5. [Canvas toolbar](#5-canvas-toolbar)
6. [Add tab: items and modules](#6-add-tab-items-and-modules)
7. [Layers tab](#7-layers-tab)
8. [Working on the canvas](#8-working-on-the-canvas)
9. [Item settings (every item type)](#9-item-settings-every-item-type)
10. [Settings shared by many items](#10-settings-shared-by-many-items)
11. [Panel tab: size, colors, background](#11-panel-tab-size-colors-background)
12. [Smart sensors](#12-smart-sensors)
13. [Live text tokens](#13-live-text-tokens)
14. [Show Panel: monitors and phones](#14-show-panel-monitors-and-phones)
15. [Settings window](#15-settings-window)
16. [Tray icon](#16-tray-icon)
17. [Themes: save, share, back up](#17-themes-save-share-back-up)
18. [Picture gauges (AIDA64 style)](#18-picture-gauges-aida64-style)
19. [Keyboard and mouse shortcuts](#19-keyboard-and-mouse-shortcuts)
20. [Advanced: files and start options](#20-advanced-files-and-start-options)
21. [Troubleshooting](#21-troubleshooting)

---

## 1. Install

**You need:** Windows 10 or 11 (Linux works too), Python 3.8 or newer, and Edge or Chrome. Edge comes with Windows.

1. **Install Python** from [python.org/downloads](https://www.python.org/downloads/).
   On the first setup screen, tick **"Add python.exe to PATH"**, then click **Install Now**.
2. **Download Sensor_Panel.** On GitHub, click the green **Code** button, then **Download ZIP**. Unzip it anywhere, like `Documents\Sensor_Panel`.
3. **Double-click `Install.bat`** (one time only). It adds the tray icon parts (`pystray` and `Pillow`) and starts the app.
4. **From then on, double-click `Start Sensor Panel.bat`.**

The editor opens in its own window. A gauge icon shows up in the tray, next to the clock.

**Linux:** open a terminal in the folder and run `./start_sensor_panel.sh` (the first time, run `chmod +x start_sensor_panel.sh`).

> Sensor_Panel is plain Python you can read. There is no .exe and nothing hidden. The tray icon is the only add-on. Without it, the app still works and runs in a small console window.

---

## 2. Connect LibreHardwareMonitor

Sensor_Panel reads your temperatures, loads, clocks and fans from **LibreHardwareMonitor (LHM)**.

1. Download LHM from its [releases page](https://github.com/LibreHardwareMonitor/LibreHardwareMonitor/releases) and unzip it.
2. Right-click **LibreHardwareMonitor.exe › Run as administrator**. Some temperatures and fans only show up with admin rights.
3. In LHM, click **Options › Remote Web Server › Run**.

That's it. The bottom-left of the editor turns green and says **LibreHardwareMonitor live**.

**Tips for LHM**

- To keep LHM running all the time, turn on these LHM options: **Start Minimized**, **Minimize To Tray** and **Run On Windows Startup**.
- LHM's web server uses port **8085**. If you changed it in LHM, change the **LHM address** in Sensor_Panel's Settings to match.
- Until LHM is connected, Sensor_Panel shows **moving demo values** so you can design right away. The panel shows a small "Demo values" note so they're never confused with real readings.
- If LHM stops while the panel is running, the panel keeps the **last real readings** and shows a small warning until LHM is back.

---

## 3. The editor at a glance

| Area | Where | What it does |
|---|---|---|
| **Top bar** | Top | Pick a theme, new, save, undo, preview, show the panel, settings |
| **Add / Layers** | Left | Add items and modules / see and arrange every item |
| **Canvas** | Middle | Your panel. Click, drag, resize |
| **Canvas toolbar** | Above the canvas | Zoom, grid, snap, live or demo data |
| **Item / Panel** | Right | Settings for the selected item / for the whole panel |
| **Status bar** | Bottom | Sensor connection, selection size and position, mouse position, zoom, last save |

---

## 4. Top bar

| Control | What it does |
|---|---|
| **Theme list** | Opens another theme. Your current one is saved first. |
| **Orange dot** | Shows there are unsaved changes. |
| **New** | Makes a new theme. Pick a name, a screen size, and start from **Blank** or a copy of any theme. A copy is resized to fit the size you pick. |
| **Save** (Ctrl+S) | Saves the theme. With auto-save on (the default), changes save by themselves about 1.5 seconds after you stop editing. |
| **⋯ (theme menu)** | **Save as a new theme**, **Rename**, **Export as .zip**, **Import a theme .zip**, **Open this theme's folder**, **Delete this theme** |
| **Undo / Redo** | Up to 150 steps back. Ctrl+Z / Ctrl+Y. |
| **Preview** | Hides the selection boxes and shows the panel exactly as it will look. Items with missing sensors hide, just like on the real panel. Click again to edit. |
| **Show Panel** | Opens the panel full screen on a monitor, or gives you the address for your phone. See [14](#14-show-panel-monitors-and-phones). |
| **⚙ Settings** | LHM address, data source, port, auto-save, Start with Windows, Quit. See [15](#15-settings-window). |
| **? Help** | Shortcuts and tips. |
| **Support** | Buy Me a Coffee, card donation, Bitcoin address. |

---

## 5. Canvas toolbar

| Control | What it does |
|---|---|
| **Zoom − / +** | Zoom out or in (also the − and + keys, or Ctrl+mouse wheel). |
| **Fit** | Fits the whole panel in the window (key 0). |
| **100%** | Shows the panel at its real size (key 1). |
| **Grid › Show** | Shows grid lines (key G). Every 4th line is brighter. |
| **Grid › Snap** | When on, moving and resizing lock to the grid and to the edges and centers of other items. Hold **Alt** while dragging to turn snapping off for a moment. |
| **Grid size** | 4, 8, 10, 16, 20 or 32 pixels. |
| **Data › Live / Demo** | **Live** uses LibreHardwareMonitor (and demo values only if LHM isn't found). **Demo** always uses moving demo values. That's handy for designing when your PC is idle. |

---

## 6. Add tab: items and modules

Click any button to drop that item in the middle of what you can see. It's then selected, ready to edit.

### Basics

| Button | What you get |
|---|---|
| **Sensor Value** | A label and a live value, like `CPU TEMPERATURE  61 °C` |
| **Text** | Any text. It can include live tokens like the time ([13](#13-live-text-tokens)). |
| **Clock** | A big `{HH}:{mm}` clock |
| **Date** | `Thursday 10 Dec`-style date |
| **Digital Value** | A sensor in a glowing 7-segment digital font |
| **Image / Logo** | A picture. Choose one, or drag a file onto the panel. |
| **Icon** | One of 39 built-in icons (CPU, GPU, fan, flame, and more) |

### Gauges

| Button | What you get |
|---|---|
| **Ring Gauge** | A segmented 270° ring, AIDA64 style |
| **Smooth Ring** | A smooth gradient ring with rounded ends and a bright end dot |
| **Half Gauge** | A 180° gauge with green, yellow and red segments |
| **Needle Dial** | A car-style dial with numbers, ticks and a needle |
| **Image Gauge** | A gauge made from your own pictures ([18](#18-picture-gauges-aida64-style)) |

### Bars & Graphs

| Button | What you get |
|---|---|
| **Bar** | A solid bar |
| **LED Bar** | A segmented bar with green, yellow and red, plus a peak marker |
| **Slanted Bar** | A segmented bar with slanted (sporty) segments |
| **Vertical Bar** | A bar that fills from bottom to top |
| **Line Graph** | A history graph (area style) |
| **Histogram** | A history graph made of bars |
| **CPU Cores** | One bar per CPU core, found automatically |

### Frames & Decor

| Button | What you get |
|---|---|
| **Panel** | A card with cut corners and an accent bar on top |
| **Glass Card** | A frosted-glass card that blurs what's behind it |
| **HUD Brackets** | Corner brackets, sci-fi style |
| **Hazard Stripes** | Diagonal warning stripes |
| **Line** | A divider line |
| **Hex Badge** | A filled hexagon-shaped badge |

### Ready-made modules

A module adds a complete, nicely arranged group of items in one click: **CPU Module**, **GPU Module**, **Memory Bars**, **Drives**, **Fans** (fan icons spin at the real fan speed), **Network**, **Clock & Date**, **CPU Cores** and **Header Bar**.

A module is added as **separate items**, all selected together. Drag to move the whole group, or click any one piece to edit it on its own.

---

## 7. Layers tab

Every item in the theme, with the top item first.

| Control | What it does |
|---|---|
| **Click a row** | Selects that item. Shift or Ctrl+click adds to the selection. |
| **Double-click the name** | Renames the item. Enter saves, Esc cancels. |
| **Eye** | Hides or shows the item. Hidden items never show on the panel. |
| **Lock** | Locks the item so it can't be clicked or moved on the canvas by mistake. It turns orange when locked. Great for backgrounds and frames. You can still select a locked item here and change its settings. |
| **Drag a row** | Moves the item above or below others. |
| **Bottom buttons** | Bring to front, Move up, Move down, Send to back, Duplicate, Delete |

---

## 8. Working on the canvas

- **Select:** click an item. **Shift+click** or **Ctrl+click** adds or removes items from the selection.
- **Select many:** drag on an empty spot to draw a box. Everything the box touches gets selected.
- **Move:** drag. Hold **Shift** to move only straight across or down. Pink guide lines show when an item lines up with another item or the panel's edges and center.
- **Resize:** drag one of the 8 white handles. Hold **Shift** to keep the shape. Icons always stay square.
- **Nudge:** arrow keys move 1 px. **Shift** moves 10 px, **Alt** moves 50 px.
- **Edit fast:** double-click an item to jump to its text or sensor.
- **Right-click** for Duplicate, Copy, Paste, Bring to front, Send to back, Lock, Hide and Delete.
- **Add pictures:** drag PNG, JPG, GIF, WEBP or SVG files from File Explorer onto the panel. They're copied into the theme and added as Image items.
- **Pan around:** hold **Space** and drag, or drag with the middle mouse button.
- **Align and spread:** select items, then use the 8 buttons at the top of the **Item** tab: Align left, center, right, top, middle, bottom, Spread evenly across, Spread evenly down. With one item selected, the align buttons line it up with the panel itself (for example, Align center puts it in the middle of the screen).
- **Missing sensors:** if an item's sensor isn't on this PC, it gets a red dashed outline in the editor and hides on the real panel.

---

## 9. Item settings (every item type)

Select an item and its settings appear in the **Item** tab, in groups you can open and close.

**How the setting boxes work**

- **Number boxes:** type a number, use the arrows, or **drag the label left or right** to change the value (hold Shift for bigger steps). A grey number inside an empty box is the default being used.
- **Color boxes:** see [10](#10-settings-shared-by-many-items).
- **Sensor boxes:** click to open the sensor list, with the live value shown on the right. ✕ clears the sensor.
- **Empty box = default.** Clear a box to go back to the default.

### Sensor Value

| Group | Setting | What it does |
|---|---|---|
| Sensor | **Sensor** | Which reading to show. Pick a ★ smart sensor so it works on any PC. |
| | **Label** | The name shown. Leave it empty to use the sensor's own name. Tokens work here, like `RAM {@ram.used:1} / {@ram.total} GB`. |
| | **Layout** | Label · Value (one line), Label over value, Value over label, or Value only |
| | **Align** | Auto, Spread (label left, value right), Left, Center or Right |
| | **Vertical** | Middle, Top or Bottom of the box |
| | **Line gap** | Space between label and value when they're stacked |
| | **Show label / Show unit** | Turn the label or unit (°C, %, W…) on or off |
| Number format | **Convert, Decimals, Unit text** | See [10](#10-settings-shared-by-many-items) |
| | **Min digits** | Pads with zeros so the number never jumps around, like `045` |
| Value text / Label text | Font, size, color… | See [Text style](#text-style) |
| Unit text | **Font, Size, Color, Gap** | Style of the unit, and its gap from the number |
| Alert colors | **Warn at, Critical at** + colors | See [10](#10-settings-shared-by-many-items) |
| Built-in bar | **Bar** | None, or Under the text |
| | **Min / Max** | The values for an empty and a full bar (default 0–100) |
| | **Height, Gap, Bar color, Track, Rounding, Bar glow** | How the bar looks. Track is the empty part. |

### Text

| Setting | What it does |
|---|---|
| **Text** | Your text. It can be several lines and can hold live tokens ([13](#13-live-text-tokens)). |
| **Align / Vertical** | Left, center or right / top, middle or bottom inside the box |
| **Line height** | Space between lines (1.1 = normal) |
| **Text style** | See [Text style](#text-style) |

### Gauge

| Group | Setting | What it does |
|---|---|---|
| Sensor | **Sensor, Min, Max** | The reading, and the values for an empty and a full gauge (default 0–100) |
| Shape | **Style** | Arc / ring, or Needle dial |
| | **Sweep °** | How far around it goes: 360 = full circle, 270 = classic, 180 = half |
| | **Rotate °** | Turns the whole gauge. The gap is at the bottom at 0. |
| | **Thickness** | Ring width |
| | **Segments** | 0 = smooth. Any number makes LED-style blocks (40 is a good start). |
| | **Segment gap °** | Space between blocks, in degrees |
| | **Track thickness** | Width of the empty ring. Empty means the same as Thickness. |
| | **Rounded ends** | Round caps (smooth rings only) |
| | **Reverse direction** | Fills counter-clockwise |
| | **Bright end dot** | A white dot at the tip of the value |
| Colors | **Color mode** | Solid, 2-color gradient, 3-color gradient, or Steps (warn / critical) |
| | **Color 1 / 2 / 3, Track** | The fill colors and the empty ring color |
| Alert colors | | See [10](#10-settings-shared-by-many-items) |
| Center value | **Show value, Show unit** | The number in the middle |
| | **Label** | Small text under or above the value. Tokens work, like `LOAD {@cpu.load}%`. |
| | **Label** (position) | Under value or Above value |
| | **Move text up/down** | Moves the center text in pixels. Negative is up. |
| | **Convert, Decimals, Unit text** | See [10](#10-settings-shared-by-many-items) |
| Value text / Label text / Unit text | | Font, size, colors. Empty sizes scale with the gauge. |
| Ticks & numbers | **Major ticks** | How many big tick marks (2 or more to show them) |
| | **Minor ticks** | Small ticks between each pair of big ones |
| | **Length, Width, Color** | Tick look |
| | **Inside** | Draws ticks inside the ring instead of outside |
| | **Show numbers / Number size** | Scale numbers at each big tick |
| Needle | **Needle, Width, Length (0–1)** | Needle color, width, and length as a share of the radius |
| | **Hub size / Hub color** | The center cap |
| | **Show arc too / Arc width** | Keeps the colored arc behind the needle |
| Inner ring (2nd sensor) | **Second sensor, Min, Max, Color, Thickness, Gap** | A thinner ring inside for a second reading, like load inside temperature |

### Bar

| Group | Setting | What it does |
|---|---|---|
| Sensor | **Sensor, Min, Max** | The reading and its range |
| | **Direction** | Auto (wide boxes fill left → right, tall boxes fill bottom → top), or pick one |
| | **Convert** | See [10](#10-settings-shared-by-many-items) |
| Style | **Segments, Segment gap** | 0 = solid. Any number = LED blocks. |
| | **Rounding** | Round corners |
| | **Slant °** | Slants the bar for a sporty look |
| | **Gradient spans full bar** | On: the colors are fixed along the bar and get revealed as it fills. Off: the gradient squeezes into the filled part. |
| | **Frame, Frame color** | An outline around the bar |
| | **Peak marker, Peak color** | A thin line at the highest recent value. It falls back slowly. |
| Colors / Alert colors | | Same as Gauge |

### Graph

| Group | Setting | What it does |
|---|---|---|
| Sensors | **Sensor 1/2/3 + Color 1/2/3** | Up to 3 lines on one graph |
| Style | **Style** | Area, Line, Step or Histogram |
| | **History (seconds)** | How much time is shown (5–900, default 60) |
| | **Line width, Fill strength** | Line thickness and how strong the area fill is |
| | **Smooth curve** | Rounded lines instead of straight lines between points |
| | **Dot on newest** | A dot on the latest value |
| | **Dashed 2nd line** | Makes line 2 dashed, so it's easy to tell apart |
| | **Bar gap / Bars use color mode / Bar colors** | For Histogram: space between bars, and coloring by height (green → yellow → red) |
| Scale | **Auto-scale** | Fits the graph to the values shown. Best for network speeds. |
| | **Convert, Min, Max** | A fixed range when Auto-scale is off |
| Grid & frame | **Rows, Columns, Grid color, Background, Frame, Frame color** | Grid lines and an optional background and frame |

> Graphs start filling when the panel opens. They're full after the history time has passed.

### Multi Bar (CPU cores)

| Group | Setting | What it does |
|---|---|---|
| Sensors | **Group** | CPU cores (load), found automatically, or My own list |
| | **Sensor IDs** | For My own list: sensor IDs separated by commas |
| | **Min, Max, Max bars** | Range, and a limit on how many bars to show (default 64) |
| Style | **Direction** | Vertical or Horizontal |
| | **Gap, Segments, Segment gap, Rounding** | Bar look |
| | **Numbers, Number size, Number color** | Core numbers under the bars |
| Colors / Alert colors | | Same as Gauge |

### Image

| Group | Setting | What it does |
|---|---|---|
| Image | **Image** | Choose or upload. PNG, JPG, GIF (animated GIFs play), WEBP and SVG all work. |
| | **Fit** | Fit inside, Fill (crop), or Stretch |
| | **Mirror** | Flips it left to right |
| Spin | **Spin speed °/s** | Spins all the time. 90 = a quarter turn per second. |
| | **Spin with sensor** | Spins faster as a sensor goes up. Made for fans: pick a fan RPM sensor. |
| | **RPM for full speed / Full speed °/s** | At this RPM it spins at the full speed (defaults 2500 RPM and 720°/s) |
| Recolor | **Hue shift** | Shifts all colors around the color wheel (−180 to 180) |
| | **Brightness % / Saturation %** | 100 = unchanged |

### Image Gauge

See [18. Picture gauges](#18-picture-gauges-aida64-style).

| Setting | What it does |
|---|---|
| **Sensor, Min, Max, Convert** | The reading and its range |
| **Type** | State images (any number), Rotating needle image, or Reveal one image (fill) |
| **State images** | Your pictures, from lowest to highest value |
| **Needle / fill image** | The one picture used by the needle and reveal types |
| **Background (dial face)** | An optional picture behind everything |
| **Angle at min / Angle at max** | Needle angle at the lowest and highest value (default −135° to 135°) |
| **Pivot X % / Pivot Y %** | The point the needle turns around (50/50 = center of the picture) |
| **Fill direction** | Which way the reveal picture fills |

### Shape / Frame

| Setting | What it does |
|---|---|
| **Shape** | Rectangle, Cut corners, Cut 4 corners, Hexagon, Slanted, Tab, Circle / oval, HUD brackets, Hazard stripes, Line |
| **Rounding** | Corner radius (rectangles) |
| **Corner / bracket size** | How big the cut corners or brackets are |
| **Fill / Gradient to / Gradient type / Gradient angle** | Fill color, an optional second color, Straight or Round (glow) gradient, and its angle. Type `none` in Fill for no fill. |
| **Border / Border width / Dashes** | Outline color, width, and a dash pattern like `6 4` |
| **Stripe spacing / Stripe angle** | For Hazard stripes |
| **Glass blur** | Blurs whatever is behind the shape: frosted glass |
| **Top accent bar / Accent bar color** | A colored strip across the top |

### Icon

| Setting | What it does |
|---|---|
| **Icon** | Pick from 39 icons: cpu, gpu, ram, drive, ssd, fan, temp, power, volt, clock, up, down, net, wifi, battery, monitor, gamepad, pump, gauge, chip, board, speaker, flame, snow, heart, sun, moon, cloud, gear, wave, mouse, keyboard, home, bolt2, shield, star, target, skull, rocket |
| **Color, Line width, Filled** | Look |
| **Spin** | Same as Image: spin all the time, or with a fan's RPM |

> For brand logos, add the logo file as an **Image**.

---

## 10. Settings shared by many items

### Position & effects (every item)

| Setting | What it does |
|---|---|
| **Layer name** | The name shown in Layers |
| **X, Y, Width, Height** | Position and size in pixels (0,0 = top-left) |
| **Rotate °** | Turns the item |
| **Opacity** | 0 = invisible, 1 = solid |
| **Glow / Glow color** | A soft neon glow around the item. On gauges and graphs, only the colored arc and line glow, so the numbers stay sharp. |
| **Blend** | How it mixes with what's behind: Normal, Screen (light), Lighten, Multiply, Overlay, Color dodge |
| **Hide if sensor missing** | On (default): the item hides on PCs that don't have its sensor |
| **Only show if this sensor exists** | Hides this item unless the chosen sensor exists. Use it on labels and icons that go with a sensor, so the whole row disappears together. |

### Colors

Every color box has:

- a **swatch** you click to pick a color,
- a **text box** that takes `#ff2a3d`, `rgba(255,42,61,0.5)` (0.5 = half see-through) or `none`,
- **A1 / A2** buttons that set the color to **Accent 1** or **Accent 2**.

You can also type `accent`, `accent2` or `accent3`.

Colors set to an accent follow the theme's accents (Panel tab). Change Accent 1 once and every item using it changes too. That's the fastest way to recolor a whole theme.

Leave a color box empty to use the default, which is shown in grey.

### Text style

Used for Text items and for Value, Label and Unit text.

| Setting | What it does |
|---|---|
| **Font** | Panel font (from the Panel tab) or any font: Rajdhani, Orbitron, Saira Condensed, Teko, Exo 2, Share Tech Mono, Audiowide, DSEG7 (7-segment digital), DSEG14 (14-segment), Segoe UI, Arial, Bahnschrift, Consolas, Impact, Verdana, plus any font you add |
| **Size / Weight** | Size in pixels / Regular to Black |
| **Color / Gradient to** | Text color, and an optional second color for gradient text |
| **Letter spacing** | Space between letters. Wide spacing looks techy. |
| **Text glow** | A neon glow in the text's own color |
| **Italic, UPPERCASE, Drop shadow** | On or off |
| **Outline / Outline color** | A stroke around each letter |

### Number format

| Setting | What it does |
|---|---|
| **Convert** | No change · MHz → GHz · MB → GB · GB → TB · °C → °F · B/s → auto (KB/s, MB/s, GB/s) · B/s → auto bits (Kbps, Mbps, Gbps) · RPM → % of Max (uses the item's Max) |
| **Decimals** | Digits after the point. Empty = automatic. |
| **Unit text** | Replaces the unit, like `°` instead of `°C`. Empty = automatic. |

> Min and Max are in the **converted** unit. A clock converted to GHz uses Min 0, Max 6, not MHz. The app fills in sensible ranges when you pick a conversion.

### Alert colors

| Setting | What it does |
|---|---|
| **Warn at / Warn color** | When the value reaches this number, the item turns this color |
| **Critical at / Critical color** | Same, for the higher level |

For example: Warn at 80 in orange, Critical at 90 in red, on a CPU temperature.

---

## 11. Panel tab: size, colors, background

Click **Panel** (top right) for settings that cover the whole theme.

### Panel

| Setting | What it does |
|---|---|
| **Screen size preset** | 800×480, 1024×600, 1280×480, 1280×400, 1920×480, 1920×440, 480×320, 320×480, 480×1920, 600×1024, 1280×720, 1920×1080, 2560×720, 2560×1440, 480×480 |
| **Width / Height** | Any size from 40 to 8000 pixels |
| **Scale items when size changes** | On: everything stretches to fit the new size, and text and thickness scale too. Off: items keep their size and position. |
| **Accent 1 / 2 / 3** | The theme colors. Items set to an accent follow these. |
| **Panel font** | The default font for every item set to "Panel font" |
| **Smooth animation** | Values glide to new readings instead of jumping |
| **Hide missing sensors** | Hides items whose sensor this PC doesn't have |

### Background

| Setting | What it does |
|---|---|
| **Color** | The base background color |
| **Gradient / Gradient color / Angle** | None, Linear (angle in degrees) or Spotlight (a glow, where the number sets how high it sits in %) |
| **Background image / Image fit / Image opacity** | Your own wallpaper behind everything |
| **Pattern / color / strength / size** | Grid, Dots, Hexagons, Carbon fiber, Lines or Diagonal, drawn sharp at any size |
| **CRT scan lines / strength** | Old-monitor lines over everything |
| **Dark edges** | Darkens the edges of the screen |

### Overlay

**Overlay image** is a picture drawn **on top of everything**. Use a see-through PNG for glass shine, a bezel or frame art.

### Custom fonts

**Add font file** takes `.ttf`, `.otf`, `.woff` or `.woff2`. Give it a name, and it shows up in every Font list. Fonts are saved inside the theme, so they come along when you export it.

---

## 12. Smart sensors

Sensors marked ★ find the right reading **on any PC**. A theme made on your PC works on a friend's PC with a different CPU, GPU or drives. Pick them from the top of the sensor list.

| Smart sensor | What it reads |
|---|---|
| `@cpu.temp` | CPU temperature (Package, or Tctl/Tdie on AMD) |
| `@cpu.load` | CPU total load % |
| `@cpu.clock` | CPU clock (the fastest core) |
| `@cpu.power` | CPU package power, in watts |
| `@cpu.voltage` | CPU core voltage |
| `@gpu.temp` / `@gpu.hotspot` | GPU core / hot spot temperature |
| `@gpu.load` | GPU core load % |
| `@gpu.clock` / `@gpu.memclock` | GPU core / memory clock |
| `@gpu.power` / `@gpu.fan` | GPU power / fan speed |
| `@gpu.vram.load` | VRAM used % |
| `@gpu.vram.used` / `@gpu.vram.total` | VRAM in MB |
| `@gpu.vram.used.gb` / `@gpu.vram.total.gb` | VRAM in GB |
| `@ram.load` | RAM used % |
| `@ram.used` / `@ram.free` / `@ram.total` | RAM in GB (total = used + free, read automatically) |
| `@board.temp` | Motherboard temperature |
| `@fan.cpu` / `@fan.pump` | CPU fan / pump speed |
| `@fan1` … `@fan8` | Motherboard fans, in order |
| `@drive1.temp` … `@drive6.temp` | Drive temperatures |
| `@drive1.used` … | Drive space used % |
| `@drive1.read` / `@drive1.write` … | Drive read/write speed |
| `@net.down` / `@net.up` | Network speed of your busiest adapter |
| `@cpu.cores` | All CPU cores, for the Multi Bar |

Name tokens (for text only): `{@cpu.name}`, `{@gpu.name}`, `{@drive1.name}` … `{@drive6.name}`.

- When a PC has a built-in GPU and a graphics card, smart sensors use the graphics card.
- Need one exact sensor instead? Pick it from the hardware lists below the smart sensors.

---

## 13. Live text tokens

Put these in any **Text** item, or in **Label** boxes. They update live.

| Token | Shows | Example |
|---|---|---|
| `{HH}` / `{H}` | Hour, 24h (with / without a leading zero) | 21 / 9 |
| `{hh}` / `{h}` | Hour, 12h | 09 / 9 |
| `{mm}` / `{ss}` | Minutes / seconds | 05 / 42 |
| `{A}` / `{a}` | AM/PM / am/pm | PM |
| `{dddd}` / `{ddd}` | Weekday / short weekday | Thursday / Thu |
| `{DD}` / `{D}` | Day of month | 05 / 5 |
| `{MMMM}` / `{MMM}` | Month / short month | December / Dec |
| `{MM}` / `{M}` | Month number | 12 |
| `{YYYY}` / `{YY}` | Year | 2026 / 26 |
| `{uptime}` | Time since Windows started | 2d 04:17 |
| `{host}` | PC name | GAMING-PC |
| `{ip}` | PC's network address | 192.168.1.20 |
| `{@cpu.temp}` | Any smart sensor's value | 61 |
| `{@ram.used:1}` | Same, with 1 decimal (use `:0` to `:4`) | 15.3 |
| `{@cpu.name}` | Hardware name | AMD Ryzen 7 5800X |

Examples:

- `{HH}:{mm}:{ss}` → `21:05:42`
- `{h}:{mm} {A}` → `9:05 PM`
- `{dddd}, {D} {MMMM} {YYYY}` → `Thursday, 10 December 2026`
- `CPU {@cpu.temp}°C · GPU {@gpu.temp}°C`

---

## 14. Show Panel: monitors and phones

Click **Show Panel** in the top bar.

**On a monitor or case screen**

1. Click the screen you want. They're listed with their size, and the main one is marked.
2. Click **Show on screen**. The panel opens full screen there.

- **Close panel** closes it, or press **Alt+F4** on the panel.
- The panel **updates by itself** every time you save in the editor. You can edit and watch the real screen change.
- It runs at 30 frames per second to save power, and the mouse pointer hides after 2 seconds.
- **Wrong screen?** Drag the window to the right screen and double-click it to go full screen.

**On a phone or tablet (same Wi-Fi)**

1. Tick **"Let devices on my Wi-Fi open the panel"**.
2. Open the address it shows (like `http://192.168.1.20:5020/panel?theme=Neon`) in the phone's browser.
3. Double-tap for full screen. The screen stays awake while the panel is open.

- When Windows asks, click **Allow** so Python can use your network.
- Phones and tablets can **only view** the panel. The editor and every change stay on your PC.
- Untick the box to turn phone access off again.

---

## 15. Settings window

Click **⚙** in the top bar.

| Setting | What it does |
|---|---|
| **LHM address** | Where LibreHardwareMonitor's web server is. Default `http://localhost:8085/data.json`. |
| **LHM user / password** | Only if you turned on a password in LHM's web server |
| **Sensor data** | **Live, demo if LHM is off** (default), **Live only** (never demo), or **Demo values** |
| **App port** | The port Sensor_Panel uses (default 5020). Change it only if another app uses 5020. |
| **Open the editor when Sensor_Panel starts** | Off: it starts in the tray only |
| **Auto-save while I edit** | Saves by itself 1.5 seconds after each change |
| **Start with Windows and show the panel** | Starts Sensor_Panel when you sign in to Windows and shows the panel on your chosen screen. No editor opens. |
| **Test connection** | Checks LHM right now and tells you what it found |
| **Quit Sensor_Panel** | Closes the app and the panel |

---

## 16. Tray icon

Right-click the gauge icon next to the clock for the menu. Clicking the icon opens the editor.

| Menu | What it does |
|---|---|
| **Open Editor** | Opens the editor window |
| **Show Panel** | Shows the current theme full screen on your chosen screen |
| **Close Panel** | Closes the panel |
| **Panel Theme ›** | Switches the panel to another theme right away |
| **Panel Screen ›** | Moves the panel to another monitor |
| **Themes Folder** | Opens the folder with all your themes |
| **Support skyDev ›** | Buy Me a Coffee, Donate by card, more Anti Ripple apps |
| **Quit** | Closes everything |

---

## 17. Themes: save, share, back up

### Included themes

Neon, Strike, Vault, Stealth, Synthwave, Terminal, Arctic, Toxic, Ember, Ocean and Royal (1024×600) · Horizon and Pulse (1920×480 bar) · Tower (600×1024 portrait) · Mini (480×320).

### Your themes are folders

```
themes/
  My Panel/
    theme.json     ← every item and setting
    images/        ← pictures you added
    fonts/         ← fonts you added
```

- **Back up:** use **⋯ › Export as .zip**, or copy the folder.
- **Share:** send the `.sppanel.zip` file. The other person uses **⋯ › Import a theme .zip**. If the name is taken, the import gets a number, like `Neon 2`.
- **Delete:** **⋯ › Delete this theme** moves it to the `themes_deleted` folder. To get it back, move the folder back into `themes`.
- **Copy items between themes:** Ctrl+C in one theme, open another, Ctrl+V.

### theme.json (for the curious)

A plain text file. Top-level keys: `width`, `height`, `accent`, `accent2`, `accent3`, `font`, `smooth`, `hideMissing`, `bg` (background), `overlay`, `fonts` and `items`. Each item has an `id`, a `type` (`sensor`, `text`, `gauge`, `bar`, `graph`, `multibar`, `image`, `imggauge`, `shape` or `icon`), `x`, `y`, `w`, `h`, plus that type's settings. Everything is easier in the editor, but the file is yours to read and edit.

---

## 18. Picture gauges (AIDA64 style)

Add an **Image Gauge** (Add › Gauges), then pick its **Type**.

**State images (any number).** The classic AIDA64 method: one picture per step, from lowest to highest value.

1. Click **State images**, then **Upload…** and select all the pictures at once.
2. Click **Use all, sorted by name**. Files like `gauge_0.png … gauge_15.png` come in the right order, even past 9.
3. Or click the pictures one by one, from the lowest value to the highest. The numbers on them show the order.

AIDA64 gauges stop at 16 pictures. Here you can use 16, 50 or 100+ for smoother movement.

**Rotating needle image.** One needle picture that turns with the value.

- Make the needle point straight **up** in the picture, with the turning point in the center (or set **Pivot X/Y %**).
- Set **Angle at min** and **Angle at max**, like −135 and 135.
- Add a **Background (dial face)** picture for the dial behind it.

**Reveal one image (fill).** One "full" picture that fills up with the value, like a fancy bar or a liquid tank. Pick the **Fill direction**.

> Tip: use PNGs with see-through backgrounds. Gauge packs made for AIDA64 work as state images.

---

## 19. Keyboard and mouse shortcuts

| Keys | Action |
|---|---|
| Ctrl+S | Save |
| Ctrl+Z / Ctrl+Y (or Ctrl+Shift+Z) | Undo / redo |
| Ctrl+C / Ctrl+X / Ctrl+V | Copy / cut / paste (works between themes) |
| Ctrl+D | Duplicate |
| Ctrl+A | Select all (except locked and hidden items) |
| Delete or Backspace | Delete the selection |
| Esc | Select nothing / close a window |
| Arrows | Nudge 1 px · Shift = 10 px · Alt = 50 px |
| ] / [ | Move up / down one layer |
| Ctrl+] / Ctrl+[ | Bring to front / send to back |
| + / − / 0 / 1 | Zoom in / out / fit / 100% |
| G | Show or hide the grid |
| Ctrl+mouse wheel | Zoom where the mouse is |
| Space+drag, or middle mouse drag | Move around the canvas |
| Shift while dragging | Move straight / keep the shape |
| Alt while dragging | No snapping |
| Double-click an item | Edit its text or sensor |
| Right-click | Item menu |
| Drag a setting's label | Change the number |

---

## 20. Advanced: files and start options

| File / folder | What it is |
|---|---|
| `Sensor_Panel.py` | The app: reads LHM, serves the editor and panel, runs the tray icon |
| `web/` | Editor, panel display, renderer, fonts and icon |
| `themes/` | Your themes |
| `settings.json` | Your settings. Created on first run. Delete it to reset. |
| `themes_deleted/` | Deleted themes, so you can restore them |
| `.editor_window/`, `.panel_window/` | Browser data for the editor and panel windows (safe to delete) |

**Start options** (for a shortcut or the command line):

| Option | What it does |
|---|---|
| `--panel` | Shows the panel right away |
| `--no-editor` | Doesn't open the editor |
| `--no-tray` | No tray icon. Runs in the console. |

**Panel address options:** `http://127.0.0.1:5020/panel?theme=Neon&fit=contain&fps=30`

- `fit=contain` (default) keeps the panel's shape, `fit=stretch` fills the screen, `fit=none` shows it at real size.
- `fps` sets frames per second (5–120).

**settings.json keys:** `port`, `lhm_url`, `lhm_user`, `lhm_pass`, `source` (auto / lhm / demo), `theme`, `monitor`, `remote`, `open_editor`, `autostart`.

---

## 21. Troubleshooting

| Problem | Fix |
|---|---|
| **"Python is not installed"** | Install Python from python.org and tick **Add python.exe to PATH**. Then run `Install.bat` again. |
| **No tray icon** | Run `Install.bat` once. It adds `pystray` and `Pillow`. |
| **Editor says "Demo values"** | Start LibreHardwareMonitor and click **Options › Remote Web Server › Run**. Use **Settings › Test connection** to check. |
| **Some temperatures or fans are missing** | Run LibreHardwareMonitor **as administrator**. |
| **A theme item shows a red dashed outline** | Its sensor isn't on this PC. Pick another sensor, or use a ★ smart sensor. |
| **Panel opened on the wrong monitor** | Drag it to the right screen and double-click it to go full screen. |
| **Phone can't open the panel** | The phone must be on the same Wi-Fi. Phone access must be ticked in Show Panel. Allow Python in Windows Firewall when Windows asks. |
| **"Port 5020 is busy"** | Another app uses that port. Change `port` in `settings.json` (like 5021), then start again. |
| **Graph is empty** | Graphs fill as time passes: 60 seconds for a 60-second graph. |
| **I deleted a theme by mistake** | Move its folder from `themes_deleted` back into `themes`. |
| **Start fresh** | Quit, delete `settings.json`, start again. Your themes stay. |

---

## Support

Sensor_Panel is free. If it's useful to you:

- ☕ [Buy me a coffee](https://buymeacoffee.com/skydev1975n)
- 💳 [Donate by card](https://square.link/u/V0XEInQx) (secure payment through Square)
- ₿ Bitcoin: `3KTYCLkBbWiJEiszsNtQheNNH8Gmxtk2LE`

More free apps: [antiripple.github.io](https://antiripple.github.io) · Made by skyDev · MIT License
