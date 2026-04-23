from django.db import models
from django.conf import settings


class StudentProfile(models.Model):
    """
    Student profile, mapped to the existing `colleges_student` table (migration-safe move).

    Note: `college` FK is kept temporarily to preserve existing data and to backfill
    College M2M membership during the refactor. It will be removed after M2M migration.
    """

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="studentprofile",
        limit_choices_to={"role": "STUDENT"},
    )
    batch = models.ForeignKey(
        "colleges.StudentBatch",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="students",
    )
    student_id = models.CharField(max_length=50, null=True, blank=True, db_index=True, unique=True)
    course = models.CharField(max_length=255, null=True, blank=True)
    date_of_birth = models.DateField(null=True, blank=True, help_text="Used for exam entry verification")
    phone = models.CharField(max_length=30, blank=True)
    address = models.TextField(blank=True)
    photo_url = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "colleges_student"
        # `student_id` is globally unique in this project.

    def __str__(self):
        return self.user.get_full_name() or self.user.email
