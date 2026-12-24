import { computed, onScopeDispose, ref, watch, type Ref } from "vue";

/** Less than this is a press of someone whose hand moved a little */
const DRAG_PX = 5;
/** Pixels per millisecond: a quick flick is enough, without going far */
const FLICK = 0.3;
/** How much of the way to the next option has to be passed. More than half, so a shaky hand doesn't change it back */
const THRESHOLD = 0.6;
/** Who only goes past an option on the way to another doesn't choose it */
const STAY_MS = 120;

interface Slide {
  /** What has the `slide` class, with the options inside */
  element: Readonly<Ref<HTMLElement | null>>;
  /** The one that is chosen */
  index: () => number;
  count: number;
  choose: (index: number) => void;
}

/**
 * Options side by side with the same width, where the thumb behind the chosen one can also be dragged. It chooses while
 * it is dragged, and not only at the end. The movement itself is in style.css, with `slide` and `slide-thumb`.
 */
export const useSlide = ({ element, index, count, choose }: Slide) => {
  /** The one that looks chosen now, which changes a bit before while it is dragged */
  const over = ref<number | null>(null);
  let start: { id: number; x: number; y: number } | null = null;
  let last = { x: 0, time: 0, speed: 0 };
  let isDragging = false;
  // Letting go is also a click, which must not count
  let wasDragged = false;
  let from = 0;
  let near = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const inside = (place: number) => Math.min(count - 1, Math.max(0, place));
  const moveTo = (place: number) =>
    element.value?.style.setProperty("--place", String(place));
  const chooseNow = (next: number) => {
    clearTimeout(timer);
    if (next !== index()) choose(next);
  };

  const down = (event: PointerEvent) => {
    if (event.button !== 0 || !event.isPrimary) return;
    start = { id: event.pointerId, x: event.clientX, y: event.clientY };
    last = { x: event.clientX, time: event.timeStamp, speed: 0 };
  };

  const move = ({ pointerId, clientX, clientY, timeStamp }: PointerEvent) => {
    if (!element.value || start?.id !== pointerId) return;
    const across = clientX - start.x;
    if (!isDragging) {
      if (Math.abs(across) <= DRAG_PX) return;
      if (Math.abs(across) <= Math.abs(clientY - start.y)) return;
      isDragging = wasDragged = true;
      from = near = index();
      element.value.setPointerCapture(pointerId);
      element.value.dataset.dragging = "";
    }
    const elapsed = timeStamp - last.time;
    if (elapsed > 0)
      last = {
        x: clientX,
        time: timeStamp,
        speed: (clientX - last.x) / elapsed,
      };

    const width = element.value.clientWidth / count || 1;
    const place = inside(from + across / width);
    moveTo(place);
    if (Math.abs(place - near) < THRESHOLD) return;
    near = Math.round(place);
    over.value = near;
    clearTimeout(timer);
    timer = setTimeout(chooseNow, STAY_MS, near);
  };

  const letGo = (next: number) => {
    start = null;
    if (!isDragging) return;
    isDragging = false;
    delete element.value?.dataset.dragging;
    over.value = null;
    chooseNow(next);
    moveTo(next);
    setTimeout(() => {
      wasDragged = false;
    });
  };

  const up = ({ pointerId, timeStamp }: PointerEvent) => {
    if (start?.id !== pointerId) return;
    // Who stops before letting go is not flicking
    const isFlick =
      Math.abs(last.speed) > FLICK &&
      timeStamp - last.time < STAY_MS &&
      near === from;
    letGo(isFlick ? inside(from + Math.sign(last.speed)) : near);
  };

  const skipClick = (event: Event) => {
    if (!wasDragged) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  };

  watch(
    element,
    (now) => {
      if (!now) return;
      now.style.setProperty("--count", String(count));
      moveTo(index());
      now.addEventListener("pointerdown", down);
      now.addEventListener("pointermove", move);
      now.addEventListener("pointerup", up);
      now.addEventListener("pointercancel", () => letGo(near));
      now.addEventListener("click", skipClick, { capture: true });
    },
    { flush: "sync" },
  );
  watch(index, (now) => {
    if (!isDragging) moveTo(now);
  });
  onScopeDispose(() => clearTimeout(timer));

  return { shown: computed(() => over.value ?? index()) };
};
