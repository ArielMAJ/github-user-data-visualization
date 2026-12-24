<script setup lang="ts">
import { computed, watch, watchEffect } from "vue";
import { useRoute, useRouter } from "vue-router";

import MetricsPanel from "../components/MetricsPanel.vue";
import PreferencesBar from "../components/PreferencesBar.vue";
import ProfileCard from "../components/ProfileCard.vue";
import RepositoriesPanel from "../components/RepositoriesPanel.vue";
import SearchBar from "../components/SearchBar.vue";
import SettingsPanel from "../components/SettingsPanel.vue";
import SkeletonCards from "../components/SkeletonCards.vue";
import SmoothHeight from "../components/SmoothHeight.vue";
import ViewTabs from "../components/ViewTabs.vue";
import { useAccount } from "../composables/useAccount";
import { useRecentSearches } from "../composables/useRecentSearches";
import { text } from "../i18n";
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
  <div class="mx-auto flex min-h-dvh max-w-5xl flex-col gap-6 px-4 py-5">
    <header class="flex flex-col gap-5" :class="{ 'text-center': !username }">
      <div class="flex min-h-11 items-center justify-between gap-2">
        <component
          :is="username ? 'h1' : 'span'"
          class="text-heading text-left text-lg font-bold tracking-tight sm:text-xl"
        >
          <RouterLink v-if="username" to="/">
            GitHub <span class="text-accent">Visualization</span>
          </RouterLink>
        </component>
        <PreferencesBar />
      </div>
      <template v-if="!username">
        <h1
          class="text-heading pt-[8dvh] text-3xl font-bold tracking-tight sm:text-4xl"
        >
          GitHub <span class="text-accent">Visualization</span>
        </h1>
        <p class="text-muted">{{ text("app.title") }}</p>
      </template>
      <SearchBar :username="username" @search="search" />
      <nav
        :aria-label="text('app.suggested')"
        class="flex flex-wrap gap-2"
        :class="{ 'justify-center': !username }"
      >
        <RouterLink
          v-for="name in suggestions"
          :key="name"
          :to="{ query: { ...route.query, user: name } }"
          class="rounded-full px-3.5 py-2 text-sm font-medium transition-colors"
          :class="
            name === username.toLowerCase()
              ? 'bg-orange-700 text-white'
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
        <p class="text-heading text-lg font-medium">
          {{ text(error.key, error.params) }}
        </p>
        <button
          v-if="canRetry"
          type="button"
          class="rounded-full bg-orange-700 px-5 py-2 font-medium text-white hover:bg-orange-800"
          @click="reload"
        >
          {{ text("app.tryAgain") }}
        </button>
      </div>
      <template v-else>
        <ProfileCard v-if="user" :user="user" />
        <SkeletonCards
          v-else
          :amount="1"
          height="h-48"
          :label="text('app.loadingProfile')"
        />
        <ViewTabs :view="view" @open="open" />
        <SmoothHeight>
          <Transition name="swap" mode="out-in">
            <section
              :id="`panel-${view}`"
              :key="view"
              role="tabpanel"
              :aria-labelledby="`tab-${view}`"
            >
              <component
                :is="panels[view]"
                v-if="repos?.length"
                :repos="repos"
              />
              <p v-else-if="repos" class="card py-12 text-center">
                {{ text("app.empty") }}
              </p>
              <SkeletonCards
                v-else
                :amount="6"
                height="h-36"
                :label="text('app.loadingRepositories')"
              />
            </section>
          </Transition>
        </SmoothHeight>
      </template>
    </main>

    <footer class="text-muted mt-auto pt-6 text-center text-sm">
      {{ text("app.madeBy") }}
      <a
        href="https://ariel.artadevs.tech"
        class="hover:text-accent font-medium underline underline-offset-4"
        >Ariel Menezes</a
      >
      ·
      <a
        href="https://github.com/ArielMAJ/github-user-data-visualization"
        class="hover:text-accent font-medium underline underline-offset-4"
        >{{ text("app.sourceCode") }}</a
      >
    </footer>
  </div>
</template>
