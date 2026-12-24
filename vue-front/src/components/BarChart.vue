<script setup lang="ts">
import { computed, useId } from "vue";

import { formatNumber } from "../format";
import { amount } from "../i18n";
import type { Bar } from "../types";

/** Compares names, so they go in rows, with the largest on top */
const props = defineProps<{
  title: string;
  unit: "repositories" | "stars";
  bars: Bar[];
}>();

const titleId = useId();
const max = computed(() => Math.max(...props.bars.map(({ value }) => value)));
</script>

<template>
  <section class="card" :aria-labelledby="titleId">
    <h3 :id="titleId" class="text-heading mb-4 font-semibold">{{ title }}</h3>
    <dl class="flex flex-col gap-3">
      <div
        v-for="{ name, value } in bars"
        :key="name"
        :title="`${name}: ${amount(unit, value)}`"
        class="group grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 text-sm"
      >
        <dt class="truncate">{{ name }}</dt>
        <dd class="text-heading font-semibold tabular-nums">
          {{ formatNumber(value) }}
        </dd>
        <div aria-hidden="true" class="bg-chip col-span-2 h-2 rounded-full">
          <div
            class="bg-mark h-full min-w-1 rounded-full transition-opacity group-hover:opacity-80"
            :style="{ width: `${(value / max) * 100}%` }"
          />
        </div>
      </div>
    </dl>
  </section>
</template>
