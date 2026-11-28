"""Reads and sets the Windows system volume for the computer running the backend."""

try:
    from pycaw.pycaw import AudioUtilities
except ImportError:
    AudioUtilities = None


def _device():
    return AudioUtilities.GetSpeakers() if AudioUtilities else None


def status():
    try:
        device = _device()
        if not device:
            return {'level': None, 'muted': None}
        return {
            'level': round(device.volume_percent),
            'muted': bool(device.EndpointVolume.GetMute()),
        }
    except Exception:
        return {'level': None, 'muted': None}


def set_level(level):
    try:
        device = _device()
        if not device:
            return False
        device.volume_percent = max(0, min(100, int(level)))
        return True
    except Exception:
        return False


def set_mute(muted):
    try:
        device = _device()
        if not device:
            return False
        device.EndpointVolume.SetMute(bool(muted), None)
        return True
    except Exception:
        return False
