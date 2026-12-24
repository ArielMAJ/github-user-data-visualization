import { describe, expect, it } from "vitest";

import { toWebsite } from "../src/links";

describe("toWebsite", () => {
  it.each([
    ["https://example.com/a", "https://example.com/a"],
    ["example.com", "https://example.com/"],
    [" http://example.com ", "http://example.com/"],
  ])("accepts %s", (text, href) => {
    expect(toWebsite(text)?.href).toBe(href);
  });

  it.each([
    "javascript:alert(1)",
    "JavaScript:alert(1)",
    " java\nscript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "",
    null,
  ])("refuses %s", (text) => {
    expect(toWebsite(text)).toBeNull();
  });
});
