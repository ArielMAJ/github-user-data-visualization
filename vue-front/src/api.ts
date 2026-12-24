import type { GitHubRepo, GitHubUser } from "./types";

/** How many repositories the API gives at most */
export const MAX_REPOS = 300;

/** What to tell the person is chosen by the status, as the API answers in English */
export class ApiError extends Error {
  constructor(readonly status: number) {
    super(`The API answered ${status}`);
  }
}

const get = async <T>(path: string, signal: AbortSignal): Promise<T> => {
  const url = new URL(path, import.meta.env.VUE_APP_BACKEND_ROOT_ENDPOINT);
  const response = await fetch(url, { signal });
  if (response.ok) return response.json() as Promise<T>;
  throw new ApiError(response.status);
};

export const getUser = (username: string, signal: AbortSignal) =>
  get<GitHubUser>(`users/${encodeURIComponent(username)}`, signal);

export const getRepos = (username: string, signal: AbortSignal) =>
  get<GitHubRepo[]>(
    `${encodeURIComponent(username)}/repos/${MAX_REPOS}`,
    signal,
  );
