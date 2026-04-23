from django.db import models
from django.conf import settings


class TeacherProfile(models.Model):
    """
    Teacher profile, mapped to the existing `colleges_teacher` table (migration-safe move).

    Note: `college` FK is kept temporarily to preserve existing data and to backfill
    `Exam.college` during the refactor. It will be removed after M2M relations are migrated.
    """

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="teacherprofile",
        limit_choices_to={"role": "TEACHER"},
    )
    employee_id = models.CharField(max_length=50, null=True, blank=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "colleges_teacher"
        # NOTE: legacy per-college uniqueness was enforced via a FK; now college membership is M2M.

    def __str__(self):
        return self.user.get_full_name() or self.user.email
