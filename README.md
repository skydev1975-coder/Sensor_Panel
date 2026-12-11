# Sensor_Panel

**AIDA64-style sensor panels for LibreHardwareMonitor.** Design a good-looking PC monitoring screen in a drag-and-drop editor, then show it full screen on a second monitor, a small case screen, or your phone.

Free and open source. By skyDev · [Anti Ripple](https://antiripple.github.io)

![Neon theme](docs/neon.jpg)

| | |
|---|---|
| ![Strike](docs/strike.jpg) | ![Synthwave](docs/synthwave.jpg) |
| ![Arctic](docs/arctic.jpg) | ![Ember](docs/ember.jpg) |

![Horizon, 1920×480 bar](docs/horizon.jpg)

**The editor**

![Sensor_Panel editor](docs/editor.jpg)

---

> 📘 **[Full guide: every setting explained](GUIDE.md)**

## Start in 3 steps

1. **Get Python** (free) from [python.org](https://www.python.org/downloads/). During setup, tick **"Add python.exe to PATH"**.
2. **Double-click `Install.bat`** once. It adds the tray icon and starts the app.
3. **In LibreHardwareMonitor, click _Options › Remote Web Server › Run_.** Sensor_Panel picks up your sensors by itself.

After that, start it any time with **`Start Sensor Panel.bat`**. Linux: `./start_sensor_panel.sh`.

> No LibreHardwareMonitor yet? Sensor_Panel shows moving demo values so you can design right away. Get LHM here: [LibreHardwareMonitor releases](https://github.com/LibreHardwareMonitor/LibreHardwareMonitor/releases).

## What you get

- **A real editor.** Drag, resize, snap to the grid and to other items, align and spread, layers with lock and hide, undo/redo, copy/paste between themes, right-click menu, and zoom.
- **Gauges with every AIDA64 Gauge Generator setting built in:** sweep, rotation, thickness, segments and gaps, rounded ends, 1/2/3-color gradients, glow, ticks with numbers, needle dials, a second inner ring, and a bright end dot. No 16-picture limit, and the motion is smooth.
- **Picture gauges** that go past AIDA64: any number of state images, a single rotating needle image, or one image that fills up.
- **Bars:** solid, LED segments, slanted, vertical, gradients, peak marker, and alert colors.
- **Graphs:** area, line, step or histogram, up to 3 sensors per graph, auto-scale and grids.
- **CPU per-core bars, digital 7-segment numbers,** 9 sci-fi fonts, 39 built-in icons, fans that spin at their real RPM, a live clock, date, uptime and PC name.
- **Frames and decor:** cut corners, HUD brackets, hazard stripes, frosted glass cards, hex badges, background patterns (grid, carbon, hex, dots), CRT scan lines, and an overlay layer.
- **Smart sensors ★** find your CPU, GPU, RAM, drives, fans and network on any PC, so themes work on every machine. Anything missing hides itself.
- **Ready-made modules** (CPU, GPU, memory, drives, fans, network, clock, cores, header) drop in as separate items you can still edit one by one.
- **15 themes included**, in many styles and screen sizes:

| Theme | Look | Size |
|---|---|---|
| Neon | Cyan HUD corners, grid | 1024×600 |
| Strike | Red gaming, needle dials, slanted LED bars | 1024×600 |
| Vault | Amber retro screen, scan lines | 1024×600 |
| Stealth | Black and white | 1024×600 |
| Synthwave | Pink and purple sunset glass | 1024×600 |
| Terminal | Green hacker console | 1024×600 |
| Arctic | Clean light theme, white cards | 1024×600 |
| Toxic | Lime hazard stripes, half gauges | 1024×600 |
| Ember | Fire orange, racing dials | 1024×600 |
| Ocean | Deep teal glass | 1024×600 |
| Royal | Gold and purple | 1024×600 |
| Horizon | Glass cards, 7-segment clock | 1920×480 bar |
| Pulse | Magenta and cyan wide bar | 1920×480 bar |
| Tower | Portrait, blue and red | 600×1024 |
| Mini | Small 3.5" screen | 480×320 |
- **Show it anywhere:** full screen on any monitor, or on a phone or tablet over Wi-Fi. Saved changes appear on the panel right away.
- **Tray icon** with Show Panel, theme and screen pickers. Optional "Start with Windows".

## Make your own look

Each theme is a folder in `themes/` with a `theme.json`, an `images/` folder and an optional `fonts/` folder. To add pictures, drag them onto the panel in the editor. To share a theme, use **⋯ › Export as .zip**. Someone else then uses **⋯ › Import**.

Common screen sizes are built in: 800×480, 1024×600, 1280×480, 1920×480, 480×320, portrait sizes, 1920×1080 and more. When you change the size, items scale to fit.

## Phone or tablet

Open **Show Panel**, then tick **"Let devices on my Wi-Fi open the panel"**. Open the address it shows in your phone's browser, then double-tap for full screen. Phones can only view the panel. Editing stays on your PC.

## Files

| File | What it is |
|---|---|
| `Sensor_Panel.py` | The app: reads LHM, serves the editor and panel, tray icon |
| `web/` | Editor, panel display, renderer, fonts and icon |
| `themes/` | Your themes (one folder each) |
| `Install.bat` / `Start Sensor Panel.bat` | One-click setup and start for Windows |
| `start_sensor_panel.sh` | Start on Linux |
| `settings.json` | Created on first run (port, LHM address, options) |
| `docs/` | Screenshots for this page |
| `GUIDE.md` | The full guide to every setting |
| `CHANGELOG.md` | What changed in each version |

## Support

Sensor_Panel is free. If you like it:

- ☕ [Buy me a coffee](https://buymeacoffee.com/skydev1975n)
- 💳 [Donate by card](https://square.link/u/V0XEInQx) (secure payment through Square)
- ₿ Bitcoin: `3KTYCLkBbWiJEiszsNtQheNNH8Gmxtk2LE`

More free apps: [antiripple.github.io](https://antiripple.github.io)

## License

MIT · Made by skyDev · Fonts: SIL Open Font License (Orbitron, Rajdhani, Saira Condensed, Teko, Exo 2, Share Tech Mono, Audiowide, DSEG).
AIDA64 is a trademark of FinalWire Ltd. Sensor_Panel is not affiliated with AIDA64 or LibreHardwareMonitor.
