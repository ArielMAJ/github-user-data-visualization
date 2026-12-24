<script setup lang="ts">
import { computed } from "vue";

import { MAX_REPOS } from "../api";
import { formatDate, formatNumber } from "../format";
import {
  createdPerYear,
  lastPush,
  mostStarred,
  sum,
  topLanguages,
  topTopics,
} from "../metrics";
import type { GitHubRepo } from "../types";
import BarChart from "./BarChart.vue";
import ColumnChart from "./ColumnChart.vue";

const props = defineProps<{ repos: GitHubRepo[] }>();

const languages = computed(() => topLanguages(props.repos));
const tiles = computed(() => {
  const push = lastPush(props.repos);
  return [
    {
      label: "Stars received",
      value: formatNumber(sum(props.repos, "stargazers_count")),
    },
    {
      label: "Times forked",
      value: formatNumber(sum(props.repos, "forks_count")),
    },
    {
      label: "Open issues and PRs",
      value: formatNumber(sum(props.repos, "open_issues_count")),
    },
    { label: "Main language", value: languages.value[0]?.name ?? "None" },
    { label: "Last push", value: push ? formatDate(push) : "None" },
  ];
});
const rankings = computed(() =>
  [
    {
      title: "Repositories by main language",
      unit: "repositories",
      bars: languages.value,
    },
    {
      title: "Most starred repositories",
      unit: "stars",
      bars: mostStarred(props.repos),
    },
    {
      title: "Most used topics",
      unit: "repositories",
      bars: topTopics(props.repos),
    },
  ].filter(({ bars }) => bars.length),
);
const years = computed(() => createdPerYear(props.repos));
</script>

<template>
  <div class="flex flex-col gap-4">
    <dl class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      <div
        v-for="{ label, value } in tiles"
        :key="label"
        class="card last:col-span-2 sm:last:col-span-1"
      >
        <dt class="text-muted text-sm">{{ label }}</dt>
        <dd class="text-heading mt-1 text-xl font-bold break-words">
          {{ value }}
        </dd>
      </div>
    </dl>
    <div class="grid gap-4 md:grid-cols-2">
      <BarChart
        v-for="ranking in rankings"
        :key="ranking.title"
        v-bind="ranking"
      />
      <ColumnChart
        v-if="years.length"
        title="Repositories created per year"
        unit="repositories"
        :bars="years"
        :class="{ 'md:col-span-2': rankings.length % 2 === 0 }"
      />
    </div>
    <p class="text-muted text-sm">
      Based on
      {{
        repos.length < MAX_REPOS
          ? `the ${repos.length} public repositories`
          : `the ${MAX_REPOS} most recently updated repositories`
      }}. Languages and years ignore forks.
    </p>
  </div>
</template>
