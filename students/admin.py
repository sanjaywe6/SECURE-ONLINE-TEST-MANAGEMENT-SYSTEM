from django.contrib import admin

from .models import StudentProfile


@admin.register(StudentProfile)
class StudentProfileAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "student_id", "course", "date_of_birth", "created_at")
    search_fields = ("user__email", "user__first_name", "user__last_name", "student_id", "course")
    list_select_related = ("user", "batch")
