from pathlib import Path

from vgc_coach.config import get_settings


def get_database_path() -> Path:
    """Return the configured database path without initializing a database yet."""

    return get_settings().db_path
