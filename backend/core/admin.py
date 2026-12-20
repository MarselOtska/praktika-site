from django.contrib import admin
from .models import Workspace


@admin.register(Workspace)
class WorkspaceAdmin(admin.ModelAdmin):
    readonly_fields = ("customer", "subscription", "plan")
    filter_horizontal = ("members",)
