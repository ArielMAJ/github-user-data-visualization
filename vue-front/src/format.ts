import { computed } from "vue";

import { language } from "./i18n";

const formats = computed(() => ({
  number: new Intl.NumberFormat(language.value),
  short: new Intl.NumberFormat(language.value, {
    notation: "compact",
    maximumFractionDigits: 1,
  }),
  date: new Intl.DateTimeFormat(language.value, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }),
}));

/** 1,234 and then 12.3K */
export const formatNumber = (value: number) =>
  (value < 10_000 ? formats.value.number : formats.value.short).format(value);

export const formatDate = (value: string) =>
  formats.value.date.format(new Date(value));
