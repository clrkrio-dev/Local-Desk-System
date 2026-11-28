"""Live system stats for Local Desk.

From the backend folder run:
    python main.py
or:
    python -m uvicorn main:app --host 0.0.0.0 --port 4000

Endpoints:
    GET  /api/stats    one snapshot (used by the current frontend)
    GET  /api/health   liveness check
    WS   /ws/stats     snapshots pushed on an interval
    POST /api/pair     exchange the PIN shown at http://localhost:4000/pair
                       for an HTTP-only session cookie

The Vite dev server proxies /api to http://127.0.0.1:4000.
All values come from the computer running this file; nothing is invented.
"""

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config.setting import settings
from app.routes import health, media, open as open_route, pair, volume, websocket
from app.services.auth import COOKIE, auth
from app.services.system_monitor import monitor

app = FastAPI(title="Local Desk Stats")
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

# Pairing and health must stay reachable before a device has a session.
PUBLIC = {'/api/health', '/api/pair', '/api/pair/status', '/api/pair/pin'}


@app.middleware('http')
async def require_pairing(request: Request, call_next):
    path = request.url.path
    if request.method == 'OPTIONS':
        return await call_next(request)  # Let CORS answer preflight requests.
    if path.startswith('/api/') and path not in PUBLIC:
        if not auth.valid(request.cookies.get(COOKIE)):
            return JSONResponse(
                {'detail': 'Pair this device to connect.', 'code': 'PAIR_REQUIRED'},
                status_code=401,
            )
    return await call_next(request)


app.include_router(health.router)
app.include_router(pair.router)
app.include_router(media.router)
app.include_router(open_route.router)
app.include_router(volume.router)
app.include_router(websocket.router)


@app.get('/api/stats')
def stats():
    return monitor.snapshot()


if __name__ == '__main__':
    import urllib.request

    import uvicorn

    # The Startup shortcut can run while the server is already up; exit quietly.
    try:
        urllib.request.urlopen(f'http://127.0.0.1:{settings.PORT}/api/health', timeout=1)
    except Exception:
        pass  # Nothing is listening yet, so start the server.
    else:
        raise SystemExit(0)  # Already running from the Startup shortcut.

    uvicorn.run(app, host=settings.HOST, port=settings.PORT)
