from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ("teachers", "0003_remove_teacherprofile_unique_teacher_employee_per_college_and_more"),
    ]

    operations = [
        migrations.SeparateDatabaseAndState(
            database_operations=[
                migrations.RunSQL(
                    sql="DROP INDEX IF EXISTS teachers_te_college_idx",
                    reverse_sql=migrations.RunSQL.noop,
                ),
            ],
            state_operations=[
                migrations.RemoveIndex(
                    model_name="teacherprofile",
                    name="teachers_te_college_idx",
                ),
            ],
        ),
    ]
