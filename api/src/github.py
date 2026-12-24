"""Reads from the API of GitHub, and remembers the answers for a while."""

import asyncio
import re
from typing import Any

import httpx2 as httpx
from cachetools import TTLCache
from loguru import logger
from src.config import get_settings
from src.mocks import GH_REPOSITORIES, USER_DATA
from src.schemas import Repository, User

API_URL = "https://api.github.com"
PAGE_SIZE = 100
MAX_REPOSITORIES = 300
CACHE_SECONDS = 60 * 60

# Letters, numbers and hyphens, and underscores in the accounts that a company manages
USERNAME = re.compile(r"[a-z\d][a-z\d_-]{0,38}", re.IGNORECASE)

_users: TTLCache[str, User] = TTLCache(maxsize=1000, ttl=CACHE_SECONDS)
_repositories: TTLCache[str, list[Repository]] = TTLCache(
    maxsize=200, ttl=CACHE_SECONDS
)


class GitHubError(Exception):
    """GitHub could not answer. The message is safe to show."""

    def __init__(self, status_code: int, message: str) -> None:
        super().__init__(message)
        self.status_code = status_code
        self.message = message


class NotFoundError(GitHubError):
    def __init__(self) -> None:
        super().__init__(404, "Not Found")


def clear_cache() -> None:
    _users.clear()
    _repositories.clear()


def _client() -> httpx.AsyncClient:
    headers = {
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "gh-viz",
    }
    if token := get_settings().github_token:
        headers["Authorization"] = f"Bearer {token}"
    return httpx.AsyncClient(base_url=API_URL, headers=headers, timeout=8)


async def _get(client: httpx.AsyncClient, path: str, **params: Any) -> Any:
    try:
        response = await client.get(path, params=params)
    except httpx.HTTPError as error:
        logger.warning("GitHub did not answer: {}", type(error).__name__)
        raise GitHubError(504, "GitHub did not answer in time.") from error

    if response.status_code == 404:
        raise NotFoundError
    if response.status_code in (403, 429):
        logger.warning("GitHub refused the request: {}", response.status_code)
        raise GitHubError(503, "Too many requests to GitHub. Try again in a while.")
    if response.is_error:
        logger.error("GitHub answered {}", response.status_code)
        raise GitHubError(502, "GitHub could not answer.")
    return response.json()


def _check(username: str) -> str:
    """The name goes into the address of a request that has our token."""
    if not USERNAME.fullmatch(username):
        raise NotFoundError
    return username.lower()


async def get_user(username: str) -> User:
    username = _check(username)
    if get_settings().uses_sample_data:
        return User(**USER_DATA)
    if username in _users:
        return _users[username]

    async with _client() as client:
        user = User(**await _get(client, f"/users/{username}"))
    _users[username] = user
    return user


async def get_repositories(username: str) -> list[Repository]:
    """The most recently updated ones, up to MAX_REPOSITORIES."""
    username = _check(username)
    if get_settings().uses_sample_data:
        return [Repository(**repository) for repository in GH_REPOSITORIES]
    if username in _repositories:
        return _repositories[username]

    async with _client() as client:

        async def get_page(page: int) -> list[dict[str, Any]]:
            return await _get(
                client,
                f"/users/{username}/repos",
                sort="updated",
                per_page=PAGE_SIZE,
                page=page,
            )

        data = await get_page(1)
        if len(data) == PAGE_SIZE:
            last_page = MAX_REPOSITORIES // PAGE_SIZE
            pages = await asyncio.gather(*map(get_page, range(2, last_page + 1)))
            for page in pages:
                data.extend(page)

    # A repository that changes between two pages comes in both
    unique = {repository["id"]: repository for repository in data}
    repositories = [Repository(**repository) for repository in unique.values()]
    _repositories[username] = repositories
    return repositories
