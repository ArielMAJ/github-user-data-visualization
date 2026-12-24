<script setup lang="ts">
import { computed } from "vue";

import { formatNumber } from "../format";
import { text } from "../i18n";

/** How much of the whole something is */
const props = defineProps<{ label: string; value: number; total: number }>();

const RADIUS = 40;
const LENGTH = 2 * Math.PI * RADIUS;
const share = computed(() => (props.total ? props.value / props.total : 0));
const percentage = computed(() => {
  const rounded = Math.round(share.value * 100);
  // So that "0%" is only for none, and "100%" only for all
  if (rounded === 0 && props.value > 0) return "<1%";
  if (rounded === 100 && props.value < props.total) return ">99%";
  return `${rounded}%`;
});
</script>

<template>
  <figure class="card flex flex-col items-center gap-3 text-center">
    <div class="relative size-28">
      <svg
        viewBox="0 0 100 100"
        class="size-full -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx="50"
          cy="50"
          :r="RADIUS"
          fill="none"
          stroke-width="11"
          class="stroke-chip"
        />
        <circle
          v-if="value"
          cx="50"
          cy="50"
          :r="RADIUS"
          fill="none"
          stroke-width="11"
          class="stroke-mark transition-[stroke-dasharray] duration-500 motion-reduce:transition-none"
          :stroke-dasharray="`${share * LENGTH} ${LENGTH}`"
        />
      </svg>
      <span
        class="text-heading absolute inset-0 grid place-items-center text-xl font-bold"
        >{{ percentage }}</span
      >
    </div>
    <figcaption>
      <span class="text-heading block font-medium">{{ label }}</span>
      <span class="text-muted text-sm">{{
        text("charts.of", {
          value: formatNumber(value),
          total: formatNumber(total),
        })
      }}</span>
    </figcaption>
  </figure>
</template>
