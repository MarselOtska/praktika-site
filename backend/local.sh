#!/bin/sh
set -eu
cd "$(dirname "$0")"
umask 077
test -z "${PUBLIC_ORIGIN:-}" || exit 1
export PATH="$PWD/.venv/bin:$PATH"
for bin in ffmpeg whisper-cli llama-completion; do command -v "$bin" >/dev/null; done
sh models.sh
python manage.py migrate --noinput
python manage.py collectstatic --noinput >/dev/null
python manage.py shell -c '
from core.models import User, Workspace
from django.conf import settings
import secrets
if not User.objects.exists():
    password=secrets.token_urlsafe(24)
    with (settings.PRIVATE/"local-login.txt").open("x") as f:
        f.write("Username: owner\nPassword: "+password+"\n")
    u=User.objects.create_superuser("owner",password=password)
    Workspace.objects.create(owner=u,name="Voxilo Studio")
'
python manage.py worker &
worker=$!
trap 'kill "$worker" 2>/dev/null || true' EXIT
gunicorn --bind 127.0.0.1:8080 --workers 1 --threads 3 config.wsgi:application
