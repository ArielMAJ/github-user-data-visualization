<script setup lang="ts">
import {
  Building2,
  CalendarDays,
  ExternalLink,
  Link,
  MapPin,
} from "lucide-vue-next";
import { computed } from "vue";

import { formatDate, formatNumber } from "../format";
import { text } from "../i18n";
import { toWebsite } from "../links";
import type { GitHubUser } from "../types";

const props = defineProps<{ user: GitHubUser }>();

const website = computed(() => toWebsite(props.user.blog));
const numbers = computed(() => [
  { label: text("account.repositories"), value: props.user.public_repos },
  { label: text("account.followers"), value: props.user.followers },
  { label: text("account.following"), value: props.user.following },
]);
const facts = computed(() =>
  [
    { icon: Building2, fact: props.user.company },
    { icon: MapPin, fact: props.user.location },
    {
      icon: CalendarDays,
      fact: text("account.since", { date: formatDate(props.user.created_at) }),
    },
  ].filter(({ fact }) => fact),
);
</script>

<template>
  <article
    class="card flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-7 sm:p-7"
  >
    <img
      :src="`${user.avatar_url}&s=256`"
      :alt="text('account.avatar', { name: user.login })"
      width="128"
      height="128"
      class="bg-chip size-24 shrink-0 rounded-2xl object-cover sm:size-32"
    />
    <div class="flex min-w-0 flex-1 flex-col gap-3">
      <div>
        <h2 class="text-heading text-2xl font-bold break-words">
          {{ user.name ?? user.login }}
        </h2>
        <a
          :href="user.html_url"
          target="_blank"
          rel="noopener noreferrer"
          class="text-muted hover:text-accent inline-flex items-center gap-1.5"
        >
          @{{ user.login }}
          <ExternalLink aria-hidden="true" class="size-4" />
          <span class="sr-only">{{ text("account.opensGitHub") }}</span>
        </a>
      </div>
      <p v-if="user.bio" class="break-words">{{ user.bio }}</p>
      <ul class="text-muted flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
        <li
          v-for="{ icon, fact } in facts"
          :key="fact ?? ''"
          class="flex items-center gap-1.5"
        >
          <component :is="icon" aria-hidden="true" class="size-4 shrink-0" />
          {{ fact }}
        </li>
        <li v-if="website" class="flex min-w-0 items-center gap-1.5">
          <Link aria-hidden="true" class="size-4 shrink-0" />
          <a
            :href="website.href"
            target="_blank"
            rel="noopener noreferrer nofollow"
            class="hover:text-accent truncate underline underline-offset-4"
            >{{ website.host }}</a
          >
        </li>
      </ul>
    </div>
    <dl
      class="border-line grid grid-cols-3 gap-4 border-t pt-5 sm:grid-cols-1 sm:gap-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-7"
    >
      <div v-for="{ label, value } in numbers" :key="label">
        <dt class="text-muted text-sm">{{ label }}</dt>
        <dd class="text-heading text-xl font-bold">
          {{ formatNumber(value) }}
        </dd>
      </div>
    </dl>
  </article>
</template>
