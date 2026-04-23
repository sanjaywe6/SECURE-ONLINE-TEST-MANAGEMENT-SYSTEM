from django.db import migrations


class Migration(migrations.Migration):
    """
    State-only cleanup after cross-app FK alterations:
    - Remove legacy `colleges.Teacher` and `colleges.Student` models from migration state.
    - Keep the underlying DB tables intact (they are mapped by `teachers.TeacherProfile`
      and `students.StudentProfile`).
    """

    dependencies = [
        ("colleges", "0007_college_students_college_teachers"),
        ("exams", "0003_exam_college_alter_exam_created_by"),
        ("results", "0003_alter_studentattempt_student"),
    ]

    operations = [
        migrations.SeparateDatabaseAndState(
            state_operations=[
                migrations.DeleteModel(name="Teacher"),
                migrations.DeleteModel(name="Student"),
            ],
            database_operations=[],
        )
    ]

