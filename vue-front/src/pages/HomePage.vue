<script setup lang="ts">
import { computed, useTemplateRef, watch, watchEffect } from "vue";
import { useRoute, useRouter } from "vue-router";

import MetricsPanel from "../components/MetricsPanel.vue";
import PanelSkeleton from "../components/PanelSkeleton.vue";
import PreferencesBar from "../components/PreferencesBar.vue";
import ProfileCard from "../components/ProfileCard.vue";
import ProfileSkeleton from "../components/ProfileSkeleton.vue";
import RepositoriesPanel from "../components/RepositoriesPanel.vue";
import SearchBar from "../components/SearchBar.vue";
import SettingsPanel from "../components/SettingsPanel.vue";
import SmoothHeight from "../components/SmoothHeight.vue";
import ViewTabs from "../components/ViewTabs.vue";
import { useAccount } from "../composables/useAccount";
import { useRecentSearches } from "../composables/useRecentSearches";
import { text } from "../i18n";
import { useMove } from "../lib/useMove";
import { toUsername, toView, type View } from "../router";

const route = useRoute();
const router = useRouter();

const username = computed(() => toUsername(route.query.user));
const view = computed(() => toView(route.query.view));

const { user, repos, error, canRetry, reload } = useAccount(username);
const { suggestions, remember, refresh } = useRecentSearches();

const isHome = computed(() => !username.value);
const page = useTemplateRef<HTMLElement>("page");
watch(isHome, refresh);
const { stay } = useMove(page, isHome);

const panels = {
  repositories: RepositoriesPanel,
  metrics: MetricsPanel,
  settings: SettingsPanel,
};

const search = (name: string) => {
  // The address stays the same, so nothing else would start it again
  if (error.value && name === username.value) return reload();
  return router.push({ query: name ? { ...route.query, user: name } : {} });
};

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
  <div
    ref="page"
    class="mx-auto flex min-h-svh max-w-5xl flex-col gap-6 px-4 py-5"
  >
    <!-- Over the results, which come while it is still moving -->
    <header
      class="relative z-10 flex flex-col gap-5"
      :class="{ 'text-center': isHome }"
    >
      <div class="flex min-h-11 items-center justify-end gap-2">
        <h1
          v-if="!isHome"
          class="text-heading mr-auto text-lg font-bold tracking-tight sm:text-xl"
        >
          <RouterLink to="/" class="inline-block" data-move="logo">
            GitHub <span class="text-accent">Visualization</span>
          </RouterLink>
        </h1>
        <PreferencesBar />
      </div>
      <h1
        v-if="isHome"
        class="text-heading pt-[8svh] text-3xl font-bold tracking-tight sm:text-4xl"
      >
        <span class="inline-block" data-move="logo">
          GitHub <span class="text-accent">Visualization</span>
        </span>
      </h1>
      <Transition name="page" @before-leave="stay">
        <p v-if="isHome" class="text-muted text-center" data-leave="title">
          {{ text("app.title") }}
        </p>
      </Transition>
      <SearchBar :username="username" data-move="search" @search="search" />
      <nav
        :aria-label="text('app.suggested')"
        class="flex flex-wrap gap-2"
        :class="{ 'justify-center': isHome }"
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
          :data-move="`name-${name}`"
        >
          {{ name }}
        </RouterLink>
      </nav>
    </header>

    <Transition name="page" @before-leave="stay">
      <main v-if="!isHome" data-leave="results">
        <Transition name="swap" mode="out-in">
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
          <div v-else class="flex flex-col gap-6">
            <SmoothHeight>
              <Transition name="reveal">
                <ProfileCard v-if="user" :key="user.login" :user="user" />
                <ProfileSkeleton v-else />
              </Transition>
            </SmoothHeight>
            <ViewTabs :view="view" @open="open" />
            <SmoothHeight>
              <Transition name="swap" mode="out-in">
                <section
                  :id="`panel-${view}`"
                  :key="view"
                  class="relative"
                  role="tabpanel"
                  :aria-labelledby="`tab-${view}`"
                >
                  <Transition name="reveal">
                    <component
                      :is="panels[view]"
                      v-if="repos?.length"
                      :key="username"
                      :repos="repos"
                    />
                    <p v-else-if="repos" class="card py-12 text-center">
                      {{ text("app.empty") }}
                    </p>
                    <PanelSkeleton v-else :view="view" />
                  </Transition>
                </section>
              </Transition>
            </SmoothHeight>
          </div>
        </Transition>
      </main>
    </Transition>

    <footer
      :data-move="`footer-${isHome}`"
      class="text-muted mt-auto pt-6 text-center text-sm"
    >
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
