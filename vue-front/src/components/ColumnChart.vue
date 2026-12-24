<script setup lang="ts">
import { computed, useId } from "vue";

import { amount } from "../i18n";
import type { Bar } from "../types";

/** Shows a change over time, so it goes in columns, from left to right */
const props = defineProps<{ title: string; bars: Bar[] }>();

const titleId = useId();
const max = computed(() => Math.max(...props.bars.map(({ value }) => value)));
/** With many years, only some have their name under them */
const labelStep = computed(() => Math.ceil(props.bars.length / 9));
</script>

<template>
  <section class="card flex flex-col" :aria-labelledby="titleId">
    <h3 :id="titleId" class="text-heading mb-4 font-semibold">{{ title }}</h3>
    <ol class="flex min-h-52 flex-1 items-stretch gap-1.5">
      <li
        v-for="({ name, value }, index) in bars"
        :key="name"
        :title="`${name}: ${amount('repositories', value)}`"
        :aria-label="`${name}: ${amount('repositories', value)}`"
        class="group flex min-w-0 flex-1 flex-col text-center"
      >
        <div
          aria-hidden="true"
          class="flex flex-1 flex-col items-center justify-end"
        >
          <span
            class="text-heading text-xs font-semibold tabular-nums"
            :class="{ 'opacity-0': !value }"
            >{{ value }}</span
          >
          <div
            class="bg-mark mt-1 w-full max-w-10 rounded-t transition-opacity group-hover:opacity-80"
            :style="{ height: `${(value / max) * 80}%` }"
          />
        </div>
        <span
          aria-hidden="true"
          class="border-line text-muted flex h-6 items-end justify-center border-t text-xs whitespace-nowrap"
          >{{ (bars.length - 1 - index) % labelStep === 0 ? name : "" }}</span
        >
      </li>
    </ol>
  </section>
</template>
