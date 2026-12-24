<script setup lang="ts">
import { BookMarked, ChartColumn, ChartPie } from "lucide-vue-next";
import { nextTick, useTemplateRef } from "vue";

import { text } from "../i18n";
import { useSlide } from "../lib/useSlide";
import { views, type View } from "../router";

const props = defineProps<{ view: View }>();
const emit = defineEmits<{ open: [view: View] }>();

const icons = {
  repositories: BookMarked,
  metrics: ChartColumn,
  settings: ChartPie,
};

const element = useTemplateRef<HTMLElement>("slide");
const { shown } = useSlide({
  element,
  index: () => views.indexOf(props.view),
  count: views.length,
  choose: (index) => emit("open", views[index] ?? "repositories"),
});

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
  <div class="border-line bg-card rounded-2xl border p-1.5 shadow-sm">
    <div
      ref="slide"
      role="tablist"
      :aria-label="text('app.views.label')"
      class="slide"
      @keydown.right.prevent="move(1)"
      @keydown.left.prevent="move(-1)"
    >
      <span role="none" class="slide-thumb rounded-xl bg-orange-700" />
      <button
        v-for="(name, index) in views"
        :id="`tab-${name}`"
        :key="name"
        type="button"
        role="tab"
        :aria-selected="name === view"
        :aria-controls="name === view ? `panel-${name}` : undefined"
        :tabindex="name === view ? 0 : -1"
        class="relative flex min-h-11 items-center justify-center gap-2 rounded-xl px-1 text-sm font-medium transition-colors duration-250 sm:text-base"
        :class="
          shown === index ? 'text-white' : 'text-muted hover:text-heading'
        "
        @click="emit('open', name)"
      >
        <component
          :is="icons[name]"
          aria-hidden="true"
          class="hidden size-5 sm:block"
        />
        {{ text(`app.views.${name}`) }}
      </button>
    </div>
  </div>
</template>
