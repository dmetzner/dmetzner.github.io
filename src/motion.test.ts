// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { prefersReducedMotion, toggleMotion } from "./motion";
import { mountWisp } from "./wisp";

afterEach(() => {
  localStorage.clear();
  document.documentElement.className = "";
});

describe("pause button", () => {
  it("counts as reduced motion and is remembered", async () => {
    toggleMotion();
    expect(prefersReducedMotion()).toBe(true);

    document.documentElement.className = "";
    vi.resetModules();
    expect((await import("./motion")).prefersReducedMotion()).toBe(true);

    toggleMotion();
    expect(prefersReducedMotion()).toBe(false);
    expect(localStorage.getItem("motion")).toBeNull();
  });
});

describe("wisp", () => {
  it("a pause in mid-flight leaves nothing moving behind", async () => {
    document.body.innerHTML =
      '<button class="coin"><i class="perch"></i><i class="big-wisp"></i></button>' +
      '<div><i class="nest"></i></div><i class="cli-pet"></i>' +
      '<footer><i class="footer-walk"></i></footer><div class="wisp"></div>';
    const running = new Set<Element>();
    Element.prototype.animate = function (this: Element) {
      let stop = () => {};
      const animation = {
        playState: "running",
        currentTime: 0,
        finished: new Promise((_, reject) => {
          stop = () => reject(new Error("cancelled"));
        }),
        cancel: () => {
          running.delete(this);
          stop();
        },
      };
      running.add(this);
      return animation as unknown as Animation;
    };
    vi.useFakeTimers();
    vi.stubGlobal("scrollY", 100);
    const box = { left: 0, top: 0, width: 50, height: 200 } as DOMRect;
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(box);
    try {
      const wisp = document.querySelector<HTMLElement>(".wisp") as HTMLElement;
      const unmount = mountWisp(wisp, false);
      window.dispatchEvent(new Event("scroll"));
      await vi.advanceTimersByTimeAsync(300);
      expect(document.querySelectorAll(".spark").length).toBeGreaterThan(0);

      unmount?.();
      const calm = mountWisp(wisp, true);
      await vi.advanceTimersByTimeAsync(0);
      expect(vi.getTimerCount()).toBe(0);
      window.dispatchEvent(new Event("scroll"));
      await vi.advanceTimersByTimeAsync(30_000);
      expect(document.querySelectorAll(".spark")).toHaveLength(0);
      expect([...running].filter((el) => el.isConnected)).toHaveLength(0);
      expect(vi.getTimerCount()).toBe(0);
      calm?.();
    } finally {
      vi.useRealTimers();
      vi.unstubAllGlobals();
      vi.restoreAllMocks();
    }
  });
});
