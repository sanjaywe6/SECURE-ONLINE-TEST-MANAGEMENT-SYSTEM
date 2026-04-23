from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    """
    Migration-safe model move:
    - The underlying table already exists as `colleges_student`.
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
                    name="StudentProfile",
                    fields=[
                        ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                        ("student_id", models.CharField(blank=True, db_index=True, max_length=50, null=True, unique=True)),
                        ("course", models.CharField(blank=True, max_length=255, null=True)),
                        ("date_of_birth", models.DateField(blank=True, help_text="Used for exam entry verification", null=True)),
                        ("created_at", models.DateTimeField(auto_now_add=True)),
                        (
                            "batch",
                            models.ForeignKey(
                                blank=True,
                                null=True,
                                on_delete=django.db.models.deletion.SET_NULL,
                                related_name="students",
                                to="colleges.studentbatch",
                            ),
                        ),
                        (
                            "college",
                            models.ForeignKey(
                                on_delete=django.db.models.deletion.CASCADE,
                                related_name="student_profiles_legacy",
                                to="colleges.college",
                            ),
                        ),
                        (
                            "user",
                            models.OneToOneField(
                                limit_choices_to={"role": "STUDENT"},
                                on_delete=django.db.models.deletion.CASCADE,
                                related_name="studentprofile",
                                to=settings.AUTH_USER_MODEL,
                            ),
                        ),
                    ],
                    options={
                        "db_table": "colleges_student",
                        "indexes": [models.Index(fields=["college"], name="students_st_college_idx")],
                    },
                ),
                migrations.AddConstraint(
                    model_name="studentprofile",
                    constraint=models.UniqueConstraint(
                        condition=models.Q(("student_id__isnull", False), models.Q(("student_id", ""), _negated=True)),
                        fields=("college", "student_id"),
                        name="unique_student_roll_per_college",
                    ),
                ),
            ],
            database_operations=[],
        )
    ]

