import { readFileSync } from "node:fs";

import { describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";

import {
  all,
  ana,
  answer,
  device,
  find,
  openAccount,
  openApp,
  page,
  press,
  refuseAll,
  repo,
  settle,
  useApp,
} from "./helpers/app";

const root = document.documentElement;
const settings = "Language and appearance: English";
const isOpen = () =>
  find("button", settings).getAttribute("aria-expanded") === "true";

describe("language", () => {
  useApp();

  it("starts in the one of the device, and changes everything at once", async () => {
    device.languages = ["pt-BR"];
    await openAccount([repo("site", { pushed_at: "2026-12-24T12:00:00Z" })]);
    expect(root.lang).toBe("pt-BR");
    expect(page()).toContain("24 de dez. de 2026");
    await press("Idioma e aparência: Português");
    await press("English");
    expect(root.lang).toBe("en");
    expect(page()).toContain("Dec 24, 2026");
    expect(localStorage.getItem("language")).toBe("en");

    await openApp();
    expect(root.lang).toBe("en");
    await press(settings);
    await press("Automatic");
    expect(root.lang).toBe("pt-BR");
  });

  it("also changes an error that is showing", async () => {
    await openApp("/?user=ana");
    await refuseAll();
    await press(settings);
    await press("Español");
    expect(all("[role=alert]")[0]?.textContent).not.toContain("There is no");
    expect(all("[role=alert]")[0]?.textContent).toContain("ana");
  });

  it("fades between them, but not for who asked for less movement", async () => {
    const animate = vi.spyOn(document.body, "animate");
    await openApp();
    await press(settings);
    await press("Español");
    expect(animate).toHaveBeenCalledTimes(2);

    device.isStill = true;
    await press("Idioma y apariencia: Español");
    await press("English");
    expect(root.lang).toBe("en");
    expect(animate).toHaveBeenCalledTimes(2);
  });
});

describe("light and dark", () => {
  useApp();
  const isDark = () =>
    find("button", "Dark mode").getAttribute("aria-checked") === "true";
  const changeDevice = async (matches: boolean) => {
    device.changes.forEach((change) => change({ matches }));
    await settle();
  };

  it("follows the device until somebody chooses, and then stays", async () => {
    device.isDark = true;
    await openApp();
    expect(isDark()).toBe(true);
    await changeDevice(false);
    expect([isDark(), root.dataset.mode]).toEqual([false, "light"]);

    await press("Dark mode");
    expect([isDark(), root.dataset.mode]).toEqual([true, "dark"]);
    await changeDevice(false);
    expect(isDark()).toBe(true);

    device.isDark = false;
    await openApp();
    expect(isDark()).toBe(true);
    await press(settings);
    await press("Light");
    expect([isDark(), localStorage.getItem("theme")]).toEqual([false, "light"]);
  });

  it("only fades the colors while they change", async () => {
    await openApp();
    find("button", "Dark mode").click();
    await nextTick();
    expect(root.classList).toContain("changing");
    await vi.waitFor(() => expect(root.classList).not.toContain("changing"));
  });
});

describe("what another website asks for", () => {
  useApp();
  /** What runs before the page is drawn */
  const start = () =>
    new Function(readFileSync("public/theme.js", "utf8"))() as void;

  it("is for this visit, until somebody chooses", async () => {
    localStorage.setItem("theme", "light");
    history.replaceState(null, "", "/?user=&theme=dark&language=es");
    start();
    expect(root.dataset.mode).toBe("dark");
    expect(location.search).toBe("?user=");
    await openApp();
    expect(root.lang).toBe("es");
    const isDark = () =>
      find("button", "Modo oscuro").getAttribute("aria-checked");
    expect(isDark()).toBe("true");
    expect(localStorage.getItem("theme")).toBe("light");
    expect(localStorage.getItem("language")).toBeNull();

    await press("Modo oscuro");
    start();
    await openApp();
    expect([isDark(), root.dataset.mode]).toEqual(["false", "light"]);
  });
});

describe("the box of the preferences", () => {
  useApp();

  it("closes with Esc, and gives the focus back", async () => {
    await openApp();
    await press(settings);
    expect(isOpen()).toBe(true);
    const option = find("button", "Español");
    option.focus();
    option.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
    await settle();
    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(find("button", settings));
  });

  it("closes when something else is pressed or has the focus", async () => {
    await openApp();
    const input = find("input", "GitHub username");
    for (const leave of [
      () => input.dispatchEvent(new Event("pointerdown", { bubbles: true })),
      () => {
        find("button", "Español").focus();
        input.focus();
      },
    ]) {
      await press(settings);
      expect(isOpen()).toBe(true);
      leave();
      await settle();
      expect(isOpen()).toBe(false);
    }
  });

  it("stays open while it is used", async () => {
    await openApp();
    await press(settings);
    const option = find("button", "Español");
    option.dispatchEvent(new Event("pointerdown", { bubbles: true }));
    option.focus();
    // The person went to another window
    option.blur();
    await settle();
    expect(isOpen()).toBe(true);
  });
});

describe("going from the first page to the results", () => {
  useApp();
  /** On the first page the search is in the middle, and then it goes to the top */
  const placeThings = () =>
    vi
      .spyOn(HTMLElement.prototype, "getBoundingClientRect")
      .mockImplementation(function (this: HTMLElement) {
        const isHome = !document.querySelector("main");
        if (this.dataset.move !== "search" && this.dataset.leave !== "title")
          return new DOMRect(0, 0, 100, 20);
        return isHome
          ? new DOMRect(200, 300, 400, 50)
          : new DOMRect(0, 50, 800, 50);
      });
  const open = async () => {
    placeThings();
    await openApp();
    const animate = vi.spyOn(HTMLElement.prototype, "animate");
    find("nav a", "arielmaj").click();
    // Soon enough to see what is still leaving
    await vi.waitFor(
      () => expect(document.querySelector("main")).toBeTruthy(),
      { interval: 1 },
    );
    const moved = animate.mock.contexts.map(
      (element, index) =>
        [
          (element as HTMLElement).dataset.move,
          (animate.mock.calls[index]?.[0] as Keyframe[])[0],
        ] as const,
    );
    return new Map(moved);
  };

  it("slides what stays, fades what is new, and leaves alone what is still", async () => {
    const moved = await open();
    expect(moved.get("search")?.transform).toBe(
      "translate(200px, 250px) scale(0.5)",
    );
    expect(moved.get("footer-false")).toEqual({ opacity: 0 });
    expect(moved.has("name-octocat")).toBe(false);
    const title = document.querySelector<HTMLElement>("[data-leave=title]");
    expect(title?.style.position).toBe("fixed");
    expect([title?.style.top, title?.style.left]).toEqual(["300px", "200px"]);
    await answer("/users/arielmaj", ana);
    await answer("/arielmaj/repos/300", []);
  });

  it("changes at once for who asked for less movement", async () => {
    device.isStill = true;
    expect((await open()).size).toBe(0);
    await refuseAll();
  });
});
