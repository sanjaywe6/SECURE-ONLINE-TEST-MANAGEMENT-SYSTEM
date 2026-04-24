from exams.models import Exam, Question
from decimal import Decimal

def add_sample_questions():
    exams = Exam.objects.all()
    if not exams.exists():
        print("No exams found to add questions to.")
        return

    for exam in exams:
        if exam.questions.exists():
            print(f"Exam '{exam.title}' already has questions.")
            continue
        
        print(f"Adding questions to Exam: {exam.title}")
        
        Question.objects.create(
            exam=exam,
            order=1,
            question_text="What is the capital of France?",
            options={"A": "London", "B": "Berlin", "C": "Paris", "D": "Madrid"},
            correct_answer="C",
            marks=Decimal("2.0")
        )
        
        Question.objects.create(
            exam=exam,
            order=2,
            question_text="Which planet is known as the Red Planet?",
            options={"A": "Venus", "B": "Mars", "C": "Jupiter", "D": "Saturn"},
            correct_answer="B",
            marks=Decimal("2.0")
        )
        
        Question.objects.create(
            exam=exam,
            order=3,
            question_text="What is 5 + 7?",
            options={},
            correct_answer="12",
            marks=Decimal("2.0")
        )
        
    print("Done adding sample questions.")

add_sample_questions()
