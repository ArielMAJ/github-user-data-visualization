<script setup lang="ts">
import { Moon, Sun } from "lucide-vue-next";
import { useTemplateRef } from "vue";

import { text } from "../i18n";
import { chooseTheme, isDark } from "../lib/theme";
import { useSlide } from "../lib/useSlide";

/** A sun and a moon, with the thumb behind the mode that is on now */
const element = useTemplateRef<HTMLElement>("slide");
const choose = (dark: boolean) => chooseTheme(dark ? "dark" : "light");
const { shown } = useSlide({
  element,
  index: () => (isDark.value ? 1 : 0),
  count: 2,
  choose: (index) => choose(index === 1),
});
</script>

<template>
  <button
    type="button"
    role="switch"
    class="bg-track block rounded-xl p-1"
    :aria-checked="isDark"
    :aria-label="text('app.preferences.darkMode')"
    @click="choose(!isDark)"
  >
    <span ref="slide" class="slide">
      <span class="slide-thumb bg-thumb rounded-lg shadow-sm" />
      <span
        v-for="(icon, index) in [Sun, Moon]"
        :key="index"
        class="relative grid size-9 place-items-center transition-colors duration-250"
        :class="shown === index ? 'text-heading' : 'text-muted'"
      >
        <component :is="icon" aria-hidden="true" class="size-4.5" />
      </span>
    </span>
  </button>
</template>
