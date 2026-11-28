"""Now-playing endpoint for the music panel."""

from fastapi import APIRouter

from app.services import media

router = APIRouter()


@router.get('/api/now-playing')
def now_playing():
    return media.now_playing()


@router.post('/api/now-playing/{action}')
def control(action: str):
    return {'ok': media.control(action)}
