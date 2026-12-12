"""FastAPI application entry point.

Run with: uvicorn app.main:app --reload --port 8000
"""

import logging
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.routers import calendar, health, passwords, subscriptions
from db.session import create_all_tables

logger = logging.getLogger("uvicorn.error")


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    if create_all_tables():
        logger.info("Database tables are up to date.")
    else:
        logger.warning("Database unreachable at startup; tables were not created.")
    yield


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(title=settings.app_name, version="0.1.0", lifespan=lifespan)

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(health.router, prefix="/api")
    app.include_router(calendar.router, prefix="/api")
    app.include_router(subscriptions.router, prefix="/api")
    app.include_router(passwords.router, prefix="/api")

    return app


app = create_app()
