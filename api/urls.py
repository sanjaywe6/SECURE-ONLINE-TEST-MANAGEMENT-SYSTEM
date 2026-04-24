from django.urls import path

from . import views


urlpatterns = [
    path("captcha", views.captcha_view, name="api_captcha"),
    path("auth/login", views.login_view, name="api_login"),
    path("students", views.students_view, name="api_students"),
    path("exams", views.exams_view, name="api_exams"),
    path("exams/<int:exam_id>/questions", views.exam_questions_view, name="api_exam_questions"),
    path("stats", views.stats_view, name="api_stats"),
    path("results", views.results_view, name="api_results"),
    path("results/student/<int:user_id>", views.student_results_view, name="api_student_results"),
    path("analytics", views.analytics_view, name="api_analytics"),
    path("users/<int:user_id>/profile", views.user_profile_view, name="api_user_profile"),
    path("users/<int:user_id>/password", views.user_password_view, name="api_user_password"),
    path("users/<int:user_id>", views.user_detail_view, name="api_user_detail"),
    path("questions/<int:question_id>", views.question_detail_view, name="api_question_detail"),
    path("exams/<int:exam_id>", views.exam_detail_view, name="api_exam_detail"),
    path("exams/<int:exam_id>/upload_questions", views.upload_questions_view, name="api_upload_questions"),
]
