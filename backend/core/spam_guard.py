"""
Spam protection for the public website forms.

A submission is refused when any of these is true:
1. The hidden trap field is filled in (people never see it, bots fill it).
2. The form was sent less than MIN_FORM_MS after it was opened.
3. At least two signs of random text, e.g. a name and a message that both look
   like "GsXFzSVARpMxSNIQ". One sign alone is never enough.

Refusals are visible errors, not silent drops, so a customer who is refused by
mistake is told to call or WhatsApp instead of waiting for a reply.
"""
import logging
import re

from rest_framework import status
from rest_framework.exceptions import APIException

from core.throttling import TrustedIPRateThrottle

logger = logging.getLogger(__name__)

TRAP_FIELD = "subject_line"
TIMER_FIELD = "form_ms"
GUARD_FIELDS = (TRAP_FIELD, TIMER_FIELD)
MIN_FORM_MS = 2000

_LETTERS_TOKEN = re.compile(r"[A-Za-z]{12,}")
_CAMEL_CASE = re.compile(r"(?:[A-Z][a-z]+)+")


class SpamRejected(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "We couldn't send this form. Please call or WhatsApp us and we will help you right away."
    default_code = "spam_rejected"


class PublicFormRateThrottle(TrustedIPRateThrottle):
    """10 submissions per minute per visitor, counted separately for each form."""
    rate = "10/minute"

    def __init__(self, scope):
        self.scope = scope
        super().__init__()


def looks_random(text) -> bool:
    """True when the text has a long word whose letters switch case at random."""
    for token in str(text or "").split():
        if not _LETTERS_TOKEN.fullmatch(token) or _CAMEL_CASE.fullmatch(token):
            continue
        switches = sum(a.isupper() != b.isupper() for a, b in zip(token, token[1:]))
        if switches >= 4:
            return True
    return False


def _dotted_gmail(email) -> bool:
    local, _, domain = str(email or "").strip().lower().partition("@")
    return domain == "gmail.com" and local.count(".") >= 4


def spam_reason(data, text_fields=()):
    """Return why the submission is spam, or None."""
    if str(data.get(TRAP_FIELD) or "").strip():
        return "trap"
    try:
        elapsed = int(data.get(TIMER_FIELD))
    except (TypeError, ValueError):
        elapsed = None  # Older open page or direct API client: no timer to judge.
    if elapsed is not None and 0 <= elapsed < MIN_FORM_MS:
        return "too_fast"
    signs = sum(looks_random(data.get(field)) for field in text_fields)
    signs += _dotted_gmail(data.get("email"))
    return "random_text" if signs >= 2 else None


class SpamGuardMixin:
    """Adds the checks above and a rate limit to a public create view."""
    spam_form = ""
    spam_text_fields = ()

    def get_throttles(self):
        return [PublicFormRateThrottle(f"form_{self.spam_form}")]

    def initial(self, request, *args, **kwargs):
        super().initial(request, *args, **kwargs)
        if request.method != "POST" or not hasattr(request.data, "get"):
            return
        reason = spam_reason(request.data, self.spam_text_fields)
        if reason:
            logger.warning("Spam refused: form=%s reason=%s", self.spam_form, reason)
            raise SpamRejected()
