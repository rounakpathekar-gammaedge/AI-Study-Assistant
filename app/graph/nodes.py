from app.graph.state import StudyState
from app.services.llm import llm
from app.graph.schemas import Quiz


def analyze_topic(state: StudyState):
    return {
        "topic": state["topic"].strip(),
        "level": state["level"]
    }



def generate_lesson(state: StudyState):
    prompt = f"""
You are an expert teacher who creates well-structured study lessons.

Teach the following topic:
Topic: {state['topic']}
Student Level: {state['level']}

Follow these instructions:
- Use simple language suitable for the student's level.
- Explain concepts step by step.
- Keep paragraphs short and easy to understand.
- Use practical examples.
- Use Python code examples when relevant.
- Explain code examples line by line.
- Avoid unnecessary information.
- Use Markdown formatting.
- Do not combine the entire lesson into one paragraph.

Follow this exact structure:

# {state['topic']}

## 1. Introduction
Briefly introduce the topic and explain why it is useful.

## 2. What is it?
Give a clear definition in simple language.

## 3. Important Concepts
Explain the important concepts using numbered headings or bullet points.

## 4. How does it work?
Explain the working process step by step.

## 5. Practical Example
Give a relevant real-world or programming example.
Include code when appropriate and explain it.

## 6. Common Mistakes
List common mistakes or misunderstandings.

## 7. Key Takeaways
Summarize the most important points in bullet points.

## 8. Quick Revision
Give a short revision paragraph.

Important:
Return only the lesson in Markdown.
Do not generate quiz questions.
Do not include the correct answers to any quiz.
"""

    response = llm.invoke(prompt)

    return {"explanation": response.content}



def generate_quiz(state: StudyState):
    structured_llm = llm.with_structured_output(Quiz)

    prompt = f"""
    You are an expert quiz generator.

    Generate exactly 5 MCQ questions based on this lesson.

    Topic: {state['topic']}
    Level: {state['level']}

    Lesson:
    {state['explanation']}

    STRICT RULES:
    1. Every question must have exactly 4 options.
    2. Options must be stored as complete answer text.
    3. There must be exactly one correct answer.
    4. correct_answer must exactly match one of the options.
    5. Do not include option letters inside the options.
    6. Include a short explanation for each answer.
    """

    response = structured_llm.invoke(prompt)

    return {
        "quiz": [q.model_dump() for q in response.questions]
    }


def evaluate_answers(state: StudyState):
    score = 0
    feedback = []

    for question, answer in zip(state["quiz"], state["answers"]):
        answer = answer.strip().upper()

        if answer not in ["A", "B", "C", "D"]:
            feedback.append({
                "selected": answer,
                "correct": question["correct_answer"],
                "is_correct": False,
                "explanation": "Invalid option selected."
            })
            continue

        index = ord(answer) - ord("A")
        selected = question["options"][index]
        correct = question["correct_answer"]

        is_correct = selected.strip().lower() == correct.strip().lower()

        if is_correct:
            score += 1

        feedback.append({
            "selected": selected,
            "correct": correct,
            "is_correct": is_correct,
            "explanation": question["explanation"]
        })

    return {
        "score": score,
        "feedback": feedback
    }

def show_success(state: StudyState):
    return {
        "status": "passed"
    }


def revise_lesson(state: StudyState):
    prompt = f"""
    The student needs revision on {state['topic']}.

    Original lesson:
    {state['explanation']}

    Quiz feedback:
    {state['feedback']}

    Explain the important concepts again
    using simple language and examples.
    """

    response = llm.invoke(prompt)

    return {
        "status": "revision_required",
        "explanation": response.content
    }


def route_after_evaluation(state: StudyState):
    if state["score"] >= 4:
        return "pass"
    return "revision"


def show_success(state: StudyState):
    return {"status": "passed"}



def revise_lesson(state: StudyState):
    # Identify questions the student answered incorrectly
    weak_areas = []

    for index, item in enumerate(state["feedback"], start=1):
        if not item["is_correct"]:
            weak_areas.append({
                "question_number": index,
                "student_answer": item["selected"],
                "correct_answer": item["correct"],
                "explanation": item["explanation"]
            })

    prompt = f"""
You are a friendly Python programming tutor.

The student needs revision on the topic: {state['topic']}

Student's learning level: {state['level']}

Original lesson:
{state['explanation']}

Incorrect answers and feedback:
{weak_areas}

Create a structured revision lesson using the following exact Markdown format.

# Revision: {state['topic']}

## 1. What You Need to Improve
- Identify the concepts the student struggled with.
- Explain why these concepts need revision.

## 2. Concept-by-Concept Explanation
- Explain each weak concept separately.
- Use simple language suitable for the student's level.
- Include practical examples.

## 3. Practical Python Example
- Provide a relevant Python code example.
- Use a fenced Python code block.
- Keep the example beginner-friendly.

## 4. Code Explanation
- Explain the code step by step.
- Describe what each important line does.

## 5. Common Mistakes
- List common mistakes related to these concepts.
- Explain how to avoid them.

## 6. Key Takeaways
- Summarize the most important points.
- Use short bullet points.

## 7. Quick Revision Questions
- Generate 3 short questions.
- Do not provide their answers immediately.

Important instructions:
- Always use the headings above in the same order.
- Use proper Markdown formatting.
- Use bullet points instead of long paragraphs.
- Do not combine multiple sections.
- Keep explanations clear and easy to understand.
- Focus more on concepts the student answered incorrectly.
- If the student answered every question correctly, provide a general topic revision.
"""

    response = llm.invoke(prompt)

    return {
        "status": "revision_required",
        "explanation": response.content
    }
