<script setup lang="ts">
import { computed, watch, watchEffect } from "vue";
import { useRoute, useRouter } from "vue-router";

import MetricsPanel from "../components/MetricsPanel.vue";
import ProfileCard from "../components/ProfileCard.vue";
import RepositoriesPanel from "../components/RepositoriesPanel.vue";
import SearchBar from "../components/SearchBar.vue";
import SettingsPanel from "../components/SettingsPanel.vue";
import SkeletonCards from "../components/SkeletonCards.vue";
import ViewTabs from "../components/ViewTabs.vue";
import { useAccount } from "../composables/useAccount";
import { useRecentSearches } from "../composables/useRecentSearches";
import { toUsername, toView, type View } from "../router";

const route = useRoute();
const router = useRouter();

const username = computed(() => toUsername(route.query.user));
const view = computed(() => toView(route.query.view));

const { user, repos, error, canRetry, reload } = useAccount(username);
const { suggestions, remember } = useRecentSearches();

const panels = {
  repositories: RepositoriesPanel,
  metrics: MetricsPanel,
  settings: SettingsPanel,
};

const search = (name: string) =>
  router.push({ query: name ? { ...route.query, user: name } : {} });

const open = (name: View) =>
  router.replace({ query: { ...route.query, view: name } });

watch(user, (found) => {
  if (found) remember(found.login);
});

watchEffect(() => {
  const name = user.value?.name ?? user.value?.login;
  document.title = name
    ? `${name} | GitHub Visualization`
    : "GitHub Visualization";
});
</script>

<template>
  <div class="mx-auto flex min-h-dvh max-w-5xl flex-col gap-6 px-4 py-8">
    <header
      class="flex flex-col gap-5"
      :class="{ 'pt-[12dvh] text-center': !username }"
    >
      <h1
        class="text-heading font-bold tracking-tight"
        :class="username ? 'text-xl' : 'text-3xl sm:text-4xl'"
      >
        <RouterLink to="/">
          GitHub <span class="text-accent">Visualization</span>
        </RouterLink>
      </h1>
      <p v-if="!username" class="text-muted">
        Search for an account and explore its repositories in charts.
      </p>
      <SearchBar :username="username" @search="search" />
      <nav
        aria-label="Suggested accounts"
        class="flex flex-wrap gap-2"
        :class="{ 'justify-center': !username }"
      >
        <RouterLink
          v-for="name in suggestions"
          :key="name"
          :to="{ query: { ...route.query, user: name } }"
          class="rounded-full px-3 py-1 text-sm font-medium transition-colors"
          :class="
            name === username.toLowerCase()
              ? 'bg-orange-600 text-white'
              : 'bg-chip text-body hover:text-heading'
          "
        >
          {{ name }}
        </RouterLink>
      </nav>
    </header>

    <main v-if="username" class="flex flex-col gap-6">
      <div
        v-if="error"
        role="alert"
        class="card flex flex-col items-center gap-4 py-12 text-center"
      >
        <p class="text-heading text-lg font-medium">{{ error }}</p>
        <button
          v-if="canRetry"
          type="button"
          class="rounded-full bg-orange-700 px-5 py-2 font-medium text-white hover:bg-orange-800"
          @click="reload"
        >
          Try again
        </button>
      </div>
      <template v-else>
        <ProfileCard v-if="user" :user="user" />
        <SkeletonCards
          v-else
          :amount="1"
          height="h-48"
          label="Loading the profile"
        />
        <ViewTabs :view="view" @open="open" />
        <section
          :id="`panel-${view}`"
          role="tabpanel"
          :aria-labelledby="`tab-${view}`"
        >
          <component :is="panels[view]" v-if="repos?.length" :repos="repos" />
          <p v-else-if="repos" class="card py-12 text-center">
            This account has no public repositories yet.
          </p>
          <SkeletonCards
            v-else
            :amount="6"
            height="h-36"
            label="Loading the repositories"
          />
        </section>
      </template>
    </main>

    <footer class="text-muted mt-auto pt-6 text-center text-sm">
      Made by
      <a
        href="https://ariel.artadevs.tech"
        class="hover:text-accent font-medium underline underline-offset-4"
        >Ariel Menezes</a
      >
      ·
      <a
        href="https://github.com/ArielMAJ/github-user-data-visualization"
        class="hover:text-accent font-medium underline underline-offset-4"
        >Source code</a
      >
    </footer>
  </div>
</template>
