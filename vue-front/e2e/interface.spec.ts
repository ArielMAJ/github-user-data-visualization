import { expect, type Page, test } from "@playwright/test";

import { drag, placeOf, watchProblems } from "./helpers";

const repo = (id: number, data = {}) => ({
  id,
  name: `project-${id}`,
  html_url: `https://github.com/octocat/project-${id}`,
  description: "Something useful",
  language: id % 2 ? "Python" : "Vue",
  topics: ["web"],
  stargazers_count: id * 1000,
  forks_count: 1,
  open_issues_count: 0,
  created_at: `20${10 + id}-01-15T12:00:00Z`,
  pushed_at: "2026-02-03T12:00:00Z",
  fork: false,
  ...data,
});

const headers = { "access-control-allow-origin": "*" };

/** GitHub limits how much each address can ask, so the answers of the API are always the same here */
const answer = async (page: Page) => {
  await page.route(/\/users\/|\/repos\/300$/, (route) => {
    const url = route.request().url();
    if (url.includes("nobody"))
      return route.fulfill({
        headers,
        status: 404,
        json: { message: "Not Found" },
      });
    if (url.includes("busy"))
      return route.fulfill({
        headers,
        status: 503,
        json: { message: "Too many" },
      });
    return route.fulfill({
      headers,
      json: url.includes("/users/")
        ? {
            login: "octocat",
            name: "The Octocat",
            avatar_url: "https://avatars.githubusercontent.com/u/583231?v=4",
            html_url: "https://github.com/octocat",
            blog: "javascript:alert(1)",
            bio: null,
            company: "@github",
            location: "San Francisco",
            followers: 12345,
            following: 9,
            public_repos: 14,
            created_at: "2011-01-25T18:44:36Z",
          }
        : Array.from({ length: 14 }, (_, index) => repo(index + 1)),
    });
  });
  await page.route("https://avatars.githubusercontent.com/**", (route) =>
    route.fulfill({ contentType: "image/svg+xml", body: "<svg/>" }),
  );
};

test.beforeEach(({ page }) => answer(page));

test("finds an account and shows its numbers", async ({ page }) => {
  const problems = watchProblems(page);
  await page.goto("/");
  await page.getByLabel("Usuário do GitHub").fill("https://github.com/octocat");
  await page.getByRole("button", { name: "Buscar" }).click();
  await expect(page).toHaveURL(/user=octocat/);
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(
    "The Octocat",
  );
  await expect(page.getByText("Desde 25 de jan. de 2011")).toBeVisible();
  // A blog that would run a script has no link
  await expect(page.locator('a[href^="javascript"]')).toHaveCount(0);

  await page.getByRole("button", { name: "Mostrar mais (faltam 2)" }).click();
  await expect(page.getByRole("link", { name: "project-14" })).toBeVisible();
  await page.getByLabel("Filtrar os repositórios").fill("project-3");
  await expect(page.getByRole("tabpanel").getByRole("listitem")).toHaveCount(1);

  await page.getByRole("tab", { name: "Métricas" }).click();
  await expect(page.getByText("Estrelas recebidas")).toBeVisible();
  await expect(page.getByTitle("project-14: 14.000 estrelas")).toBeVisible();
  const chart = await placeOf(
    page.getByRole("region", { name: "Repositórios criados por ano" }),
  );
  expect(chart.x + chart.width).toBeLessThan(page.viewportSize()?.width ?? 0);
  await page.getByRole("tab", { name: "Ajustes" }).click();
  await expect(page.getByText("São forks")).toBeVisible();
  expect(problems).toEqual([]);
});

test("says what happened when it can't find or load", async ({ page }) => {
  await page.goto("/?user=nobody");
  await expect(page.getByRole("alert")).toContainText("“nobody”");
  await expect(page.getByRole("button", { name: "Tentar" })).toHaveCount(0);
  await page.goto("/?user=busy");
  await expect(page.getByRole("alert")).toContainText("Muitas buscas");
  await expect(page.getByRole("button", { name: "Tentar" })).toBeVisible();
});

test("the tabs slide, and change before letting go", async ({ page }) => {
  await page.goto("/?user=octocat");
  await expect(page.getByRole("heading", { level: 2 })).toBeVisible();
  const first = page.getByRole("tab", { name: "Repositórios" });
  const thumb = page.getByRole("tablist").locator(".slide-thumb");
  expect((await placeOf(thumb)).width).toBeCloseTo(
    (await placeOf(first)).width,
    0,
  );

  await drag(page, first, 0.45);
  await page.waitForTimeout(250);
  await page.mouse.up();
  await expect(first).toHaveAttribute("aria-selected", "true");

  await drag(page, first, 2, 20);
  await expect(page).toHaveURL(/view=settings/);
  await page.mouse.up();
  await page.waitForTimeout(300);
  await expect(page).toHaveURL(/view=settings/);

  await page.getByRole("tab", { name: "Ajustes" }).press("ArrowLeft");
  await expect(page.getByRole("tab", { name: "Métricas" })).toBeFocused();
});

test.describe("light and dark", () => {
  const mode = "(document.documentElement.dataset.mode)";

  test("the switch changes it, and the choice stays", async ({ page }) => {
    await page.goto("/");
    const theme = page.getByRole("switch");
    await expect(theme).not.toBeChecked();
    await theme.click();
    await expect(theme).toBeChecked();

    // Before the app itself runs
    await page.route("**/assets/index-*.js", (route) => route.abort());
    await page.reload();
    expect(await page.evaluate(mode)).toBe("dark");
    expect(
      await page.evaluate(
        () => getComputedStyle(document.body).backgroundColor,
      ),
    ).toBe("rgb(28, 28, 28)");
  });

  test("follows the device until somebody drags it", async ({ page }) => {
    await page.goto("/");
    await page.emulateMedia({ colorScheme: "dark" });
    const theme = page.getByRole("switch");
    await expect(theme).toBeChecked();
    await drag(page, theme.locator("span.relative").last(), -1);
    await expect(theme).not.toBeChecked();
    await page.mouse.up();
    await page.emulateMedia({ colorScheme: "light" });
    await page.emulateMedia({ colorScheme: "dark" });
    await expect(theme).not.toBeChecked();
  });
});

test("the language is the one of the device, and then the chosen one", async ({
  page,
}) => {
  await page.goto("/?user=octocat&view=metrics");
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await expect(page.getByText("Estrelas recebidas")).toBeVisible();
  for (const [name, words] of [
    ["English", "Stars received"],
    ["Español", "Estrellas recibidas"],
  ] as const) {
    await page.getByRole("button", { name: /Idioma|Language/ }).click();
    await page.getByRole("button", { name, exact: true }).click();
    await expect(page.getByText(words)).toBeVisible();
    await page.waitForTimeout(400);
    const extra = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(extra).toBeLessThanOrEqual(0);
  }
  await page.reload();
  await expect(page.getByText("Estrellas recibidas")).toBeVisible();
});

/** Where the element is in each frame, until it stops */
const follow = (page: Page, selector: string) =>
  page.evaluate(async (query) => {
    const places: number[] = [];
    const start = performance.now();
    while (performance.now() - start < 700) {
      const element = document.querySelector(query);
      if (element) places.push(Math.round(element.getBoundingClientRect().y));
      await new Promise(requestAnimationFrame);
    }
    return places;
  }, selector);

test.describe("from the first page to the results, and back", () => {
  test("the search and the name slide between their places", async ({
    page,
  }) => {
    const problems = watchProblems(page);
    await page.goto("/");
    const search = page.getByRole("search");
    const home = (await placeOf(search)).y;

    await page.getByLabel("Usuário do GitHub").fill("octocat");
    const going = follow(page, "[data-move=search]");
    await page.getByLabel("Usuário do GitHub").press("Enter");
    const places = await going;
    const results = (await placeOf(search)).y;
    expect(home - results).toBeGreaterThan(50);
    expect(places.at(-1)).toBeCloseTo(results, 0);
    const between = places.filter((y) => y > results + 2 && y < home - 2);
    expect(between.length).toBeGreaterThan(3);

    const coming = follow(page, "[data-move=logo]");
    await page.getByRole("link", { name: "GitHub Visualization" }).click();
    await coming;
    await expect(page).toHaveURL("/");
    await expect(page.getByRole("tablist")).toHaveCount(0);
    expect((await placeOf(search)).y).toBeCloseTo(home, 0);
    expect(new Set(await coming).size).toBeGreaterThan(4);
    expect(problems).toEqual([]);
  });

  test("what is found doesn't disturb what is moving", async ({ page }) => {
    // It comes in the middle of the movement
    await page.route(/\/users\/|\/repos\/300$/, async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 200));
      await route.fallback();
    });
    await page.goto("/");
    const names = page
      .getByRole("navigation", { name: "Contas sugeridas" })
      .getByRole("link");
    const before = await names.allTextContents();
    expect(before[0]).not.toBe("octocat");
    await page.getByLabel("Usuário do GitHub").fill("octocat");
    await page.getByLabel("Usuário do GitHub").press("Enter");

    await expect(page.getByRole("status")).toHaveCount(2);
    await expect(page.getByRole("heading", { level: 2 })).toBeVisible();
    expect(await names.allTextContents()).toEqual(before);

    await page.getByRole("link", { name: "GitHub Visualization" }).click();
    await expect(names.first()).toHaveText("octocat");
  });

  test("an account that was already seen shows at once", async ({ page }) => {
    let requests = 0;
    await page.route(/\/users\/|\/repos\/300$/, async (route) => {
      requests++;
      await new Promise((resolve) => setTimeout(resolve, 200));
      await route.fallback();
    });
    await page.goto("/?user=octocat");
    await expect(
      page.getByRole("link", { name: "project-1", exact: true }),
    ).toBeVisible();
    await page.getByRole("link", { name: "GitHub Visualization" }).click();
    await expect(page.getByRole("tablist")).toHaveCount(0);

    // Neither asks again nor shows what is for loading, not even for a moment
    const sawLoading = page.evaluate(async () => {
      let saw = false;
      const start = performance.now();
      while (performance.now() - start < 800) {
        saw ||= !!document.querySelector("[role=status]");
        await new Promise(requestAnimationFrame);
      }
      return saw;
    });
    await page.getByRole("link", { name: "octocat", exact: true }).click();
    await expect(page.getByRole("heading", { level: 2 })).toBeVisible();
    expect(await sawLoading).toBe(false);
    expect(requests).toBe(2);
  });

  test("changes at once with less movement", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.getByLabel("Usuário do GitHub").fill("octocat");
    const going = follow(page, "[data-move=search]");
    await page.getByLabel("Usuário do GitHub").press("Enter");
    expect(new Set(await going).size).toBeLessThanOrEqual(2);
  });
});

test("while it loads, shows the shape of what comes", async ({ page }) => {
  let finish = () => {};
  const wait = new Promise<void>((resolve) => (finish = resolve));
  await page.route(/\/users\/|\/repos\/300$/, async (route) => {
    await wait;
    await route.fallback();
  });
  await page.goto("/?user=octocat");
  const profile = page.getByRole("status", { name: "Carregando o perfil" });
  await expect(profile).toBeVisible();
  await expect(
    page.getByRole("status", { name: "Carregando os repositórios" }),
  ).toBeVisible();
  const { height } = await placeOf(profile);

  finish();
  await expect(page.getByRole("heading", { level: 2 })).toBeVisible();
  await expect(page.getByRole("status")).toHaveCount(0);
  const loaded = await placeOf(page.getByRole("article"));
  expect(Math.abs(loaded.height - height)).toBeLessThan(45);
});
