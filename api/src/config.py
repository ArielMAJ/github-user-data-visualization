"""Settings of the application, which come from the environment."""

import os
from dataclasses import dataclass, field
from functools import lru_cache


def _origins() -> list[str]:
    value = os.getenv(
        "CORS_ALLOWED_ORIGINS",
        "https://gh-viz.artadevs.tech,http://localhost:8080,http://127.0.0.1:8080",
    )
    return [origin.strip() for origin in value.split(",") if origin.strip()]


@dataclass(frozen=True)
class Settings:
    # "DEV" answers sample data, so it works without calling GitHub
    environment: str = field(default_factory=lambda: os.getenv("ENVIRONMENT", "DEV"))
    host: str = field(
        default_factory=lambda: os.getenv("APPLICATION_HOST", "127.0.0.1")
    )
    port: int = field(
        default_factory=lambda: int(os.getenv("APPLICATION_PORT", "3000"))
    )
    # Without it, GitHub only answers 60 requests per hour. Kept out of the logs
    github_token: str = field(
        default_factory=lambda: os.getenv("GITHUB_TOKEN", ""), repr=False
    )
    # Vercel sets it in what it runs
    is_vercel: bool = field(default_factory=lambda: bool(os.getenv("VERCEL")))
    allowed_origins: list[str] = field(default_factory=_origins)

    @property
    def uses_sample_data(self) -> bool:
        return self.environment == "DEV"


@lru_cache
def get_settings() -> Settings:
    return Settings()
