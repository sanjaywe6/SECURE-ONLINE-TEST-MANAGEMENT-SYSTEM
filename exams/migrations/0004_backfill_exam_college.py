from django.db import migrations


def forwards(apps, schema_editor):
    Exam = apps.get_model("exams", "Exam")
    TeacherProfile = apps.get_model("teachers", "TeacherProfile")

    # Backfill Exam.college from legacy TeacherProfile.college where missing.
    exams = Exam.objects.filter(college__isnull=True).only("id", "created_by_id")
    for e in exams.iterator():
        try:
            college_id = TeacherProfile.objects.only("college_id").get(id=e.created_by_id).college_id
        except TeacherProfile.DoesNotExist:
            college_id = None
        if college_id:
            Exam.objects.filter(id=e.id).update(college_id=college_id)


def backwards(apps, schema_editor):
    # Do not erase data on rollback.
    pass


class Migration(migrations.Migration):
    dependencies = [
        ("exams", "0003_exam_college_alter_exam_created_by"),
        ("teachers", "0001_initial"),
    ]

    operations = [
        migrations.RunPython(forwards, backwards),
    ]

