from functools import lru_cache
from pathlib import Path
import os

from dotenv import load_dotenv
from pydantic import BaseModel, Field

load_dotenv()


class Settings(BaseModel):
    environment: str = Field(default="development")
    data_dir: Path = Field(default=Path("data"))
    reports_dir: Path = Field(default=Path("reports"))
    db_path: Path = Field(default=Path("data") / "vgc_coach.db")


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings(
        environment=os.getenv("VGC_COACH_ENV", "development"),
        data_dir=Path(os.getenv("VGC_COACH_DATA_DIR", "data")),
        reports_dir=Path(os.getenv("VGC_COACH_REPORTS_DIR", "reports")),
        db_path=Path(os.getenv("VGC_COACH_DB_PATH", "data/vgc_coach.db")),
    )
