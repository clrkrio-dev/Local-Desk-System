"""Reads the Windows now-playing session (Spotify, YouTube Music in a browser, etc.).

Uses the Windows Media Transport Controls API; no account or token is needed.
On non-Windows systems the panel simply shows that nothing is playing.
"""

import base64

try:
    from winrt.windows.media.control import GlobalSystemMediaTransportControlsSessionManager as Manager
    from winrt.windows.storage.streams import DataReader
except ImportError:
    Manager = None


def _session():
    return Manager.request_async().get().get_current_session()


def now_playing():
    if Manager is None:
        return {'playing': False, 'title': ''}
    try:
        session = _session()
        if not session:
            return {'playing': False, 'title': ''}
        info = session.try_get_media_properties_async().get()
        status = session.get_playback_info().playback_status
        # Windows returns the enum as its numeric value ("4" = playing).
        playing = str(status) in ('4', 'PLAYING')
        art = None
        try:
            thumb = info.thumbnail
            if thumb:
                stream = thumb.open_read_async().get()
                size = min(stream.size, 200000)
                reader = DataReader(stream)
                reader.load_async(size).get()
                buffer = bytearray(size)
                reader.read_bytes(buffer)
                art = 'data:image/png;base64,' + base64.b64encode(buffer).decode()
        except Exception:
            pass  # Artwork is optional.
        source = session.source_app_user_model_id or ''
        return {
            'playing': playing,
            'title': info.title or '',
            'artist': info.artist or '',
            'album': info.album_title or '',
            'source': source.split('.')[-1] if source else '',
            'art': art,
        }
    except Exception:
        return {'playing': False, 'title': ''}


def control(action):
    """play, pause, toggle, next or previous on the current session."""
    if Manager is None:
        return False
    try:
        session = _session()
        if not session:
            return False
        actions = {
            'play': session.try_play_async,
            'pause': session.try_pause_async,
            'toggle': session.try_toggle_play_pause_async,
            'next': session.try_skip_next_async,
            'previous': session.try_skip_previous_async,
        }
        fn = actions.get(action)
        if fn is None:
            return False
        fn().get()
        return True
    except Exception:
        return False
