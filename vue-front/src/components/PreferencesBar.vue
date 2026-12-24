<script setup lang="ts">
import { Check, ChevronDown, Globe } from "lucide-vue-next";
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from "vue";

import { chooseLanguage, chosenLanguage, language, text } from "../i18n";
import { languages, type Language } from "../i18n/languages";
import { chooseTheme, chosenTheme } from "../lib/theme";
import OptionSwitch from "./OptionSwitch.vue";
import ThemeSwitch from "./ThemeSwitch.vue";

/** Always at hand: the language, and light or dark */
const root = useTemplateRef<HTMLElement>("root");
const button = useTemplateRef<HTMLElement>("button");
const isOpen = ref(false);

const current = computed(() =>
  languages.find(({ code }) => code === language.value),
);
const themes = computed(() => [
  { value: "device" as const, label: text("app.preferences.automatic") },
  { value: "light" as const, label: text("app.preferences.light") },
  { value: "dark" as const, label: text("app.preferences.dark") },
]);

const close = () => {
  if (!isOpen.value) return;
  if (root.value?.contains(document.activeElement)) button.value?.focus();
  isOpen.value = false;
};
const choose = (code: "device" | Language) => {
  chooseLanguage(code);
  close();
};
/** Without a target, the focus only left the page or went to something that can't have it */
const closeFromOutside = (target: EventTarget | null) => {
  if (target instanceof Node && !root.value?.contains(target))
    isOpen.value = false;
};
const onPress = ({ target }: PointerEvent) => closeFromOutside(target);
onMounted(() => document.addEventListener("pointerdown", onPress));
onBeforeUnmount(() => document.removeEventListener("pointerdown", onPress));
</script>

<template>
  <div
    ref="root"
    class="relative flex items-center gap-2 text-left"
    @focusout="closeFromOutside($event.relatedTarget)"
    @keydown.esc="close"
  >
    <button
      ref="button"
      type="button"
      class="text-heading hover:bg-chip flex h-11 items-center gap-2 rounded-xl px-2.5 font-medium transition-colors"
      aria-controls="preferences"
      :aria-expanded="isOpen"
      :aria-label="`${text('app.preferences.title')}: ${current?.name}`"
      @click="isOpen = !isOpen"
    >
      <img class="flag" alt="" width="24" height="16" :src="current?.flag" />
      <span class="max-sm:sr-only">{{ current?.name }}</span>
      <ChevronDown
        aria-hidden="true"
        class="text-muted size-4 transition-transform duration-320"
        :class="{ 'rotate-180': isOpen }"
      />
    </button>
    <ThemeSwitch />
    <div
      id="preferences"
      class="card absolute top-full right-0 z-20 mt-2 w-80 origin-top p-4 shadow-xl transition-[opacity,scale,visibility] duration-200 max-sm:w-[calc(100vw-2rem)]"
      :class="isOpen ? 'visible' : 'invisible scale-95 opacity-0'"
      :inert="!isOpen"
    >
      <h2 class="text-muted mb-1 text-sm font-medium">
        {{ text("app.preferences.language") }}
      </h2>
      <ul class="-mx-2 mb-4">
        <li>
          <button
            type="button"
            class="option"
            :aria-current="chosenLanguage === 'device'"
            @click="choose('device')"
          >
            <span class="grid w-6 place-items-center">
              <Globe aria-hidden="true" class="size-5" />
            </span>
            {{ text("app.preferences.automatic") }}
            <Check
              v-if="chosenLanguage === 'device'"
              aria-hidden="true"
              class="text-accent ml-auto size-5"
            />
          </button>
        </li>
        <li v-for="{ code, name, flag } in languages" :key="code">
          <button
            type="button"
            class="option"
            :lang="code"
            :aria-current="chosenLanguage === code"
            @click="choose(code)"
          >
            <img class="flag" alt="" width="24" height="16" :src="flag" />
            {{ name }}
            <Check
              v-if="chosenLanguage === code"
              aria-hidden="true"
              class="text-accent ml-auto size-5"
            />
          </button>
        </li>
      </ul>
      <h2 class="text-muted mb-2 text-sm font-medium">
        {{ text("app.preferences.appearance") }}
      </h2>
      <OptionSwitch
        :label="text('app.preferences.appearance')"
        :options="themes"
        :model-value="chosenTheme"
        @update:model-value="chooseTheme"
      />
    </div>
  </div>
</template>
