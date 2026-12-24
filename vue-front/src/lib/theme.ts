import { computed, ref, watch } from "vue";

import { createPreference } from "./preference";

/** How long the colors take to change. The rest of it is in style.css */
const CHANGE_MS = 400;

const preference = createPreference("theme", ["device", "light", "dark"]);
const device = matchMedia("(prefers-color-scheme: dark)");
const isDeviceDark = ref(device.matches);
device.addEventListener("change", ({ matches }) => {
  isDeviceDark.value = matches;
});

export const chosenTheme = preference.value;
export const chooseTheme = preference.save;
export const isDark = computed(() =>
  chosenTheme.value === "device"
    ? isDeviceDark.value
    : chosenTheme.value === "dark",
);

// The first moment, before this runs, is in public/theme.js
let timer: ReturnType<typeof setTimeout>;
watch(isDark, (dark) => {
  const { classList, dataset } = document.documentElement;
  classList.add("changing");
  clearTimeout(timer);
  timer = setTimeout(() => classList.remove("changing"), CHANGE_MS + 50);
  dataset.mode = dark ? "dark" : "light";
});
