import type { Data, Layout } from "plotly.js";

/** The fields that the app uses from https://docs.github.com/rest/users/users */
export interface GitHubUser {
  name: string | null;
  avatar_url: string;
  blog: string | null;
  bio: string | null;
  followers: number;
  following: number;
  public_repos: number;
  location: string | null;
  created_at: string;
  html_url: string;
  twitter_username: string | null;
}

/** GitHub answers this instead of the user, such as when it doesn't exist */
export interface GitHubError {
  message: string;
}

/** The fields that the app uses from https://docs.github.com/rest/repos/repos */
export interface GitHubRepo {
  id: number;
  name: string;
  html_url: string;
  fork: boolean;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  created_at: string;
  pushed_at: string | null;
  topics?: string[];
}

/** What the API answers for each donut chart */
export type PieChart = [Data & { labels: string[] }];

export interface Chart {
  id: string;
  title: string;
  data: Data[];
  layout: Partial<Layout>;
}
