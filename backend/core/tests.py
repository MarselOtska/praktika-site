from datetime import timedelta
from unittest.mock import patch, Mock
import os, json, time, hmac, hashlib
from django.conf import settings
from django.contrib.auth.models import User
from django.test import TestCase
from django.core.files.uploadedfile import SimpleUploadedFile
from django.utils.timezone import now
from .models import Meeting, Workspace
from .management.commands.worker import tick


class Flow(TestCase):
    def setUp(self):
        self.user = User.objects.create_user("owner")
        self.team = Workspace.objects.create(name="Studio", owner=self.user)
        self.client.force_login(self.user)
        self.url = f"/team/{self.team.pk}/"

    def upload(self):
        return self.client.post(
            self.url,
            dict(
                title="Client",
                language="el",
                audio=SimpleUploadedFile("a.mp3", b"private sample"),
                permission="yes",
            ),
        )

    def test_access(self):
        self.client.logout()
        self.assertEqual(self.client.get(self.url).status_code, 302)
        self.assertEqual(self.client.get("/login/").status_code, 200)

    def test_isolation(self):
        response = self.upload()
        self.assertEqual(response.status_code, 302)
        self.client.force_login(User.objects.create_user("outsider"))
        self.assertEqual(self.client.get(self.url).status_code, 404)
        self.assertEqual(
            self.client.post(response.url, {"delete": "yes"}).status_code, 404
        )
        self.assertEqual(Meeting.objects.count(), 1)

    def test_expire(self):
        self.upload()
        Meeting.objects.update(expires=now() - timedelta(days=1))
        tick()
        self.assertFalse(Meeting.objects.exists())

    def test_permission(self):
        self.assertEqual(
            self.client.post(
                self.url,
                dict(title="a", language="el", audio=SimpleUploadedFile("a", b"abc")),
            ).status_code,
            400,
        )

    @patch("core.management.commands.worker.process")
    def test_worker(self, process):
        process.return_value = settings.CIPHER.encrypt(
            json.dumps(["quote", "excerpt"]).encode()
        )
        res = self.upload()
        self.assertNotIn(b"private sample", Meeting.objects.get().audio)
        tick()
        self.assertIsNone(Meeting.objects.get().audio)
        self.assertContains(self.client.get(res.url), "excerpt")
        self.client.post(res.url, {"delete": "on"})
        self.assertFalse(Meeting.objects.exists())

    @patch("core.management.commands.worker.process", side_effect=ValueError)
    def test_failure(self, process):
        self.upload()
        tick()
        self.assertIsNone(Meeting.objects.get().audio)
        self.assertEqual(Meeting.objects.get().state, "failed")

    @patch.dict(
        os.environ,
        {
            "GOOGLE_CLIENT_ID": "abc",
            "GOOGLE_CLIENT_SECRET": "secret",
            "MICROSOFT_CLIENT_ID": "id",
            "MICROSOFT_CLIENT_SECRET": "secret",
        },
    )
    @patch("core.views.requests.get")
    @patch("core.views.requests.post")
    def test_calendar(self, token, events):
        token.return_value.json.return_value = {"access_token": "temporary"}
        for provider, key, title in [
            ("google", "items", "summary"),
            ("microsoft", "value", "subject"),
        ]:
            events.return_value.json.return_value = {
                key: [{title: "Imported title", "start": {"dateTime": "2026-12-20"}}]
            }
            path = f"/connect/{self.team.pk}/{provider}/"
            self.assertEqual(self.client.post(path).status_code, 302)
            state = self.client.session["oauth"][0]
            self.assertContains(
                self.client.get("/callback/", dict(state=state, code="example")),
                "Imported title",
            )
            self.assertEqual(
                self.client.get(
                    "/callback/", dict(state=state, code="example")
                ).status_code,
                400,
            )

    @patch.dict(
        os.environ,
        {
            "STRIPE_SECRET": "sk_test_example",
            "STRIPE_PRICE": "price_test",
            "STRIPE_WEBHOOK": "whsec_test",
        },
    )
    @patch("core.views.stripe_api")
    def test_stripe(self, api):
        api.return_value = {
            "id": "sub_test",
            "customer": "cus_test",
            "status": "active",
            "metadata": {"workspace": str(self.team.pk)},
            "items": {"data": [{"price": {"id": "price_test"}}]},
        }
        body = json.dumps(
            {
                "object": "event",
                "type": "customer.subscription.updated",
                "data": {"object": {"id": "sub_test", "object": "subscription"}},
            }
        )
        stamp = str(int(time.time()))
        sig = hmac.new(
            b"whsec_test", (stamp + "." + body).encode(), hashlib.sha256
        ).hexdigest()
        for signature, expected in [("", 400), (f"t={stamp},v1={sig}", 200)]:
            self.assertEqual(
                self.client.post(
                    "/stripe/webhook/",
                    body,
                    content_type="application/json",
                    HTTP_STRIPE_SIGNATURE=signature,
                ).status_code,
                expected,
            )
        self.team.refresh_from_db()
        self.assertEqual(self.team.plan, "active")
