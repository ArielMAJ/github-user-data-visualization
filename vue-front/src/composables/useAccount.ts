import { shallowRef, watch, type Ref } from "vue";

import { ApiError, getRepos, getUser } from "../api";
import type { Message } from "../i18n/texts";
import type { GitHubRepo, GitHubUser } from "../types";

const messages: Record<number, Message["key"]> = {
  0: "app.errors.offline",
  429: "app.errors.busy",
  503: "app.errors.busy",
};

/** How long the first page takes to become the results. See lib/useMove.ts */
const MOVING_MS = 520;
/** What comes this fast is there before anything is seen */
const AT_ONCE_MS = 100;

type Account = { user: GitHubUser; repos: GitHubRepo[] };

/** The accounts already seen, which show at once. For as long as the browser keeps the answers of the API */
const KEEP_MS = 5 * 60 * 1000;
const MAX_KEPT = 30;
const kept = new Map<string, Account & { until: number }>();

const recall = (name: string): Account | undefined => {
  const account = kept.get(name.toLowerCase());
  return account && account.until > Date.now() ? account : undefined;
};

const keep = (name: string, account: Account) => {
  const key = name.toLowerCase();
  kept.delete(key);
  kept.set(key, { ...account, until: Date.now() + KEEP_MS });
  const [oldest] = kept.keys();
  if (kept.size > MAX_KEPT && oldest !== undefined) kept.delete(oldest);
};

/** Loads the account each time that the name changes, and drops what was still loading */
export const useAccount = (username: Ref<string>) => {
  const user = shallowRef<GitHubUser | null>(null);
  const repos = shallowRef<GitHubRepo[] | null>(null);
  const error = shallowRef<Message | null>(null);
  const canRetry = shallowRef(true);
  let controller: AbortController | undefined;

  const load = async (isMoving = false) => {
    controller?.abort();
    const name = username.value;
    const known = recall(name);
    user.value = known?.user ?? null;
    repos.value = known?.repos ?? null;
    error.value = null;
    if (!name || known) return;

    const { signal } = (controller = new AbortController());
    const start = performance.now();
    // Changing the results while the page moves would make it shake
    const settle = async () => {
      const passed = performance.now() - start;
      if (isMoving && passed > AT_ONCE_MS)
        await new Promise((resolve) => setTimeout(resolve, MOVING_MS - passed));
      return !signal.aborted;
    };
    try {
      const [foundUser, foundRepos] = await Promise.all([
        getUser(name, signal).then(async (data) => {
          if (await settle()) user.value = data;
          return data;
        }),
        getRepos(name, signal).then(async (data) => {
          if (await settle()) repos.value = data;
          return data;
        }),
      ]);
      keep(name, { user: foundUser, repos: foundRepos });
    } catch (reason) {
      if (!(await settle())) return;
      const status = reason instanceof ApiError ? reason.status : 0;
      canRetry.value = status !== 404;
      error.value =
        status === 404
          ? { key: "app.errors.notFound", params: { name } }
          : { key: messages[status] ?? "app.errors.unknown" };
    }
  };

  // It only moves when it comes from the first page, which has no name
  watch(username, (_, before) => load(before === ""), { immediate: true });
  return { user, repos, error, canRetry, reload: () => load() };
};
