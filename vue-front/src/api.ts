import type { GitHubRepo, GitHubUser } from "./types";

/** How many repositories the API gives at most */
export const MAX_REPOS = 300;

/** The message can be shown */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

const get = async <T>(path: string, signal: AbortSignal): Promise<T> => {
  const url = new URL(path, import.meta.env.VUE_APP_BACKEND_ROOT_ENDPOINT);
  const response = await fetch(url, { signal });
  if (response.ok) return response.json() as Promise<T>;

  const body = (await response.json().catch(() => null)) as {
    message?: unknown;
  } | null;
  throw new ApiError(
    response.status,
    typeof body?.message === "string"
      ? body.message
      : "The server could not answer.",
  );
};

export const getUser = (username: string, signal: AbortSignal) =>
  get<GitHubUser>(`users/${encodeURIComponent(username)}`, signal);

export const getRepos = (username: string, signal: AbortSignal) =>
  get<GitHubRepo[]>(
    `${encodeURIComponent(username)}/repos/${MAX_REPOS}`,
    signal,
  );
