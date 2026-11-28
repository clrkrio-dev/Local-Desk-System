"""Samples real readings from the computer running the backend.

The HTTP route and the WebSocket both call monitor.snapshot(), so they always
report the same values. Slow-changing numbers (network rates, top processes)
are refreshed on a background thread; everything else is read on demand.
"""

import os
import socket
import threading
import time

import psutil

from app.config.setting import settings
from app.services.temperature import celsius as temperature_celsius

GB = 1024**3


class SystemMonitor:
    def __init__(self):
        self._lock = threading.Lock()
        self._net_bytes = None  # (received, sent, monotonic time)
        self._net_rate = None
        self._tracked = {}  # pid -> Process, so CPU values are deltas between samples
        self._processes = None
        psutil.cpu_percent(interval=None)  # prime the counter before the first snapshot
        threading.Thread(target=self._sample, daemon=True, name='system-monitor').start()

    def _net_totals(self):
        """Bytes received/sent on all interfaces except loopback."""
        try:
            per_nic = psutil.net_io_counters(pernic=True) or {}
        except Exception:
            per_nic = {}
        down = up = 0
        for name, counters in per_nic.items():
            name = name.lower()
            if name == 'lo' or 'loopback' in name:
                continue
            down += counters.bytes_recv
            up += counters.bytes_sent
        if not per_nic:
            total = psutil.net_io_counters()
            if total:
                down, up = total.bytes_recv, total.bytes_sent
        return down, up

    def _sample(self):
        """Refresh network rates and top processes in the background."""
        while True:
            now = time.monotonic()
            down, up = self._net_totals()
            previous = self._net_bytes
            if previous:
                seconds = now - previous[2]
                if seconds > 0:
                    self._net_rate = {
                        'down': max(0, down - previous[0]) / seconds,
                        'up': max(0, up - previous[1]) / seconds,
                    }
            self._net_bytes = (down, up, now)

            live = {}
            rows = []
            for proc in psutil.process_iter():
                try:
                    pid = proc.pid
                    # The Windows idle process is not useful CPU activity.
                    if pid in (0, os.getpid()):
                        continue
                    known = self._tracked.get(pid)
                    if known is None:
                        proc.cpu_percent(interval=None)  # first call only primes
                        live[pid] = proc
                        continue
                    rows.append({'pid': pid, 'name': known.name(), 'cpu': known.cpu_percent(interval=None)})
                    live[pid] = known
                except (psutil.NoSuchProcess, psutil.AccessDenied, psutil.ZombieProcess):
                    continue
            self._tracked = live
            rows.sort(key=lambda row: row['cpu'], reverse=True)
            with self._lock:
                self._processes = rows[:5] or None
            time.sleep(settings.SAMPLE_INTERVAL)

    def snapshot(self):
        """One set of readings, in the shape the System panel expects."""
        mem = psutil.virtual_memory()
        try:
            disk = psutil.disk_usage(os.path.expanduser('~')).percent
        except OSError:
            disk = None
        with self._lock:
            net = self._net_rate
            processes = self._processes
        return {
            'cpu': round(psutil.cpu_percent(interval=None), 1),
            'memUsed': round(mem.used / GB, 2),
            'memTotal': round(mem.total / GB, 2),
            'disk': disk,
            'temp': temperature_celsius(),
            'uptime': round(time.time() - psutil.boot_time()),
            'host': socket.gethostname(),
            'net': net,
            'processes': processes,
        }


monitor = SystemMonitor()
