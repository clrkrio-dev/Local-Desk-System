"""Streams live stats over a WebSocket instead of polling /api/stats.

Connect to ws://<computer>:4000/ws/stats; a JSON snapshot arrives on an interval.
"""

import asyncio

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.config.setting import settings
from app.services.auth import COOKIE, auth
from app.services.system_monitor import monitor

router = APIRouter()


@router.websocket('/ws/stats')
async def stats_socket(websocket: WebSocket):
    if not auth.valid(websocket.cookies.get(COOKIE)):
        await websocket.close(code=1008)  # Policy violation: not paired.
        return
    await websocket.accept()
    try:
        while True:
            await websocket.send_json(monitor.snapshot())
            await asyncio.sleep(settings.WS_INTERVAL)
    except (WebSocketDisconnect, RuntimeError, OSError):
        pass  # The iPad closed the connection or went offline.
