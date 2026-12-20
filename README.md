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

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/rounakpathekar-gammaedge/AI-Study-Assistant.git

cd AI-Study-Assistant
```

### 2. Create a Python Virtual Environment

```bash
python -m venv .venv
```

Activate it:

**Windows:**

```powershell
.venv\Scripts\activate
```

**Linux / macOS:**

```bash
source .venv/bin/activate
```

### 3. Install Backend Dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure Environment Variables

Create a `.env` file in the project root:

```env
GROQ_API_KEY=your_groq_api_key
```

Never commit your actual `.env` file or API key.

### 5. Run the Backend

```bash
uvicorn app.main:app --reload
```

Backend URL:

```text
http://127.0.0.1:8000
```

Interactive API documentation:

```text
http://127.0.0.1:8000/docs
```

### 6. Run the Frontend

Open another terminal:

```bash
cd frontend-react
npm install
npm run dev
```

Open the frontend at:

```text
http://localhost:5173
```

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/lesson/generate` | Generate a lesson and quiz |
| POST | `/api/lesson/evaluate` | Evaluate quiz answers |
| GET | `/api/lesson/` | Retrieve quiz sessions |
| GET | `/api/lesson/{session_id}/history` | Get quiz attempt history |
| GET | `/api/lesson/{session_id}/progress` | Get session progress |
| GET | `/api/lesson/dashboard` | Get dashboard statistics |
| GET | `/api/lesson/progress` | Get topic-wise progress |
| DELETE | `/api/lesson/{session_id}` | Delete a quiz session |

## 🧠 LangGraph Workflow

The application uses LangGraph to orchestrate the learning process.

**Lesson Generation Workflow:**

```text
START
  |
  v
Analyze Topic
  |
  v
Generate Lesson
  |
  v
Generate Quiz
  |
  v
 END
```

**Quiz Evaluation Workflow:**

```text
START
  |
  v
Evaluate Answers
  |
  v
Conditional Routing
  |
  ├── Score >= 4 --> Success
  |
  └── Score < 4 --> Revision
                         |
                         v
                        END
```

## 💾 Database Design

The application uses SQLite with SQLAlchemy ORM.

### Main Tables

- **quiz_sessions:** Stores generated lessons, topics, difficulty levels, and quiz questions.
- **quiz_attempts:** Stores submitted answers, scores, feedback, and attempt status.

LangGraph uses a separate SQLite checkpointer database to persist graph execution state.

## 🎯 Project Objectives

- Understand practical implementation of LangGraph workflows.
- Integrate Large Language Models into real-world applications.
- Build AI-powered educational workflows.
- Implement conditional routing and structured outputs.
- Manage persistent application data using SQLAlchemy.
- Develop and integrate a full-stack application.



---

⭐ If you find this project useful, consider giving it a star!
