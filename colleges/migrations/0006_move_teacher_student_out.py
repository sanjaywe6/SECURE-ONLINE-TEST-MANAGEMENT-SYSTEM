from django.db import migrations


class Migration(migrations.Migration):
    """
    Migration-safe model move out of `colleges` app:
    - Remove Teacher and Student models from Django state only.
    - Keep the underlying DB tables intact (they are now mapped by
      `teachers.TeacherProfile` and `students.StudentProfile`).
    """

    dependencies = [
        ("colleges", "0005_studentbatch_student_batch_and_more"),
        ("teachers", "0001_initial"),
        ("students", "0001_initial"),
    ]

    # No-op: we must keep `colleges.Teacher`/`colleges.Student` in migration state
    # until downstream app migrations (e.g. `exams`) finish altering FKs.
    operations = []

