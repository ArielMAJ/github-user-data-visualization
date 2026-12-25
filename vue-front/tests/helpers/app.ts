import { afterEach, beforeEach, expect, vi } from "vitest";
import { createApp, type App } from "vue";

import type { GitHubRepo, GitHubUser } from "../../src/types";

/**
 * Opens the whole website and uses it like a person: by what is written on the screen. Only the API is replaced, by
 * answers written in each test.
 */

type Change = (event: { matches: boolean }) => void;

/** How the device of the person is */
export const device = {
  isDark: false,
  isStill: false,
  isPhone: false,
  languages: ["en"],
  changes: [] as Change[],
};

/** What the page uses and the browser of these tests doesn't have */
const fillBrowser = () => {
  Object.assign(HTMLElement.prototype, {
    setPointerCapture: () => undefined,
    animate: () => ({ finished: Promise.resolve(), cancel: () => undefined }),
    getAnimations: () => [],
  });
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(private readonly tell: () => void) {}
      observe = () => this.tell();
      disconnect = () => undefined;
    },
  );
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches:
      (device.isDark && query.includes("dark")) ||
      (device.isStill && query.includes("reduced-motion")) ||
      (device.isPhone && query.includes("coarse")),
    addEventListener: (_: string, change: Change) =>
      device.changes.push(change),
  }));
  vi.spyOn(navigator, "languages", "get").mockImplementation(
    () => device.languages,
  );
  vi.stubGlobal(
    "fetch",
    (url: URL, { signal }: { signal: AbortSignal }) =>
      new Promise<Response>((resolve, reject) => {
        const request = { path: url.pathname, resolve, reject };
        asked.push(request);
        signal.addEventListener("abort", () => {
          asked = asked.filter((other) => other !== request);
          reject(new DOMException("Aborted", "AbortError"));
        });
      }),
  );
};

let asked: {
  path: string;
  resolve: (response: Response) => void;
  reject: (reason: Error) => void;
}[] = [];
let app: App | undefined;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Lets the page finish what it is doing, also what fades. It can't wait for the API, which only answers when told. */
export const settle = () => wait(80);

/** As in a new tab, which remembers nothing besides what the browser keeps */
export const openApp = async (address = "/") => {
  app?.unmount();
  history.replaceState(null, "", address);
  vi.resetModules();
  const [{ default: root }, { i18n }, { router }] = await Promise.all([
    import("../../src/App.vue"),
    import("../../src/i18n"),
    import("../../src/router"),
  ]);
  const place = document.createElement("div");
  document.body.replaceChildren(place);
  app = createApp(root).use(i18n).use(router);
  app.mount(place);
  await settle();
};

/** What the page is waiting for now */
export const asking = () => asked.map(({ path }) => path);

const take = (path: string) => {
  const request = asked.find((other) => other.path === path);
  if (!request)
    throw new Error(`Didn't ask for ${path}, but for ${asking().join(", ")}`);
  asked = asked.filter((other) => other !== request);
  return request;
};

export const answer = async (path: string, body: unknown) => {
  take(path).resolve(Response.json(body));
  await settle();
};

/** The API refuses it. With 0, it didn't even answer. */
export const refuse = async (path: string, status: number) => {
  const { resolve, reject } = take(path);
  if (status) resolve(Response.json({ message: "Some detail" }, { status }));
  else reject(new TypeError("Failed to fetch"));
  await settle();
};

/** The account doesn't exist, so neither do its repositories */
export const refuseAll = async (status = 404) => {
  for (const path of asking()) await refuse(path, status);
};

export const ana: GitHubUser = {
  login: "Ana",
  name: "Ana Souza",
  avatar_url: "https://avatars.githubusercontent.com/u/1?v=4",
  html_url: "https://github.com/Ana",
  blog: "ana.dev",
  bio: "Builds things",
  company: "Lab",
  location: "Bahia",
  twitter_username: null,
  followers: 12_345,
  following: 7,
  public_repos: 2,
  created_at: "2015-03-04T12:00:00Z",
};

let nextId = 1;
export const repo = (
  name: string,
  data: Partial<GitHubRepo> = {},
): GitHubRepo => ({
  id: nextId++,
  name,
  html_url: `https://github.com/Ana/${name}`,
  description: null,
  language: null,
  topics: [],
  stargazers_count: 0,
  forks_count: 0,
  open_issues_count: 0,
  created_at: "2024-01-01T12:00:00Z",
  pushed_at: null,
  allow_forking: true,
  archived: false,
  disabled: false,
  fork: false,
  has_discussions: false,
  has_downloads: true,
  has_issues: true,
  has_pages: false,
  has_projects: true,
  has_wiki: true,
  is_template: false,
  web_commit_signoff_required: false,
  ...data,
});

/** Opens the page of an account that was already found */
export const openAccount = async (
  repos: GitHubRepo[],
  view = "repositories",
  user = ana,
) => {
  await openApp(`/?user=${user.login}&view=${view}`);
  await answer(`/users/${user.login}`, user);
  await answer(`/${user.login}/repos/300`, repos);
};

const clean = (text: string | null) => (text ?? "").replace(/\s+/g, " ").trim();
const nameOf = (element: Element) =>
  clean(element.getAttribute("aria-label") ?? element.textContent);

export const all = <T extends HTMLElement>(selector: string) =>
  [...document.querySelectorAll<T>(selector)].filter(
    (element) => !element.closest('[inert]:not([inert="false"])'),
  );
export const texts = (selector: string) =>
  all(selector).map((element) => clean(element.textContent));

export const find = <T extends HTMLElement>(selector: string, name: string) => {
  const found = all<T>(selector).find((element) => nameOf(element) === name);
  if (found) return found;
  throw new Error(`No "${name}". There are: ${all(selector).map(nameOf)}`);
};

export const press = async (name: string) => {
  find("button, a", name).click();
  await settle();
};

export const type = async (name: string, text: string) => {
  const input = find<HTMLInputElement>("input", name);
  input.value = text;
  input.dispatchEvent(new Event("input"));
  await settle();
};

export const search = async (name: string) => {
  await type("GitHub username", name);
  await press("Search");
};

export const page = () => texts("body > div")[0] ?? "";
export const address = () => location.pathname + location.search;

/** To call once in each file */
export const useApp = () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    delete document.documentElement.dataset.mode;
    Object.assign(device, {
      isDark: false,
      isStill: false,
      isPhone: false,
      languages: ["en"],
      changes: [],
    });
    asked = [];
    fillBrowser();
  });
  afterEach(() => {
    app?.unmount();
    app = undefined;
    // Nothing was asked to the API without the test knowing
    expect(asking()).toEqual([]);
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });
};
