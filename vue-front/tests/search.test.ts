import { describe, expect, it, vi } from "vitest";

import {
  address,
  all,
  ana,
  answer,
  asking,
  device,
  find,
  openAccount,
  openApp,
  page,
  press,
  refuse,
  refuseAll,
  repo,
  search,
  settle,
  texts,
  useApp,
} from "./helpers/app";

const USER = "/users/ana";
const REPOS = "/ana/repos/300";
const suggested = () => texts("nav a");

describe("searching", () => {
  useApp();

  it("starts with only the search and some examples", async () => {
    await openApp();
    expect(document.title).toBe("GitHub Visualization");
    expect(page()).toContain("Search for an account and explore");
    expect(suggested()).toContain("torvalds");
    expect(all("main")).toEqual([]);
  });

  it("finds an account, and the address can be shared", async () => {
    await openApp();
    await search("ana");
    expect(address()).toBe("/?user=ana");
    expect(asking()).toEqual([USER, REPOS]);
    expect(find("[role=status]", "Loading the profile")).toBeDefined();
    expect(find("[role=status]", "Loading the repositories")).toBeDefined();
    await settle();
    await answer(USER, ana);
    await answer(REPOS, [repo("site")]);
    // What comes while the page is still moving waits for it
    expect(texts("h2")).toEqual([]);
    await vi.waitFor(() => expect(texts("h2")).toEqual(["Ana Souza"]));
    await vi.waitFor(() => expect(texts("main h3")).toEqual(["site"]));
    expect(document.title).toBe("Ana Souza | GitHub Visualization");
  });

  it.each([
    [" @octocat ", "octocat"],
    ["https://github.com/octocat", "octocat"],
    ["www.github.com/octocat/hello?tab=x#y", "octocat"],
    ["GitHub.com/octocat/", "octocat"],
  ])("understands %j", async (typed, name) => {
    await openApp();
    await search(typed);
    expect(address()).toBe(`/?user=${name}`);
    await refuseAll();
  });

  it("goes back to the start when nothing is written", async () => {
    await openAccount([]);
    await search("  ");
    expect(address()).toBe("/");
    expect(document.title).toBe("GitHub Visualization");
  });

  it("closes the keyboard of a phone, which would cover what was found", async () => {
    for (const isPhone of [true, false]) {
      device.isPhone = isPhone;
      await openApp();
      const input = find<HTMLInputElement>("input", "GitHub username");
      input.focus();
      await press("Search");
      expect(document.activeElement === input).toBe(!isPhone);
    }
  });
});

describe("what was searched before", () => {
  useApp();

  it("comes first the next time, without repeating", async () => {
    await openAccount([], "repositories", { ...ana, login: "Octocat" });
    // Nothing moves while somebody looks at it
    expect(suggested()[0]).toBe("arielmaj");
    await press("GitHub Visualization");
    expect(suggested()[0]).toBe("octocat");
    expect(suggested().filter((name) => name === "octocat")).toHaveLength(1);
    await search("octocat");
    expect(localStorage.getItem("recent-searches")).toBe('["octocat"]');
    await openApp();
    expect(suggested()[0]).toBe("octocat");
  });

  it("keeps up to 12, and ignores what somebody else wrote there", async () => {
    const names = Array.from({ length: 20 }, (_, index) => `name-${index}`);
    localStorage.setItem("recent-searches", JSON.stringify([1, ...names]));
    await openApp();
    expect(suggested()).toEqual(names.slice(0, 12));
    for (const broken of ["{", "{}", "null"]) {
      localStorage.setItem("recent-searches", broken);
      await openApp();
      expect(suggested()).toHaveLength(8);
    }
  });

  it("works where nothing can be saved", async () => {
    const block = () => {
      throw new Error("Blocked");
    };
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(block);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(block);
    await openAccount([repo("site")]);
    expect(texts("main h3")).toEqual(["site"]);
    await press("Dark mode");
    expect(document.documentElement.dataset.mode).toBe("dark");
  });

  it("shows at once an account that was already seen, for a while", async () => {
    const now = vi.spyOn(Date, "now").mockReturnValue(1_000_000);
    await openAccount([repo("site")]);
    await press("GitHub Visualization");
    await search("ANA");
    expect(asking()).toEqual([]);
    expect(texts("main h3")).toEqual(["site"]);

    await press("GitHub Visualization");
    now.mockReturnValue(1_000_000 + 5 * 60 * 1000);
    await search("ana");
    expect(asking()).toEqual([USER, REPOS]);
    await refuseAll();
  });
});

describe("when it doesn't work", () => {
  useApp();
  const open = () => openApp("/?user=ana");
  const message = () => texts("[role=alert] p");

  it.each([
    [0, "We could not connect. Check your connection and try again."],
    [429, "Too many searches right now. Try again in a few minutes."],
    [503, "Too many searches right now. Try again in a few minutes."],
    [502, "Something went wrong. Try again in a moment."],
  ])("explains the answer %i, and tries again", async (status, expected) => {
    await open();
    await answer(USER, ana);
    await refuse(REPOS, status);
    expect(message()).toEqual([expected]);
    expect(page()).not.toContain("Some detail");
    await press("Try again");
    expect(message()).toEqual([]);
    await answer(USER, ana);
    await answer(REPOS, [repo("site")]);
    expect(texts("main h3")).toEqual(["site"]);
  });

  it("doesn't offer to try again a name that doesn't exist", async () => {
    await open();
    await refuseAll();
    expect(message()).toEqual(["There is no GitHub account called “ana”."]);
    expect(texts("[role=alert] button")).toEqual([]);
    expect(suggested()).not.toContain("ana");
  });

  it("tries again when the same name is searched again", async () => {
    await open();
    await refuseAll(0);
    await search("ana");
    expect(asking()).toEqual([USER, REPOS]);
    await refuseAll();
  });

  it("drops the answers of a search that was replaced by another", async () => {
    await open();
    await search("bia");
    expect(asking()).toEqual(["/users/bia", "/bia/repos/300"]);
    await answer("/users/bia", { ...ana, login: "bia", name: null });
    await answer("/bia/repos/300", []);
    expect(texts("h2")).toEqual(["bia"]);
    expect(message()).toEqual([]);
  });

  it("a strange name can't change the address of a request", async () => {
    await openApp(`/?user=${encodeURIComponent("a/../../b?c=d")}`);
    const name = "a%2F..%2F..%2Fb%3Fc%3Dd";
    expect(asking()).toEqual([`/users/${name}`, `/${name}/repos/300`]);
    await refuseAll();
    expect(message()[0]).toContain("“a/../../b?c=d”");
  });
});
