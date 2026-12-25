import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createApp, h, nextTick, ref, type App } from "vue";

import OptionSwitch from "../src/components/OptionSwitch.vue";

/** Each option is this wide */
const WIDTH = 100;
let app: App;

/** Options from "a" on, with "a" chosen */
const setUp = (letters: string[]) => {
  const value = ref("a");
  const place = document.createElement("div");
  document.body.replaceChildren(place);
  app = createApp(() =>
    h(OptionSwitch, {
      label: "Letters",
      options: letters.map((letter) => ({ value: letter, label: letter })),
      modelValue: value.value,
      "onUpdate:modelValue": (next: string) => (value.value = next),
    }),
  );
  app.mount(place);
  const slide = place.querySelector<HTMLElement>(".slide")!;
  const radios = [...place.querySelectorAll<HTMLElement>("[role=radio]")];
  slide.setPointerCapture = () => undefined;
  vi.spyOn(slide, "clientWidth", "get").mockReturnValue(WIDTH * letters.length);

  let time = 0;
  /** Goes to a place in pixels, that long after the last one */
  const pointer = async (type: string, x: number, elapsed = 100, more = {}) => {
    time += elapsed;
    vi.advanceTimersByTime(elapsed);
    const event = new PointerEvent(`pointer${type}`, {
      clientX: x,
      clientY: 0,
      pointerId: 1,
      isPrimary: true,
      bubbles: true,
      ...more,
    });
    Object.defineProperty(event, "timeStamp", { value: time });
    slide.dispatchEvent(event);
    await nextTick();
  };
  const press = async (index: number) => {
    radios[index]?.click();
    await nextTick();
  };
  const key = async (name: string) => {
    const event = new KeyboardEvent("keydown", {
      key: name,
      bubbles: true,
      cancelable: true,
    });
    slide.dispatchEvent(event);
    await nextTick();
    return event;
  };
  const thumb = () => Number(slide.style.getPropertyValue("--place"));
  return { value, slide, radios, pointer, press, key, thumb };
};

describe("switches", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    app.unmount();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("chooses the one that is pressed", async () => {
    const { value, press, radios, thumb } = setUp(["a", "b", "c"]);
    await press(2);
    expect([value.value, thumb()]).toEqual(["c", 2]);
    expect(radios.map((radio) => radio.ariaChecked)).toEqual([
      "false",
      "false",
      "true",
    ]);
  });

  it("goes around with the arrows, and leaves the other keys alone", async () => {
    const { value, key, radios } = setUp(["a", "b", "c"]);
    await key("ArrowLeft");
    expect(value.value).toBe("c");
    expect(document.activeElement).toBe(radios[2]);
    expect(radios.map((radio) => radio.tabIndex)).toEqual([-1, -1, 0]);
    await key("ArrowDown");
    expect(value.value).toBe("a");
    expect((await key("Tab")).defaultPrevented).toBe(false);
    expect(value.value).toBe("a");
  });

  it("chooses while it is dragged, and letting go is not also a press", async () => {
    const { value, pointer, press } = setUp(["a", "b"]);
    await pointer("down", 0);
    await pointer("move", 65);
    // Not at once, as it can be only passing by
    expect(value.value).toBe("a");
    await pointer("move", 66, 130);
    expect(value.value).toBe("b");
    await pointer("up", 66, 200);
    await press(0);
    expect(value.value).toBe("b");
    vi.runAllTimers();
    await press(0);
    expect(value.value).toBe("a");
  });

  it("goes back when the drag is short, and when it changes its mind", async () => {
    const { value, pointer, thumb } = setUp(["a", "b"]);
    await pointer("down", 0);
    await pointer("move", 55);
    expect(thumb()).toBeCloseTo(0.55);
    await pointer("up", 55, 200);
    expect([value.value, thumb()]).toEqual(["a", 0]);

    await pointer("down", 0);
    await pointer("move", 90, 300);
    await pointer("move", 91, 200);
    expect(value.value).toBe("b");
    await pointer("move", 10, 300);
    await pointer("move", 11, 200);
    expect(value.value).toBe("a");
    await pointer("cancel", 11);
    expect([value.value, thumb()]).toEqual(["a", 0]);
  });

  it("a quick flick is enough, but only one option and never past the ends", async () => {
    const { value, pointer } = setUp(["a", "b", "c"]);
    const flick = async (distance: number) => {
      await pointer("down", 200);
      await pointer("move", 200 + distance, 40);
      await pointer("up", 200 + distance, 10);
      vi.runAllTimers();
    };
    await flick(-30);
    expect(value.value).toBe("a");
    await flick(30);
    expect(value.value).toBe("b");
    await flick(30);
    expect(value.value).toBe("c");
    await flick(30);
    expect(value.value).toBe("c");
  });

  it("is not dragged by a shaky press, by scrolling, or by another finger", async () => {
    const { value, pointer, slide } = setUp(["a", "b"]);
    const isDragged = () => "dragging" in slide.dataset;
    await pointer("down", 0);
    await pointer("move", 5);
    expect(isDragged()).toBe(false);
    await pointer("move", 90, 100, { clientY: 200 });
    await pointer("move", 90, 200, { pointerId: 2 });
    await pointer("up", 90, 200, { pointerId: 2 });
    expect(isDragged()).toBe(false);
    await pointer("up", 0);

    await pointer("down", 0, 100, { button: 2 });
    await pointer("move", 90);
    await pointer("move", 91, 200);
    expect(value.value).toBe("a");
  });
});
