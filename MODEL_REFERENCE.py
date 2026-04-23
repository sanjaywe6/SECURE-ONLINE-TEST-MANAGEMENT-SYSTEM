"""
Reference-only snapshot of the project's Django models in one file.

Important:
- This file is not imported by Django.
- It does not replace the real app model files.
- It exists only as a convenient architecture/reference document.
"""

from django.conf import settings
from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.core.validators import MinValueValidator
from django.db import models
from django.utils.crypto import get_random_string


class CustomUserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("Email is required")
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("role", CustomUser.Role.COLLEGE_ADMIN)
        return self.create_user(email, password, **extra_fields)


class CustomUser(AbstractUser):
    class Role(models.TextChoices):
        COLLEGE_ADMIN = "COLLEGE_ADMIN", "College Admin"
        TEACHER = "TEACHER", "Teacher"
        STUDENT = "STUDENT", "Student"

    username = None
    email = models.EmailField(unique=True)
    role = models.CharField(max_length=20, choices=Role.choices)
    first_name = models.CharField(max_length=150)
    last_name = models.CharField(max_length=150)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["first_name", "last_name"]
    objects = CustomUserManager()

    class Meta:
        indexes = [models.Index(fields=["role"])]


class TeacherProfile(models.Model):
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

    def __str__(self):
        return self.user.get_full_name() or self.user.email


class StudentProfile(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="studentprofile",
        limit_choices_to={"role": "STUDENT"},
    )
    batch = models.ForeignKey(
        "StudentBatch",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="students",
    )
    student_id = models.CharField(max_length=50, null=True, blank=True, db_index=True, unique=True)
    course = models.CharField(max_length=255, null=True, blank=True)
    date_of_birth = models.DateField(null=True, blank=True)
    phone = models.CharField(max_length=30, blank=True)
    address = models.TextField(blank=True)
    photo_url = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "colleges_student"

    def __str__(self):
        return self.user.get_full_name() or self.user.email


class College(models.Model):
    name = models.CharField(max_length=255)
    code = models.CharField(max_length=50, unique=True, db_index=True)
    address = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    teachers = models.ManyToManyField("TeacherProfile", blank=True, related_name="colleges")
    students = models.ManyToManyField("StudentProfile", blank=True, related_name="colleges")

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class StudentBatch(models.Model):
    college = models.ForeignKey(College, on_delete=models.CASCADE, related_name="student_batches")
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["college"])]

    def __str__(self):
        return f"{self.title} ({self.college.name})"


class CollegeAdmin(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="college_admin_profile",
        limit_choices_to={"role": "COLLEGE_ADMIN"},
    )
    college = models.ForeignKey(College, on_delete=models.CASCADE, related_name="college_admins")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        indexes = [models.Index(fields=["college"])]
        verbose_name = "College Admin"
        verbose_name_plural = "College Admins"

    def __str__(self):
        return self.user.get_full_name() or self.user.email


def generate_test_code():
    return get_random_string(8, allowed_chars="ABCDEFGHJKLMNPQRSTUVWXYZ23456789")


class Exam(models.Model):
    created_by = models.ForeignKey(
        TeacherProfile,
        on_delete=models.CASCADE,
        related_name="exams",
    )
    college = models.ForeignKey(
        College,
        on_delete=models.CASCADE,
        related_name="exams",
        null=True,
        blank=True,
    )
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    test_code = models.CharField(
        max_length=8,
        unique=True,
        db_index=True,
        default=generate_test_code,
        editable=False,
    )
    start_time = models.DateTimeField(null=True, blank=True)
    end_time = models.DateTimeField(null=True, blank=True)
    duration_minutes = models.PositiveIntegerField(
        null=True,
        blank=True,
        validators=[MinValueValidator(1)],
    )
    positive_marking = models.DecimalField(
        max_digits=6,
        decimal_places=2,
        default=1,
        validators=[MinValueValidator(0)],
    )
    negative_marking = models.DecimalField(
        max_digits=6,
        decimal_places=2,
        default=0,
    )
    result_published = models.BooleanField(default=False)
    published = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        constraints = [
            models.CheckConstraint(
                condition=models.Q(negative_marking__lte=0),
                name="exam_negative_marking_non_positive",
            ),
        ]
        indexes = [
            models.Index(fields=["created_by"]),
            models.Index(fields=["result_published"]),
            models.Index(fields=["published"]),
        ]

    def save(self, *args, **kwargs):
        if not self.test_code:
            for _ in range(10):
                code = generate_test_code()
                if not Exam.objects.filter(test_code=code).exists():
                    self.test_code = code
                    break
            else:
                self.test_code = generate_test_code()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.title} ({self.test_code})"


class Question(models.Model):
    exam = models.ForeignKey(Exam, on_delete=models.CASCADE, related_name="questions")
    order = models.PositiveIntegerField(default=0)
    question_text = models.TextField()
    options = models.JSONField(default=dict)
    correct_answer = models.CharField(max_length=10)
    marks = models.DecimalField(
        max_digits=6,
        decimal_places=2,
        default=1,
        validators=[MinValueValidator(0)],
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["exam", "order"]
        indexes = [models.Index(fields=["exam"])]

    def __str__(self):
        return f"Q{self.order}: {self.question_text[:50]}..."


class StudentAttempt(models.Model):
    student = models.ForeignKey(StudentProfile, on_delete=models.CASCADE, related_name="attempts")
    exam = models.ForeignKey(Exam, on_delete=models.CASCADE, related_name="attempts")
    started_at = models.DateTimeField(auto_now_add=True)
    submitted_at = models.DateTimeField(null=True, blank=True)
    total_score = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    max_score = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["student", "exam"],
                name="unique_student_exam_attempt",
            ),
        ]
        indexes = [
            models.Index(fields=["student"]),
            models.Index(fields=["exam"]),
        ]

    def __str__(self):
        return f"{self.student} - {self.exam}"


class StudentAnswer(models.Model):
    attempt = models.ForeignKey(StudentAttempt, on_delete=models.CASCADE, related_name="answers")
    question = models.ForeignKey(Question, on_delete=models.CASCADE, related_name="student_answers")
    selected_option = models.CharField(max_length=10, blank=True)
    marked_for_review = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["attempt", "question"],
                name="unique_answer_per_question_per_attempt",
            ),
        ]
        indexes = [
            models.Index(fields=["attempt"]),
            models.Index(fields=["question"]),
        ]
