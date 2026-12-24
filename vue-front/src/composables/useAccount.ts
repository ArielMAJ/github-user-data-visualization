import { shallowRef, watch, type Ref } from "vue";

import { ApiError, getRepos, getUser } from "../api";
import type { Message } from "../i18n/texts";
import type { GitHubRepo, GitHubUser } from "../types";

const messages: Record<number, Message["key"]> = {
  0: "app.errors.offline",
  429: "app.errors.busy",
  503: "app.errors.busy",
};

/** Loads the account each time that the name changes, and drops what was still loading */
export const useAccount = (username: Ref<string>) => {
  const user = shallowRef<GitHubUser | null>(null);
  const repos = shallowRef<GitHubRepo[] | null>(null);
  const error = shallowRef<Message | null>(null);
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
      const status = reason instanceof ApiError ? reason.status : 0;
      canRetry.value = status !== 404;
      error.value =
        status === 404
          ? { key: "app.errors.notFound", params: { name: username.value } }
          : { key: messages[status] ?? "app.errors.unknown" };
    }
  };

  watch(username, load, { immediate: true });
  return { user, repos, error, canRetry, reload: load };
};
