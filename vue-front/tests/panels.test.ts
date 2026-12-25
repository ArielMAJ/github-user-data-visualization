import { describe, expect, it } from "vitest";

import {
  address,
  all,
  ana,
  answer,
  find,
  openAccount,
  openApp,
  page,
  press,
  repo,
  settle,
  texts,
  type,
  useApp,
} from "./helpers/app";

describe("profile", () => {
  useApp();

  it("shows who it is", async () => {
    await openAccount([]);
    expect(texts("article dd")).toEqual(["2", "12.3K", "7"]);
    expect(texts("article li")).toEqual([
      "Lab",
      "Bahia",
      "Since Mar 4, 2015",
      "ana.dev",
    ]);
    expect(find("article a", "ana.dev").getAttribute("href")).toBe(
      "https://ana.dev/",
    );
    expect(all("article img")[0]?.getAttribute("alt")).toBe("Avatar of Ana");
    expect(page()).toContain("This account has no public repositories yet.");
  });

  it("shows only what there is, and never a link that runs code", async () => {
    await openAccount([], "repositories", {
      ...ana,
      name: null,
      bio: null,
      company: null,
      location: null,
      blog: "javascript:alert(1)",
    });
    expect(texts("h2")).toEqual(["Ana"]);
    expect(texts("article li")).toEqual(["Since Mar 4, 2015"]);
    expect(texts("article a")).toEqual(["@Ana (opens GitHub)"]);
  });
});

describe("repositories", () => {
  useApp();

  it("shows each one, without what it doesn't have", async () => {
    await openAccount([
      repo("site", {
        description: "My page",
        language: "Vue",
        stargazers_count: 1,
        forks_count: 1500,
        pushed_at: "2026-12-24T12:00:00Z",
      }),
      repo("empty"),
    ]);
    const [site, empty] = texts("main li").slice(-2);
    expect(site).toBe("siteMy pageVue 1 1,500Dec 24, 2026");
    expect(empty).toBe("empty");
    expect(find("main span", "1 star")).toBeDefined();
    expect(find("main span", "1,500 forks")).toBeDefined();
  });

  it("finds by name, description, language or topic", async () => {
    await openAccount([
      repo("site", { language: "Vue" }),
      repo("api", { description: "Answers in JSON" }),
      repo("tool", { topics: ["cli"] }),
    ]);
    const found = async (words: string) => {
      await type("Filter the repositories", words);
      return texts("main h3");
    };
    expect(await found("SIT")).toEqual(["site"]);
    expect(await found(" json ")).toEqual(["api"]);
    expect(await found("vue")).toEqual(["site"]);
    expect(await found("cli")).toEqual(["tool"]);
    expect(await found("nothing")).toEqual([]);
    expect(page()).toContain("No repository matches “nothing”.");
    expect(await found("")).toHaveLength(3);
  });

  it("shows 12 at a time, and starts again with each filter", async () => {
    await openAccount(
      Array.from({ length: 30 }, (_, index) => repo(`repo-${index}`)),
    );
    expect(texts("main h3")).toHaveLength(12);
    await press("Show more (18 left)");
    await press("Show more (6 left)");
    expect(texts("main h3")).toHaveLength(30);
    expect(page()).not.toContain("Show more");
    await type("Filter the repositories", "repo");
    expect(texts("main h3")).toHaveLength(12);
  });
});

describe("metrics", () => {
  useApp();

  it("shows the numbers and the charts", async () => {
    await openAccount(
      [
        repo("a", {
          language: "Vue",
          stargazers_count: 3,
          forks_count: 2,
          open_issues_count: 4,
          topics: ["web"],
          pushed_at: "2026-12-24T12:00:00Z",
        }),
        repo("b", {
          language: "Vue",
          stargazers_count: 6,
          topics: ["web"],
          created_at: "2026-01-01T12:00:00Z",
        }),
        repo("c", { language: "Java" }),
      ],
      "metrics",
    );
    expect(texts("main dl:not(article dl)")[0]).toBe(
      "Stars received9Times forked2Open issues and PRs4Main languageVueLast pushDec 24, 2026",
    );
    expect(texts("main h3")).toEqual([
      "Repositories by main language",
      "Most starred repositories",
      "Most used topics",
      "Repositories created per year",
    ]);
    const bars = all("main section section [title]").map((bar) => bar.title);
    expect(bars).toEqual([
      "Vue: 2 repositories",
      "Java: 1 repository",
      "b: 6 stars",
      "a: 3 stars",
      "web: 2 repositories",
      "2024: 2 repositories",
      "2025: 0 repositories",
      "2026: 1 repository",
    ]);
    const widthOf = (title: string) =>
      all(`[title="${title}"] .bg-mark`)[0]?.getAttribute("style");
    expect(widthOf("Vue: 2 repositories")).toContain("width: 100%");
    expect(widthOf("Java: 1 repository")).toContain("width: 50%");
    expect(widthOf("2026: 1 repository")).toContain("height: 40%");
    expect(page()).toContain("Based on the 3 public repositories.");
  });

  it("leaves out the charts that would be empty", async () => {
    await openAccount([repo("copy", { fork: true })], "metrics");
    expect(texts("main h3")).toEqual([]);
    expect(page()).toContain("Main languageNone");
    expect(page()).toContain("Last pushNone");
  });

  it("says when there can be more repositories than these", async () => {
    await openAccount(
      Array.from({ length: 300 }, (_, index) =>
        repo(`repo-${index}`, {
          created_at: `${2000 + (index % 20)}-06-01T12:00:00Z`,
        }),
      ),
      "metrics",
    );
    expect(page()).toContain("Based on the 300 most recently updated");
    // With 20 years, only some have their names, and the last one always does
    const years = texts("main ol li").map((it) => it.replace(/^15/, ""));
    expect(years.filter(Boolean)).toEqual([
      "2001",
      "2004",
      "2007",
      "2010",
      "2013",
      "2016",
      "2019",
    ]);
  });
});

describe("settings", () => {
  useApp();

  it("only says 0% for none and 100% for all", async () => {
    await openAccount(
      Array.from({ length: 300 }, (_, index) =>
        repo(`repo-${index}`, {
          archived: index === 0,
          has_wiki: index > 0,
          has_pages: index < 75,
        }),
      ),
      "settings",
    );
    expect(texts("figure")).toHaveLength(12);
    expect(texts("figure")).toEqual(
      expect.arrayContaining([
        "0%Are forks0 of 300",
        "<1%Archived1 of 300",
        "25%Have a website on Pages75 of 300",
        ">99%Have a wiki299 of 300",
        "100%Allow forks300 of 300",
      ]),
    );
  });
});

describe("tabs", () => {
  useApp();
  const selected = () => texts("[role=tab][aria-selected=true]");

  it("changes what shows and the address, and not the history", async () => {
    await openAccount([repo("site")]);
    const { length } = history;
    await press("Settings");
    expect(selected()).toEqual(["Settings"]);
    expect(address()).toBe("/?user=Ana&view=settings");
    expect(texts("figure")).toHaveLength(12);
    expect(history).toHaveLength(length);
  });

  it("goes around with the arrows, and takes the focus", async () => {
    await openAccount([repo("site")]);
    const key = async (name: string) => {
      find("[role=tab]", selected()[0] ?? "").dispatchEvent(
        new KeyboardEvent("keydown", { key: name, bubbles: true }),
      );
      await settle();
      return document.activeElement?.textContent?.trim();
    };
    expect(await key("ArrowLeft")).toBe("Settings");
    expect(await key("ArrowRight")).toBe("Repositories");
    expect(selected()).toEqual(["Repositories"]);
  });

  it("shows the shape of each one while it loads", async () => {
    for (const view of ["repositories", "metrics", "settings", "nothing"]) {
      await openApp(`/?user=ana&view=${view}`);
      const { length } = all(
        "main [aria-label='Loading the repositories'] .bone",
      );
      expect(length).toBeGreaterThan(10);
      await answer("/users/ana", ana);
      await answer("/ana/repos/300", []);
    }
    expect(selected()).toEqual(["Repositories"]);
  });
});
