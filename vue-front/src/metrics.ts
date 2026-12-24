import type { Bar, GitHubRepo, RepositorySettings } from "./types";

const MAX_BARS = 8;

const countBy = (values: string[]): Bar[] => {
  const counts = new Map<string, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts].map(([name, value]) => ({ name, value }));
};

const top = (bars: Bar[]): Bar[] =>
  [...bars].sort((a, b) => b.value - a.value).slice(0, MAX_BARS);

export const sum = (
  repos: GitHubRepo[],
  key: "stargazers_count" | "forks_count" | "open_issues_count",
) => repos.reduce((total, repo) => total + repo[key], 0);

const withoutForks = (repos: GitHubRepo[]) =>
  repos.filter((repo) => !repo.fork);

export const topLanguages = (repos: GitHubRepo[]): Bar[] =>
  top(countBy(withoutForks(repos).flatMap((repo) => repo.language ?? [])));

export const mostStarred = (repos: GitHubRepo[]): Bar[] =>
  top(
    repos
      .filter((repo) => repo.stargazers_count > 0)
      .map((repo) => ({ name: repo.name, value: repo.stargazers_count })),
  );

/** A topic that is used only once says nothing about the account */
export const topTopics = (repos: GitHubRepo[]): Bar[] =>
  top(
    countBy(repos.flatMap((repo) => repo.topics)).filter(
      ({ value }) => value > 1,
    ),
  );

/** With the years that had none, so the gaps show */
export const createdPerYear = (repos: GitHubRepo[]): Bar[] => {
  const years = withoutForks(repos).map((repo) =>
    new Date(repo.created_at).getUTCFullYear(),
  );
  if (!years.length) return [];
  const first = Math.min(...years);
  const counts = new Map(
    countBy(years.map(String)).map(({ name, value }) => [name, value]),
  );
  return Array.from({ length: Math.max(...years) - first + 1 }, (_, index) => {
    const name = String(first + index);
    return { name, value: counts.get(name) ?? 0 };
  });
};

export const lastPush = (repos: GitHubRepo[]): string | null =>
  repos
    .flatMap((repo) => repo.pushed_at ?? [])
    .sort()
    .at(-1) ?? null;

export const settings: { key: keyof RepositorySettings; label: string }[] = [
  { key: "fork", label: "Are forks" },
  { key: "archived", label: "Archived" },
  { key: "is_template", label: "Are templates" },
  { key: "has_pages", label: "Have a website on Pages" },
  { key: "has_discussions", label: "Have discussions" },
  { key: "has_issues", label: "Have issues" },
  { key: "has_projects", label: "Have projects" },
  { key: "has_wiki", label: "Have a wiki" },
  { key: "has_downloads", label: "Have downloads" },
  { key: "allow_forking", label: "Allow forks" },
  { key: "web_commit_signoff_required", label: "Require commit sign-off" },
  { key: "disabled", label: "Disabled" },
];
