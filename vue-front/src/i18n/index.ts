import { computed, watch } from "vue";
import { createI18n } from "vue-i18n";

import { createPreference } from "../lib/preference";
import { detectLanguage } from "./detect";
import { languages, type Language } from "./languages";
import { texts, type TextKey } from "./texts";

const codes = languages.map(({ code }) => code);
const preference = createPreference<"device" | Language>("language", [
  "device",
  ...codes,
]);
const ofDevice = detectLanguage(
  codes,
  navigator.languages,
  Intl.DateTimeFormat().resolvedOptions().timeZone,
);

export const chosenLanguage = preference.value;
export const chooseLanguage = preference.save;
const wanted = computed(() =>
  chosenLanguage.value === "device" ? ofDevice : chosenLanguage.value,
);

export const i18n = createI18n({
  legacy: false,
  locale: wanted.value,
  fallbackLocale: "en",
  messages: texts,
});

/** The one that the page shows now */
export const language = computed(() => i18n.global.locale.value as Language);

/** The keys are checked when compiling, also in the templates */
export const text = (
  key: TextKey,
  params: Record<string, string | number> = {},
): string => i18n.global.t(key, params);

/** Chooses between the singular and the plural */
export const amount = (
  unit: "repositories" | "stars" | "forks",
  value: number,
): string =>
  i18n.global.t(
    `account.units.${unit}`,
    { n: value.toLocaleString(language.value) },
    value,
  );

// Screen readers choose the voice by it, and browsers stop offering to translate
watch(language, (now) => (document.documentElement.lang = now), {
  immediate: true,
});

/** The texts fade out, change, and come back */
watch(wanted, async () => {
  const { body } = document;
  const isStill = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!isStill) {
    await body.animate({ opacity: [1, 0] }, { duration: 110, fill: "forwards" })
      .finished;
  }
  i18n.global.locale.value = wanted.value;
  for (const animation of body.getAnimations()) animation.cancel();
  if (!isStill) body.animate({ opacity: [0, 1] }, { duration: 220 });
});
