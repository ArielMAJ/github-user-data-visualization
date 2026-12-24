<script setup lang="ts">
import { Search } from "lucide-vue-next";
import { ref, useTemplateRef, watch } from "vue";

import { text } from "../i18n";

const props = defineProps<{ username: string }>();
const emit = defineEmits<{ search: [name: string] }>();

const input = useTemplateRef<HTMLInputElement>("input");
const typed = ref(props.username);
watch(
  () => props.username,
  (username) => {
    typed.value = username;
  },
);

/** Accepts "@octocat" and the address of the profile too */
const submit = () => {
  // Closes the keyboard of the phone, which would cover what was found
  if (matchMedia("(pointer: coarse)").matches) input.value?.blur();
  emit(
    "search",
    typed.value
      .trim()
      .replace(/^(https?:\/\/)?(www\.)?github\.com\//i, "")
      .replace(/^@/, "")
      .replace(/[/?#].*$/, ""),
  );
};
</script>

<template>
  <form role="search" class="relative w-full" @submit.prevent="submit">
    <Search
      aria-hidden="true"
      class="text-muted pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2"
    />
    <input
      ref="input"
      v-model="typed"
      type="search"
      name="user"
      :aria-label="text('app.username')"
      :placeholder="text('app.username')"
      autocapitalize="none"
      autocomplete="off"
      autocorrect="off"
      spellcheck="false"
      maxlength="80"
      enterkeyhint="search"
      class="border-line bg-card text-heading placeholder:text-muted w-full rounded-2xl border py-3.5 pr-28 pl-12 text-lg shadow-sm"
    />
    <button
      type="submit"
      class="absolute top-1/2 right-2 -translate-y-1/2 rounded-xl bg-orange-700 px-5 py-2.5 font-medium text-white transition-colors hover:bg-orange-800"
    >
      {{ text("app.search") }}
    </button>
  </form>
</template>
