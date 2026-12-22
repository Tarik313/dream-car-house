import os
import shutil
import tempfile
import time

from django.contrib.auth.models import User
from django.core.cache import cache
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from apps.dashboard_api import backup_views

LIST_URL = "/api/v1/dashboard/backups/"
TOKEN_URL = "/api/v1/dashboard/backups/download-token/"


class DashboardBackupTests(TestCase):
    def setUp(self):
        cache.clear()
        self.dir = tempfile.mkdtemp()
        with open(os.path.join(self.dir, "db_20261222_030001.sql.gz"), "wb") as f:
            f.write(b"db-bytes")
        with open(os.path.join(self.dir, "media_20261222_030001.tar.gz"), "wb") as f:
            f.write(b"media-bytes")
        with open(os.path.join(self.dir, "db_20261221_030001.sql.gz"), "wb") as f:
            f.write(b"older")
        with open(os.path.join(self.dir, "backup.log"), "wb") as f:
            f.write(b"not a backup")
        with open(os.path.join(os.path.dirname(self.dir), "secret_outside.sql.gz"), "wb") as f:
            f.write(b"outside")
        self.override = override_settings(DCH_BACKUP_DIR=self.dir)
        self.override.enable()

        self.superuser = User.objects.create_user("boss", password="Boss-pass-123", is_staff=True, is_superuser=True)
        self.staff = User.objects.create_user("clerk", password="Clerk-pass-123", is_staff=True)
        self.client = APIClient()

    def tearDown(self):
        self.override.disable()
        shutil.rmtree(self.dir, ignore_errors=True)
        try:
            os.remove(os.path.join(os.path.dirname(self.dir), "secret_outside.sql.gz"))
        except OSError:
            pass

    def _token(self, file="db_20261222_030001.sql.gz", password="Boss-pass-123"):
        return self.client.post(TOKEN_URL, {"file": file, "password": password}, format="json")

    def test_anonymous_and_plain_staff_are_refused(self):
        self.assertIn(self.client.get(LIST_URL).status_code, (401, 403))
        self.client.force_authenticate(self.staff)
        self.assertEqual(self.client.get(LIST_URL).status_code, 403)
        self.assertEqual(self._token(password="Clerk-pass-123").status_code, 403)

    def test_list_groups_by_day_newest_first_and_ignores_other_files(self):
        self.client.force_authenticate(self.superuser)
        res = self.client.get(LIST_URL)
        self.assertEqual(res.status_code, 200)
        data = res.json()["data"]
        self.assertTrue(data["available"])
        self.assertEqual([d["date"] for d in data["days"]], ["2026-12-22", "2026-12-21"])
        self.assertEqual([f["kind"] for f in data["days"][0]["files"]], ["database", "media"])
        names = [f["name"] for d in data["days"] for f in d["files"]]
        self.assertNotIn("backup.log", names)

    def test_missing_folder_reports_unavailable(self):
        self.client.force_authenticate(self.superuser)
        with override_settings(DCH_BACKUP_DIR=os.path.join(self.dir, "nope")):
            res = self.client.get(LIST_URL)
        self.assertEqual(res.status_code, 200)
        self.assertFalse(res.json()["data"]["available"])

    def test_wrong_password_refused_and_throttled(self):
        self.client.force_authenticate(self.superuser)
        for _ in range(backup_views.PASSWORD_ATTEMPTS_PER_WINDOW):
            self.assertEqual(self._token(password="wrong").status_code, 400)
        self.assertEqual(self._token().status_code, 429)

    def test_bad_names_and_path_tricks_refused(self):
        self.client.force_authenticate(self.superuser)
        for name in ["../secret_outside.sql.gz", "backup.log", "db_20261222_030001.sql.gz/..", "db_x.sql.gz", "db_20991231_000000.sql.gz"]:
            self.assertEqual(self._token(file=name).status_code, 404, name)

    def test_download_works_once(self):
        self.client.force_authenticate(self.superuser)
        res = self._token()
        self.assertEqual(res.status_code, 200)
        url = res.json()["data"]["url"]
        anon = APIClient()
        first = anon.get(url)
        self.assertEqual(first.status_code, 200)
        self.assertEqual(b"".join(first.streaming_content), b"db-bytes")
        self.assertIn("attachment", first["Content-Disposition"])
        self.assertEqual(anon.get(url).status_code, 403)

    def test_tampered_and_expired_links_refused(self):
        self.client.force_authenticate(self.superuser)
        url = self._token().json()["data"]["url"]
        anon = APIClient()
        self.assertEqual(anon.get(url[:-3] + "abc").status_code, 403)
        real_time = time.time
        try:
            time.time = lambda: real_time() + backup_views.TOKEN_MAX_AGE_SECONDS + 5
            self.assertEqual(anon.get(url).status_code, 403)
        finally:
            time.time = real_time

    def test_link_dies_if_user_loses_superuser(self):
        self.client.force_authenticate(self.superuser)
        url = self._token().json()["data"]["url"]
        self.superuser.is_superuser = False
        self.superuser.save()
        self.assertEqual(APIClient().get(url).status_code, 403)


class BackupRolePermissionTests(DashboardBackupTests):
    """A role (Django group) can be given "Can download server backups"; only superusers can hand it out."""

    def setUp(self):
        super().setUp()
        from django.contrib.auth.models import Group, Permission

        self.perm = Permission.objects.get(codename="download_server_backups", content_type__app_label="home")
        self.role = Group.objects.create(name="Backup Keepers")
        self.role.permissions.add(self.perm)
        # A staff manager who may edit roles and users, but is not a superuser.
        self.manager = User.objects.create_user("manager", password="Manager-pass-123", is_staff=True)
        self.manager.user_permissions.add(*Permission.objects.filter(
            content_type__app_label="auth", codename__in=["view_group", "change_group", "add_group", "view_user", "change_user"]))

    def test_role_member_can_list_and_download(self):
        self.staff.groups.add(self.role)
        self.client.force_authenticate(self.staff)
        self.assertEqual(self.client.get(LIST_URL).status_code, 200)
        self.assertEqual(self._token(password="Wrong-pass-999").status_code, 400)
        res = self._token(password="Clerk-pass-123")
        self.assertEqual(res.status_code, 200)
        dl = APIClient().get(res.json()["data"]["url"])
        self.assertEqual(dl.status_code, 200)
        self.assertEqual(b"".join(dl.streaming_content), b"db-bytes")

    def test_link_dies_if_role_is_taken_away(self):
        self.staff.groups.add(self.role)
        self.client.force_authenticate(self.staff)
        url = self._token(password="Clerk-pass-123").json()["data"]["url"]
        self.staff.groups.remove(self.role)
        self.assertEqual(APIClient().get(url).status_code, 403)

    def test_inactive_or_non_staff_member_refused(self):
        self.staff.groups.add(self.role)
        self.staff.is_staff = False
        self.staff.save()
        self.client.force_authenticate(self.staff)
        self.assertEqual(self.client.get(LIST_URL).status_code, 403)

    def test_only_superuser_can_add_permission_to_a_role(self):
        from django.contrib.auth.models import Group
        other = Group.objects.create(name="Sales")
        self.client.force_authenticate(self.manager)
        res = self.client.patch(f"/api/v1/dashboard/groups/{other.pk}/", {"permission_ids": [self.perm.pk]}, format="json")
        self.assertEqual(res.status_code, 400)
        self.assertFalse(other.permissions.filter(pk=self.perm.pk).exists())
        res = self.client.post("/api/v1/dashboard/groups/", {"name": "Sneaky", "permission_ids": [self.perm.pk]}, format="json")
        self.assertEqual(res.status_code, 400)
        # Renaming a role that already has it is fine (nothing new is given out).
        res = self.client.patch(f"/api/v1/dashboard/groups/{self.role.pk}/", {"name": "Backup Team", "permission_ids": [self.perm.pk]}, format="json")
        self.assertEqual(res.status_code, 200, res.content)
        # A superuser can.
        self.client.force_authenticate(self.superuser)
        res = self.client.patch(f"/api/v1/dashboard/groups/{other.pk}/", {"permission_ids": [self.perm.pk]}, format="json")
        self.assertEqual(res.status_code, 200, res.content)
        self.assertTrue(other.permissions.filter(pk=self.perm.pk).exists())

    def test_only_superuser_can_give_it_to_a_user(self):
        self.client.force_authenticate(self.manager)
        for who in (self.staff, self.manager):
            res = self.client.patch(f"/api/v1/dashboard/users/{who.pk}/", {"group_ids": [self.role.pk]}, format="json")
            self.assertEqual(res.status_code, 400, res.content)
            res = self.client.patch(f"/api/v1/dashboard/users/{who.pk}/", {"permission_ids": [self.perm.pk]}, format="json")
            self.assertEqual(res.status_code, 400, res.content)
        self.assertFalse(User.objects.get(pk=self.manager.pk).has_perm("home.download_server_backups"))
        self.client.force_authenticate(self.superuser)
        res = self.client.patch(f"/api/v1/dashboard/users/{self.staff.pk}/", {"group_ids": [self.role.pk]}, format="json")
        self.assertEqual(res.status_code, 200, res.content)
        self.assertTrue(User.objects.get(pk=self.staff.pk).has_perm("home.download_server_backups"))


class SuperuserAccountProtectionTests(DashboardBackupTests):
    """A staff user with every user permission still cannot change or delete a superuser."""

    def setUp(self):
        super().setUp()
        from django.contrib.auth.models import Permission
        self.second_admin = User.objects.create_user("owner2", password="Owner2-pass-123", is_staff=True, is_superuser=True)
        self.manager = User.objects.create_user("allperms", password="Allperms-pass-123", is_staff=True)
        self.manager.user_permissions.add(*Permission.objects.filter(content_type__app_label="auth"))

    def test_non_superuser_cannot_change_superuser_password_or_flags(self):
        self.client.force_authenticate(self.manager)
        res = self.client.patch(f"/api/v1/dashboard/users/{self.superuser.pk}/", {"password": "Taken-over-pass-999"}, format="json")
        self.assertEqual(res.status_code, 403)
        self.assertTrue(User.objects.get(pk=self.superuser.pk).check_password("Boss-pass-123"))
        res = self.client.patch(f"/api/v1/dashboard/users/{self.superuser.pk}/", {"is_active": False}, format="json")
        self.assertEqual(res.status_code, 403)
        self.assertTrue(User.objects.get(pk=self.superuser.pk).is_active)

    def test_non_superuser_cannot_delete_superuser(self):
        self.client.force_authenticate(self.manager)
        res = self.client.delete(f"/api/v1/dashboard/users/{self.superuser.pk}/")
        self.assertEqual(res.status_code, 403)
        self.assertTrue(User.objects.filter(pk=self.superuser.pk).exists())

    def test_non_superuser_can_still_manage_normal_staff(self):
        self.client.force_authenticate(self.manager)
        res = self.client.patch(f"/api/v1/dashboard/users/{self.staff.pk}/", {"password": "New-clerk-pass-321"}, format="json")
        self.assertEqual(res.status_code, 200, res.content)
        self.assertTrue(User.objects.get(pk=self.staff.pk).check_password("New-clerk-pass-321"))

    def test_superuser_can_still_change_and_delete_another_superuser(self):
        self.client.force_authenticate(self.superuser)
        res = self.client.patch(f"/api/v1/dashboard/users/{self.second_admin.pk}/", {"first_name": "Owner"}, format="json")
        self.assertEqual(res.status_code, 200, res.content)
        res = self.client.delete(f"/api/v1/dashboard/users/{self.second_admin.pk}/")
        self.assertEqual(res.status_code, 200, res.content)
