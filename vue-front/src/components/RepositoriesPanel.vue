<script setup lang="ts">
import { GitFork, Star } from "lucide-vue-next";
import { computed, ref, watch } from "vue";

import { formatDate, formatNumber } from "../format";
import { amount, text } from "../i18n";
import type { GitHubRepo } from "../types";

const PAGE = 12;
const props = defineProps<{ repos: GitHubRepo[] }>();

const filter = ref("");
const shown = ref(PAGE);
const matches = computed(() => {
  const words = filter.value.trim().toLowerCase();
  if (!words) return props.repos;
  return props.repos.filter((repo) =>
    [repo.name, repo.description, repo.language, ...repo.topics].some((value) =>
      value?.toLowerCase().includes(words),
    ),
  );
});
watch(filter, () => {
  shown.value = PAGE;
});
</script>

<template>
  <div class="flex flex-col gap-4">
    <input
      v-model="filter"
      type="search"
      :aria-label="text('account.filter')"
      :placeholder="text('account.filterExample')"
      class="border-line bg-card text-heading placeholder:text-muted rounded-xl border px-4 py-2.5"
    />
    <ul class="grid gap-4 sm:grid-cols-2">
      <li
        v-for="repo in matches.slice(0, shown)"
        :key="repo.id"
        class="card relative flex min-w-0 flex-col gap-2 transition-colors hover:border-orange-500"
      >
        <h3 class="text-heading font-semibold break-words">
          <!-- The link covers the whole card -->
          <a
            :href="repo.html_url"
            target="_blank"
            rel="noopener noreferrer"
            class="after:absolute after:inset-0 after:rounded-2xl"
            >{{ repo.name }}</a
          >
        </h3>
        <p v-if="repo.description" class="line-clamp-2 text-sm break-words">
          {{ repo.description }}
        </p>
        <div
          class="text-muted mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-sm"
        >
          <span
            v-if="repo.language"
            class="bg-chip text-body rounded-full px-2.5 py-0.5 text-xs font-medium"
            >{{ repo.language }}</span
          >
          <span
            v-if="repo.stargazers_count"
            class="flex items-center gap-1"
            :aria-label="amount('stars', repo.stargazers_count)"
          >
            <Star aria-hidden="true" class="size-4" />
            {{ formatNumber(repo.stargazers_count) }}
          </span>
          <span
            v-if="repo.forks_count"
            class="flex items-center gap-1"
            :aria-label="amount('forks', repo.forks_count)"
          >
            <GitFork aria-hidden="true" class="size-4" />
            {{ formatNumber(repo.forks_count) }}
          </span>
          <span v-if="repo.pushed_at" class="ml-auto">{{
            formatDate(repo.pushed_at)
          }}</span>
        </div>
      </li>
    </ul>
    <p v-if="!matches.length" class="card py-10 text-center">
      {{ text("account.noMatch", { text: filter }) }}
    </p>
    <button
      v-if="matches.length > shown"
      type="button"
      class="border-line bg-card text-heading self-center rounded-full border px-6 py-2.5 font-medium transition-colors hover:border-orange-500"
      @click="shown += PAGE"
    >
      {{ text("account.showMore", { n: matches.length - shown }) }}
    </button>
  </div>
</template>
