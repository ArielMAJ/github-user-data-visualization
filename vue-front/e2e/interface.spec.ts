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
