ifneq ("$(wildcard .env)","")
	include .env
	export
endif


up-api:
	poetry run python -m src.main

install:
	pip install poetry
	poetry install
	poetry run pre-commit install

test:
	poetry run pytest

pre-commit:
	poetry run pre-commit run --config ./.pre-commit-config.yaml

patch:
	poetry version patch
	git add pyproject.toml

minor:
	poetry version minor
	git add pyproject.toml
