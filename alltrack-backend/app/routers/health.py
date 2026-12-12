from fastapi import APIRouter

from db.session import database_is_reachable
from app.schemas.health import HealthResponse

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthResponse)
def read_health() -> HealthResponse:
    return HealthResponse(
        status="ok",
        database="connected" if database_is_reachable() else "unavailable",
    )
