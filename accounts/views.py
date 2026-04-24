from django import forms
from django.contrib import messages
from django.contrib.auth import authenticate, login
from django.contrib.auth.decorators import login_required
from django.db import transaction
from django.shortcuts import redirect, render

from accounts.models import CustomUser
from colleges.models import College, CollegeAdmin
from results.models import StudentAttempt
from students.models import StudentProfile
from teachers.models import TeacherProfile


def _default_college():
    college = College.objects.order_by("id").first()
    if college:
        return college
    return College.objects.create(
        name="Default College",
        code="DEFAULT001",
        address="Auto-created during account recovery.",
    )


def _unique_college_code(raw_code, college_name):
    base = (raw_code or "").strip().upper()
    if not base:
        base = "".join(ch for ch in college_name.upper() if ch.isalnum())[:8] or "COLLEGE"
    candidate = base
    suffix = 1
    while College.objects.filter(code__iexact=candidate).exists():
        suffix += 1
        candidate = f"{base[: max(1, 50 - len(str(suffix)) - 1)]}{suffix}"
    return candidate


def _ensure_role_profile(user):
    college = None
    if user.role == CustomUser.Role.TEACHER:
        teacher, _ = TeacherProfile.objects.get_or_create(
            user=user,
            defaults={"employee_id": f"TCH-{user.id:04d}"},
        )
        college = teacher.colleges.order_by("id").first() or _default_college()
        teacher.colleges.add(college)
    elif user.role == CustomUser.Role.COLLEGE_ADMIN:
        profile, _ = CollegeAdmin.objects.get_or_create(
            user=user,
            defaults={"college": _default_college()},
        )
        college = profile.college
    elif user.role == CustomUser.Role.STUDENT:
        student, _ = StudentProfile.objects.get_or_create(
            user=user,
            defaults={"student_id": f"STU-{user.id:04d}"},
        )
        college = student.colleges.order_by("id").first() or _default_college()
        student.colleges.add(college)
    return college


def _dashboard_redirect_name(user):
    if user.role == CustomUser.Role.TEACHER:
        return "accounts:dashboard_teacher"
    if user.role == CustomUser.Role.COLLEGE_ADMIN:
        return "accounts:dashboard_college_admin"
    return "accounts:dashboard_student"


class RoleLoginForm(forms.Form):
    email = forms.EmailField()
    password = forms.CharField(strip=False, widget=forms.PasswordInput)

    def __init__(self, *args, expected_role=None, **kwargs):
        super().__init__(*args, **kwargs)
        self.expected_role = expected_role
        self.user = None

    def clean(self):
        cleaned = super().clean()
        email = (cleaned.get("email") or "").strip().lower()
        password = cleaned.get("password") or ""
        if not email or not password:
            return cleaned

        user = authenticate(username=email, password=password)
        if user is None or not user.is_active:
            raise forms.ValidationError("Invalid email or password.")
        if self.expected_role and user.role != self.expected_role:
            raise forms.ValidationError("This account does not have access to this login.")

        self.user = user
        return cleaned


class CollegeAdminRegistrationForm(forms.Form):
    email = forms.EmailField()
    first_name = forms.CharField(max_length=150)
    last_name = forms.CharField(max_length=150)
    password1 = forms.CharField(strip=False, widget=forms.PasswordInput)
    password2 = forms.CharField(strip=False, widget=forms.PasswordInput)
    college_name = forms.CharField(max_length=255)
    college_code = forms.CharField(max_length=50, required=False)

    def clean_email(self):
        email = (self.cleaned_data.get("email") or "").strip().lower()
        if CustomUser.objects.filter(email__iexact=email).exists():
            raise forms.ValidationError("A user with this email already exists.")
        return email

    def clean(self):
        cleaned = super().clean()
        password1 = cleaned.get("password1")
        password2 = cleaned.get("password2")
        if password1 and password2 and password1 != password2:
            raise forms.ValidationError("Passwords do not match.")
        if password1 and len(password1) < 8:
            raise forms.ValidationError("Password must be at least 8 characters.")
        return cleaned

    def save(self):
        college_name = self.cleaned_data["college_name"].strip()
        college_code = _unique_college_code(self.cleaned_data.get("college_code"), college_name)

        with transaction.atomic():
            college = College.objects.create(
                name=college_name,
                code=college_code,
                address="",
            )
            user = CustomUser.objects.create_user(
                email=self.cleaned_data["email"],
                password=self.cleaned_data["password1"],
                first_name=self.cleaned_data["first_name"],
                last_name=self.cleaned_data["last_name"],
                role=CustomUser.Role.COLLEGE_ADMIN,
            )
            CollegeAdmin.objects.create(user=user, college=college)
        return user


def _login_page(request, template_name, expected_role):
    form = RoleLoginForm(request.POST or None, expected_role=expected_role)
    if request.method == "POST" and form.is_valid():
        user = form.user
        _ensure_role_profile(user)
        login(request, user)
        return redirect(_dashboard_redirect_name(user))
    return render(request, template_name, {"form": form})


def login_choice(request):
    return render(request, "accounts/login.html")


def login_student(request):
    return _login_page(request, "accounts/login_student.html", CustomUser.Role.STUDENT)


def login_teacher(request):
    return _login_page(request, "accounts/login_teacher.html", CustomUser.Role.TEACHER)


def login_college(request):
    return _login_page(request, "accounts/login_college.html", CustomUser.Role.COLLEGE_ADMIN)


def register(request):
    form = CollegeAdminRegistrationForm(request.POST or None)
    if request.method == "POST" and form.is_valid():
        user = form.save()
        login(request, user)
        messages.success(request, "College admin account created successfully.")
        return redirect("accounts:dashboard_college_admin")
    return render(request, "accounts/register.html", {"form": form})


@login_required
def dashboard(request):
    _ensure_role_profile(request.user)
    return redirect(_dashboard_redirect_name(request.user))


@login_required
def dashboard_student(request):
    college = _ensure_role_profile(request.user)
    student = StudentProfile.objects.select_related("user").filter(user=request.user).first()
    attempts = (
        StudentAttempt.objects.filter(student=student)
        .select_related("exam")
        .order_by("-submitted_at", "-started_at")[:10]
        if student
        else []
    )
    context = {
        "college": college,
        "attempts": attempts,
        "attempts_count": len(attempts) if isinstance(attempts, list) else attempts.count(),
    }
    return render(request, "accounts/dashboard_student.html", context)


@login_required
def dashboard_teacher(request):
    _ensure_role_profile(request.user)
    teacher = TeacherProfile.objects.select_related("user").filter(user=request.user).first()
    exams = teacher.exams.order_by("-created_at")[:10] if teacher else []
    attempts_count = StudentAttempt.objects.filter(exam__created_by=teacher).count() if teacher else 0
    context = {
        "college": teacher.colleges.order_by("id").first() if teacher else None,
        "exams": exams,
        "exams_count": len(exams) if isinstance(exams, list) else exams.count(),
        "attempts_count": attempts_count,
    }
    return render(request, "accounts/dashboard_teacher.html", context)


@login_required
def dashboard_college_admin(request):
    college = _ensure_role_profile(request.user)
    profile = CollegeAdmin.objects.select_related("college").filter(user=request.user).first()
    college = profile.college if profile else college
    recent_teachers = college.teachers.select_related("user").order_by("-created_at")[:5] if college else []
    recent_batches = college.student_batches.prefetch_related("students").order_by("-created_at")[:5] if college else []
    context = {
        "college": college,
        "stats": {
            "teachers_count": college.teachers.count() if college else 0,
            "students_count": college.students.count() if college else 0,
            "exams_count": college.exams.count() if college else 0,
        },
        "recent_teachers": recent_teachers,
        "recent_batches": recent_batches,
    }
    return render(request, "accounts/dashboard_college_admin.html", context)
