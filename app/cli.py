from app.graph.workflow import app
from app.graph.evaluation_workflow import evaluation_app

# Generate lesson and quiz
result = app.invoke({
    "topic": "langChain",
    "level": "Advance",
    "explanation": "",
    "quiz": [],
    "answers": [],
    "score": 0,
    "feedback": [] ,
    "status": ""
})

print("\n===== LESSON =====")
print(result["explanation"])

# Display quiz and collect answers
answers = []

for i, question in enumerate(result["quiz"], 1):

    print(f"\n{i}. {question['question']}")

    for j, option in enumerate(question["options"]):
        print(f"{chr(65 + j)}. {option}")

    answer = input("Your answer (A/B/C/D): ")
    answers.append(answer)

# Evaluate answers through LangGraph
evaluation = evaluation_app.invoke({
    **result,
    "answers": answers,
    "score": 0,
    "feedback": []
})

print(f"\n===== RESULT: {evaluation['score']}/{len(answers)} =====")

for i, feedback in enumerate(evaluation["feedback"], 1):
    print(f"{i}. {feedback}")

    print(f"\nScore: {evaluation['score']}/5")
print(f"Status: {evaluation['status']}")

if evaluation["status"] == "revision_required":
    print("\n===== REVISION =====")
    print(evaluation["explanation"])
else:
    print("\nExcellent! You passed the quiz.")