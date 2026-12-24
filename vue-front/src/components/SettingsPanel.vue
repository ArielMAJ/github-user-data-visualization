<script setup lang="ts">
import { computed } from "vue";

import { text } from "../i18n";
import { settings } from "../metrics";
import type { GitHubRepo } from "../types";
import DonutChart from "./DonutChart.vue";

const props = defineProps<{ repos: GitHubRepo[] }>();

const charts = computed(() =>
  settings.map((key) => ({
    label: text(`charts.settings.${key}`),
    value: props.repos.filter((repo) => repo[key]).length,
  })),
);
</script>

<template>
  <div class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
    <DonutChart
      v-for="chart in charts"
      :key="chart.label"
      v-bind="chart"
      :total="repos.length"
    />
  </div>
</template>
