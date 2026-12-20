
from datetime import datetime, timezone

from sqlalchemy import String, Text, DateTime, JSON
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class QuizSession(Base):
    __tablename__ = "quiz_sessions"

    session_id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True
    )

    topic: Mapped[str] = mapped_column(String(100))
    level: Mapped[str] = mapped_column(String(50))
    explanation: Mapped[str] = mapped_column(Text)

    quiz: Mapped[list] = mapped_column(JSON)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )


from sqlalchemy import ForeignKey


class QuizAttempt(Base):
    __tablename__ = "quiz_attempts"

    attempt_id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True
    )

    session_id: Mapped[str] = mapped_column(
        ForeignKey("quiz_sessions.session_id"),
        nullable=False
    )

    answers: Mapped[list] = mapped_column(JSON)
    score: Mapped[int] = mapped_column(nullable=False)
    feedback: Mapped[list] = mapped_column(JSON)
    status: Mapped[str] = mapped_column(String(30))

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )
