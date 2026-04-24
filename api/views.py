import json
import random
from datetime import timedelta
from decimal import Decimal

from django.contrib.auth import authenticate
from django.db import transaction
from django.db.models import Avg, Count, Max, Min, Sum
from django.http import JsonResponse
from django.utils import timezone
from django.utils.dateparse import parse_datetime
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods

from accounts.models import CustomUser
from colleges.models import College
from exams.models import Exam
from results.models import StudentAttempt
from students.models import StudentProfile
from teachers.models import TeacherProfile


CAPTCHA_STORE: dict[str, str] = {}


def _json_body(request):
    try:
        return json.loads(request.body.decode("utf-8") or "{}")
    except (json.JSONDecodeError, UnicodeDecodeError):
        return {}


def _error(message, status=400):
    return JsonResponse({"error": message}, status=status)


def _full_name(user):
    return user.get_full_name().strip() or user.email


def _user_payload(user, app_role):
    reg = ""
    if hasattr(user, "studentprofile"):
        reg = user.studentprofile.student_id or ""
    elif hasattr(user, "teacherprofile"):
        reg = user.teacherprofile.employee_id or ""
    elif hasattr(user, "college_admin_profile"):
        reg = user.college_admin_profile.college.code

    return {
        "id": user.id,
        "email": user.email,
        "role": app_role,
        "djangoRole": user.role,
        "name": _full_name(user),
        "reg": reg,
        "lastLogin": timezone.now().isoformat(),
    }


def _ensure_default_college():
    college = College.objects.order_by("id").first()
    if college:
        return college
    return College.objects.create(
        name="Default College",
        code="DEFAULT001",
        address="Auto-created during backend consolidation.",
    )


def _ensure_exam_owner(college):
    teacher = college.teachers.select_related("user").order_by("id").first()
    if teacher:
        return teacher

    user, _ = CustomUser.objects.get_or_create(
        email=f"exam.owner.{college.code.lower()}@local.test",
        defaults={
            "first_name": "Exam",
            "last_name": "Owner",
            "role": CustomUser.Role.TEACHER,
        },
    )
    if not user.has_usable_password():
        user.set_password("ChangeMe123!")
        user.save(update_fields=["password"])
    teacher, _ = TeacherProfile.objects.get_or_create(
        user=user,
        defaults={"employee_id": f"{college.code}-TEACHER"},
    )
    college.teachers.add(teacher)
    return teacher


def _normalize_exam_status(exam):
    if exam.result_published:
        return "completed"
    if exam.published:
        return "scheduled"
    return "draft"


def _serialize_exam(exam):
    total_marks = exam.questions.aggregate(total=Sum("marks"))["total"] or Decimal("100")
    students_count = exam.attempts.values("student_id").distinct().count()
    exam_date = exam.start_time or exam.created_at
    return {
        "id": exam.id,
        "name": exam.title,
        "date": exam_date.isoformat() if exam_date else timezone.now().isoformat(),
        "students_count": students_count,
        "status": _normalize_exam_status(exam),
        "total_marks": float(total_marks),
        "duration": exam.duration_minutes or 180,
        "published": exam.published,
    }


def _student_from_user_id(user_id):
    user = CustomUser.objects.filter(pk=user_id).first()
    if not user or user.role != CustomUser.Role.STUDENT:
        return None
    return _ensure_student_profile(user)


def _ensure_student_profile(user):
    if hasattr(user, "studentprofile"):
        return user.studentprofile

    college = _ensure_default_college()
    student = StudentProfile.objects.create(
        user=user,
        student_id=f"STU-{user.id:04d}",
    )
    college.students.add(student)
    return student


def _ensure_teacher_profile(user):
    if hasattr(user, "teacherprofile"):
        teacher = user.teacherprofile
    else:
        teacher = TeacherProfile.objects.create(
            user=user,
            employee_id=f"TCH-{user.id:04d}",
        )

    college = teacher.colleges.order_by("id").first() or _ensure_default_college()
    teacher.colleges.add(college)
    return teacher


def _ensure_college_admin_profile(user):
    from colleges.models import CollegeAdmin

    if hasattr(user, "college_admin_profile"):
        return user.college_admin_profile

    college = _ensure_default_college()
    return CollegeAdmin.objects.create(user=user, college=college)


@require_http_methods(["GET"])
def captcha_view(request):
    text = "".join(random.choices("ABCDEFGHJKLMNPQRSTUVWXYZ23456789", k=5))
    captcha_id = f"{timezone.now().timestamp()}-{random.randint(1000, 9999)}"
    CAPTCHA_STORE[captcha_id] = text
    return JsonResponse({"id": captcha_id, "text": text})


@csrf_exempt
@require_http_methods(["POST"])
def login_view(request):
    payload = _json_body(request)
    identifier = (payload.get("email") or "").strip()
    password = payload.get("password") or ""
    requested_role = (payload.get("role") or "").strip().lower()
    captcha_id = payload.get("captchaId")
    captcha = (payload.get("captcha") or "").strip().upper()

    if not identifier or not password:
        return _error("Missing credentials")

    if captcha:
        expected = CAPTCHA_STORE.get(captcha_id)
        if not expected:
            return _error("Captcha expired or missing")
        if expected != captcha:
            return _error("Invalid CAPTCHA")
        CAPTCHA_STORE.pop(captcha_id, None)

    user = CustomUser.objects.filter(email__iexact=identifier).first()
    if not user and requested_role == "student":
        student = StudentProfile.objects.select_related("user").filter(student_id__iexact=identifier).first()
        user = student.user if student else None

    if not user:
        return _error("Invalid credentials", status=401)

    auth_user = authenticate(request, username=user.email, password=password)
    if auth_user is None or not auth_user.is_active:
        return _error("Invalid credentials", status=401)

    if requested_role == "student" and auth_user.role != CustomUser.Role.STUDENT:
        return _error("Invalid credentials", status=401)
    if requested_role == "admin" and auth_user.role == CustomUser.Role.STUDENT:
        return _error("Invalid credentials", status=401)

    auth_user.last_login = timezone.now()
    auth_user.save(update_fields=["last_login"])
    if auth_user.role == CustomUser.Role.STUDENT:
        _ensure_student_profile(auth_user)
    elif auth_user.role == CustomUser.Role.TEACHER:
        _ensure_teacher_profile(auth_user)
    elif auth_user.role == CustomUser.Role.COLLEGE_ADMIN:
        _ensure_college_admin_profile(auth_user)

    app_role = "student" if auth_user.role == CustomUser.Role.STUDENT else "admin"
    return JsonResponse(
        {
            "token": f"django-{auth_user.id}",
            "user": _user_payload(auth_user, app_role),
        }
    )


@csrf_exempt
@require_http_methods(["GET", "POST"])
def students_view(request):
    if request.method == "GET":
        students = (
            StudentProfile.objects.select_related("user", "batch")
            .annotate(exams_attempted=Count("attempts", distinct=True))
            .order_by("-created_at")
        )
        data = [
            {
                "id": student.user_id,
                "name": _full_name(student.user),
                "reg": student.student_id or "",
                "email": student.user.email,
                "examsAttempted": student.exams_attempted,
                "lastActive": student.user.last_login.isoformat() if student.user.last_login else None,
                "status": "active" if student.user.is_active else "inactive",
            }
            for student in students
        ]
        return JsonResponse(data, safe=False)

    payload = _json_body(request)
    name = (payload.get("name") or "").strip()
    email = (payload.get("email") or "").strip().lower()
    reg = (payload.get("reg") or "").strip()
    password = payload.get("password") or ""

    if not all([name, email, reg, password]):
        return _error("All student fields are required")
    if CustomUser.objects.filter(email__iexact=email).exists():
        return _error("A user with this email already exists")
    if StudentProfile.objects.filter(student_id__iexact=reg).exists():
        return _error("A student with this registration number already exists")

    first_name, _, last_name = name.partition(" ")
    college = _ensure_default_college()

    with transaction.atomic():
        user = CustomUser.objects.create_user(
            email=email,
            password=password,
            first_name=first_name,
            last_name=last_name,
            role=CustomUser.Role.STUDENT,
        )
        student = StudentProfile.objects.create(user=user, student_id=reg)
        college.students.add(student)

    return JsonResponse(
        {
            "student": {
                "id": user.id,
                "name": _full_name(user),
                "reg": student.student_id,
                "email": user.email,
            },
            "message": "Student created successfully",
        }
    )


@csrf_exempt
@require_http_methods(["GET", "POST"])
def exams_view(request):
    if request.method == "GET":
        exams = (
            Exam.objects.prefetch_related("questions")
            .prefetch_related("attempts")
            .order_by("-created_at")
        )
        return JsonResponse([_serialize_exam(exam) for exam in exams], safe=False)

    payload = _json_body(request)
    title = (payload.get("name") or "").strip()
    raw_date = payload.get("date")
    duration = int(payload.get("duration") or 180)

    if not title or not raw_date:
        return _error("Exam name and date are required")

    start_time = parse_datetime(raw_date)
    if start_time is None:
        return _error("Invalid exam date")
    if timezone.is_naive(start_time):
        start_time = timezone.make_aware(start_time, timezone.get_current_timezone())

    college = _ensure_default_college()
    owner = _ensure_exam_owner(college)

    exam = Exam.objects.create(
        created_by=owner,
        college=college,
        title=title,
        start_time=start_time,
        end_time=start_time + timedelta(minutes=duration),
        duration_minutes=duration,
        published=True,
    )
    return JsonResponse(_serialize_exam(exam))


@require_http_methods(["GET"])
def stats_view(request):
    exams = Exam.objects.all()
    now = timezone.now()
    data = {
        "totalStudents": StudentProfile.objects.count(),
        "activeExams": exams.filter(published=True, end_time__gte=now).count(),
        "completedExams": exams.filter(result_published=True).count(),
        "scheduledExams": exams.filter(published=True, start_time__gte=now).count(),
    }
    return JsonResponse(data)


@csrf_exempt
@require_http_methods(["GET", "POST"])
def results_view(request):
    if request.method == "GET":
        exams = Exam.objects.annotate(
            total_students=Count("attempts", distinct=True),
            average_score=Avg("attempts__total_score"),
            highest_score=Max("attempts__total_score"),
            lowest_score=Min("attempts__total_score"),
        ).order_by("-created_at")
        data = []
        for exam in exams:
            total_students = exam.total_students or 0
            data.append(
                {
                    "id": exam.id,
                    "examName": exam.title,
                    "examDate": (exam.start_time or exam.created_at).isoformat(),
                    "totalStudents": total_students,
                    "averageScore": float(exam.average_score or 0),
                    "highestScore": float(exam.highest_score or 0),
                    "lowestScore": float(exam.lowest_score or 0),
                    "passRate": 0 if total_students == 0 else round(
                        exam.attempts.filter(total_score__gte=40).count() * 100 / total_students
                    ),
                    "trend": "up",
                }
            )
        return JsonResponse(data, safe=False)

    payload = _json_body(request)
    exam_id = payload.get("exam_id")
    user_id = payload.get("student_id")
    score = payload.get("score")

    if exam_id is None or user_id is None or score is None:
        return _error("exam_id, student_id, and score are required")

    exam = Exam.objects.filter(pk=exam_id).first()
    student = _student_from_user_id(user_id)
    if not exam or not student:
        return _error("Exam or student not found", status=404)

    attempt, _ = StudentAttempt.objects.get_or_create(student=student, exam=exam)
    attempt.submitted_at = timezone.now()
    attempt.total_score = Decimal(str(score))
    attempt.max_score = exam.questions.aggregate(total=Sum("marks"))["total"] or Decimal("100")
    attempt.save(update_fields=["submitted_at", "total_score", "max_score"])

    return JsonResponse(
        {
            "id": attempt.id,
            "exam_id": exam.id,
            "student_id": student.user_id,
            "score": float(attempt.total_score or 0),
        }
    )


@require_http_methods(["GET"])
def student_results_view(request, user_id):
    attempts = (
        StudentAttempt.objects.filter(student__user_id=user_id)
        .select_related("exam")
        .order_by("-submitted_at", "-started_at")
    )
    data = [
        {
            "id": attempt.id,
            "exam_id": attempt.exam_id,
            "examName": attempt.exam.title,
            "examDate": (attempt.exam.start_time or attempt.exam.created_at).isoformat(),
            "score": float(attempt.total_score or 0),
        }
        for attempt in attempts
    ]
    return JsonResponse(data, safe=False)


@require_http_methods(["GET"])
def analytics_view(request):
    exams = Exam.objects.order_by("created_at")
    attempts = StudentAttempt.objects.select_related("exam")

    monthly = []
    for exam in exams:
        monthly.append(
            {
                "month": (exam.start_time or exam.created_at).strftime("%b"),
                "exams": 1,
                "students": exam.attempts.values("student_id").distinct().count(),
                "avgScore": round(float(exam.attempts.aggregate(avg=Avg("total_score"))["avg"] or 0), 1),
            }
        )

    avg_score = attempts.aggregate(avg=Avg("total_score"))["avg"] or 0
    total_attempts = attempts.count()
    passed = attempts.filter(total_score__gte=40).count()

    data = {
        "totalExams": exams.count(),
        "totalStudents": StudentProfile.objects.count(),
        "avgPassRate": 0 if total_attempts == 0 else round(passed * 100 / total_attempts, 1),
        "avgScore": round(float(avg_score), 1),
        "monthlyData": monthly[-6:],
        "subjectPerformance": [
            {
                "subject": exam.title,
                "avgScore": round(float(exam.attempts.aggregate(avg=Avg("total_score"))["avg"] or 0), 1),
                "passRate": 0
                if exam.attempts.count() == 0
                else round(exam.attempts.filter(total_score__gte=40).count() * 100 / exam.attempts.count()),
                "students": exam.attempts.values("student_id").distinct().count(),
            }
            for exam in exams[:5]
        ],
    }
    return JsonResponse(data)


@csrf_exempt
@require_http_methods(["GET", "PUT"])
def user_profile_view(request, user_id):
    student = StudentProfile.objects.select_related("user").filter(user_id=user_id).first()
    if not student:
        return _error("User not found", status=404)

    if request.method == "GET":
        return JsonResponse(
            {
                "email": student.user.email,
                "full_name": _full_name(student.user),
                "registration_number": student.student_id or "",
                "date_of_birth": student.date_of_birth.isoformat() if student.date_of_birth else None,
                "phone": student.phone,
                "address": student.address,
                "photo_url": student.photo_url,
            }
        )

    payload = _json_body(request)
    student.phone = payload.get("phone", student.phone) or ""
    student.address = payload.get("address", student.address) or ""
    student.photo_url = payload.get("photo_url", student.photo_url) or ""
    student.save(update_fields=["phone", "address", "photo_url"])
    return JsonResponse({"message": "Profile updated"})


@csrf_exempt
@require_http_methods(["PUT"])
def user_password_view(request, user_id):
    user = CustomUser.objects.filter(pk=user_id).first()
    if not user:
        return _error("User not found", status=404)

    payload = _json_body(request)
    current_password = payload.get("currentPassword") or ""
    new_password = payload.get("newPassword") or ""

    if not user.check_password(current_password):
        return _error("Invalid current password", status=401)
    if not new_password:
        return _error("New password is required")

    user.set_password(new_password)
    user.save(update_fields=["password"])
    return JsonResponse({"message": "Password updated successfully"})


@csrf_exempt
@require_http_methods(["DELETE"])
def user_detail_view(request, user_id):
    user = CustomUser.objects.filter(pk=user_id).first()
    if not user:
        return _error("User not found", status=404)

    user.is_active = False
    user.save(update_fields=["is_active"])
    return JsonResponse({"message": "Account deactivated"})


@require_http_methods(["GET"])
def exam_questions_view(request, exam_id):
    exam = Exam.objects.filter(pk=exam_id).first()
    if not exam:
        return _error("Exam not found", status=404)

    questions = exam.questions.all().order_by("order")
    data = []
    for q in questions:
        options = q.options if isinstance(q.options, dict) else json.loads(q.options) if q.options else {}
        options_list = list(options.values())
        
        data.append({
            "id": q.id,
            "type": "mcq" if len(options_list) > 0 else "numerical",
            "text": q.question_text,
            "options": options_list,
            "status": "not-visited"
        })

    return JsonResponse(data, safe=False)
