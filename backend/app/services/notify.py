"""Windows toast notifications for pairing events on the computer."""

from html import escape

try:
    from winrt.windows.data.xml.dom import XmlDocument
    from winrt.windows.ui.notifications import ToastNotification, ToastNotificationManager
except ImportError:
    XmlDocument = None  # Non-Windows systems simply skip notifications.

# A registered shell AUMID works without packaging the backend as an app.
APP_ID = 'Microsoft.Windows.Shell.CommandProcessor'


def toast(title, message):
    """Best-effort toast; never fail a request because a notification broke."""
    if XmlDocument is None:
        return False
    try:
        xml = XmlDocument()
        xml.load_xml(
            '<toast><visual><binding template="ToastGeneric">'
            f'<text>{escape(str(title))}</text>'
            f'<text>{escape(str(message))}</text>'
            '</binding></visual></toast>'
        )
        ToastNotificationManager.create_toast_notifier(APP_ID).show(ToastNotification(xml))
        return True
    except Exception:
        return False
