# AI Study Assistant 🎓

An AI-powered learning application built with **Python, FastAPI, LangGraph, Groq, SQLite, and React**. It generates personalized lessons and quizzes, evaluates student performance, and provides revision recommendations based on quiz results.

## 🚀 Features

- **AI Lesson Generation:** Generate structured lessons based on a selected topic and difficulty level.
- **Automatic Quiz Generation:** Generate 5 multiple-choice questions with 4 options each.
- **Quiz Evaluation:** Automatically evaluate submitted answers and calculate scores.
- **Conditional Workflow:** Students pass with a score of 4/5 or higher; otherwise, they receive revision content.
- **Revision System:** Generate additional explanations for topics where students need improvement.
- **Quiz History:** Save and access previously generated quizzes and attempts.
- **Progress Tracking:** View scores, average performance, and topic-wise progress.
- **Dashboard:** Display learning statistics and recent activity.
- **Persistent Workflow State:** Use LangGraph SQLite checkpointer to save workflow checkpoints.

## 🛠️ Technology Stack

### Backend
- Python
- FastAPI
- Pydantic
- LangGraph
- LangChain
- Groq LLM
- SQLAlchemy
- SQLite
- Uvicorn

### Frontend
- React
- Vite
- Tailwind CSS
- Framer Motion
- Axios
- React Router
- React Markdown
- Lucide React

### AI & Workflow
- LangGraph StateGraph
- LLM-powered nodes
- Conditional routing
- Structured LLM output
- SQLite Checkpointing

## 🏗️ Project Architecture

```text
AI Study Assistant
│
├── Frontend (React + Vite)
│   ├── Dashboard
│   ├── Learn
│   ├── Quiz
│   ├── My Quizzes
│   └── Progress
│
├── Backend (FastAPI)
│   ├── API Routes
│   ├── Pydantic Schemas
│   ├── Database Layer
│   └── Services
│
├── AI Workflow (LangGraph)
│   ├── Analyze Topic
│   ├── Generate Lesson
│   ├── Generate Quiz
│   ├── Evaluate Answers
│   ├── Conditional Routing
│   └── Revision / Success
│
└── Database
    ├── SQLite Application Database
    └── LangGraph Checkpoint Database
```

## 🔄 Application Workflow

1. Student selects a topic and difficulty level.
2. Frontend sends a request to the FastAPI backend.
3. LangGraph initializes the study state.
4. The topic is analyzed.
5. Groq LLM generates a structured lesson.
6. Groq LLM generates a multiple-choice quiz.
7. The lesson and quiz session are saved in SQLite.
8. Student submits quiz answers.
9. LangGraph evaluates the answers.
10. Conditional routing checks the score:
    - **Score ≥ 4:** Student passes.
    - **Score < 4:** Revision content is generated.
11. Quiz attempts and performance are saved for progress tracking.

## 📂 Project Structure

```text
ai-study-assistant/
│
├── app/
│   ├── main.py
│   ├── cli.py
│   ├── database.py
│   ├── models.py
│   │
│   ├── api/
│   │   ├── routes.py
│   │   └── schemas.py
│   │
│   ├── graph/
│   │   ├── state.py
│   │   ├── nodes.py
│   │   ├── schemas.py
│   │   ├── workflow.py
│   │   ├── evaluation_workflow.py
│   │   ├── checkpoint_practice.py
│   │   └── checkpoint_resume.py
│   │
│   └── services/
│       └── llm.py
│
├── frontend-react/
│
├── tests/
│
├── .env.example
├── .gitignore
├── requirements.txt
└── README.md
```
