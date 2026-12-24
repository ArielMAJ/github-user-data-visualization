"""What the API answers: only the fields of GitHub that the app uses."""

from pydantic import BaseModel


class User(BaseModel):
    login: str
    name: str | None = None
    avatar_url: str
    html_url: str
    blog: str | None = None
    bio: str | None = None
    company: str | None = None
    location: str | None = None
    twitter_username: str | None = None
    followers: int
    following: int
    public_repos: int
    created_at: str


class Repository(BaseModel):
    id: int
    name: str
    html_url: str
    description: str | None = None
    language: str | None = None
    topics: list[str] = []
    stargazers_count: int = 0
    forks_count: int = 0
    open_issues_count: int = 0
    created_at: str
    pushed_at: str | None = None
    # Settings, which have a chart each
    allow_forking: bool = False
    archived: bool = False
    disabled: bool = False
    fork: bool = False
    has_discussions: bool = False
    has_downloads: bool = False
    has_issues: bool = False
    has_pages: bool = False
    has_projects: bool = False
    has_wiki: bool = False
    is_template: bool = False
    web_commit_signoff_required: bool = False


class Message(BaseModel):
    message: str
