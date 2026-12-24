const numberFormat = new Intl.NumberFormat("en-US");
const shortNumberFormat = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});
const dateFormat = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

/** 1,234 and then 12.3K */
export const formatNumber = (value: number) =>
  (value < 10_000 ? numberFormat : shortNumberFormat).format(value);

export const formatDate = (value: string) => dateFormat.format(new Date(value));
