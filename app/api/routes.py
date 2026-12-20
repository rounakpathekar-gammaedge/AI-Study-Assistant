
from uuid import uuid4

from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session

from app.api.schemas import (
    LessonRequest,
    LessonResponse,
    QuizSubmissionRequest,
    EvaluationResponse,
    QuizAttemptHistoryItem,
    ProgressResponse,
)

from app.database import get_db
from app.models import QuizSession, QuizAttempt

from app.graph.workflow import app as study_workflow
from app.graph.evaluation_workflow import evaluation_app


router = APIRouter(
    prefix="/api/lesson",
    tags=["Lesson"]
)

# 0. GET ALL GENERATED QUIZ SESSIONS

@router.get("/")
def get_all_quizzes(db: Session = Depends(get_db)):

    sessions = (
        db.query(QuizSession)
        .order_by(QuizSession.created_at.desc())
        .all()
    )

    quizzes = []

    for session in sessions:

        attempts = (
            db.query(QuizAttempt)
            .filter(
                QuizAttempt.session_id == session.session_id
            )
            .order_by(QuizAttempt.created_at.desc())
            .all()
        )

        quizzes.append({
            "session_id": session.session_id,
            "topic": session.topic,
            "level": session.level,
            "created_at": session.created_at,
            "total_questions": len(session.quiz),
            "total_attempts": len(attempts),
            "latest_score": (
                attempts[0].score if attempts else None
            )
        })

    return {
        "total_quizzes": len(quizzes),
        "quizzes": quizzes
    }

# DELETE A QUIZ AND ITS ATTEMPTS

@router.delete("/{session_id}")
def delete_quiz(
    session_id: str,
    db: Session = Depends(get_db)
):
    # Find the quiz session
    saved_session = db.get(QuizSession, session_id)

    if saved_session is None:
        raise HTTPException(
            status_code=404,
            detail="Quiz session not found"
        )

    # Delete all attempts associated with this quiz
    db.query(QuizAttempt).filter(
        QuizAttempt.session_id == session_id
    ).delete(synchronize_session=False)

    # Delete the quiz session
    db.delete(saved_session)

    db.commit()

    return {
        "message": "Quiz and its attempts deleted successfully",
        "session_id": session_id
    }

# 1. GET DASHBOARD STATISTICS

@router.get("/dashboard")
def get_dashboard_data(db: Session = Depends(get_db)):

    # Get all generated lesson/quiz sessions
    sessions = (
        db.query(QuizSession)
        .order_by(QuizSession.created_at.desc())
        .all()
    )

    # Get all quiz attempts
    attempts = (
        db.query(QuizAttempt)
        .order_by(QuizAttempt.created_at.desc())
        .all()
    )

    total_lessons = len(sessions)
    total_attempts = len(attempts)

    # Calculate average score as a percentage
    total_questions = sum(
        len(session.quiz) for session in sessions
    )

    total_possible_answers = sum(
        len(
            next(
                (
                    session.quiz
                    for session in sessions
                    if session.session_id == attempt.session_id
                ),
                []
            )
        )
        for attempt in attempts
    )

    total_correct_answers = sum(
        attempt.score for attempt in attempts
    )

    average_score = (
        round(
            (total_correct_answers / total_possible_answers) * 100,
            2
        )
        if total_possible_answers else 0
    )

    # Calculate best attempt percentage
    best_score = 0

    session_map = {
        session.session_id: session
        for session in sessions
    }

    for attempt in attempts:
        session = session_map.get(attempt.session_id)

        if session and len(session.quiz) > 0:
            percentage = (
                attempt.score / len(session.quiz)
            ) * 100

            best_score = max(best_score, percentage)

    # Prepare recent learning activity
    recent_activity = []

    for session in sessions:
        recent_activity.append({
            "type": "lesson",
            "topic": session.topic,
            "level": session.level,
            "created_at": session.created_at
        })

    for attempt in attempts:
        session = session_map.get(attempt.session_id)

        if session:
            recent_activity.append({
                "type": "quiz_attempt",
                "topic": session.topic,
                "score": attempt.score,
                "total_questions": len(session.quiz),
                "created_at": attempt.created_at
            })

    # Show the latest five activities
    recent_activity.sort(
        key=lambda item: item["created_at"],
        reverse=True
    )

    recent_activity = recent_activity[:5]

    return {
        "total_lessons": total_lessons,
        "total_attempts": total_attempts,
        "average_score": average_score,
        "best_score": round(best_score, 2),
        "recent_activity": recent_activity
    }


# GLOBAL STUDENT PROGRESS

@router.get("/progress")
def get_overall_progress(db: Session = Depends(get_db)):

    sessions = db.query(QuizSession).all()
    attempts = db.query(QuizAttempt).all()

    session_map = {
        session.session_id: session
        for session in sessions
    }

    topic_stats = {}

    for session in sessions:
        if session.topic not in topic_stats:
            topic_stats[session.topic] = {
                "topic": session.topic,
                "total_lessons": 0,
                "total_attempts": 0,
                "total_correct": 0,
                "total_questions": 0,
                "best_score": 0
            }

        topic_stats[session.topic]["total_lessons"] += 1

    for attempt in attempts:
        session = session_map.get(attempt.session_id)

        if not session:
            continue

        topic = session.topic
        total_questions = len(session.quiz)

        stats = topic_stats[topic]

        stats["total_attempts"] += 1
        stats["total_correct"] += attempt.score
        stats["total_questions"] += total_questions

        if total_questions > 0:
            percentage = (
                attempt.score / total_questions
            ) * 100

            stats["best_score"] = max(
                stats["best_score"],
                percentage
            )

    topic_progress = []

    for stats in topic_stats.values():

        total_questions = stats["total_questions"]
        total_correct = stats["total_correct"]

        average_score = (
            round((total_correct / total_questions) * 100, 2)
            if total_questions else 0
        )

        topic_progress.append({
            "topic": stats["topic"],
            "total_lessons": stats["total_lessons"],
            "total_attempts": stats["total_attempts"],
            "average_score": average_score,
            "best_score": round(stats["best_score"], 2)
        })

    # Sort topics by average score
    topic_progress.sort(
        key=lambda item: item["average_score"],
        reverse=True
    )

    total_questions = sum(
        len(session.quiz) for session in sessions
    )

    total_attempted_questions = sum(
        len(session_map[attempt.session_id].quiz)
        for attempt in attempts
        if attempt.session_id in session_map
    )

    total_correct = sum(
        attempt.score for attempt in attempts
    )

    overall_average = (
        round(
            (total_correct / total_attempted_questions) * 100,
            2
        )
        if total_attempted_questions else 0
    )

    return {
        "total_lessons": len(sessions),
        "total_attempts": len(attempts),
        "overall_average": overall_average,
        "topic_progress": topic_progress
    }

# 2. GENERATE LESSON AND QUIZ

@router.post("/generate", response_model=LessonResponse)
def generate_lesson(
    request: LessonRequest,
    db: Session = Depends(get_db)
):

    session_id = str(uuid4())

    # Generate lesson and quiz using LangGraph
    result = study_workflow.invoke(
        {
            "topic": request.topic,
            "level": request.level,
            "explanation": "",
            "quiz": [],
            "answers": [],
            "score": 0,
            "feedback": [],
            "status": ""
        },
        config={
            "configurable": {
                "thread_id": session_id
            }
        }
    )

    # Save generated session in database
    new_session = QuizSession(
        session_id=session_id,
        topic=result["topic"],
        level=result["level"],
        explanation=result["explanation"],
        quiz=result["quiz"]
    )

    db.add(new_session)
    db.commit()

    # Hide correct answers from the student
    safe_quiz = [
        {
            "question": question["question"],
            "options": question["options"]
        }
        for question in result["quiz"]
    ]

    return {
        "session_id": session_id,
        "topic": result["topic"],
        "level": result["level"],
        "explanation": result["explanation"],
        "quiz": safe_quiz
    }

# 3. EVALUATE QUIZ ANSWERS

@router.post("/evaluate", response_model=EvaluationResponse)
def evaluate_quiz(
    request: QuizSubmissionRequest,
    db: Session = Depends(get_db)
):

    # Find the original quiz session
    saved_session = db.get(
        QuizSession,
        request.session_id
    )

    if saved_session is None:
        raise HTTPException(
            status_code=404,
            detail="Quiz session not found"
        )

    # Evaluate answers using LangGraph
    result = evaluation_app.invoke(
        {
            "topic": saved_session.topic,
            "level": saved_session.level,
            "explanation": saved_session.explanation,
            "quiz": saved_session.quiz,
            "answers": request.answers,
            "score": 0,
            "feedback": [],
            "status": ""
        },
         config={
    "configurable": {
        "thread_id": f"{request.session_id}:evaluation"
    }
}
)

    # Save quiz attempt
    attempt = QuizAttempt(
        attempt_id=str(uuid4()),
        session_id=request.session_id,
        answers=request.answers,
        score=result["score"],
        feedback=result["feedback"],
        status=result["status"]
    )

    db.add(attempt)
    db.commit()

    return {
        "topic": result["topic"],
        "score": result["score"],
        "total_questions": len(result["quiz"]),
        "feedback": result["feedback"],
        "status": result["status"],
        "revision": (
            result["explanation"]
            if result["status"] == "revision_required"
            else None
        )
    }

# 4. GET QUIZ ATTEMPT HISTORY

@router.get(
    "/{session_id}/history",
    response_model=list[QuizAttemptHistoryItem]
)
def get_quiz_history(
    session_id: str,
    db: Session = Depends(get_db)
):

    saved_session = db.get(
        QuizSession,
        session_id
    )

    if saved_session is None:
        raise HTTPException(
            status_code=404,
            detail="Quiz session not found"
        )

    attempts = (
        db.query(QuizAttempt)
        .filter(
            QuizAttempt.session_id == session_id
        )
        .order_by(
            QuizAttempt.created_at.desc()
        )
        .all()
    )

    return [
        {
            "attempt_id": attempt.attempt_id,
            "score": attempt.score,
            "total_questions": len(saved_session.quiz),
            "feedback": attempt.feedback,
            "status": attempt.status,
            "created_at": attempt.created_at
        }
        for attempt in attempts
    ]
# 5. GET STUDENT PROGRESS

@router.get(
    "/{session_id}/progress",
    response_model=ProgressResponse
)
def get_progress(
    session_id: str,
    db: Session = Depends(get_db)
):

    saved_session = db.get(
        QuizSession,
        session_id
    )

    if saved_session is None:
        raise HTTPException(
            status_code=404,
            detail="Quiz session not found"
        )

    attempts = (
        db.query(QuizAttempt)
        .filter(
            QuizAttempt.session_id == session_id
        )
        .order_by(
            QuizAttempt.created_at.desc()
        )
        .all()
    )

    scores = [
        attempt.score
        for attempt in attempts
    ]

    return {
        "topic": saved_session.topic,
        "total_attempts": len(scores),
        "average_score": (
            round(sum(scores) / len(scores), 2)
            if scores else 0
        ),
        "best_score": max(scores) if scores else 0,
        "latest_score": scores[0] if scores else 0,
        "total_questions": len(saved_session.quiz)
    }


@router.get("/{session_id}/checkpoint")
def get_checkpoint(
    session_id: str,
    db: Session = Depends(get_db)
):
    # Verify that the session exists
    saved_session = db.get(QuizSession, session_id)

    if saved_session is None:
        raise HTTPException(
            status_code=404,
            detail="Quiz session not found"
        )

    # Retrieve the saved LangGraph state
    config = {
        "configurable": {
            "thread_id": session_id
        }
    }

    snapshot = study_workflow.get_state(config)

    if not snapshot.values:
        raise HTTPException(
            status_code=404,
            detail="No checkpoint found"
        )

    return {
        "session_id": session_id,
        "saved_state": snapshot.values,
        "next_nodes": list(snapshot.next)
    }
