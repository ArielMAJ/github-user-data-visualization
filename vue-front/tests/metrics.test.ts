import { describe, expect, it } from "vitest";

import {
  createdPerYear,
  lastPush,
  mostStarred,
  topLanguages,
  topTopics,
} from "../src/metrics";
import type { GitHubRepo } from "../src/types";

const repo = (data: Partial<GitHubRepo>) =>
  ({
    name: "repo",
    fork: false,
    language: null,
    topics: [],
    stargazers_count: 0,
    created_at: "2020-06-01T00:00:00Z",
    pushed_at: null,
    ...data,
  }) as GitHubRepo;

describe("metrics", () => {
  it("counts the languages without the forks", () => {
    const repos = [
      repo({ language: "Vue" }),
      repo({ language: "Java" }),
      repo({ language: "Java" }),
      repo({ language: "C", fork: true }),
      repo({}),
    ];
    expect(topLanguages(repos)).toEqual([
      { name: "Java", value: 2 },
      { name: "Vue", value: 1 },
    ]);
  });

  it("shows the years without repositories", () => {
    const repos = ["2019", "2021", "2021"].map((year) =>
      repo({ created_at: `${year}-01-01T00:00:00Z` }),
    );
    expect(createdPerYear(repos)).toEqual([
      { name: "2019", value: 1 },
      { name: "2020", value: 0 },
      { name: "2021", value: 2 },
    ]);
    expect(createdPerYear([])).toEqual([]);
  });

  it("only ranks repositories with stars and topics that repeat", () => {
    const repos = [
      repo({ name: "a", topics: ["x", "y"] }),
      repo({ name: "b", stargazers_count: 3, topics: ["x"] }),
    ];
    expect(mostStarred(repos)).toEqual([{ name: "b", value: 3 }]);
    expect(topTopics(repos)).toEqual([{ name: "x", value: 2 }]);
  });

  it("finds the last push", () => {
    expect(
      lastPush([
        repo({ pushed_at: "2024-01-02T00:00:00Z" }),
        repo({ pushed_at: "2025-01-02T00:00:00Z" }),
        repo({}),
      ]),
    ).toBe("2025-01-02T00:00:00Z");
    expect(lastPush([])).toBeNull();
  });
});
