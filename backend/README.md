# Voxilo private pilot

This is a separate Django service. GitHub Pages serves only the public demo. Run from this directory on a trusted machine with Python 3.12, uv, FFmpeg, whisper.cpp and llama.cpp installed. The binaries must include whisper-cli and llama-completion.

    uv venv --python 3.12
    uv pip install -r requirements.txt
    ./local.sh

The launcher verifies both downloads (about 1.3 GB) and starts a loopback web process and one queue worker. Open http://127.0.0.1:8080/ and use private/local-login.txt on the first run. Change the password in /admin/password_change/ and remove that file. Never publish private/. Local admin manages users and workspace membership. Use separate nonstaff accounts for customers. Owners and members share results and deletion permissions. Only owners access billing. Run .venv/bin/python manage.py test for regression tests.

## Limitations and operations

Use fictional or explicitly authorized test audio only. Whisper base and Qwen2.5 1.5B Instruct Q4_K_M run locally. The model selects numbered transcript lines. No model-generated text becomes a fact in the summary. Short recordings may return the entire transcript. If no valid selection is returned for multiple lines, review the transcript. Recognition can be wrong, especially on Greek names and noisy speech. Review against your original before sending. No automated emails, speaker recognition or automatic translation.

SQLite is for one host. Recording and result columns use Fernet. Titles, identities, sessions and billing identifiers are not field-encrypted. Uploaded and decoded files exist temporarily in plaintext. Use an encrypted volume and restricted temporary storage. Database deletion is logical, not physical erasure. The worker clears audio after processing or failure, and deletes meetings seven days after upload. Run the worker continuously and monitor failures, stale jobs, disk usage and expiry. Deletion does not immediately cancel an active decoder. Crash residue and backups require separate cleanup. Test restore, key rotation and deletion before accepting clients.

## Integrations

Set PUBLIC_ORIGIN to an HTTPS origin without a trailing slash, DJANGO_SECRET to a random secret and DATA_KEY to a Fernet key. Keep secrets in a managed store and separate environments. Do not change DATA_KEY on existing data without re-encryption. Use a new database for hosted environments. Provide TLS to Django, configure trusted proxies correctly, limit uploads at ingress, rate-limit authentication and require MFA for administrators. Isolate processing with resource limits, no network and a dedicated OS identity. No public deployment has been provisioned. Do not expose local.sh publicly.

Register PUBLIC_ORIGIN/callback/ with each provider. Supply GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET or MICROSOFT_CLIENT_ID and MICROSOFT_CLIENT_SECRET. Google uses calendar.events.readonly and Microsoft uses Calendars.ReadBasic. Users explicitly import titles and dates from the primary calendar within seven days either side of today, up to 50. Access tokens are discarded after the request. This is one-time import, not background sync. Redact OAuth callback query strings from logs.

Start with Stripe test mode. Configure STRIPE_SECRET, STRIPE_PRICE (recurring EUR price) and STRIPE_WEBHOOK. Enable the billing portal. Send customer.subscription.created, updated and deleted events to PUBLIC_ORIGIN/stripe/webhook/ using the full event names. Verify actual checkout, cancellation, renewal, tax, invoice handling and retries in the sandbox. The subscription status is informational. Access is invitation-controlled, without automatic suspension, quota enforcement or payment reconciliation. Do not enable live charges before implementing duplicate checkout protection and testing cancellation and resubscription.

Run migrate, collectstatic, manage.py check --deploy and the test suite before release. Start gunicorn config.wsgi:application and python manage.py worker separately under supervision. Keep the public preview independent until legal and technical release checks pass.
