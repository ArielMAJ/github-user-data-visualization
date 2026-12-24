"""
Tests of the API with the sample data, so they don't call GitHub.
"""

import pytest
from fastapi.testclient import TestClient
from src import main


@pytest.fixture(name="client")
def client_fixture(monkeypatch):
    async def no_wait(_):
        return None

    monkeypatch.setattr(main.asyncio, "sleep", no_wait)
    with TestClient(main.app) as client:
        yield client


def test_user(client):
    response = client.get("/users/arielmaj")
    assert response.status_code == 200
    assert response.json()["login"] == "ArielMAJ"


@pytest.mark.parametrize("amount", [10, 300])
def test_repositories(client, amount):
    response = client.get(f"/arielmaj/repos/{amount}")
    assert response.status_code == 200
    assert len(response.json()) == min(amount, len(main.GH_REPOSITORIES))


def test_plot(client):
    response = client.get("/arielmaj/repos/plot/fork")
    assert response.status_code == 200
    [plot] = response.json()
    assert plot["labels"] == ["Fork", "Otherwise"]
    assert sum(plot["values"]) == len(main.GH_REPOSITORIES)
