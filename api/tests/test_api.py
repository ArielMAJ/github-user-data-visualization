"""Tests of the API with the sample data, so they don't call GitHub."""

import pytest
from fastapi.testclient import TestClient
from src import main
from src.mocks import GH_REPOSITORIES


@pytest.fixture(name="client")
def client_fixture():
    with TestClient(main.app) as client:
        yield client


def test_user(client):
    response = client.get("/users/arielmaj")
    assert response.status_code == 200
    assert response.json()["login"] == "ArielMAJ"
    # Only the fields that the app uses
    assert "events_url" not in response.json()
    assert "s-maxage=3600" in response.headers["Cache-Control"]


@pytest.mark.parametrize("amount", [10, 300])
def test_repositories(client, amount):
    response = client.get(f"/arielmaj/repos/{amount}")
    assert response.status_code == 200
    assert len(response.json()) == min(amount, len(GH_REPOSITORIES))


@pytest.mark.parametrize("amount", [0, -1, 301, "all"])
def test_repositories_with_an_invalid_amount(client, amount):
    assert client.get(f"/arielmaj/repos/{amount}").status_code == 422


def test_plot(client):
    response = client.get("/arielmaj/repos/plot/fork")
    assert response.status_code == 200
    [plot] = response.json()
    assert plot["labels"] == ["Fork", "Otherwise"]
    assert sum(plot["values"]) == len(GH_REPOSITORIES)


def test_plot_only_of_known_settings(client):
    assert client.get("/arielmaj/repos/plot/owner").status_code == 422


@pytest.mark.parametrize("username", ["..", "a%2Fb", "a b", "-a", "a" * 40, "a%3Fb"])
def test_invalid_usernames_do_not_reach_github(client, username):
    assert client.get(f"/users/{username}").status_code in (404, 405)


@pytest.mark.parametrize(
    ("origin", "allowed"),
    [("https://gh-viz.artadevs.tech", True), ("https://evil.example", False)],
)
def test_cors(client, origin, allowed):
    response = client.get("/health", headers={"Origin": origin})
    assert ("access-control-allow-origin" in response.headers) is allowed
