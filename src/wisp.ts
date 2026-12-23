// Moves the wisp from one resting place to the next (see WispFigure.tsx): portrait, Riddlewisp picture,
// terminal bar, footer line. `html[data-wisp]` names the place that shows it; in between it flies
// as the overlay `.wisp`.

import { entered } from "./motion";

type Box = { x: number; y: number; w: number; h: number };
type Point = { x: number; y: number; w: number };
type Path = [Point, Point, Point, Point];
type Spot = "perch" | "nest" | "bar" | "footer";

const FRAMES = 40;
const ASPECT = 384 / 300;
const PHONE = 641;

const easeOut = (u: number) => 1 - (1 - u) ** 2.4;
const easeIn = (u: number) => u ** 1.45;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

const bezier = (p: Path, k: "x" | "y", u: number) =>
  (1 - u) ** 3 * p[0][k] +
  3 * (1 - u) ** 2 * u * p[1][k] +
  3 * (1 - u) * u * u * p[2][k] +
  u ** 3 * p[3][k];

// Keyframes along the curve: it tilts into the flight and levels out before landing.
function flightFrames(path: Path, ease: (u: number) => number, face: 1 | -1) {
  const [from, , , to] = path;
  const facing = to.x >= from.x ? 1 : -1;
  const halfW = to.w / 2;
  const halfH = (to.w * ASPECT) / 2;
  const trail: [number, number][] = [];
  const frames: Keyframe[] = [];
  for (let i = 0; i <= FRAMES; i++) {
    const u = ease(i / FRAMES);
    const x = bezier(path, "x", u);
    const y = bezier(path, "y", u);
    const scale = (from.w + (to.w - from.w) * u) / to.w;
    const ahead = Math.min(1, u + 0.02);
    const behind = Math.max(0, u - 0.02);
    const vx = bezier(path, "x", ahead) - bezier(path, "x", behind);
    const vy = bezier(path, "y", ahead) - bezier(path, "y", behind);
    const speed = Math.min(1, Math.hypot(vx, vy) / 60);
    const level = Math.min(1, (1 - i / FRAMES) * 5);
    const tilt = clamp(Math.atan2(vy, Math.abs(vx) + 1) * 34, -28, 28) * speed * level;
    const flip = i < FRAMES - 2 ? facing : face;
    trail.push([x + halfW * scale, y + halfH * scale]);
    frames.push({
      transform: `translate(${x}px,${y}px) scale(${scale}) translate(${halfW}px,${halfH}px) rotate(${tilt * facing}deg) scaleX(${flip}) translate(${-halfW}px,${-halfH}px)`,
    });
  }
  return { frames, trail };
}

function spark(x: number, y: number, n: number) {
  const s = document.createElement("i");
  s.className = "spark";
  document.body.append(s);
  const done = () => s.remove();
  s.animate(
    [
      { opacity: 0.9, transform: `translate(${x}px,${y}px)` },
      { opacity: 0, transform: `translate(${x + ((n % 3) - 1) * 14}px,${y + 46}px) scale(.2)` },
    ],
    { duration: 750, easing: "ease-out" },
  ).finished.then(done, done);
}

const FIRST_WALK = 6000;
const NEXT_WALK = 25_000;

export function mountWisp(wisp: HTMLElement, calm: boolean): (() => void) | undefined {
  const html = document.documentElement;
  const find = (selector: string) => document.querySelector<HTMLElement>(selector);
  const perch = find(".perch");
  const nest = find(".nest");
  const big = find(".big-wisp");
  const bar = find(".cli-pet");
  const footer = find(".footer-walk");
  if (!perch || !big || !nest || !bar || !footer) return;
  const spots = { perch, nest, bar, footer };
  const off = new AbortController();
  const visible = { coin: false, nest: false, bar: false, footer: false };
  let at: Spot | "away" = "perch";
  let flying = false;
  let nextWalk = 0;
  let timer = 0;

  const show = () => {
    html.dataset.wisp = flying ? "away" : at;
    wisp.style.visibility = flying ? "visible" : "hidden";
  };
  const coin = perch.closest<HTMLElement>(".coin");
  const flipped = () => !!coin?.classList.contains("flipped");
  const box = (spot: Spot): Box => {
    const el = spot === "perch" && flipped() ? big : spots[spot];
    const r = el.getBoundingClientRect();
    return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height };
  };
  const onScreen = (b: Box) => b.y + b.h > scrollY && b.y < scrollY + innerHeight;

  // `ride`: keep the wisp in the window while the page scrolls away under it
  async function fly(
    path: Path,
    duration: number,
    ease: (u: number) => number,
    { ride = false, face = 1 }: { ride?: boolean; face?: 1 | -1 },
  ) {
    flying = true;
    const startY = scrollY;
    const follow = () => {
      wisp.style.top = `${scrollY - startY}px`;
    };
    if (ride) addEventListener("scroll", follow, { passive: true });
    wisp.style.width = `${path[3].w}px`;
    const { frames, trail } = flightFrames(path, ease, face);
    const flight = wisp.animate(frames, { duration, easing: "linear", fill: "forwards" });
    show();
    const cancel = () => flight.cancel();
    off.signal.addEventListener("abort", cancel);
    let n = 0;
    const sparks = setInterval(() => {
      if (flight.playState !== "running") return;
      const done = Number(flight.currentTime ?? 0) / duration;
      const [x, y] = trail[Math.min(FRAMES, Math.round(done * FRAMES))];
      spark(x, y + (Number.parseFloat(wisp.style.top) || 0), n++);
    }, 70);
    await flight.finished.catch(() => {});
    clearInterval(sparks);
    off.signal.removeEventListener("abort", cancel);
    removeEventListener("scroll", follow);
    wisp.style.top = "0";
    flying = false;
    if (!off.signal.aborted) show();
    flight.cancel();
  }

  async function leave(from: Spot) {
    const b = box(from);
    const phone = innerWidth < PHONE;
    const exit = innerWidth + 30;
    const w = Math.max(b.w, 64); // a small one comes closer as it leaves
    at = "away";
    // a fast swipe has already moved the portrait out of view: enter from the top edge instead
    if (phone && from === "perch" && scrollY < b.y + b.h + 500) {
      b.y = Math.max(b.y, scrollY - b.h * 0.7);
    }
    if (calm || from === "footer" || !onScreen(b)) return show();
    const y = (k: number) => b.y + w * ASPECT * k;
    const yInView = (k: number) => Math.max(y(k), scrollY + w * 0.6);
    const path: Path = phone
      ? [
          b,
          { w, x: b.x + w * 0.2, y: yInView(-0.5) },
          { w, x: exit - w * 2, y: yInView(0.35) },
          { w, x: exit, y: yInView(-0.2) },
        ]
      : [
          b,
          { w, x: b.x + w * 0.7, y: y(0.5) },
          { w, x: exit - w * 1.8, y: y(0.1) },
          { w, x: exit, y: y(-1.1) },
        ];
    await fly(path, phone ? 1500 : 1250, easeIn, { ride: true });
  }

  async function arrive(to: Spot) {
    at = to;
    // a spinning coin brings it along
    const inside = to === "perch" && flipped() && coin?.getAnimations().length;
    if (calm || to === "footer" || inside) return show();
    flying = true; // no second flight while the card is still fading in
    await entered(spots[to]);
    flying = false;
    if (off.signal.aborted) return;
    const b = box(to);
    if (!onScreen(b)) return show();
    const w = Math.max(b.w, 64);
    const h = w * ASPECT;
    const paths: Record<Exclude<Spot, "footer">, Path> = {
      nest: [
        { w, x: -w - 30, y: b.y - h * 0.1 },
        { w, x: b.x * 0.35, y: b.y + h * 1.5 },
        { w, x: b.x - w * 0.5, y: b.y - h * 1.25 },
        b,
      ],
      perch: [
        { w, x: innerWidth + 30, y: b.y - h * 0.8 },
        { w, x: b.x + w * 2.5, y: b.y + h },
        { w, x: b.x + w * 0.5, y: b.y - h * 1.25 },
        b,
      ],
      bar: [
        { w, x: -w - 30, y: b.y - h * 2 },
        { w, x: b.x, y: b.y - h * 0.4 },
        { w, x: b.x + w * 1.5, y: b.y - h * 1.6 },
        b,
      ],
    };
    await fly(paths[to], 1700, easeOut, { face: to === "perch" && !flipped() ? -1 : 1 });
  }

  const mayWalk = () =>
    !calm &&
    visible.footer &&
    performance.now() >= nextWalk &&
    !html.classList.contains("idle") &&
    !bar.closest(".running");

  function wanted(): typeof at {
    // on phones the terminal can cover the whole screen
    if (bar?.closest(".cli-full")) return "bar";
    // whoever turns the coin finds it on the back
    if (visible.coin && flipped()) return "perch";
    if (visible.nest && !(at === "bar" && visible.bar)) return "nest";
    if (visible.footer && at === "footer") return "footer";
    if (mayWalk()) return "footer";
    if (visible.bar) return "bar";
    if (scrollY < 40) return "perch";
    return at === "footer" || at === "perch" ? "away" : at;
  }

  async function plan() {
    if (flying || off.signal.aborted) return;
    const want = wanted();
    if (want === at) return;
    if (at === "footer") planWalk(NEXT_WALK);
    if (at !== "away") await leave(at);
    if (off.signal.aborted) return;
    if (want !== "away") await arrive(want);
    plan();
  }

  function planWalk(ms: number) {
    if (calm) return;
    nextWalk = Math.max(nextWalk, performance.now() + ms);
    clearTimeout(timer);
    timer = window.setTimeout(plan, nextWalk - performance.now() + 50);
  }

  const watch = (el: HTMLElement | null, name: keyof typeof visible, threshold: number) => {
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        visible[name] = entries[entries.length - 1].isIntersecting;
        if (name === "footer" && visible.footer) planWalk(FIRST_WALK);
        plan();
      },
      { threshold },
    );
    io.observe(el);
    off.signal.addEventListener("abort", () => io.disconnect());
  };
  watch(coin?.parentElement ?? null, "coin", 0.6);
  watch(nest.parentElement, "nest", 0.6);
  watch(bar, "bar", 1);
  watch(footer.closest("footer"), "footer", 0.4);

  const { signal } = off;
  addEventListener("scroll", plan, { passive: true, signal });
  // after React has turned the coin
  coin?.addEventListener("click", () => setTimeout(() => flipped() && plan()), { signal });
  // flights are not CSS animations, so html.idle does not stop them
  const pause = () => wisp.getAnimations().forEach((a) => void a.pause());
  const resume = () => {
    wisp.getAnimations().forEach((a) => void a.play());
    plan(); // a walk may have come due in the meantime
  };
  addEventListener("idle", pause, { signal });
  addEventListener("awake", resume, { signal });
  footer.addEventListener(
    "animationend",
    (e) => {
      if (e.target !== footer) return;
      at = "away";
      show();
      planWalk(NEXT_WALK);
      plan();
    },
    { signal },
  );
  show();

  return () => {
    clearTimeout(timer);
    off.abort();
    for (const s of document.querySelectorAll(".spark")) s.remove();
  };
}
