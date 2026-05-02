from fastapi import APIRouter

from vgc_coach.config import get_settings

router = APIRouter()


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@router.get("/info")
def info() -> dict[str, str]:
    settings = get_settings()
    return {
        "environment": settings.environment,
        "data_dir": str(settings.data_dir),
        "reports_dir": str(settings.reports_dir),
        "db_path": str(settings.db_path),
    }
