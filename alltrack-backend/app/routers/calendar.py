"""Calendar and to-do endpoints. Placeholder until the data model is designed."""

from fastapi import APIRouter

router = APIRouter(prefix="/calendar", tags=["calendar"])


@router.get("/events")
def list_events() -> list:
    return []


@router.get("/todos")
def list_todos() -> list:
    return []
