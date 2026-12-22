"""
Dashboard "Backups" page API (superusers, or roles given "Can download server backups").

Lists the server's daily backups (written by scripts/backup.sh into a host folder that is
mounted read-only into this container) and lets a superuser download one after typing
their password again. Nothing here can create, change or delete a backup.

Flow:
  GET  backups/                 -> list of backups grouped by day
  POST backups/download-token/  -> {file, password} -> short-lived single-use token
  GET  backups/download/?token= -> the file itself (streamed)
"""
import logging
import os
import re

from django.conf import settings
from django.core import signing
from django.core.cache import cache
from django.contrib.auth.models import User
from django.http import FileResponse
from rest_framework.exceptions import NotFound, PermissionDenied, ValidationError
from rest_framework.response import Response

from .permissions import CanDownloadBackups, can_download_backups
from .views import DashboardBaseAPIView

logger = logging.getLogger("dashboard.backups")

BACKUP_FILE_RE = re.compile(r"^(db_(\d{8})_(\d{6})\.sql\.gz|media_(\d{8})_(\d{6})\.tar\.gz)$")
TOKEN_SALT = "dch.dashboard.backup-download"
TOKEN_MAX_AGE_SECONDS = 120
PASSWORD_ATTEMPTS_PER_WINDOW = 5
PASSWORD_WINDOW_SECONDS = 15 * 60


def _backup_dir() -> str:
    return getattr(settings, "DCH_BACKUP_DIR", "/backups")


def _safe_backup_path(name: str) -> str:
    """Return the absolute path of a backup file, or raise NotFound. Never leaves the backup dir."""
    if not isinstance(name, str) or not BACKUP_FILE_RE.match(name):
        raise NotFound("Backup file not found.")
    base = os.path.realpath(_backup_dir())
    path = os.path.realpath(os.path.join(base, name))
    if os.path.dirname(path) != base or not os.path.isfile(path):
        raise NotFound("Backup file not found.")
    return path


class BackupListView(DashboardBaseAPIView):
    permission_classes = (CanDownloadBackups,)

    def get(self, request):
        base = _backup_dir()
        if not os.path.isdir(base):
            return Response({"success": True, "data": {"available": False, "days": []}})

        days = {}
        for name in os.listdir(base):
            m = BACKUP_FILE_RE.match(name)
            path = os.path.join(base, name)
            if not m or not os.path.isfile(path):
                continue
            stamp = m.group(2) or m.group(4)
            stat = os.stat(path)
            day = days.setdefault(stamp, {
                "date": f"{stamp[0:4]}-{stamp[4:6]}-{stamp[6:8]}",
                "files": [],
            })
            day["files"].append({
                "name": name,
                "kind": "database" if name.startswith("db_") else "media",
                "size": stat.st_size,
                "modified": int(stat.st_mtime),
            })

        ordered = []
        for stamp in sorted(days, reverse=True):
            day = days[stamp]
            day["files"].sort(key=lambda f: f["kind"])
            ordered.append(day)
        return Response({"success": True, "data": {"available": True, "days": ordered}})


class BackupDownloadTokenView(DashboardBaseAPIView):
    permission_classes = (CanDownloadBackups,)

    def post(self, request):
        from core.throttling import check_shared_throttle, clear_shared_throttle

        data = request.data or {}
        name = data.get("file", "")
        password = data.get("password", "")
        if not password:
            raise ValidationError({"password": ["Password is required."]})

        ident = str(request.user.pk)
        check_shared_throttle(
            key_prefix="backup-download-password",
            ident=ident,
            max_requests=PASSWORD_ATTEMPTS_PER_WINDOW,
            window_seconds=PASSWORD_WINDOW_SECONDS,
            error_message="Too many password attempts. Please try again later.",
        )
        if not request.user.check_password(password):
            logger.warning("Backup download: wrong password for user=%s file=%s", request.user.username, name)
            raise ValidationError({"password": ["Incorrect password."]})
        clear_shared_throttle("backup-download-password", ident)

        _safe_backup_path(name)  # validates the name and that the file exists
        token = signing.dumps({"f": name, "u": request.user.pk}, salt=TOKEN_SALT)
        logger.warning("Backup download authorised: user=%s file=%s", request.user.username, name)
        return Response({
            "success": True,
            "data": {
                "url": f"/api/v1/dashboard/backups/download/?token={token}",
                "expires_in": TOKEN_MAX_AGE_SECONDS,
            },
        })


class BackupDownloadView(DashboardBaseAPIView):
    """Token-authorised: the signed token proves an allowed user re-entered their password."""
    authentication_classes = ()
    permission_classes = ()

    def get(self, request):
        token = request.query_params.get("token", "")
        try:
            payload = signing.loads(token, salt=TOKEN_SALT, max_age=TOKEN_MAX_AGE_SECONDS)
        except signing.SignatureExpired:
            raise PermissionDenied("Download link expired. Please try again from the dashboard.")
        except signing.BadSignature:
            raise PermissionDenied("Invalid download link.")

        user = User.objects.filter(pk=payload.get("u")).first()
        if not can_download_backups(user):
            raise PermissionDenied("Permission required: Can download server backups.")

        # Single use: the first request claims the token.
        if not cache.add(f"backup-download-token:{token[-40:]}", 1, timeout=TOKEN_MAX_AGE_SECONDS * 2):
            raise PermissionDenied("This download link was already used. Please try again from the dashboard.")

        name = payload.get("f", "")
        path = _safe_backup_path(name)
        logger.warning("Backup downloaded: user=%s file=%s", user.username, name)
        content_type = "application/gzip"
        response = FileResponse(open(path, "rb"), as_attachment=True, filename=name, content_type=content_type)
        response["Cache-Control"] = "private, no-store"
        response["X-Robots-Tag"] = "noindex, nofollow, noarchive"
        return response
