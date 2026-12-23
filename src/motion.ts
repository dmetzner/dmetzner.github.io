import { useEffect, useState } from "react";

const reduced = () =>
  typeof window === "undefined"
    ? undefined
    : window.matchMedia?.("(prefers-reduced-motion: reduce)");

export const prefersReducedMotion = () => reduced()?.matches ?? false;

export function useReducedMotion(): boolean {
  const [calm, setCalm] = useState(prefersReducedMotion);
  useEffect(() => {
    const mql = reduced();
    const sync = () => setCalm(mql?.matches ?? false);
    mql?.addEventListener("change", sync);
    return () => mql?.removeEventListener("change", sync);
  }, []);
  return calm;
}

// Runs onView once, the first time the element is on screen. Returns the cleanup, so it can
// be the body of a callback ref. Without IntersectionObserver (jsdom) it runs right away.
export function onceInView(
  el: HTMLElement,
  onView: (el: HTMLElement) => void,
  options?: IntersectionObserverInit,
) {
  if (typeof IntersectionObserver === "undefined") {
    onView(el);
    return;
  }
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    onView(el);
  }, options);
  io.observe(el);
  return () => io.disconnect();
}

const IN_VIEW = { rootMargin: "0px 0px -10%" };

// ref for a `.reveal` element: it fades up when it scrolls into view (App.css).
// Its className prop has to stay constant, or React would drop the added class again.
export const reveal = (el: HTMLElement | null) => {
  if (el) return onceInView(el, (e) => e.classList.add("in-view"), IN_VIEW);
};

// Resolves when the card around `el` has faded in.
export const entered = (el: HTMLElement) =>
  Promise.allSettled((el.closest(".reveal")?.getAnimations() ?? []).map((a) => a.finished));

// ref for a picture that plays once. It waits until the card around it has faded in; the
// frame in between lets that card start, because both observers can fire at the same time.
export const playInView = (el: HTMLElement | null) => {
  if (!el) return;
  const play = async () => {
    await new Promise(requestAnimationFrame);
    await entered(el);
    el.classList.add("go");
  };
  return onceInView(el, play, { ...IN_VIEW, threshold: 0.75 });
};

// A jump (anchor or keyboard) or a print must not land on something still invisible: from then on
// `html.at-once` shows everything without fading.
export function useRevealAtOnce() {
  useEffect(() => {
    const show = () => document.documentElement.classList.add("at-once");
    if (location.hash) show();
    window.addEventListener("hashchange", show);
    window.addEventListener("keydown", show);
    window.addEventListener("beforeprint", show);
    return () => {
      window.removeEventListener("hashchange", show);
      window.removeEventListener("keydown", show);
      window.removeEventListener("beforeprint", show);
    };
  }, []);
}

const IDLE_MS = 20_000;
const ACTIVITY = ["pointerdown", "pointermove", "keydown", "wheel", "touchstart", "scroll"];

// After 20 s without input, `html.idle` pauses every CSS animation (App.css). The events are
// for motion that runs in JavaScript.
export function useIdlePause() {
  useEffect(() => {
    const html = document.documentElement;
    let timer = 0;
    const sleep = () => {
      html.classList.add("idle");
      window.dispatchEvent(new Event("idle"));
    };
    const wake = () => {
      if (html.classList.contains("idle")) {
        html.classList.remove("idle");
        window.dispatchEvent(new Event("awake"));
      }
      clearTimeout(timer);
      timer = window.setTimeout(sleep, IDLE_MS);
    };
    for (const e of ACTIVITY) window.addEventListener(e, wake, { passive: true });
    wake();
    return () => {
      clearTimeout(timer);
      html.classList.remove("idle");
      for (const e of ACTIVITY) window.removeEventListener(e, wake);
    };
  }, []);
}
