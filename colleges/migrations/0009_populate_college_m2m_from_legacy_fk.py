from django.db import migrations


def forwards(apps, schema_editor):
    College = apps.get_model("colleges", "College")
    TeacherProfile = apps.get_model("teachers", "TeacherProfile")
    StudentProfile = apps.get_model("students", "StudentProfile")

    college_teachers_through = College.teachers.through
    college_students_through = College.students.through

    # Teachers: from legacy FK teacherprofile.college_id → College.teachers M2M
    teacher_rows = []
    for t in TeacherProfile.objects.all().only("id", "college_id"):
        if t.college_id:
            teacher_rows.append(college_teachers_through(college_id=t.college_id, teacherprofile_id=t.id))
    college_teachers_through.objects.bulk_create(teacher_rows, ignore_conflicts=True)

    # Students: from legacy FK studentprofile.college_id → College.students M2M
    student_rows = []
    for s in StudentProfile.objects.all().only("id", "college_id"):
        if s.college_id:
            student_rows.append(college_students_through(college_id=s.college_id, studentprofile_id=s.id))
    college_students_through.objects.bulk_create(student_rows, ignore_conflicts=True)


def backwards(apps, schema_editor):
    # Safe reverse: do nothing (do not remove membership).
    pass


class Migration(migrations.Migration):
    dependencies = [
        ("colleges", "0008_delete_old_teacher_student_state"),
    ]

    operations = [
        migrations.RunPython(forwards, backwards),
    ]

