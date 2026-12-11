"""
Sensor_Panel - AIDA64-style sensor panel maker for LibreHardwareMonitor.
by skyDev · Anti Ripple (https://antiripple.github.io)

Run:  double-click "Start Sensor Panel.bat"  (or: python Sensor_Panel.py)
Editor opens in an app window. The panel can go full screen on any monitor,
or open on your phone / tablet over Wi-Fi.

Only the Python standard library is required.
Optional: pystray + Pillow for the tray icon  (Install.bat adds them).
"""

import json
import os
import re
import socket
import subprocess
import sys
import threading
import time
import math
import random
import shutil
import webbrowser
import zipfile
import io
import base64
import urllib.request
import urllib.parse
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from pathlib import Path

APP_NAME = "Sensor_Panel"
APP_VERSION = "1.0.2"

BASE = Path(__file__).resolve().parent
WEB = BASE / "web"
THEMES = BASE / "themes"
SETTINGS_FILE = BASE / "settings.json"

LINKS = {
    "coffee": "https://buymeacoffee.com/skydev1975n",
    "card": "https://square.link/u/V0XEInQx",
    "bitcoin": "3KTYCLkBbWiJEiszsNtQheNNH8Gmxtk2LE",
    "site": "https://antiripple.github.io",
    "lhm": "https://github.com/LibreHardwareMonitor/LibreHardwareMonitor/releases",
}

DEFAULT_SETTINGS = {
    "port": 5020,
    "lhm_url": "http://localhost:8085/data.json",
    "lhm_user": "",
    "lhm_pass": "",
    "source": "auto",          # auto | lhm | demo
    "theme": "Neon",
    "monitor": 1,              # display index for "Show panel"
    "remote": False,           # allow phone/tablet on the same Wi-Fi
    "open_editor": True,
    "autostart": False,        # start with Windows / Linux login and show the panel
}

IS_WIN = sys.platform.startswith("win")
NAME_RE = re.compile(r"^[A-Za-z0-9 _.\-]{1,60}$")
IMG_EXT = {".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg", ".bmp"}
FONT_EXT = {".ttf", ".otf", ".woff", ".woff2"}


# ----------------------------------------------------------------- settings
def load_settings():
    s = dict(DEFAULT_SETTINGS)
    try:
        s.update(json.loads(SETTINGS_FILE.read_text(encoding="utf-8")))
    except Exception:
        pass
    return s


def save_settings(s):
    SETTINGS_FILE.write_text(json.dumps(s, indent=2), encoding="utf-8")


SETTINGS = load_settings()


# ----------------------------------------------------------------- sensors
GROUP_TYPES = {
    "temperatures": "Temperature", "loads": "Load", "load": "Load", "fans": "Fan",
    "clocks": "Clock", "powers": "Power", "voltages": "Voltage", "data": "Data",
    "smalldata": "SmallData", "throughput": "Throughput", "controls": "Control",
    "levels": "Level", "factors": "Factor", "currents": "Current", "energy": "Energy",
    "noise": "Noise", "frequencies": "Frequency", "flows": "Flow", "timings": "Timing",
    "conductivities": "Conductivity", "humidities": "Humidity",
}

NUM_RE = re.compile(r"-?[\d.,]+")
THROUGHPUT_UNITS = {"B/s": 1, "KB/s": 1024, "MB/s": 1024 ** 2, "GB/s": 1024 ** 3}


def parse_value(text):
    """'45,5 °C' / '1.234 RPM' / '12.3 %' -> (45.5, '°C')"""
    if text is None:
        return None, ""
    text = str(text).strip()
    m = NUM_RE.search(text)
    if not m:
        return None, text
    num = m.group(0)
    unit = text[m.end():].strip()
    if "," in num and "." in num:
        if num.rfind(",") > num.rfind("."):
            num = num.replace(".", "").replace(",", ".")
        else:
            num = num.replace(",", "")
    elif "." in num and unit.upper() == "RPM" and len(num.rpartition(".")[2]) == 3:
        num = num.replace(".", "")
    elif "," in num:
        head, _, tail = num.rpartition(",")
        num = num.replace(",", "") if len(tail) == 3 and unit.upper() == "RPM" else head.replace(",", "") + "." + tail
    try:
        return float(num), unit
    except ValueError:
        return None, unit


def hw_kind(sensor_id, image_url, hw_name):
    sid = (sensor_id or "").lower()
    img = (image_url or "").lower()
    name = (hw_name or "").lower()
    if sid.startswith(("/amdcpu", "/intelcpu", "/genericcpu")) or "cpu.png" in img:
        return "cpu"
    if sid.startswith("/gpu") or any(k in img for k in ("nvidia", "ati.png", "amd.png", "gpu")):
        return "gpu"
    if sid.startswith("/vram") or "virtual memory" in name:
        return "other"
    if sid.startswith(("/ram", "/memory")) or "ram.png" in img:
        return "ram"
    if sid.startswith(("/hdd", "/ssd", "/nvme", "/storage", "/ata")) or "hdd" in img:
        return "storage"
    if sid.startswith("/nic") or "nic" in img or "network" in img:
        return "net"
    if sid.startswith(("/lpc", "/mainboard", "/motherboard", "/superio", "/ec")) or "mainboard" in img or "chip" in img:
        return "board"
    if sid.startswith("/battery") or "battery" in img:
        return "battery"
    if "radeon" in name or "geforce" in name or "rtx" in name or "arc" in name:
        return "gpu"
    return "other"


def flatten_lhm(root):
    out = []

    def walk(node, parents):
        kids = node.get("Children") or []
        if kids:
            for c in kids:
                walk(c, parents + [node])
            return
        raw = node.get("Value")
        if raw in (None, "") or len(parents) < 2:
            return
        group = parents[-1]
        hw = parents[-2]
        # find the "hardware" ancestor for kind (first ancestor with a real icon)
        val, unit = parse_value(raw)
        if val is None:
            return
        gtext = (group.get("Text") or "").strip()
        stype = node.get("Type") or GROUP_TYPES.get(gtext.lower().replace(" ", ""), gtext)
        sid = node.get("SensorId") or "/".join(p.get("Text", "") for p in parents[1:]) + "/" + node.get("Text", "")
        img = ""
        for p in reversed(parents[:-1]):
            iu = (p.get("ImageURL") or "")
            if iu and "transparent" not in iu:
                img = iu
                break
        top_hw = parents[2] if len(parents) > 2 else hw
        mn, _ = parse_value(node.get("Min"))
        mx, _ = parse_value(node.get("Max"))
        # LHM shows network/disk speeds as B/s, KB/s, MB/s... keep everything in B/s
        mult = THROUGHPUT_UNITS.get(unit.replace(" ", ""))
        if mult:
            val, unit = val * mult, "B/s"
            mn = mn * mult if mn is not None else None
            mx = mx * mult if mx is not None else None
        out.append({
            "id": sid,
            "name": (node.get("Text") or "").strip(),
            "hw": (hw.get("Text") or "").strip(),
            "type": stype,
            "kind": hw_kind(sid, img, top_hw.get("Text")),
            "value": val,
            "unit": unit,
            "min": mn,
            "max": mx,
        })

    walk(root, [])
    return out


class LHMReader:
    def __init__(self):
        self.lock = threading.Lock()
        self.cache = None
        self.cache_t = 0
        self.last_ok = 0
        self.last_good = None
        self.error = ""

    def fetch(self):
        url = SETTINGS.get("lhm_url") or DEFAULT_SETTINGS["lhm_url"]
        req = urllib.request.Request(url, headers={"User-Agent": APP_NAME})
        if SETTINGS.get("lhm_user"):
            tok = base64.b64encode(f"{SETTINGS['lhm_user']}:{SETTINGS.get('lhm_pass','')}".encode()).decode()
            req.add_header("Authorization", "Basic " + tok)
        with urllib.request.urlopen(req, timeout=1.5) as r:
            data = json.loads(r.read().decode("utf-8", "replace"))
        return flatten_lhm(data)

    def get(self):
        with self.lock:
            now = time.time()
            if self.cache is not None and now - self.cache_t < 0.45:
                return self.cache
            try:
                self.cache = self.fetch()
                self.last_ok = now
                self.last_good = self.cache
                self.error = ""
            except Exception as e:
                self.cache = None
                self.error = str(e)[:200]
            self.cache_t = now
            return self.cache


LHM = LHMReader()


class DemoSensors:
    """Believable moving values so you can design without LHM running."""

    def __init__(self):
        self.t0 = time.time()
        self.seed = random.Random(7)

    def wave(self, lo, hi, period, phase=0.0, jitter=0.03):
        t = time.time() - self.t0
        v = 0.5 + 0.35 * math.sin(2 * math.pi * t / period + phase) + 0.15 * math.sin(2 * math.pi * t / (period * 0.37) + phase * 2)
        v += random.uniform(-jitter, jitter)
        v = max(0.0, min(1.0, v))
        return lo + (hi - lo) * v

    def get(self):
        w = self.wave
        cpu_load = w(4, 96, 23)
        gpu_load = w(2, 99, 31, 1.3)
        s = []

        def add(sid, name, hw, typ, kind, val, unit):
            s.append({"id": sid, "name": name, "hw": hw, "type": typ, "kind": kind,
                      "value": round(val, 3), "unit": unit, "min": None, "max": None})

        cpu = "Demo CPU 8-Core"
        add("/demo/cpu/temperature/0", "CPU Package", cpu, "Temperature", "cpu", 38 + cpu_load * 0.45 + w(0, 3, 5), "°C")
        add("/demo/cpu/load/0", "CPU Total", cpu, "Load", "cpu", cpu_load, "%")
        for i in range(1, 9):
            add(f"/demo/cpu/load/{i}", f"CPU Core #{i}", cpu, "Load", "cpu", max(0, min(100, cpu_load + w(-30, 30, 7 + i, i))), "%")
        for i in range(1, 9):
            add(f"/demo/cpu/clock/{i}", f"Core #{i}", cpu, "Clock", "cpu", 3600 + cpu_load * 14 + w(-80, 80, 3 + i, i), "MHz")
        add("/demo/cpu/power/0", "CPU Package", cpu, "Power", "cpu", 28 + cpu_load * 1.2, "W")
        add("/demo/cpu/voltage/0", "CPU Core", cpu, "Voltage", "cpu", 1.05 + cpu_load * 0.0028, "V")

        gpu = "Demo GPU 16GB"
        add("/demo/gpu/temperature/0", "GPU Core", gpu, "Temperature", "gpu", 34 + gpu_load * 0.42, "°C")
        add("/demo/gpu/temperature/1", "GPU Hot Spot", gpu, "Temperature", "gpu", 42 + gpu_load * 0.5, "°C")
        add("/demo/gpu/load/0", "GPU Core", gpu, "Load", "gpu", gpu_load, "%")
        add("/demo/gpu/load/1", "GPU Memory", gpu, "Load", "gpu", 18 + gpu_load * 0.45, "%")
        add("/demo/gpu/clock/0", "GPU Core", gpu, "Clock", "gpu", 300 + gpu_load * 24, "MHz")
        add("/demo/gpu/clock/1", "GPU Memory", gpu, "Clock", "gpu", 10501 if gpu_load > 20 else 405, "MHz")
        add("/demo/gpu/power/0", "GPU Package", gpu, "Power", "gpu", 18 + gpu_load * 2.9, "W")
        add("/demo/gpu/fan/0", "GPU Fan", gpu, "Fan", "gpu", 0 if gpu_load < 15 else 700 + gpu_load * 16, "RPM")
        add("/demo/gpu/smalldata/0", "GPU Memory Used", gpu, "SmallData", "gpu", 1800 + gpu_load * 75, "MB")
        add("/demo/gpu/smalldata/1", "GPU Memory Total", gpu, "SmallData", "gpu", 16384, "MB")

        ram = "Demo Memory"
        rl = w(38, 71, 60, 2.0, 0.005)
        add("/demo/ram/load/0", "Memory", ram, "Load", "ram", rl, "%")
        add("/demo/ram/data/0", "Memory Used", ram, "Data", "ram", 32 * rl / 100, "GB")
        add("/demo/ram/data/1", "Memory Available", ram, "Data", "ram", 32 - 32 * rl / 100, "GB")

        for i, (nm, tmp, used) in enumerate([("Demo NVMe 2TB", 38, 61), ("Demo SSD 1TB", 33, 47), ("Demo HDD 4TB", 31, 82)]):
            add(f"/demo/storage{i}/temperature/0", "Temperature", nm, "Temperature", "storage", tmp + w(0, 6, 40, i), "°C")
            add(f"/demo/storage{i}/load/0", "Used Space", nm, "Load", "storage", used, "%")
            add(f"/demo/storage{i}/throughput/0", "Read Rate", nm, "Throughput", "storage", max(0, w(-4e7, 4e8, 9, i)), "B/s")

        mb = "Demo Motherboard"
        add("/demo/board/temperature/0", "System", mb, "Temperature", "board", 31 + cpu_load * 0.08, "°C")
        add("/demo/board/fan/0", "CPU Fan", mb, "Fan", "board", 650 + cpu_load * 9, "RPM")
        add("/demo/board/fan/1", "Pump", mb, "Fan", "board", 2400 + w(0, 300, 20), "RPM")
        add("/demo/board/fan/2", "Case Fan 1", mb, "Fan", "board", 600 + cpu_load * 4, "RPM")
        add("/demo/board/fan/3", "Case Fan 2", mb, "Fan", "board", 580 + cpu_load * 4, "RPM")

        nic = "Demo Ethernet"
        add("/demo/nic/throughput/0", "Download Speed", nic, "Throughput", "net", max(0, w(-2e6, 9e7, 13)), "B/s")
        add("/demo/nic/throughput/1", "Upload Speed", nic, "Throughput", "net", max(0, w(-1e6, 1.2e7, 17, 1)), "B/s")
        return s


DEMO = DemoSensors()


# ------------------------------------------------- smart sensors (aliases)
SMART = [
    # key, label, kind, type, name preferences (first match wins)
    ("@cpu.temp", "CPU Temperature", "cpu", "Temperature", ["cpu package", "core (tctl/tdie)", "tctl/tdie", "tdie", "tctl", "package", "core average", "cpu core", ""]),
    ("@cpu.load", "CPU Load", "cpu", "Load", ["cpu total", "total", ""]),
    ("@cpu.clock", "CPU Clock", "cpu", "Clock", ["__max_core__"]),
    ("@cpu.power", "CPU Power", "cpu", "Power", ["cpu package", "package", "cpu cores", ""]),
    ("@cpu.voltage", "CPU Voltage", "cpu", "Voltage", ["cpu core", "core (svi2 tfn)", "core #1", "vid", ""]),
    ("@gpu.temp", "GPU Temperature", "gpu", "Temperature", ["gpu core", "core", ""]),
    ("@gpu.hotspot", "GPU Hot Spot", "gpu", "Temperature", ["gpu hot spot", "hot spot", "junction", "gpu core", ""]),
    ("@gpu.load", "GPU Load", "gpu", "Load", ["gpu core", "core", "d3d 3d", ""]),
    ("@gpu.clock", "GPU Clock", "gpu", "Clock", ["gpu core", "core", ""]),
    ("@gpu.memclock", "GPU Memory Clock", "gpu", "Clock", ["gpu memory", "memory", ""]),
    ("@gpu.power", "GPU Power", "gpu", "Power", ["gpu package", "gpu power", "total board power", "gpu core", ""]),
    ("@gpu.fan", "GPU Fan", "gpu", "Fan", ["gpu fan", "fan", ""]),
    ("@gpu.vram.load", "VRAM Load", "gpu", "Load", ["gpu memory", "memory", "d3d dedicated memory"]),
    ("@gpu.vram.used", "VRAM Used", "gpu", "SmallData", ["gpu memory used", "d3d dedicated memory used", "memory used"]),
    ("@gpu.vram.total", "VRAM Total", "gpu", "SmallData", ["gpu memory total", "memory total"]),
    ("@ram.load", "RAM Load", "ram", "Load", ["memory", ""]),
    ("@ram.used", "RAM Used", "ram", "Data", ["memory used", "used memory", ""]),
    ("@ram.free", "RAM Available", "ram", "Data", ["memory available", "available memory"]),
    ("@board.temp", "Motherboard Temperature", "board", "Temperature", ["system", "motherboard", "mainboard", ""]),
    ("@fan.cpu", "CPU Fan", "board", "Fan", ["cpu fan", "cpu", "fan #1", "fan #2", ""]),
    ("@fan.pump", "Pump", "board", "Fan", ["pump", "aio", "w_pump", "aux"]),
]


def pick(sensors, kind, stype, prefs):
    cands = [s for s in sensors if s["kind"] == kind and s["type"].lower() == stype.lower()]
    if kind == "gpu":  # prefer a discrete GPU over integrated
        hws = []
        for s in cands:
            if s["hw"] not in hws:
                hws.append(s["hw"])
        if len(hws) > 1:
            disc = [h for h in hws if not re.search(r"intel|uhd|iris|vega \d|radeon\(tm\) graphics|integrated", h, re.I)]
            if disc:
                cands = [s for s in cands if s["hw"] == disc[0]]
    if not cands:
        return None
    for p in prefs:
        if p == "__max_core__":
            cores = [s for s in cands if re.search(r"core #?\d", s["name"], re.I) and "effective" not in s["name"].lower()]
            if cores:
                return max(cores, key=lambda s: s["value"])
            continue
        if p == "":
            return cands[0]
        for s in cands:
            if s["name"].lower() == p:
                return s
        for s in cands:
            if p in s["name"].lower():
                return s
    return None


def resolve_smart(sensors):
    smart = {}
    for key, label, kind, stype, prefs in SMART:
        s = pick(sensors, kind, stype, prefs)
        if s:
            smart[key] = {"id": s["id"], "label": label, "value": s["value"], "unit": s["unit"]}
    # Total RAM = used + available (LHM has no "total" sensor)
    if "@ram.used" in smart and "@ram.free" in smart:
        u, f = smart["@ram.used"], smart["@ram.free"]
        smart["@ram.total"] = {"id": "", "label": "RAM Total", "value": round(u["value"] + f["value"], 1), "unit": u["unit"] or "GB"}
    # VRAM in GB too (LHM reports MB)
    for key in ("@gpu.vram.used", "@gpu.vram.total"):
        if key in smart and smart[key]["unit"] == "MB":
            smart[key + ".gb"] = {"id": "", "label": smart[key]["label"] + " (GB)", "value": round(smart[key]["value"] / 1024, 2), "unit": "GB"}
    # CPU cores (per-core load)
    cores = [s for s in sensors if s["kind"] == "cpu" and s["type"] == "Load"
             and re.search(r"core #?\d+$", s["name"], re.I)]
    cores.sort(key=lambda s: int(re.search(r"(\d+)$", s["name"]).group(1)))
    lists = {"@cpu.cores": [s["id"] for s in cores]}
    # Drives
    drives = []
    for s in sensors:
        if s["kind"] == "storage" and s["hw"] not in drives:
            drives.append(s["hw"])
    for i, hw in enumerate(drives[:6], 1):
        smart[f"@drive{i}.name"] = {"id": "", "label": f"Drive {i} name", "value": 0, "unit": "", "text": hw}
        for key, stype, prefs in ((f"@drive{i}.temp", "Temperature", ["temperature", "composite", ""]),
                                  (f"@drive{i}.used", "Load", ["used space", ""]),
                                  (f"@drive{i}.read", "Throughput", ["read rate", "read"]),
                                  (f"@drive{i}.write", "Throughput", ["write rate", "write"])):
            c = [s for s in sensors if s["hw"] == hw and s["type"] == stype]
            s = pick(c, "storage", stype, prefs) if c else None
            if s:
                smart[key] = {"id": s["id"], "label": f"Drive {i} {key.split('.')[-1]}", "value": s["value"], "unit": s["unit"]}
    # Fans on the motherboard, in order
    fans = [s for s in sensors if s["type"] == "Fan" and s["kind"] in ("board", "other")]
    for i, s in enumerate(fans[:8], 1):
        smart[f"@fan{i}"] = {"id": s["id"], "label": f"Fan {i} ({s['name']})", "value": s["value"], "unit": s["unit"]}
    # Network: busiest adapter
    nics = {}
    for s in sensors:
        if s["kind"] == "net" and s["type"] == "Throughput":
            nics.setdefault(s["hw"], []).append(s)
    if nics:
        hw = max(nics, key=lambda h: sum(x["value"] for x in nics[h]))
        dl = pick(nics[hw], "net", "Throughput", ["download speed", "download"])
        ul = pick(nics[hw], "net", "Throughput", ["upload speed", "upload"])
        if dl:
            smart["@net.down"] = {"id": dl["id"], "label": "Download", "value": dl["value"], "unit": dl["unit"]}
        if ul:
            smart["@net.up"] = {"id": ul["id"], "label": "Upload", "value": ul["value"], "unit": ul["unit"]}
    # Names (text)
    for key, kind in (("@cpu.name", "cpu"), ("@gpu.name", "gpu")):
        ref = smart.get(key.replace(".name", ".load"))
        hw = next((s["hw"] for s in sensors if ref and s["id"] == ref["id"]), None)
        if not hw:
            hw = next((s["hw"] for s in sensors if s["kind"] == kind), None)
        if hw:
            smart[key] = {"id": "", "label": key[1:4].upper() + " name", "value": 0, "unit": "", "text": hw}
    return smart, lists


START_TIME = time.time()


def uptime_seconds():
    try:
        if IS_WIN:
            import ctypes
            return ctypes.windll.kernel32.GetTickCount64() / 1000.0
        return float(Path("/proc/uptime").read_text().split()[0])
    except Exception:
        return time.time() - START_TIME


def lan_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("10.255.255.255", 1))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "127.0.0.1"


def sensor_payload():
    src = SETTINGS.get("source", "auto")
    sensors, source = None, "demo"
    if src in ("auto", "lhm"):
        sensors = LHM.get()
        if sensors:
            source = "lhm"
    if sensors is None:
        if src == "lhm" or (src == "auto" and LHM.last_good):
            # LHM was working and stopped: keep the last real readings and say so
            sensors, source = (LHM.last_good or []), "offline"
        else:
            sensors, source = DEMO.get(), "demo"
    smart, lists = resolve_smart(sensors)
    return {
        "source": source,
        "error": LHM.error if source != "lhm" else "",
        "time": time.time(),
        "sensors": sensors,
        "smart": smart,
        "lists": lists,
        "meta": {"host": socket.gethostname(), "ip": lan_ip(), "uptime": uptime_seconds()},
    }


# ----------------------------------------------------------------- themes
def theme_dir(name):
    if not name or not NAME_RE.match(name) or name.startswith(".") or ".." in name:
        raise ValueError("Bad theme name")
    return THEMES / name


def list_themes():
    out = []
    if THEMES.exists():
        for d in sorted(THEMES.iterdir(), key=lambda p: p.name.lower()):
            f = d / "theme.json"
            if d.is_dir() and f.exists():
                try:
                    t = json.loads(f.read_text(encoding="utf-8"))
                    out.append({"name": d.name, "width": t.get("width"), "height": t.get("height"),
                                "items": len(t.get("items", [])), "mtime": f.stat().st_mtime})
                except Exception:
                    out.append({"name": d.name, "error": True})
    return out


def safe_file_name(name):
    name = os.path.basename(name.replace("\\", "/"))
    name = re.sub(r"[^A-Za-z0-9 _.\-]", "_", name).strip(" .")
    return name[:80] or "file"


# ----------------------------------------------------------------- display windows
def find_browser():
    cands = []
    if IS_WIN:
        for env in ("PROGRAMFILES(X86)", "PROGRAMFILES", "LOCALAPPDATA"):
            root = os.environ.get(env)
            if root:
                cands += [Path(root) / "Microsoft/Edge/Application/msedge.exe",
                          Path(root) / "Google/Chrome/Application/chrome.exe",
                          Path(root) / "BraveSoftware/Brave-Browser/Application/brave.exe"]
    else:
        for n in ("google-chrome", "chromium", "chromium-browser", "microsoft-edge", "brave-browser"):
            p = shutil.which(n)
            if p:
                cands.append(Path(p))
    for c in cands:
        if c.exists():
            return str(c)
    return None


def list_monitors():
    mons = []
    if IS_WIN:
        try:
            import ctypes
            from ctypes import wintypes
            user32 = ctypes.windll.user32
            # No DPI-awareness on purpose: scaled coordinates match what Edge/Chrome
            # expect for --window-position on screens set to 125% / 150%.

            class MONITORINFOEXW(ctypes.Structure):
                _fields_ = [("cbSize", wintypes.DWORD), ("rcMonitor", wintypes.RECT),
                            ("rcWork", wintypes.RECT), ("dwFlags", wintypes.DWORD),
                            ("szDevice", wintypes.WCHAR * 32)]

            def cb(hmon, hdc, rect, data):
                mi = MONITORINFOEXW()
                mi.cbSize = ctypes.sizeof(MONITORINFOEXW)
                user32.GetMonitorInfoW(hmon, ctypes.byref(mi))
                r = mi.rcMonitor
                mons.append({"x": r.left, "y": r.top, "w": r.right - r.left, "h": r.bottom - r.top,
                             "primary": bool(mi.dwFlags & 1)})
                return True

            proto = ctypes.WINFUNCTYPE(ctypes.c_int, wintypes.HMONITOR, wintypes.HDC,
                                       ctypes.POINTER(wintypes.RECT), wintypes.LPARAM)
            callback = proto(cb)
            user32.EnumDisplayMonitors(None, None, callback, 0)
        except Exception:
            mons = []
    else:
        try:
            out = subprocess.run(["xrandr", "--listmonitors"], capture_output=True, text=True, timeout=3).stdout
            for line in out.splitlines()[1:]:
                m = re.search(r"(\d+)/\d+x(\d+)/\d+\+(-?\d+)\+(-?\d+)", line)
                if m:
                    mons.append({"w": int(m[1]), "h": int(m[2]), "x": int(m[3]), "y": int(m[4]), "primary": "*" in line})
        except Exception:
            pass
    if not mons:
        mons = [{"x": 0, "y": 0, "w": 1920, "h": 1080, "primary": True}]
    mons.sort(key=lambda m: (not m["primary"], m["x"], m["y"]))
    for i, m in enumerate(mons, 1):
        m["index"] = i
        m["label"] = f"Screen {i}" + (" (main)" if m["primary"] else "") + f" · {m['w']}×{m['h']}"
    return mons


DISPLAY_PROC = {"p": None}
EDITOR_PROC = {"p": None}


def open_app_window(url, profile, pos=None, size=None, fullscreen=False):
    exe = find_browser()
    if not exe:
        webbrowser.open(url)
        return None
    args = [exe, f"--app={url}", f"--user-data-dir={BASE / profile}", "--no-first-run",
            "--no-default-browser-check", "--disable-features=Translate,TranslateUI",
            "--autoplay-policy=no-user-gesture-required"]
    if pos:
        args.append(f"--window-position={pos[0]},{pos[1]}")
    if size:
        args.append(f"--window-size={size[0]},{size[1]}")
    if fullscreen:
        args.append("--start-fullscreen")
    flags = 0x08000000 if IS_WIN else 0  # CREATE_NO_WINDOW
    try:
        return subprocess.Popen(args, creationflags=flags, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    except Exception:
        webbrowser.open(url)
        return None


def base_url():
    return f"http://127.0.0.1:{SETTINGS['port']}"


def open_editor():
    EDITOR_PROC["p"] = open_app_window(base_url() + "/editor", ".editor_window", size=(1560, 940))


def show_panel(theme=None, monitor=None):
    theme = theme or SETTINGS.get("theme") or "Neon"
    mons = list_monitors()
    idx = int(monitor or SETTINGS.get("monitor") or 1)
    mon = next((m for m in mons if m["index"] == idx), mons[0])
    close_panel()
    url = base_url() + "/panel?theme=" + urllib.parse.quote(theme)
    DISPLAY_PROC["p"] = open_app_window(url, ".panel_window", pos=(mon["x"] + 40, mon["y"] + 40),
                                        size=(min(1024, mon["w"]), min(600, mon["h"])), fullscreen=True)
    return mon


def close_panel():
    p = DISPLAY_PROC.get("p")
    if p and p.poll() is None:
        try:
            p.terminate()
        except Exception:
            pass
    DISPLAY_PROC["p"] = None


def startup_file():
    if IS_WIN:
        return Path(os.environ.get("APPDATA", "")) / "Microsoft/Windows/Start Menu/Programs/Startup" / f"{APP_NAME}.cmd"
    return Path.home() / ".config/autostart" / f"{APP_NAME}.desktop"


def set_autostart(on):
    f = startup_file()
    try:
        if not on:
            if f.exists():
                f.unlink()
            return True
        f.parent.mkdir(parents=True, exist_ok=True)
        script = BASE / "Sensor_Panel.py"
        if IS_WIN:
            exe = Path(sys.executable)
            pyw = exe.with_name("pythonw.exe")
            exe = pyw if pyw.exists() else exe
            f.write_text(f'@echo off\r\ncd /d "{BASE}"\r\nstart "" "{exe}" "{script}" --no-editor --panel\r\n', encoding="utf-8")
        else:
            f.write_text("[Desktop Entry]\nType=Application\nName=Sensor_Panel\n"
                         f"Exec=\"{sys.executable}\" \"{script}\" --no-editor --panel\nPath={BASE}\n"
                         f"Icon={WEB / 'icon.png'}\nX-GNOME-Autostart-enabled=true\n", encoding="utf-8")
        return True
    except Exception:
        return False


def open_folder(path):
    path = str(path)
    try:
        if IS_WIN:
            os.startfile(path)  # noqa
        elif sys.platform == "darwin":
            subprocess.Popen(["open", path])
        else:
            subprocess.Popen(["xdg-open", path])
    except Exception:
        pass


# ----------------------------------------------------------------- HTTP server
MIME = {
    ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8",
    ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif",
    ".webp": "image/webp", ".svg": "image/svg+xml", ".bmp": "image/bmp", ".ico": "image/x-icon",
    ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".otf": "font/otf",
    ".txt": "text/plain; charset=utf-8", ".md": "text/plain; charset=utf-8",
}

SERVER = {"httpd": None, "stop": None}


class Handler(BaseHTTPRequestHandler):
    server_version = f"{APP_NAME}/{APP_VERSION}"

    def log_message(self, *a):
        pass

    # helpers
    def is_local(self):
        return self.client_address[0] in ("127.0.0.1", "::1", "localhost")

    def send_json(self, obj, code=200):
        body = json.dumps(obj).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def send_file(self, path, download_name=None):
        try:
            data = Path(path).read_bytes()
        except Exception:
            return self.send_error(404)
        self.send_response(200)
        self.send_header("Content-Type", MIME.get(Path(path).suffix.lower(), "application/octet-stream"))
        self.send_header("Cache-Control", "no-cache")
        self.send_header("Content-Length", str(len(data)))
        if download_name:
            self.send_header("Content-Disposition", f'attachment; filename="{download_name}"')
        self.end_headers()
        self.wfile.write(data)

    def body(self, limit=200 * 1024 * 1024):
        n = int(self.headers.get("Content-Length") or 0)
        if n > limit:
            raise ValueError("File too big")
        return self.rfile.read(n) if n else b""

    def json_body(self):
        b = self.body(20 * 1024 * 1024)
        return json.loads(b.decode("utf-8")) if b else {}

    def under(self, root, rel):
        p = (root / urllib.parse.unquote(rel)).resolve()
        if root.resolve() not in p.parents and p != root.resolve():
            return None
        return p

    # routes
    def do_GET(self):
        path = urllib.parse.urlparse(self.path).path
        try:
            if path in ("/", "/index.html"):
                self.send_response(302)
                self.send_header("Location", "/editor" if self.is_local() else "/panel")
                self.end_headers()
            elif path == "/editor":
                if not self.is_local():
                    return self.send_error(403, "The editor only opens on this PC")
                self.send_file(WEB / "editor.html")
            elif path == "/panel":
                self.send_file(WEB / "panel.html")
            elif path.startswith("/web/"):
                p = self.under(WEB, path[5:])
                self.send_file(p) if p and p.is_file() else self.send_error(404)
            elif path.startswith("/themes/"):
                p = self.under(THEMES, path[8:])
                self.send_file(p) if p and p.is_file() else self.send_error(404)
            elif path == "/api/sensors":
                self.send_json(sensor_payload())
            elif path == "/api/themes":
                self.send_json({"themes": list_themes(), "current": SETTINGS.get("theme")})
            elif path.startswith("/api/theme/"):
                name = urllib.parse.unquote(path[11:])
                f = theme_dir(name) / "theme.json"
                if not f.exists():
                    return self.send_json({"error": "Theme not found"}, 404)
                t = json.loads(f.read_text(encoding="utf-8"))
                t["name"] = name
                self.send_json(t)
            elif path.startswith("/api/assets/"):
                d = theme_dir(urllib.parse.unquote(path[12:]))
                files = []
                for sub in ("images", "fonts"):
                    if (d / sub).exists():
                        files += [f"{sub}/{f.name}" for f in sorted((d / sub).iterdir()) if f.is_file()]
                self.send_json({"files": files})
            elif path.startswith("/api/export/"):
                name = urllib.parse.unquote(path[12:])
                d = theme_dir(name)
                buf = io.BytesIO()
                with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
                    for f in d.rglob("*"):
                        if f.is_file():
                            z.write(f, f.relative_to(d).as_posix())
                data = buf.getvalue()
                self.send_response(200)
                self.send_header("Content-Type", "application/zip")
                self.send_header("Content-Disposition", f'attachment; filename="{name}.sppanel.zip"')
                self.send_header("Content-Length", str(len(data)))
                self.end_headers()
                self.wfile.write(data)
            elif path == "/api/settings":
                s = dict(SETTINGS)
                s.pop("lhm_pass", None)
                s["has_pass"] = bool(SETTINGS.get("lhm_pass"))
                self.send_json(s)
            elif path == "/api/monitors":
                self.send_json({"monitors": list_monitors()})
            elif path == "/api/info":
                self.send_json({"app": APP_NAME, "version": APP_VERSION, "links": LINKS,
                                "ip": lan_ip(), "port": SETTINGS["port"], "remote": SETTINGS.get("remote"),
                                "browser": bool(find_browser())})
            else:
                self.send_error(404)
        except ValueError as e:
            self.send_json({"error": str(e)}, 400)
        except (BrokenPipeError, ConnectionResetError):
            pass

    def do_POST(self):
        if not self.is_local():
            return self.send_json({"error": "Changes are only allowed from this PC"}, 403)
        u = urllib.parse.urlparse(self.path)
        path, q = u.path, urllib.parse.parse_qs(u.query)
        try:
            if path.startswith("/api/theme/"):
                name = urllib.parse.unquote(path[11:])
                t = self.json_body()
                d = theme_dir(name)
                d.mkdir(parents=True, exist_ok=True)
                t["name"] = name
                tmp = d / "theme.json.tmp"
                tmp.write_text(json.dumps(t, indent=1), encoding="utf-8")
                os.replace(tmp, d / "theme.json")
                self.send_json({"ok": True, "name": name})
            elif path == "/api/theme-copy":
                b = self.json_body()
                src, dst = theme_dir(b["from"]), theme_dir(b["to"])
                if dst.exists():
                    return self.send_json({"error": "A theme with that name already exists"}, 409)
                shutil.copytree(src, dst)
                self.send_json({"ok": True})
            elif path == "/api/theme-rename":
                b = self.json_body()
                src, dst = theme_dir(b["from"]), theme_dir(b["to"])
                if dst.exists():
                    return self.send_json({"error": "A theme with that name already exists"}, 409)
                src.rename(dst)
                if SETTINGS.get("theme") == b["from"]:
                    SETTINGS["theme"] = b["to"]
                    save_settings(SETTINGS)
                self.send_json({"ok": True})
            elif path == "/api/theme-delete":
                b = self.json_body()
                d = theme_dir(b["name"])
                trash = BASE / "themes_deleted"
                trash.mkdir(exist_ok=True)
                target = trash / f"{b['name']}_{int(time.time())}"
                shutil.move(str(d), str(target))
                self.send_json({"ok": True, "moved_to": str(target)})
            elif path == "/api/upload":
                name = q.get("theme", [""])[0]
                fname = safe_file_name(q.get("file", ["image.png"])[0])
                ext = Path(fname).suffix.lower()
                sub = "fonts" if ext in FONT_EXT else "images"
                if ext not in IMG_EXT and ext not in FONT_EXT:
                    return self.send_json({"error": "Use PNG, JPG, GIF, WEBP, SVG or a font file"}, 400)
                d = theme_dir(name) / sub
                d.mkdir(parents=True, exist_ok=True)
                data = self.body()
                target = d / fname
                stem, n = target.stem, 1
                while target.exists() and target.read_bytes() != data:
                    target = d / f"{stem}_{n}{ext}"
                    n += 1
                target.write_bytes(data)
                self.send_json({"ok": True, "src": f"{sub}/{target.name}"})
            elif path == "/api/import":
                data = self.body()
                want = q.get("name", [""])[0]
                with zipfile.ZipFile(io.BytesIO(data)) as z:
                    names = z.namelist()
                    tj = next((n for n in names if n.endswith("theme.json")), None)
                    if not tj:
                        return self.send_json({"error": "No theme.json in that zip"}, 400)
                    prefix = tj[: -len("theme.json")]
                    base_name = want or json.loads(z.read(tj)).get("name") or "Imported"
                    base_name = re.sub(r"[^A-Za-z0-9 _.\-]", "_", base_name)[:50] or "Imported"
                    name, n = base_name, 2
                    while (THEMES / name).exists():
                        name = f"{base_name} {n}"
                        n += 1
                    d = theme_dir(name)
                    d.mkdir(parents=True)
                    for n_ in names:
                        if not n_.startswith(prefix) or n_.endswith("/"):
                            continue
                        rel = n_[len(prefix):]
                        out = (d / rel).resolve()
                        if d.resolve() not in out.parents:
                            continue
                        out.parent.mkdir(parents=True, exist_ok=True)
                        out.write_bytes(z.read(n_))
                self.send_json({"ok": True, "name": name})
            elif path == "/api/settings":
                b = self.json_body()
                restart = False
                for k in DEFAULT_SETTINGS:
                    if k in b:
                        if k == "lhm_pass" and b[k] == "":
                            continue
                        if k in ("port", "remote") and SETTINGS.get(k) != b[k]:
                            restart = True
                        SETTINGS[k] = b[k]
                if "autostart" in b:
                    SETTINGS["autostart"] = bool(b["autostart"]) and set_autostart(True)
                    if not b["autostart"]:
                        set_autostart(False)
                save_settings(SETTINGS)
                LHM.cache_t = 0
                self.send_json({"ok": True, "restart": restart})
                if restart:
                    threading.Thread(target=restart_server, daemon=True).start()
            elif path == "/api/show":
                b = self.json_body()
                if b.get("theme"):
                    SETTINGS["theme"] = b["theme"]
                if b.get("monitor"):
                    SETTINGS["monitor"] = int(b["monitor"])
                save_settings(SETTINGS)
                mon = show_panel(SETTINGS["theme"], SETTINGS["monitor"])
                self.send_json({"ok": True, "monitor": mon, "browser": bool(find_browser())})
            elif path == "/api/hide":
                close_panel()
                self.send_json({"ok": True})
            elif path == "/api/open-folder":
                b = self.json_body()
                target = theme_dir(b["theme"]) if b.get("theme") else THEMES
                target.mkdir(parents=True, exist_ok=True)
                open_folder(target)
                self.send_json({"ok": True})
            elif path == "/api/open-url":
                b = self.json_body()
                url = b.get("url", "")
                if url in LINKS.values() and url.startswith("https://"):
                    webbrowser.open(url)
                self.send_json({"ok": True})
            elif path == "/api/quit":
                self.send_json({"ok": True})
                threading.Thread(target=quit_app, daemon=True).start()
            else:
                self.send_error(404)
        except ValueError as e:
            self.send_json({"error": str(e)}, 400)
        except zipfile.BadZipFile:
            self.send_json({"error": "That file is not a zip"}, 400)
        except (BrokenPipeError, ConnectionResetError):
            pass
        except Exception as e:
            self.send_json({"error": str(e)}, 500)


def start_server():
    host = "0.0.0.0" if SETTINGS.get("remote") else "127.0.0.1"
    port = int(SETTINGS.get("port") or 5020)
    httpd = ThreadingHTTPServer((host, port), Handler)
    httpd.daemon_threads = True
    SERVER["httpd"] = httpd
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def restart_server():
    """Re-open the server after the port or phone access setting changed."""
    time.sleep(0.4)
    old = SERVER.get("httpd")
    if old:
        old.shutdown()
        old.server_close()
    for _ in range(10):
        try:
            start_server()
            return
        except OSError:
            time.sleep(0.5)


TRAY = {"icon": None}


def quit_app():
    close_panel()
    try:
        if TRAY["icon"]:
            TRAY["icon"].stop()
    except Exception:
        pass
    try:
        SERVER["httpd"].shutdown()
    except Exception:
        pass
    os._exit(0)


def run_tray():
    try:
        import pystray
        from PIL import Image
    except Exception:
        return False
    img = Image.open(WEB / "icon.png")

    # pystray wants actions with 0-2 plain arguments, so build them with small factories
    def theme_action(name):
        def act():
            SETTINGS["theme"] = name
            save_settings(SETTINGS)
            show_panel(name)
        return act

    def theme_checked(name):
        return lambda item: SETTINGS.get("theme") == name

    def screen_action(index):
        def act():
            SETTINGS["monitor"] = index
            save_settings(SETTINGS)
            show_panel()
        return act

    def screen_checked(index):
        return lambda item: int(SETTINGS.get("monitor", 1)) == index

    def themes_menu():
        return [pystray.MenuItem(t["name"], theme_action(t["name"]), checked=theme_checked(t["name"]), radio=True)
                for t in list_themes() if not t.get("error")]

    def screens_menu():
        return [pystray.MenuItem(m["label"], screen_action(m["index"]), checked=screen_checked(m["index"]), radio=True)
                for m in list_monitors()]

    def link(url):
        return lambda: webbrowser.open(url)

    menu = pystray.Menu(
        pystray.MenuItem("Open Editor", open_editor, default=True),
        pystray.MenuItem("Show Panel", lambda: show_panel()),
        pystray.MenuItem("Close Panel", close_panel),
        pystray.MenuItem("Panel Theme", pystray.Menu(themes_menu)),
        pystray.MenuItem("Panel Screen", pystray.Menu(screens_menu)),
        pystray.Menu.SEPARATOR,
        pystray.MenuItem("Themes Folder", lambda: open_folder(THEMES)),
        pystray.MenuItem("Support skyDev", pystray.Menu(
            pystray.MenuItem("Buy Me a Coffee", link(LINKS["coffee"])),
            pystray.MenuItem("Donate by Card", link(LINKS["card"])),
            pystray.MenuItem("Anti Ripple Apps", link(LINKS["site"])),
        )),
        pystray.Menu.SEPARATOR,
        pystray.MenuItem("Quit", quit_app),
    )
    icon = pystray.Icon(APP_NAME, img, f"{APP_NAME} {APP_VERSION}", menu)
    TRAY["icon"] = icon
    icon.run()
    return True


def already_running():
    try:
        with urllib.request.urlopen(f"http://127.0.0.1:{SETTINGS['port']}/api/info", timeout=1) as r:
            return json.loads(r.read()).get("app") == APP_NAME
    except Exception:
        return False


def main():
    THEMES.mkdir(exist_ok=True)
    if already_running():
        # A copy is already running: just bring up its editor.
        open_editor()
        return
    try:
        start_server()
    except OSError:
        print(f"Port {SETTINGS['port']} is busy. Change \"port\" in settings.json and start again.")
        time.sleep(8)
        return
    print(f"{APP_NAME} {APP_VERSION} running at {base_url()}/editor")
    if SETTINGS.get("remote"):
        print(f"Phone / tablet: http://{lan_ip()}:{SETTINGS['port']}/panel")
    if "--no-editor" not in sys.argv and SETTINGS.get("open_editor", True):
        open_editor()
    if "--panel" in sys.argv:
        show_panel()
    if "--no-tray" in sys.argv or not run_tray():
        print("Tray icon not available (run Install.bat). Close this window to quit.")
        try:
            while True:
                time.sleep(3600)
        except KeyboardInterrupt:
            quit_app()


if __name__ == "__main__":
    main()
