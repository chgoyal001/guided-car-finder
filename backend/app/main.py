"""Guided Car Finder API — FastAPI application entrypoint."""
from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import init_db
from app.routes import cars, recommend


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()  # create + seed the SQLite database on startup
    yield


app = FastAPI(title="Guided Car Finder API", version="1.0.0", lifespan=lifespan)

# The Vite dev server proxies /api, so requests are same-origin in practice;
# this also allows hitting the API directly from the dev server during testing.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health() -> dict:
    """Liveness probe — returns {"status": "ok"} when the API is up."""
    return {"status": "ok"}


app.include_router(cars.router, prefix="/api")
app.include_router(recommend.router, prefix="/api")
