from pydantic import BaseModel, Field


class QuizQuestion(BaseModel):
    question: str
    options: list[str] = Field(min_length=4, max_length=4)
    correct_answer: str
    explanation: str


class Quiz(BaseModel):
    questions: list[QuizQuestion] = Field(min_length=5, max_length=5)


class QuestionFeedback(BaseModel):
    selected: str
    correct: str
    is_correct: bool
    explanation: str


class EvaluationResponse(BaseModel):
    topic: str
    score: int
    total_questions: int
    feedback: list[QuestionFeedback]
    status: str
    revision: str | None = None
