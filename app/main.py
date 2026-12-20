
from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.api.routes import router
from app.database import Base, engine
from app import models
from fastapi.middleware.cors import CORSMiddleware


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create database tables when application starts
    Base.metadata.create_all(bind=engine)

    yield

    # Close database connections when application shuts down
    engine.dispose()


app = FastAPI(
    title="AI Study Assistant",
    description="An AI-powered learning and quiz application",
    version="1.0.0",
    lifespan=lifespan
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)
# Register API routes
app.include_router(router)


@app.get("/")
def home():
    return {"message": "Welcome to AI Study Assistant API"}
