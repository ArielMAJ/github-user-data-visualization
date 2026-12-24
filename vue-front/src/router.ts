import {
  createRouter,
  createWebHistory,
  type LocationQueryValue,
} from "vue-router";

import HomePage from "./pages/HomePage.vue";

export const views = ["repositories", "metrics", "settings"] as const;
export type View = (typeof views)[number];

export const toView = (value: unknown): View =>
  views.find((view) => view === value) ?? "repositories";

export const toUsername = (
  value: LocationQueryValue | LocationQueryValue[] | undefined,
): string => (Array.isArray(value) ? value[0] : value)?.trim() ?? "";

/**
 * The account and what is open go in the address, such as `/?user=octocat&view=metrics`, so it can be shared. They are
 * in the query, as GitHub Pages answers an error to any other path.
 */
export const router = createRouter({
  history: createWebHistory(),
  routes: [{ path: "/:path(.*)*", component: HomePage }],
});
