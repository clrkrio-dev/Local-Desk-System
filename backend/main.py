"""Live system stats for Local Desk.

From the backend folder run:
    python main.py
or:
    python -m uvicorn main:app --host 0.0.0.0 --port 4000

Endpoints:
    GET  /api/stats    one snapshot (used by the current frontend)
    GET  /api/health   liveness check
    WS   /ws/stats     snapshots pushed on an interval

The Vite dev server proxies /api to http://127.0.0.1:4000.
All values come from the computer running this file; nothing is invented.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config.setting import settings
from app.routes import health, media, open as open_route, volume, websocket
from app.services.system_monitor import monitor

app = FastAPI(title="Local Desk Stats")
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(media.router)
app.include_router(open_route.router)
app.include_router(volume.router)
app.include_router(websocket.router)


@app.get('/api/stats')
def stats():
    return monitor.snapshot()


if __name__ == '__main__':
    import uvicorn

    uvicorn.run(app, host=settings.HOST, port=settings.PORT)
