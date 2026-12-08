#!/bin/bash
# Thermal guard for long renders on a laptop: pauses (SIGSTOP) the headless Chrome and the Remotion compositor at 88 °C
# and resumes (SIGCONT) at 80 °C or after 15 s paused (Remotion times out at 30 s). Usage: scripts/termostato.sh [log]
LOG=${1:-${TMPDIR:-/tmp}/remotion-showcase/termostato.log}; mkdir -p "$(dirname "$LOG")"; : > "$LOG"
alvos() { pgrep -f 'chrome-headless-shell|compositor-linux'; }
cont() { for p in $(alvos); do kill -CONT "$p" 2>/dev/null; done; }
trap 'cont; exit 0' INT TERM EXIT
parado=0; t0=0
while true; do
  T=$(cat /sys/class/thermal/thermal_zone*/temp 2>/dev/null | sort -n | tail -1); T=$((T / 1000))
  echo "$(date +%T) $T $parado" >> "$LOG"
  if [ "$parado" = 0 ] && [ "$T" -ge 88 ]; then
    for p in $(alvos); do kill -STOP "$p" 2>/dev/null; done; parado=1; t0=$SECONDS
  elif [ "$parado" = 1 ] && { [ "$T" -le 80 ] || [ $((SECONDS - t0)) -ge 15 ]; }; then
    cont; parado=0
  fi
  sleep 2
done
