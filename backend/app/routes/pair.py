"""Pairing endpoints and the local PIN page shown on the computer."""

import html
import time

from fastapi import APIRouter, HTTPException, Request, Response
from fastapi.responses import HTMLResponse, RedirectResponse
from pydantic import BaseModel

from app.services.auth import COOKIE, SESSION_TTL, auth
from app.services.notify import toast

router = APIRouter()


def _local(request):
    """The PIN page is only for the computer, not the paired iPad."""
    host = request.headers.get('host', '').split(':')[0].strip('[]').lower()
    return host in ('localhost', '127.0.0.1', '::1')


class PinRequest(BaseModel):
    pin: str


@router.get('/api/pair/status')
def status(request: Request):
    token = request.cookies.get(COOKIE)
    ok = auth.valid(token)
    if not ok:
        import logging
        expected = (auth._state.get('session') or {}).get('token')
        logging.getLogger('pair').warning(
            'status rejected: cookie=%s stored=%s', str(token)[:8], str(expected)[:8],
        )
    return {'authenticated': ok, 'session': auth.paired()}


@router.get('/api/pair/pin')
def current_pin(request: Request):
    """Lets the computer's PIN page show the new code after each pairing."""
    if not _local(request):
        raise HTTPException(status_code=403, detail='Open this page on the computer.')
    return {'pin': auth.pin(), 'expires': auth.expires(), 'paired': auth.paired()}


@router.post('/api/pair')
def pair(payload: PinRequest, response: Response):
    ok, result = auth.verify(payload.pin)
    if not ok:
        raise HTTPException(status_code=401, detail=result)
    response.set_cookie(
        COOKIE, result,
        max_age=SESSION_TTL, path='/', httponly=True, samesite='lax',
    )
    toast('Local Desk', 'A device paired with this computer.')
    return {'ok': True}


@router.post('/api/pair/signout')
def signout(request: Request, response: Response):
    auth.signout(request.cookies.get(COOKIE))
    response.delete_cookie(COOKIE, path='/')
    toast('Local Desk', 'A device was signed out.')
    return {'ok': True}


def _page_html():
    pin = html.escape(auth.pin())
    minutes = max(0, int((auth.expires() - time.time()) / 60) + 1)
    state = 'Paired with a device' if auth.paired() else 'Waiting for a device'
    return HTMLResponse(f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Local Desk · Computer console</title>
<style>
  :root {{ color-scheme: dark; }}
  * {{ box-sizing: border-box; }}
  body {{ margin: 0; min-height: 100vh; display: grid; place-items: center;
    background: radial-gradient(700px 500px at 10% 0%, rgba(76,100,150,.30), transparent 70%), #16171a;
    color: #f2f3f5; font: 16px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }}
  main {{ width: min(520px, calc(100vw - 32px)); }}
  header {{ margin-bottom: 18px; }}
  h1 {{ font-size: 22px; margin: 0 0 4px; }}
  .sub, .foot {{ color: #a9adb7; font-size: 13px; margin: 0; }}
  .card {{ padding: 24px; border: 1px solid rgba(255,255,255,.1); border-radius: 22px;
    background: rgba(255,255,255,.05); box-shadow: 0 10px 30px rgba(0,0,0,.32); }}
  .label {{ font-size: 12px; letter-spacing: .08em; text-transform: uppercase; color: #a9adb7; }}
  .pin {{ font: 700 46px/1 ui-monospace, Menlo, monospace; letter-spacing: 10px;
    text-align: center; padding: 18px 8px; margin: 10px 0 8px; border-radius: 14px;
    background: rgba(255,255,255,.07); }}
  .state {{ color: #5fd98a; font-size: 13px; text-align: center; }}
  .actions {{ display: grid; gap: 10px; margin-top: 20px; }}
  button {{ width: 100%; min-height: 44px; border: 0; border-radius: 12px;
    background: #0a6cdb; color: #fff; font-weight: 600; cursor: pointer; }}
  button.secondary {{ background: rgba(255,255,255,.08); color: #f2f3f5; }}
  .foot {{ text-align: center; margin-top: 14px; }}
</style></head><body><main>
  <header>
    <h1>Local Desk</h1>
    <p class="sub">Computer console · this page only opens on this laptop</p>
  </header>
  <section class="card">
    <div class="label">Pairing code</div>
    <div class="pin">{pin}</div>
    <p class="state">{state} · expires in about {minutes} min</p>
    <div class="actions">
      <form method="post" action="/pair/new"><button type="submit">Generate a new PIN</button></form>
      <form method="post" action="/pair/signout"><button class="secondary" type="submit">Sign out paired device</button></form>
    </div>
  </section>
  <p class="foot">On your iPad, open the dashboard and enter this code.</p>
</main>
<script>
  const pinEl = document.querySelector('.pin');
  const stateEl = document.querySelector('.state');
  async function refresh() {{
    try {{
      const r = await fetch('/api/pair/pin');
      if (!r.ok) return;
      const d = await r.json();
      if (pinEl.textContent.trim() !== d.pin) pinEl.textContent = d.pin;
      const mins = Math.max(0, Math.ceil((d.expires - Date.now() / 1000) / 60));
      stateEl.textContent = (d.paired ? 'Paired with a device' : 'Waiting for a device') +
        ' · expires in about ' + mins + ' min';
    }} catch {{}}
  }}
  setInterval(refresh, 2000);
</script>
</body></html>""")


@router.get('/', response_class=HTMLResponse)
@router.get('/pair', response_class=HTMLResponse)
def pin_page(request: Request):
    if not _local(request):
        raise HTTPException(status_code=403, detail='Open this page on the computer.')
    return _page_html()


@router.post('/pair/new')
def new_pin(request: Request):
    if not _local(request):
        raise HTTPException(status_code=403, detail='Open this page on the computer.')
    auth.regenerate()
    return RedirectResponse('/', status_code=303)


@router.post('/pair/signout')
def local_signout(request: Request):
    """Laptop-only button: end the paired device's session."""
    if not _local(request):
        raise HTTPException(status_code=403, detail='Open this page on the computer.')
    auth.revoke()
    toast('Local Desk', 'A device was signed out from the computer.')
    return RedirectResponse('/', status_code=303)
