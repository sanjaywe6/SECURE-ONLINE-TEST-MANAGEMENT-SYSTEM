from django.contrib import admin

from .models import TeacherProfile


@admin.register(TeacherProfile)
class TeacherProfileAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "employee_id", "created_at")
    search_fields = ("user__email", "user__first_name", "user__last_name", "employee_id")
    list_select_related = ("user",)
