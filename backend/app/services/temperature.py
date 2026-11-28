"""Best-effort laptop temperature reading from real local sensors.

Tries, in order: psutil sensors, Windows ACPI thermal zone, Win32 temperature
probes, and NVIDIA GPU temperature. Returns None when the machine exposes no
sensor, so the panel can say "Unavailable" instead of inventing a number.
"""

import subprocess
import time

CACHE_SECONDS = 5
_cache = {'at': 0.0, 'value': None}


def _run(args):
    try:
        flags = getattr(subprocess, 'CREATE_NO_WINDOW', 0)
        result = subprocess.run(args, capture_output=True, text=True, timeout=3, creationflags=flags)
        if result.returncode:
            return None
        return result.stdout.strip().splitlines()
    except Exception:
        return None


def _plausible(value):
    return value is not None and -20 < value < 150


def _from_kelvin(raw):
    try:
        celsius = float(raw) / 10 - 273.15
        return round(celsius, 1) if _plausible(celsius) else None
    except (TypeError, ValueError):
        return None


def _read():
    try:
        import psutil
        if hasattr(psutil, 'sensors_temperatures'):
            for entries in psutil.sensors_temperatures().values():
                for sensor in entries:
                    if _plausible(sensor.current):
                        return round(sensor.current, 1)
    except Exception:
        pass

    lines = _run([
        'powershell', '-NoProfile', '-Command',
        'Get-CimInstance -Namespace root/wmi -ClassName MSAcpi_ThermalZoneTemperature '
        '| Select-Object -First 1 -ExpandProperty CurrentTemperature',
    ])
    if lines:
        value = _from_kelvin(lines[0])
        if value is not None:
            return value

    lines = _run([
        'powershell', '-NoProfile', '-Command',
        'Get-CimInstance -ClassName Win32_TemperatureProbe '
        '| Where-Object { $_.CurrentReading -gt 0 -and $_.CurrentReading -lt 32768 } '
        '| Select-Object -First 1 -ExpandProperty CurrentReading',
    ])
    if lines:
        value = _from_kelvin(lines[0])
        if value is not None:
            return value

    lines = _run(['nvidia-smi', '--query-gpu=temperature.gpu', '--format=csv,noheader,nounits'])
    if lines:
        try:
            value = float(lines[0])
            if _plausible(value):
                return round(value, 1)
        except ValueError:
            pass
    return None


def celsius():
    now = time.monotonic()
    if now - _cache['at'] < CACHE_SECONDS:
        return _cache['value']
    value = _read()
    _cache.update(at=now, value=value)
    return value
