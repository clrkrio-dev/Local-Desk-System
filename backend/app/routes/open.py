"""Opens a shortcut on the computer running the backend, not on the iPad.

Tries the native app first (executable or registered protocol), then falls
back to the web URL when the app is not installed.
"""

import re
import shutil
import subprocess
import webbrowser
from urllib.parse import urlparse

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter()

COMMAND = re.compile(r'[A-Za-z0-9_.-]+')
PROTOCOL = re.compile(r'[A-Za-z][A-Za-z0-9+.-]*(://|:)')


class OpenRequest(BaseModel):
    url: str
    launch: list[str] = []


def _open_native(target: str) -> bool:
    if PROTOCOL.match(target):
        try:
            return bool(webbrowser.open(target))
        except Exception:
            return False
    if COMMAND.fullmatch(target) and shutil.which(target):
        try:
            subprocess.Popen([target], close_fds=True)
            return True
        except Exception:
            return False
    return False


@router.post('/api/open')
def open_link(request: OpenRequest):
    parsed = urlparse(request.url)
    if parsed.scheme not in ('http', 'https') or not parsed.netloc:
        raise HTTPException(status_code=400, detail='Only http(s) links can be opened.')
    for target in request.launch[:5]:
        if _open_native(target):
            return {'ok': True, 'native': True}
    try:
        webbrowser.open(request.url)
        return {'ok': True, 'native': False}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))
