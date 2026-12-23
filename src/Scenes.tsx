import type { CSSProperties, ReactNode } from "react";
import { config, type Lang } from "./config";
import { playInView, useReducedMotion } from "./motion";

// Two small pictures that play once when they scroll into view. Every part carries
// its start time (--d) and optionally its duration (--l); App.css does the rest.
// Without motion, the CSS shows the finished picture.

const at = (start: number, length?: number, extra?: Record<string, string>) =>
  ({
    "--d": `${start}s`,
    ...(length ? { "--l": `${length}s` } : {}),
    ...extra,
  }) as CSSProperties;

const STATIONS = [11.5, 96.5, 181.5, 266.5];

function Scene({
  className,
  lang,
  children,
}: {
  className: string;
  lang: Lang;
  children: ReactNode;
}) {
  const calm = useReducedMotion();
  const replay = (scene: HTMLElement) => {
    scene.classList.add("go");
    for (const a of scene.getAnimations({ subtree: true })) {
      a.currentTime = 0;
      a.play();
    }
  };
  return (
    <div className={`scene ${className}`} ref={playInView}>
      <div>{children}</div>
      {!calm && (
        <button
          type="button"
          className="scene-replay"
          onClick={(e) => replay(e.currentTarget.parentElement as HTMLElement)}
          aria-label={config.copy[lang].sceneReplay}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 4v6h6M4.5 15a8 8 0 1 0 1-8.5L4 10" />
          </svg>
        </button>
      )}
    </div>
  );
}

const Station = ({ x, className, d }: { x: number; className?: string; d?: number }) => (
  <rect
    className={className ? `glow-box pop ${className}` : "box"}
    style={d === undefined ? undefined : at(d)}
    x={x}
    y="4"
    width="62"
    height="62"
    rx="12"
  />
);

const Labels = ({ items }: { items: [number, string][] }) => (
  <div className="scene-labels">
    {items.map(([d, label]) => (
      <span className="light" style={at(d)} key={d}>
        {label}
      </span>
    ))}
  </div>
);

const Check = ({ d }: { d: number }) => (
  <g className="pop" style={at(d)}>
    <circle cx="46" cy="7.5" r="6" fill="var(--ok)" />
    <path
      d="m43.2 7.7 2 2 3.6-4"
      fill="none"
      stroke="#0d0d13"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </g>
);

// WebKit ignores CSS drop-shadow() on parts of an SVG, so the glow is a real SVG filter.
const Glow = () => (
  <filter
    id="glow"
    filterUnits="userSpaceOnUse"
    x="-20"
    y="-20"
    width="380"
    height="120"
    colorInterpolationFilters="sRGB"
  >
    <feGaussianBlur stdDeviation="3.5" />
    <feComponentTransfer>
      <feFuncA type="linear" slope="1.1" />
    </feComponentTransfer>
    <feMerge>
      <feMergeNode />
      <feMergeNode in="SourceGraphic" />
    </feMerge>
  </filter>
);

const PULSE = "M12 18H36l4-9 5 15 4-6H121l4-9 5 15 4-6H206l4-9 5 15 4-6H291l4-9 5 15 4-6H328";

export function OrderScene({ lang }: { lang: Lang }) {
  const t = config.copy[lang];
  return (
    <Scene className="scene-order" lang={lang}>
      <span className="label">{t.orderTitle}</span>
      <svg viewBox="0 0 340 70" aria-hidden="true">
        <Glow />
        <path className="wire" d="M73.5 35h23M158.5 35h23M243.5 35h23" />
        {[1.5, 3.2, 4.7].map((d, i) => (
          <path
            className="wire hot draw"
            pathLength={1}
            style={at(d)}
            d={`M${STATIONS[i] + 62} 35h23`}
            key={d}
          />
        ))}
        {STATIONS.map((x) => (
          <Station x={x} key={x} />
        ))}
        {[0.3, 1.8, 3.5, 5].map((d, i) => (
          <Station x={STATIONS[i]} d={d} className="orange" key={d} />
        ))}
        <g transform="translate(11.5 4)">
          <path className="ink" d="M10 13h42v36H10zM10 21h42" />
          <circle className="ink-dot" cx="14.5" cy="17" r="1.3" />
          <circle className="ink-dot" cx="19" cy="17" r="1.3" />
          <rect className="blank" x="14" y="26" width="15" height="18" rx="2" />
          <path className="ink" d="M33 28h14M33 33h9" />
          <rect className="blank" x="33" y="38" width="15" height="7" rx="3.5" />
          <rect className="or pop" style={at(1.15)} x="33" y="38" width="15" height="7" rx="3.5" />
          <path
            className="move"
            style={at(0.5, undefined, { "--x": "14px", "--y": "14px" })}
            d="m42 42 3.5 10 2-4 4-1.5z"
            fill="#fff"
            stroke="#0d0d13"
          />
        </g>
        <g transform="translate(96.5 4)">
          <g className="print" style={at(1.9)}>
            <path
              d="M17 11h28v41l-3.5-3-3.5 3-3.5-3-3.5 3-3.5-3-3.5 3-3.5-3-3.5 3z"
              fill="#ececf0"
            />
          </g>
          <g stroke="#6b6b78" strokeWidth="2.4" strokeLinecap="round">
            <path className="grow" style={at(2.2)} d="M22 19h18" />
            <path className="grow" style={at(2.35)} d="M22 25h13" />
            <path className="grow" style={at(2.5)} d="M22 31h16" />
          </g>
          <g className="pop" style={at(2.75)}>
            <circle className="or" cx="40" cy="42" r="8" />
            <path
              d="m36.5 42.3 2.5 2.5 4.5-5"
              fill="none"
              stroke="#1a1000"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </g>
        <g transform="translate(181.5 4)">
          <path className="ink" d="M11 10v43M51 10v43M11 23h40M11 37h40M11 51h40" />
          {[13, 27, 41].flatMap((y) =>
            [15, 27, 39].map((x) => (
              <rect className="blank" x={x} y={y} width="9" height="9" rx="1.5" key={`${x}-${y}`} />
            )),
          )}
          <rect className="or pop" style={at(4.1)} x="27" y="27" width="9" height="9" rx="1.5" />
          <path
            className="pop"
            style={at(3.8)}
            d="M23 28v-5h5M35 23h5v5M40 35v5h-5M28 40h-5v-5"
            fill="none"
            stroke="var(--orange)"
            strokeWidth="1.8"
          />
        </g>
        <g transform="translate(266.5 4)">
          <clipPath id="truck-box">
            <rect x="1" y="1" width="60" height="60" rx="11" />
          </clipPath>
          <g clipPath="url(#truck-box)">
            <path className="ink draw" pathLength={1} style={at(5.1)} d="M6 48h50" />
            <g className="move" style={at(5.2, 0.9, { "--x": "-56px", "--y": "0px" })}>
              <path d="M10 23h26v20H10z" fill="#ececf0" />
              <path d="M38 29h8l6 7v7H38z" fill="#a9a9b4" />
              <path d="M41 32h4l3.5 4H41z" fill="#0d0d13" />
              <rect className="or" x="18" y="29" width="9" height="9" rx="1.5" />
              <circle cx="18" cy="44" r="4" fill="#0d0d13" stroke="#ececf0" strokeWidth="2" />
              <circle cx="44" cy="44" r="4" fill="#0d0d13" stroke="#ececf0" strokeWidth="2" />
            </g>
          </g>
        </g>
        {[1.45, 3.15, 4.65].map((d, i) => (
          <rect
            className="parcel or"
            style={at(d)}
            x={71 + i * 85}
            y="30"
            width="10"
            height="10"
            rx="2.5"
            key={d}
          />
        ))}
      </svg>
      <Labels
        items={[
          [0.3, t.orderShop],
          [1.8, t.orderOrder],
          [3.5, t.orderWarehouse],
          [5, t.orderShipping],
        ]}
      />
      <svg className="scene-pulse" viewBox="0 0 340 30" aria-hidden="true">
        <path className="wire" d="M12 18h316" />
        <path className="wire hot draw" pathLength={1} style={at(0.3, 6)} d={PULSE} />
      </svg>
      <div className="scene-foot">{t.orderDevops}</div>
    </Scene>
  );
}

// opacity per cell of the scanned file, row by row
const CELLS = [
  [0.35, 1, 0.8, 0.6, 0.5, 0.35],
  [0.35, 0.6, 1, 0.5, 0.8, 0.35],
  [0.35, 0.35, 0.35, 0.35, 0.35, 0.35],
  [0.35, 0.8, 0.5, 1, 0.6, 0.35],
  [0.35, 0.5, 0.6, 0.8, 1, 0.35],
  [0.35, 1, 0.8, 0.6, 0.5, 0.35],
];

// three crops of the uploaded game, checked one after the other
const CROPS = [
  { y: 9, viewBox: "13 4 18 17", d: 6.05, done: 6.9 },
  { y: 27.5, viewBox: "29 1 18 15", d: 6.3, done: 7.5 },
  { y: 46, viewBox: "0 15 18 15", d: 6.55, done: 8.1 },
];

export function UploadScene({ lang }: { lang: Lang }) {
  const t = config.copy[lang];
  return (
    <Scene className="scene-upload" lang={lang}>
      <svg viewBox="0 0 340 74" aria-hidden="true">
        <symbol id="game" viewBox="0 0 48 30" preserveAspectRatio="xMidYMid slice">
          <rect width="48" height="30" fill="#3b2a86" />
          <circle cx="38" cy="8" r="4.5" fill="#ffd166" />
          <g fill="#fff">
            <circle cx="7" cy="6" r=".8" />
            <circle cx="16" cy="11" r=".7" />
            <circle cx="28" cy="4" r=".8" />
            <circle cx="43" cy="17" r=".7" />
          </g>
          <path d="M0 24q12-7 24-1t24-2v9H0z" fill="#23a6a0" />
          <path d="M22 6q5 5 4 13h-8q-1-8 4-13z" fill="#fff" />
          <path d="m18 14-4 6 4-1zM26 14l4 6-4-1z" fill="#ff6b5e" />
          <circle cx="22" cy="13" r="1.9" fill="#3b2a86" />
          <path d="M20 20h4l-2 5z" fill="#ffb43d" />
        </symbol>
        <path className="wire" d="M62 35h34M158.5 35h23" />
        <path className="wire" strokeDasharray="3 4" d="M243.5 35h23" />
        <path className="wire violet-dash grow" style={at(5.5)} d="M243.5 35h23" />
        <path className="wire cyan draw" pathLength={1} style={at(1.85)} d="M62 35h34" />
        <path className="wire green draw" pathLength={1} style={at(4.15)} d="M158.5 35h23" />
        {STATIONS.slice(1).map((x) => (
          <Station x={x} key={x} />
        ))}
        <Station x={96.5} d={2.3} className="cyan" />
        <Station x={181.5} d={4.6} className="green" />
        <Station x={266.5} d={6.3} className="violet" />

        <rect className="box" x="24.5" y="2" width="36" height="66" rx="8" />
        <rect
          className="glow-box pop cyan"
          style={at(0.3)}
          x="24.5"
          y="2"
          width="36"
          height="66"
          rx="8"
        />
        <svg
          x="28"
          y="9"
          width="29"
          height="36"
          viewBox="9 0 26 30"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <use href="#game" width="48" height="30" />
        </svg>
        <rect className="blank" x="29" y="52" width="27" height="4" rx="2" />
        <rect
          className="grow"
          style={at(0.5, 1.2)}
          x="29"
          y="52"
          width="27"
          height="4"
          rx="2"
          fill="var(--cyan)"
        />
        <path className="ink" d="M38 62h9" />

        {CELLS.flatMap((row, r) =>
          row.map((opacity, c) => (
            <rect
              className="scan"
              style={at(+(2.45 + r * 0.2 + ((r * 3 + c * 2) % 5) * 0.03).toFixed(2))}
              x={+(104.5 + c * 7.6).toFixed(1)}
              y={+(11 + r * 7.6).toFixed(1)}
              width="6"
              height="6"
              rx="1.3"
              fill="var(--ok)"
              fillOpacity={opacity}
              // biome-ignore lint/suspicious/noArrayIndexKey: a fixed grid, the position is the identity
              key={`${r}-${c}`}
            />
          )),
        )}
        <path
          d="M100.5 14V8h6M148.5 8h6v6M154.5 56v6h-6M106.5 62h-6v-6"
          fill="none"
          stroke="var(--cyan)"
          strokeWidth="1.6"
        />
        <rect
          className="beam"
          style={at(2.4)}
          x="100.5"
          y="8"
          width="54"
          height="2.5"
          rx="1.2"
          fill="var(--cyan)"
        />

        <path className="ink" d="M182 16h61" />
        <circle className="ink-dot" cx="190" cy="10.5" r="1.6" />
        <circle className="ink-dot" cx="195.5" cy="10.5" r="1.6" />
        <circle className="ripple" style={at(4.95)} cx="212.5" cy="35" r="30" />
        <g className="pop" style={at(4.7)}>
          <svg x="187.5" y="21" width="50" height="28" aria-hidden="true">
            <use href="#game" width="50" height="28" />
          </svg>
        </g>
        <path className="ink grow" style={at(5.1)} d="M188 56h28" />
        <circle className="pop" style={at(5.2)} cx="233" cy="56" r="4.5" fill="var(--ok)" />

        {CROPS.map((crop) => (
          <g transform={`translate(270 ${crop.y})`} key={crop.y}>
            <g className="pop" style={at(crop.d)}>
              <svg
                width="16"
                height="15"
                viewBox={crop.viewBox}
                preserveAspectRatio="xMidYMid slice"
                aria-hidden="true"
              >
                <use href="#game" width="48" height="30" />
              </svg>
            </g>
            <path className="ink" d="M21 5h13M21 10h8" />
            <Check d={crop.done} />
          </g>
        ))}
        <path
          className="finder"
          style={at(6.5)}
          d="M268 12V7h5M283 7h5v5M288 21v5h-5M273 26h-5v-5"
          fill="none"
          stroke="var(--violet)"
          strokeWidth="1.6"
        />
        {[1.8, 4.1].map((d, i) => (
          <path
            className="parcel"
            style={at(d)}
            d={`M${71 + i * 85} 28h7l4 4v10h-11z`}
            fill="var(--cyan)"
            key={d}
          />
        ))}
        {[5.6, 5.85, 6.1].map((d) => (
          <rect
            className="parcel"
            style={at(d)}
            x="244"
            y="31"
            width="9"
            height="8"
            rx="1.5"
            fill="var(--violet)"
            key={d}
          />
        ))}
      </svg>
      <Labels
        items={[
          [0.3, t.uploadFile],
          [2.3, t.uploadScan],
          [4.6, t.uploadOnline],
          [6.3, t.uploadReview],
        ]}
      />
    </Scene>
  );
}
