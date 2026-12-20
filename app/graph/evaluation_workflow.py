
from langgraph.graph import StateGraph, START, END

from app.graph.state import StudyState
from app.graph.nodes import (
    evaluate_answers,
    route_after_evaluation,
    show_success,
    revise_lesson,
)

from app.graph.workflow import checkpointer


builder = StateGraph(StudyState)

builder.add_node("evaluate", evaluate_answers)
builder.add_node("success", show_success)
builder.add_node("revision", revise_lesson)

builder.add_edge(START, "evaluate")

builder.add_conditional_edges(
    "evaluate",
    route_after_evaluation,
    {
        "pass": "success",
        "revision": "revision",
    }
)

builder.add_edge("success", END)
builder.add_edge("revision", END)

evaluation_app = builder.compile(
    checkpointer=checkpointer
)
