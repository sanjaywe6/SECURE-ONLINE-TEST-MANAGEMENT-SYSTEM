from django.contrib import admin

from .models import College, StudentBatch, CollegeAdmin


@admin.register(College)
class CollegeAdminAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "code", "created_at")
    search_fields = ("name", "code")


@admin.register(StudentBatch)
class StudentBatchAdmin(admin.ModelAdmin):
    list_display = ("id", "title", "college", "created_at")
    search_fields = ("title", "college__name", "college__code")
    list_select_related = ("college",)


@admin.register(CollegeAdmin)
class CollegeAdminProfileAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "college", "created_at")
    search_fields = ("user__email", "college__name", "college__code")
    list_select_related = ("user", "college")
