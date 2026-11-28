"""Liveness endpoint for checking the backend from another device."""

from fastapi import APIRouter

router = APIRouter()


@router.get('/api/health')
def health():
    return {'status': 'ok', 'service': 'local-desk'}
