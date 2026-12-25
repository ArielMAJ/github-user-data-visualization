import { readonly, ref, type Ref } from "vue";

/**
 * A choice that stays in this device. The first option is the one of who never chose.
 * What public/theme.js took from the address comes first, but only in this visit.
 */
export const createPreference = <T extends string>(
  key: string,
  options: readonly [T, ...T[]],
) => {
  const read = (): T => {
    try {
      const saved = sessionStorage.getItem(key) ?? localStorage.getItem(key);
      return options.find((option) => option === saved) ?? options[0];
    } catch {
      return options[0];
    }
  };
  const value = ref(read()) as Ref<T>;
  const save = (next: T) => {
    value.value = next;
    try {
      sessionStorage.removeItem(key);
      localStorage.setItem(key, next);
    } catch {
      // Without storage, it lasts until the page closes
    }
  };
  return { value: readonly(value) as Readonly<Ref<T>>, save };
};
