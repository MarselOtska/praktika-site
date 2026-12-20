from django.contrib import admin
from django.contrib.auth.views import LoginView, LogoutView
from django.urls import path
from core import views as v

urlpatterns = [
    path("admin/", admin.site.urls),
    path("login/", LoginView.as_view()),
    path("logout/", LogoutView.as_view()),
    path("", v.home, name="home"),
    path("team/<int:pk>/", v.team, name="team"),
    path("meeting/<uuid:pk>/", v.meeting, name="meeting"),
    path("connect/<int:pk>/<str:provider>/", v.connect, name="connect"),
    path("callback/", v.callback),
    path("checkout/<int:pk>/", v.checkout, name="checkout"),
    path("stripe/webhook/", v.webhook),
]
