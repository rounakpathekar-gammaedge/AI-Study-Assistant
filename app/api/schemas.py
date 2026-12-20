
from pydantic import BaseModel, Field
from datetime import datetime

class LessonRequest(BaseModel):
    topic: str = Field(min_length=2, max_length=100)
    level: str


class QuizQuestionResponse(BaseModel):
    question: str
    options: list[str]


class LessonResponse(BaseModel):
    session_id: str
    topic: str
    level: str
    explanation: str
    quiz: list[QuizQuestionResponse]


class QuizSubmissionRequest(BaseModel):
    session_id: str
    answers: list[str] = Field(min_length=5, max_length=5)


class EvaluationResponse(BaseModel):
    topic: str
    score: int
    total_questions: int
    feedback: list[str]
    status: str
    revision: str | None = None

class QuizAttemptHistoryItem(BaseModel):
    attempt_id: str
    score: int
    total_questions: int
    feedback: list[str]
    status: str
    created_at: datetime

class ProgressResponse(BaseModel):
    topic: str
    total_attempts: int
    average_score: float
    best_score: int
    latest_score: int
    total_questions: int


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
