"""Runtime settings for the Local Desk backend.

Defaults work out of the box. Override with environment variables, e.g.
    DESK_PORT=5000 DESK_WS_INTERVAL=1 python main.py
"""

import os


class Settings:
    HOST = os.getenv('DESK_HOST', '0.0.0.0')
    PORT = int(os.getenv('DESK_PORT', '4000'))
    CORS_ORIGINS = [origin.strip() for origin in os.getenv('DESK_CORS_ORIGINS', '*').split(',')]
    SAMPLE_INTERVAL = float(os.getenv('DESK_SAMPLE_INTERVAL', '1'))
    WS_INTERVAL = float(os.getenv('DESK_WS_INTERVAL', '1'))


settings = Settings()
