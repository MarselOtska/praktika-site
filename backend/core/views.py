import os, json, secrets
from datetime import timedelta
from urllib.parse import urlencode
import requests, stripe
from django.conf import settings as cfg
from django.contrib.auth.decorators import login_required
from django.db.models import Q
from django.shortcuts import render, redirect, get_object_or_404
from django.http import HttpResponse, HttpResponseBadRequest
from django.utils.timezone import now
from django.views.decorators.http import require_POST
from django.views.decorators.csrf import csrf_exempt
from .models import Meeting, Workspace


def teams(user):
    return Workspace.objects.filter(Q(owner=user) | Q(members=user)).distinct()


@login_required
def home(r):
    return render(r, "home.html", {"teams": teams(r.user)})


providers = {
    "google": (
        "https://accounts.google.com/o/oauth2/v2/auth",
        "https://oauth2.googleapis.com/token",
        "https://www.googleapis.com/auth/calendar.events.readonly",
        "https://www.googleapis.com/calendar/v3/calendars/primary/events",
    ),
    "microsoft": (
        "https://login.microsoftonline.com/common/oauth2/v2.0/authorize",
        "https://login.microsoftonline.com/common/oauth2/v2.0/token",
        "https://graph.microsoft.com/Calendars.ReadBasic",
        "https://graph.microsoft.com/v1.0/me/calendarView",
    ),
}


def configured(provider):
    return provider in providers and all(
        os.getenv(provider.upper() + key) for key in ["_CLIENT_ID", "_CLIENT_SECRET"]
    )


def billing():
    return all(
        os.getenv(k) for k in ["STRIPE_SECRET", "STRIPE_PRICE", "STRIPE_WEBHOOK"]
    )


def dashboard(r, t, events=None):
    return render(
        r,
        "team.html",
        dict(
            team=t,
            meetings=t.meeting_set.filter(expires__gt=now()).defer("audio", "result"),
            events=events,
            providers=[p for p in providers if configured(p)],
            billing=billing() and t.owner_id == r.user.id,
        ),
    )


@login_required
def team(r, pk):
    t = get_object_or_404(teams(r.user), pk=pk)
    if r.method == "POST":
        title = r.POST.get("title", "").strip()
        audio = r.FILES.get("audio")
        language = r.POST.get("language")
        if (
            not title
            or len(title) > 150
            or language not in ("el", "en", "auto")
            or not r.POST.get("permission")
            or not audio
            or not 0 < audio.size <= 50 * 1024**2
        ):
            return HttpResponseBadRequest(
                "Check title, language, permission and file size (50 MiB maximum)."
            )
        if t.meeting_set.filter(state__in=["queued", "running"]).count() >= 3:
            return HttpResponse("Please wait for queued meetings.", status=429)
        m = Meeting.objects.create(
            team=t,
            title=title,
            language=language,
            audio=cfg.CIPHER.encrypt(audio.read()),
            expires=now() + timedelta(days=7),
        )
        return redirect("meeting", pk=m.pk)
    return dashboard(r, t)


@login_required
def meeting(r, pk):
    m = get_object_or_404(
        Meeting.objects.defer("audio"), pk=pk, team__in=teams(r.user), expires__gt=now()
    )
    if r.method == "POST" and r.POST.get("delete"):
        m.delete()
        return redirect("team", pk=m.team_id)
    transcript, summary = (
        json.loads(cfg.CIPHER.decrypt(m.result)) if m.result else ("", "")
    )
    return render(r, "meeting.html", dict(m=m, transcript=transcript, summary=summary))


@login_required
@require_POST
def connect(r, pk, provider):
    t = get_object_or_404(teams(r.user), pk=pk)
    if not configured(provider):
        return HttpResponseBadRequest()
    state = secrets.token_urlsafe(32)
    r.session["oauth"] = [state, provider, t.pk, now().timestamp()]
    auth, _, scope, _ = providers[provider]
    return redirect(
        auth
        + "?"
        + urlencode(
            dict(
                client_id=os.environ[provider.upper() + "_CLIENT_ID"],
                scope=scope,
                response_type="code",
                redirect_uri=cfg.ORIGIN + "/callback/",
                state=state,
            )
        )
    )


@login_required
def callback(r):
    saved = r.session.pop("oauth", None)
    if (
        not saved
        or not secrets.compare_digest(
            saved[0].encode(), r.GET.get("state", "").encode()
        )
        or now().timestamp() - saved[3] > 600
        or not r.GET.get("code")
    ):
        return HttpResponseBadRequest("Calendar request expired or cancelled.")
    _, p, pk, _ = saved
    t = get_object_or_404(teams(r.user), pk=pk)
    _, token, _, events = providers[p]
    try:
        res = requests.post(
            token,
            data=dict(
                client_id=os.environ[p.upper() + "_CLIENT_ID"],
                client_secret=os.environ[p.upper() + "_CLIENT_SECRET"],
                code=r.GET["code"],
                grant_type="authorization_code",
                redirect_uri=cfg.ORIGIN + "/callback/",
            ),
            timeout=12,
        )
        res.raise_for_status()
        start = (now() - timedelta(days=7)).isoformat()
        end = (now() + timedelta(days=7)).isoformat()
        params = (
            dict(
                timeMin=start,
                timeMax=end,
                singleEvents="true",
                orderBy="startTime",
                fields="items(summary,start)",
                maxResults=50,
            )
            if p == "google"
            else {
                "startDateTime": start,
                "endDateTime": end,
                "$select": "subject,start",
                "$top": 50,
            }
        )
        result = requests.get(
            events,
            params=params,
            headers={"Authorization": "Bearer " + res.json()["access_token"]},
            timeout=12,
        )
        result.raise_for_status()
        rows = result.json().get("items" if p == "google" else "value", [])
        choices = [
            (
                x.get("summary") or x.get("subject") or "Meeting",
                x["start"].get("dateTime") or x["start"].get("date"),
            )
            for x in rows
        ]
    except (requests.RequestException, KeyError, ValueError, TypeError):
        return HttpResponse("Calendar unavailable. Please reconnect.", status=502)
    return dashboard(r, t, choices)


def stripe_api(path, **data):
    res = requests.request(
        "POST" if data else "GET",
        "https://api.stripe.com/v1/" + path,
        auth=(os.environ["STRIPE_SECRET"], ""),
        data=data,
        timeout=12,
    )
    res.raise_for_status()
    return res.json()


@login_required
@require_POST
def checkout(r, pk):
    t = get_object_or_404(Workspace, pk=pk, owner=r.user)
    if not billing():
        return HttpResponseBadRequest()
    url = cfg.ORIGIN + "/team/" + str(pk) + "/"
    try:
        if t.customer:
            session = stripe_api(
                "billing_portal/sessions", customer=t.customer, return_url=url
            )
        else:
            session = stripe_api(
                "checkout/sessions",
                mode="subscription",
                success_url=url,
                cancel_url=url,
                **{
                    "line_items[0][price]": os.environ["STRIPE_PRICE"],
                    "line_items[0][quantity]": 1,
                    "subscription_data[metadata][workspace]": str(pk),
                },
            )
        return redirect(session["url"])
    except requests.RequestException:
        return HttpResponse("Billing unavailable", status=502)


@csrf_exempt
@require_POST
def webhook(r):
    if not billing():
        return HttpResponseBadRequest()
    try:
        event = stripe.Webhook.construct_event(
            r.body, r.headers.get("Stripe-Signature", ""), os.environ["STRIPE_WEBHOOK"]
        )
    except (ValueError, stripe.SignatureVerificationError):
        return HttpResponseBadRequest()
    if event.type in (
        "customer.subscription.created",
        "customer.subscription.updated",
        "customer.subscription.deleted",
    ):
        sub = stripe_api("subscriptions/" + event.data.object.id)
        pk = sub["metadata"].get("workspace")
        if pk and any(
            item["price"]["id"] == os.environ["STRIPE_PRICE"]
            for item in sub["items"]["data"]
        ):
            Workspace.objects.filter(
                Q(subscription="") | Q(subscription=sub["id"]), pk=pk
            ).update(
                customer=sub["customer"], subscription=sub["id"], plan=sub["status"]
            )
    return HttpResponse("ok")
