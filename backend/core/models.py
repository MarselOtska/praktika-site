import uuid
from django.db import models
from django.contrib.auth.models import User


class Workspace(models.Model):
    name = models.CharField(max_length=100)
    owner = models.ForeignKey(User, on_delete=models.PROTECT)
    members = models.ManyToManyField(User, related_name="teams", blank=True)
    customer = models.CharField(max_length=128, blank=True)
    subscription = models.CharField(max_length=128, blank=True)
    plan = models.CharField(max_length=32, default="pilot")

    def __str__(self):
        return self.name


class Meeting(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    team = models.ForeignKey(Workspace, on_delete=models.CASCADE)
    title = models.CharField(max_length=150)
    language = models.CharField(max_length=4)
    state = models.CharField(max_length=20, default="queued")
    audio = models.BinaryField(null=True)
    result = models.BinaryField(null=True)
    created = models.DateTimeField(auto_now_add=True)
    expires = models.DateTimeField()
    started = models.DateTimeField(null=True)
