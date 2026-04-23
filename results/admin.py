from django.contrib import admin

from .models import StudentAttempt, StudentAnswer


@admin.register(StudentAttempt)
class StudentAttemptAdmin(admin.ModelAdmin):
    list_display = ("id", "student", "exam", "started_at", "submitted_at", "total_score", "max_score")
    list_filter = ("submitted_at",)
    search_fields = ("student__user__email", "exam__title", "exam__test_code")
    list_select_related = ("student", "exam")


@admin.register(StudentAnswer)
class StudentAnswerAdmin(admin.ModelAdmin):
    list_display = ("id", "attempt", "question", "selected_option", "marked_for_review", "created_at")
    list_filter = ("marked_for_review",)
    search_fields = ("attempt__exam__title", "question__question_text")
    list_select_related = ("attempt", "question")
