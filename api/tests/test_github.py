"""Tests of what is asked to GitHub, with its answers simulated."""

import httpx2 as httpx
import pytest
from fastapi.testclient import TestClient
from src import github, main
from src.config import Settings
from src.mocks import GH_REPOSITORIES, USER_DATA

TOKEN = "secret-token"


class FakeGitHub:
    def __init__(self):
        self.requests: list[httpx.Request] = []
        self.answer = lambda request: httpx.Response(200, json=USER_DATA)

    def __call__(self, request: httpx.Request) -> httpx.Response:
        self.requests.append(request)
        return self.answer(request)


@pytest.fixture(name="fake")
def fake_fixture(monkeypatch):
    fake = FakeGitHub()
    settings = Settings(environment="PROD", github_token=TOKEN)
    client_class = httpx.AsyncClient
    monkeypatch.setattr(github, "get_settings", lambda: settings)
    monkeypatch.setattr(
        github.httpx,
        "AsyncClient",
        lambda **options: client_class(**options, transport=httpx.MockTransport(fake)),
    )
    github.clear_cache()
    yield fake
    github.clear_cache()


@pytest.fixture(name="client")
def client_fixture(fake):
    return TestClient(main.app)


def repositories(first: int, amount: int) -> list[dict]:
    return [GH_REPOSITORIES[0] | {"id": first + i} for i in range(amount)]


def test_user_is_asked_once(client, fake):
    for username in ("octocat", "OctoCat"):
        assert client.get(f"/users/{username}").status_code == 200
    [request] = fake.requests
    assert request.url.path == "/users/octocat"
    assert request.headers["Authorization"] == f"Bearer {TOKEN}"


def test_invalid_username_is_not_asked(client, fake):
    assert client.get("/users/a%3Fb").json() == {"message": "Not Found"}
    assert not fake.requests


@pytest.mark.parametrize(
    ("status", "expected"), [(404, 404), (403, 503), (429, 503), (500, 502)]
)
def test_errors_are_not_remembered(client, fake, status, expected):
    works = fake.answer
    fake.answer = lambda _: httpx.Response(status, json={"message": TOKEN})
    response = client.get("/users/octocat")
    assert response.status_code == expected
    assert response.headers["Cache-Control"] == "no-store"
    assert TOKEN not in response.text

    fake.answer = works
    assert client.get("/users/octocat").status_code == 200


def test_timeout(client, fake):
    def fail(request):
        raise httpx.ConnectTimeout("slow", request=request)

    fake.answer = fail
    assert client.get("/users/octocat").status_code == 504


@pytest.mark.parametrize(
    ("total", "expected", "pages"),
    [(30, 30, 1), (100, 100, 3), (250, 250, 3), (900, 300, 3)],
)
def test_repository_pages(client, fake, total, expected, pages):
    def answer(request):
        start = (int(request.url.params["page"]) - 1) * 100
        return httpx.Response(
            200, json=repositories(start, max(0, min(100, total - start)))
        )

    fake.answer = answer
    assert len(client.get("/octocat/repos/300").json()) == expected
    assert len(client.get("/octocat/repos/10").json()) == 10
    assert len(fake.requests) == pages


def test_token_is_not_in_the_settings_text():
    assert TOKEN not in repr(Settings(github_token=TOKEN))
