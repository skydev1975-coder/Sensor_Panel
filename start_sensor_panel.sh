#!/usr/bin/env bash
# Sensor_Panel for Linux. Run once with: chmod +x start_sensor_panel.sh
cd "$(dirname "$0")"
python3 -c "import pystray, PIL" 2>/dev/null || python3 -m pip install --user -r requirements.txt 2>/dev/null || true
exec python3 Sensor_Panel.py "$@"
