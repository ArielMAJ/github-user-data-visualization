"""API of the GitHub user data visualization."""

from enum import StrEnum
from typing import Annotated

import uvicorn
from fastapi import FastAPI, Path, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import JSONResponse
from src.config import get_settings
from src.github import (
    MAX_REPOSITORIES,
    GitHubError,
    get_repositories,
    get_user,
)
from src.schemas import Message, Repository, User

app = FastAPI(
    title="GitHub user data visualization",
    responses={404: {"model": Message}, 502: {"model": Message}},
)
app.add_middleware(GZipMiddleware, minimum_size=1000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=get_settings().allowed_origins,
    allow_methods=["GET"],
)


class Setting(StrEnum):
    """The settings of a repository that have a chart."""

    ALLOW_FORKING = "allow_forking"
    ARCHIVED = "archived"
    DISABLED = "disabled"
    FORK = "fork"
    HAS_DISCUSSIONS = "has_discussions"
    HAS_DOWNLOADS = "has_downloads"
    HAS_ISSUES = "has_issues"
    HAS_PAGES = "has_pages"
    HAS_PROJECTS = "has_projects"
    HAS_WIKI = "has_wiki"
    IS_TEMPLATE = "is_template"
    WEB_COMMIT_SIGNOFF_REQUIRED = "web_commit_signoff_required"


@app.exception_handler(GitHubError)
async def handle_github_error(_: Request, error: GitHubError) -> JSONResponse:
    # Never kept, so the next try can work
    return JSONResponse(
        {"message": error.message},
        status_code=error.status_code,
        headers={"Cache-Control": "no-store"},
    )


def keep_for_an_hour(response: Response) -> None:
    """The network of Vercel answers repeated requests without running the API."""
    response.headers["Cache-Control"] = (
        "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400"
    )
    response.headers["X-Content-Type-Options"] = "nosniff"


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "healthy"}


@app.get("/users/{username}")
async def user_data(username: str, response: Response) -> User:
    user = await get_user(username)
    keep_for_an_hour(response)
    return user


@app.get("/{username}/repos/{amount}")
async def repository_data(
    username: str,
    amount: Annotated[int, Path(ge=1, le=MAX_REPOSITORIES)],
    response: Response,
) -> list[Repository]:
    repositories = await get_repositories(username)
    keep_for_an_hour(response)
    return repositories[:amount]


@app.get("/{username}/repos/plot/{information}")
async def repository_plot_data(
    username: str, information: Setting, response: Response
) -> list[dict]:
    """How many repositories have the setting, as a chart for Plotly."""
    repositories = await get_repositories(username)
    count = sum(getattr(repository, information) for repository in repositories)
    keep_for_an_hour(response)
    return [
        {
            "values": [count, len(repositories) - count],
            "labels": [information.capitalize().replace("_", " "), "Otherwise"],
            "type": "pie",
            "hole": ".4",
            "marker": {"colors": ["rgb(255, 127, 14)", "rgb(31, 119, 180)"]},
        }
    ]


if __name__ == "__main__":
    uvicorn.run(
        "src.main:app",
        host=get_settings().host,
        port=get_settings().port,
        reload=True,
    )
