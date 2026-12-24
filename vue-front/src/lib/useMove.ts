import { type Ref, watch, type WatchSource } from "vue";

const MS = 380;
const EASING = "cubic-bezier(0.4, 0, 0.2, 1)";

/**
 * When the source changes, what has the same `data-move` before and after slides from its old place to the new one, even
 * if it is another element. What has `data-leave` can fade out where it was, with `stay` on its transition.
 */
export const useMove = (
  root: Readonly<Ref<HTMLElement | null>>,
  source: WatchSource | WatchSource[],
) => {
  const places = new Map<string, DOMRect>();
  const running = new Set<Animation>();
  const moving = () =>
    root.value?.querySelectorAll<HTMLElement>("[data-move]") ?? [];

  // Before the page changes. It includes what is still moving, which goes on from where it is
  watch(
    source,
    () => {
      places.clear();
      for (const element of moving())
        places.set(element.dataset.move ?? "", element.getBoundingClientRect());
      for (const element of root.value?.querySelectorAll<HTMLElement>(
        "[data-leave]",
      ) ?? [])
        places.set(
          element.dataset.leave ?? "",
          element.getBoundingClientRect(),
        );
      for (const animation of running) animation.cancel();
      running.clear();
    },
    { flush: "pre" },
  );

  watch(
    source,
    () => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      // All the places first, as reading them between the changes would be slow
      const elements = [...moving()].map(
        (element) => [element, element.getBoundingClientRect()] as const,
      );
      for (const [element, now] of elements) {
        const before = places.get(element.dataset.move ?? "");
        const frames = before
          ? slideFrom(before, now)
          : [{ opacity: 0 }, { opacity: 1 }];
        if (!frames) continue;
        const animation = element.animate(frames, {
          duration: MS,
          easing: EASING,
        });
        running.add(animation);
        animation.onfinish = () => running.delete(animation);
      }
    },
    { flush: "post" },
  );

  /** Keeps what leaves in the same place of the screen, while the rest already changes */
  const stay = (element: Element) => {
    if (!(element instanceof HTMLElement)) return;
    const place = places.get(element.dataset.leave ?? "");
    if (!place) return;
    Object.assign(element.style, {
      position: "fixed",
      top: `${place.top}px`,
      left: `${place.left}px`,
      width: `${place.width}px`,
      margin: "0",
      pointerEvents: "none",
    });
  };

  return { stay };
};

const slideFrom = (before: DOMRect, now: DOMRect): Keyframe[] | null => {
  // What was far outside of the screen comes from its edge, not from far away
  const top = Math.min(Math.max(before.top, -before.height), innerHeight);
  // By the width and the middle, as the height of a line doesn't grow as much as its letters
  const x = before.left - now.left;
  const y = top + before.height / 2 - (now.top + now.height / 2);
  const scale = now.width ? before.width / now.width : 1;
  if (Math.abs(x) < 1 && Math.abs(y) < 1 && Math.abs(scale - 1) < 0.01)
    return null;
  return [
    {
      transformOrigin: "0 50%",
      transform: `translate(${x}px, ${y}px) scale(${scale})`,
    },
    { transformOrigin: "0 50%", transform: "none" },
  ];
};
