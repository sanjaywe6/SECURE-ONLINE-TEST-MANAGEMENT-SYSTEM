"""
College, Teacher, Student, CollegeAdmin.
Teachers and Students are created by College Admin.
"""
from django.db import models
from django.conf import settings


class College(models.Model):
    name = models.CharField(max_length=255)
    code = models.CharField(max_length=50, unique=True, db_index=True)
    address = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    teachers = models.ManyToManyField("teachers.TeacherProfile", blank=True, related_name="colleges")
    students = models.ManyToManyField("students.StudentProfile", blank=True, related_name="colleges")

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class StudentBatch(models.Model):
    """Groups students imported in a single batch with title and description."""
    college = models.ForeignKey(
        College,
        on_delete=models.CASCADE,
        related_name="student_batches",
    )
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["college"])]

    def __str__(self):
        return f"{self.title} ({self.college.name})"


class CollegeAdmin(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="college_admin_profile",
        limit_choices_to={"role": "COLLEGE_ADMIN"},
    )
    college = models.ForeignKey(
        College,
        on_delete=models.CASCADE,
        related_name="college_admins",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        indexes = [models.Index(fields=["college"])]
        verbose_name = "College Admin"
        verbose_name_plural = "College Admins"

    def __str__(self):
        return self.user.get_full_name() or self.user.email
