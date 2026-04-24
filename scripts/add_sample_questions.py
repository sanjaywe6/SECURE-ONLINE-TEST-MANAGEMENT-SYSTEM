import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from exams.models import Exam, Question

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
            marks=2
        )
        
        Question.objects.create(
            exam=exam,
            order=2,
            question_text="Which planet is known as the Red Planet?",
            options={"A": "Venus", "B": "Mars", "C": "Jupiter", "D": "Saturn"},
            correct_answer="B",
            marks=2
        )
        
        Question.objects.create(
            exam=exam,
            order=3,
            question_text="What is 5 + 7?",
            options={},
            correct_answer="12",
            marks=2
        )
        
    print("Done adding sample questions.")

if __name__ == "__main__":
    add_sample_questions()
