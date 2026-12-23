// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { prefersReducedMotion, toggleMotion } from "./motion";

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
