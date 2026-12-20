
import sqlite3
from pathlib import Path

from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.sqlite import SqliteSaver

from app.graph.state import StudyState
from app.graph.nodes import analyze_topic, generate_lesson, generate_quiz


# Create a persistent checkpoint database
BASE_DIR = Path(__file__).resolve().parents[2]
CHECKPOINT_DB = BASE_DIR / "langgraph_checkpoints.db"

connection = sqlite3.connect(
    str(CHECKPOINT_DB),
    check_same_thread=False
)

checkpointer = SqliteSaver(connection)
checkpointer.setup()


# Build the workflow
builder = StateGraph(StudyState)

builder.add_node("analyze", analyze_topic)
builder.add_node("lesson", generate_lesson)
builder.add_node("quiz", generate_quiz)

builder.add_edge(START, "analyze")
builder.add_edge("analyze", "lesson")
builder.add_edge("lesson", "quiz")
builder.add_edge("quiz", END)


# Compile with checkpointing enabled
app = builder.compile(checkpointer=checkpointer)
