import { ref } from "vue";

const KEY = "recent-searches";
const MAX = 12;
const examples = [
  "arielmaj",
  "tauanesales",
  "torvalds",
  "octocat",
  "defunkt",
  "wouerner",
  "mojombo",
  "cs50",
];

const read = (): string[] => {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(saved)
      ? saved.filter((name) => typeof name === "string").slice(0, MAX)
      : [];
  } catch {
    // The browser can block the storage
    return [];
  }
};

const withExamples = (names: string[]) =>
  [...new Set([...names, ...examples])].slice(0, MAX);

/**
 * The accounts that were found lately, completed with some examples. The ones on the screen only change with `refresh`, so
 * that they don't move while somebody looks at what was found.
 */
export const useRecentSearches = () => {
  const saved = ref(read());
  const suggestions = ref(withExamples(saved.value));

  const remember = (login: string) => {
    const name = login.toLowerCase();
    saved.value = [name, ...saved.value.filter((other) => other !== name)];
    saved.value = saved.value.slice(0, MAX);
    try {
      localStorage.setItem(KEY, JSON.stringify(saved.value));
    } catch {
      // It works without remembering
    }
  };

  const refresh = () => {
    suggestions.value = withExamples(saved.value);
  };

  return { suggestions, remember, refresh };
};
