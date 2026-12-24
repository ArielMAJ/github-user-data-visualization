import { shallowRef, watch, type Ref } from "vue";

import { ApiError, getRepos, getUser } from "../api";
import type { GitHubRepo, GitHubUser } from "../types";

/** Loads the account each time that the name changes, and drops what was still loading */
export const useAccount = (username: Ref<string>) => {
  const user = shallowRef<GitHubUser | null>(null);
  const repos = shallowRef<GitHubRepo[] | null>(null);
  const error = shallowRef<string | null>(null);
  const canRetry = shallowRef(true);
  let controller: AbortController | undefined;

  const load = async () => {
    controller?.abort();
    user.value = null;
    repos.value = null;
    error.value = null;
    if (!username.value) return;

    const { signal } = (controller = new AbortController());
    try {
      await Promise.all([
        getUser(username.value, signal).then((data) => {
          if (!signal.aborted) user.value = data;
        }),
        getRepos(username.value, signal).then((data) => {
          if (!signal.aborted) repos.value = data;
        }),
      ]);
    } catch (reason) {
      if (signal.aborted) return;
      canRetry.value = !(reason instanceof ApiError && reason.status === 404);
      if (!(reason instanceof ApiError)) {
        error.value = "Could not reach the server. Check your connection.";
      } else if (reason.status === 404) {
        error.value = `There is no GitHub account called “${username.value}”.`;
      } else {
        error.value = reason.message;
      }
    }
  };

  watch(username, load, { immediate: true });
  return { user, repos, error, canRetry, reload: load };
};
