<script setup lang="ts" generic="T extends string">
import { nextTick, useTemplateRef } from "vue";

import { useSlide } from "../lib/useSlide";

/** A few options, one of them chosen */
const props = defineProps<{
  label: string;
  options: { value: T; label: string }[];
}>();
const value = defineModel<T>({ required: true });

const element = useTemplateRef<HTMLElement>("slide");
const index = () =>
  props.options.findIndex((option) => option.value === value.value);
const choose = (next: number) => {
  const option = props.options[next];
  if (option) value.value = option.value;
};
const { shown } = useSlide({
  element,
  index,
  count: props.options.length,
  choose,
});

const move = async (step: number) => {
  const { length } = props.options;
  const next = (index() + step + length) % length;
  choose(next);
  await nextTick();
  element.value?.querySelectorAll<HTMLElement>("[role=radio]")[next]?.focus();
};
</script>

<template>
  <div role="radiogroup" :aria-label="label" class="bg-track rounded-xl p-1">
    <div
      ref="slide"
      class="slide"
      role="none"
      @keydown.right.prevent="move(1)"
      @keydown.down.prevent="move(1)"
      @keydown.left.prevent="move(-1)"
      @keydown.up.prevent="move(-1)"
    >
      <span class="slide-thumb bg-thumb rounded-lg shadow-sm" />
      <button
        v-for="(option, place) in options"
        :key="option.value"
        type="button"
        role="radio"
        :aria-checked="option.value === value"
        :tabindex="option.value === value ? 0 : -1"
        class="relative min-h-10 rounded-lg px-1.5 text-sm font-medium whitespace-nowrap transition-colors duration-250"
        :class="
          shown === place ? 'text-heading' : 'text-muted hover:text-heading'
        "
        @click="choose(place)"
      >
        {{ option.label }}
      </button>
    </div>
  </div>
</template>
