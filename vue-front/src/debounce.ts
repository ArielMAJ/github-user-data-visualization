/** Calls the function only after it stops being called for the given time */
export const debounce = (callback: () => void, delay: number) => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return () => {
    clearTimeout(timer);
    timer = setTimeout(callback, delay);
  };
};
