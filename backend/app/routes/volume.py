"""System volume endpoint for the music panel."""

from fastapi import APIRouter
from pydantic import BaseModel

from app.services import volume

router = APIRouter()


class VolumeRequest(BaseModel):
    level: int | None = None
    muted: bool | None = None


@router.get('/api/volume')
def get_volume():
    return volume.status()


@router.post('/api/volume')
def set_volume(request: VolumeRequest):
    if request.muted is not None:
        volume.set_mute(request.muted)
    if request.level is not None:
        volume.set_level(request.level)
    return volume.status()
