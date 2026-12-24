<script setup lang="ts">
import { computed } from "vue";

import { MAX_REPOS } from "../api";
import { formatDate, formatNumber } from "../format";
import { text } from "../i18n";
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
      label: text("charts.stars"),
      value: formatNumber(sum(props.repos, "stargazers_count")),
    },
    {
      label: text("charts.forks"),
      value: formatNumber(sum(props.repos, "forks_count")),
    },
    {
      label: text("charts.open"),
      value: formatNumber(sum(props.repos, "open_issues_count")),
    },
    {
      label: text("charts.language"),
      value: languages.value[0]?.name ?? text("charts.none"),
    },
    {
      label: text("charts.lastPush"),
      value: push ? formatDate(push) : text("charts.none"),
    },
  ];
});
const rankings = computed(() =>
  [
    {
      title: text("charts.byLanguage"),
      unit: "repositories" as const,
      bars: languages.value,
    },
    {
      title: text("charts.mostStarred"),
      unit: "stars" as const,
      bars: mostStarred(props.repos),
    },
    {
      title: text("charts.topics"),
      unit: "repositories" as const,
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
    <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
      <BarChart
        v-for="ranking in rankings"
        :key="ranking.title"
        v-bind="ranking"
      />
      <ColumnChart
        v-if="years.length"
        :title="text('charts.perYear')"
        :bars="years"
        :class="{ 'md:col-span-2': rankings.length % 2 === 0 }"
      />
    </div>
    <p class="text-muted text-sm">
      {{
        repos.length < MAX_REPOS
          ? text("charts.basedOnAll", { n: repos.length })
          : text("charts.basedOnRecent", { n: MAX_REPOS })
      }}
    </p>
  </div>
</template>
