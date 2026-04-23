from django.contrib import admin

from .models import Exam, Question


@admin.register(Exam)
class ExamAdmin(admin.ModelAdmin):
    list_display = ("id", "title", "test_code", "college", "created_by", "published", "result_published", "created_at")
    search_fields = ("title", "test_code", "college__name", "college__code")
    list_filter = ("published", "result_published")
    list_select_related = ("college", "created_by")


@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display = ("id", "exam", "order", "correct_answer", "marks", "created_at")
    search_fields = ("exam__title", "question_text")
    list_select_related = ("exam",)
