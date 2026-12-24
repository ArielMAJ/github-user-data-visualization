<script setup lang="ts">
import { BookMarked, ChartColumn, ChartPie } from "lucide-vue-next";
import { nextTick } from "vue";

import { views, type View } from "../router";

const props = defineProps<{ view: View }>();
const emit = defineEmits<{ open: [view: View] }>();

const tabs = {
  repositories: { label: "Repositories", icon: BookMarked },
  metrics: { label: "Metrics", icon: ChartColumn },
  settings: { label: "Settings", icon: ChartPie },
};

/** The arrows move between the tabs, as screen readers expect */
const move = async (step: number) => {
  const index = views.indexOf(props.view) + step + views.length;
  const next = views[index % views.length];
  if (!next) return;
  emit("open", next);
  await nextTick();
  document.getElementById(`tab-${next}`)?.focus();
};
</script>

<template>
  <div
    role="tablist"
    aria-label="What to see"
    class="border-line bg-card flex gap-1 rounded-2xl border p-1.5 shadow-sm"
    @keydown.right.prevent="move(1)"
    @keydown.left.prevent="move(-1)"
  >
    <button
      v-for="name in views"
      :id="`tab-${name}`"
      :key="name"
      type="button"
      role="tab"
      :aria-selected="name === view"
      :aria-controls="name === view ? `panel-${name}` : undefined"
      :tabindex="name === view ? 0 : -1"
      class="flex flex-1 items-center justify-center gap-2 rounded-xl px-2 py-2.5 text-sm font-medium transition-colors sm:text-base"
      :class="
        name === view
          ? 'bg-orange-700 text-white'
          : 'text-muted hover:bg-chip hover:text-heading'
      "
      @click="emit('open', name)"
    >
      <component
        :is="tabs[name].icon"
        aria-hidden="true"
        class="hidden size-5 min-[400px]:block"
      />
      {{ tabs[name].label }}
    </button>
  </div>
</template>
