import { expect, type Locator, type Page } from "@playwright/test";

/** What goes wrong in the page without anybody seeing, such as something that the security headers block */
export const watchProblems = (page: Page): string[] => {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("console", (message) => {
    const isRefusal = message.text().startsWith("Failed to load resource");
    if (message.type() === "error" && !isRefusal) problems.push(message.text());
  });
  return problems;
};

/** What is around it may be moving, so it waits until the place is the same twice */
export const placeOf = async (element: Locator) => {
  let last = "";
  await expect
    .poll(async () => {
      const before = last;
      last = JSON.stringify(await element.boundingBox());
      return last === before && last !== "null";
    })
    .toBe(true);
  return JSON.parse(last) as {
    x: number;
    y: number;
    width: number;
    height: number;
  };
};

/** Holds an option of a switch and moves it by a part of the width of one option, without letting go */
export const drag = async (
  page: Page,
  option: Locator,
  parts: number,
  steps = 8,
) => {
  const { x, y, width, height } = await placeOf(option);
  await page.mouse.move(x + width / 2, y + height / 2);
  await page.mouse.down();
  await page.mouse.move(x + width / 2 + width * parts, y + height / 2, {
    steps,
  });
};
