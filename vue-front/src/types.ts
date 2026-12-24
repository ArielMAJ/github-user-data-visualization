/** What the API answers about an account */
export interface GitHubUser {
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
  blog: string | null;
  bio: string | null;
  company: string | null;
  location: string | null;
  twitter_username: string | null;
  followers: number;
  following: number;
  public_repos: number;
  created_at: string;
}

/** The settings of a repository that have a chart */
export interface RepositorySettings {
  allow_forking: boolean;
  archived: boolean;
  disabled: boolean;
  fork: boolean;
  has_discussions: boolean;
  has_downloads: boolean;
  has_issues: boolean;
  has_pages: boolean;
  has_projects: boolean;
  has_wiki: boolean;
  is_template: boolean;
  web_commit_signoff_required: boolean;
}

/** What the API answers about a repository */
export interface GitHubRepo extends RepositorySettings {
  id: number;
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  topics: string[];
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  created_at: string;
  pushed_at: string | null;
}

/** A row or a column of a chart */
export interface Bar {
  name: string;
  value: number;
}
