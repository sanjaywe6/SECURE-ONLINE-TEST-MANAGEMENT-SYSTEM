from django.contrib.auth import views as auth_views
from django.urls import path

from . import views

app_name = "accounts"

urlpatterns = [
    path("login/", views.login_choice, name="login"),
    path("login/student/", views.login_student, name="login_student"),
    path("login/teacher/", views.login_teacher, name="login_teacher"),
    path("login/college/", views.login_college, name="login_college"),
    path("register/", views.register, name="register"),
    path("logout/", auth_views.LogoutView.as_view(), name="logout"),
    path("dashboard/", views.dashboard, name="dashboard"),
    path("dashboard/student/", views.dashboard_student, name="dashboard_student"),
    path("dashboard/teacher/", views.dashboard_teacher, name="dashboard_teacher"),
    path("dashboard/college-admin/", views.dashboard_college_admin, name="dashboard_college_admin"),
]
