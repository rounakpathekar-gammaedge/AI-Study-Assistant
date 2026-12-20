from typing_extensions import TypedDict


class StudyState(TypedDict):
    topic: str
    level: str
    explanation: str
    quiz: list[dict]
    answers: list[str]
    score: int
    feedback: list[str]
    status: str 