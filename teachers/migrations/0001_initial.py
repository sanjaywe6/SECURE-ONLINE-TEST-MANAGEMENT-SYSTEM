from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    """
    Migration-safe model move:
    - The underlying table already exists as `colleges_teacher`.
    - We add the model to Django state only (no DB operations).
    """

    initial = True

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
        ("colleges", "0005_studentbatch_student_batch_and_more"),
    ]

    operations = [
        migrations.SeparateDatabaseAndState(
            state_operations=[
                migrations.CreateModel(
                    name="TeacherProfile",
                    fields=[
                        ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                        ("employee_id", models.CharField(blank=True, db_index=True, max_length=50, null=True)),
                        ("created_at", models.DateTimeField(auto_now_add=True)),
                        (
                            "college",
                            models.ForeignKey(
                                on_delete=django.db.models.deletion.CASCADE,
                                related_name="teacher_profiles_legacy",
                                to="colleges.college",
                            ),
                        ),
                        (
                            "user",
                            models.OneToOneField(
                                limit_choices_to={"role": "TEACHER"},
                                on_delete=django.db.models.deletion.CASCADE,
                                related_name="teacherprofile",
                                to=settings.AUTH_USER_MODEL,
                            ),
                        ),
                    ],
                    options={
                        "db_table": "colleges_teacher",
                        "indexes": [models.Index(fields=["college"], name="teachers_te_college_idx")],
                    },
                ),
                migrations.AddConstraint(
                    model_name="teacherprofile",
                    constraint=models.UniqueConstraint(
                        condition=models.Q(("employee_id__isnull", False), models.Q(("employee_id", ""), _negated=True)),
                        fields=("college", "employee_id"),
                        name="unique_teacher_employee_per_college",
                    ),
                ),
            ],
            database_operations=[],
        )
    ]

