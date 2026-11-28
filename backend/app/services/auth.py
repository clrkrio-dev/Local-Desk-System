"""PIN pairing and session cookies for the Local Desk dashboard.

A short-lived PIN is shown on the computer; entering it on the iPad creates a
long-lived session token stored in an HTTP-only cookie. State lives in a small
JSON file so pairing survives backend restarts at login.
"""

import json
import secrets
import time
from pathlib import Path

DATA = Path(__file__).resolve().parents[2] / '.data' / 'auth.json'
COOKIE = 'desk_session'
PIN_TTL = 15 * 60
SESSION_TTL = 30 * 24 * 3600
MAX_ATTEMPTS = 5
PIN_LENGTH = 6


class Auth:
    def __init__(self):
        DATA.parent.mkdir(parents=True, exist_ok=True)
        try:
            self._state = json.loads(DATA.read_text())
        except Exception:
            self._state = {}
        self._ensure_pin()
        self._save()

    def _save(self):
        try:
            DATA.write_text(json.dumps(self._state))
        except Exception:
            pass

    def _new_pin(self, revoke=False):
        pin = f'{secrets.randbelow(10 ** PIN_LENGTH):0{PIN_LENGTH}d}'
        self._state.update(pin=pin, pin_expires=time.time() + PIN_TTL, attempts=0)
        if revoke:
            self._state['session'] = None
        self._save()
        # Also drop a copy on disk so the PIN can be read without a browser.
        try:
            (DATA.parent / 'pairing-pin.txt').write_text(
                f'Local Desk pairing PIN: {pin}\n'
                f'Expires in {PIN_TTL // 60} minutes.\n'
                'Open http://localhost:4000 on this computer to view or regenerate it.\n'
            )
        except Exception:
            pass
        return pin

    def _ensure_pin(self):
        if self._state.get('pin_expires', 0) <= time.time():
            # Expiring the PIN rotates it without signing out a paired device.
            self._new_pin()

    def pin(self):
        self._ensure_pin()
        return self._state['pin']

    def expires(self):
        self._ensure_pin()
        return self._state['pin_expires']

    def paired(self):
        return bool(self._state.get('session'))

    def verify(self, pin):
        """Return (ok, token_or_error). A bad run rotates the PIN."""
        self._ensure_pin()
        if self._state.get('attempts', 0) >= MAX_ATTEMPTS:
            self._new_pin(revoke=True)
            return False, 'Too many attempts. A new PIN was generated.'
        if not secrets.compare_digest(str(pin).strip(), str(self._state.get('pin', ''))):
            self._state['attempts'] = self._state.get('attempts', 0) + 1
            if self._state['attempts'] >= MAX_ATTEMPTS:
                self._new_pin(revoke=True)
                return False, 'Too many attempts. A new PIN was generated.'
            self._save()
            left = MAX_ATTEMPTS - self._state['attempts']
            return False, f'Incorrect PIN. {left} attempts left.'
        token = secrets.token_urlsafe(32)
        self._state.update(session={'token': token, 'expires': time.time() + SESSION_TTL}, attempts=0)
        self._save()
        # Each pairing session gets its own code: retire the one just used.
        self._new_pin()
        return True, token

    def valid(self, token):
        if not token:
            return False
        session = self._state.get('session')
        if not session or not secrets.compare_digest(str(token), str(session.get('token', ''))):
            return False
        if session.get('expires', 0) <= time.time():
            self._state['session'] = None
            self._save()
            return False
        return True

    def signout(self, token):
        session = self._state.get('session')
        if session and secrets.compare_digest(str(token), str(session.get('token', ''))):
            self._state['session'] = None
            self._save()
            # The next session must start with a fresh code too.
            self._new_pin()

    def regenerate(self):
        return self._new_pin(revoke=True)

    def revoke(self):
        """Sign out whatever device is paired (computer-console action)."""
        if self._state.get('session'):
            self._state['session'] = None
            self._save()
            self._new_pin()


auth = Auth()
