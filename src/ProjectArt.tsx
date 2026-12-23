import type { CSSProperties } from "react";
import type { ProjectArt as Art } from "./config";
import { playInView } from "./motion";
import { imageSet, Picture } from "./Picture";
import { Wisp } from "./WispFigure";

// The picture on top of each project card. Purely decorative: the card is one link.

// Windows, blossoms and lanterns that open: position and size in the 756 × 453 picture,
// order of opening (-1 = stays shut), swings like a shutter, opens on hover (-1 = no).
type Door = [
  x: number,
  y: number,
  w: number,
  h: number,
  order: number,
  swings: 0 | 1,
  hover: number,
];
const ART_W = 756;
const ART_H = 453;
const DOORS: Door[] = [
  [95.9, 73.6, 61, 45.5, -1, 1, -1],
  [12.2, 190.2, 55.7, 48, -1, 1, -1],
  [70.3, 190.2, 56.5, 48.4, 0, 1, -1],
  [128.4, 190.2, 55.3, 48.4, -1, 1, 0],
  [186.6, 190.2, 56.1, 48.4, -1, 1, -1],
  [12.2, 253.6, 55.7, 48.8, 6, 1, -1],
  [70.3, 254, 56.9, 45.9, -1, 1, -1],
  [128.4, 253.6, 55.7, 54.9, 3, 1, -1],
  [186.2, 253.6, 56.5, 48, -1, 1, -1],
  [295.6, 7.7, 89.1, 66.6, -1, 0, -1],
  [385.6, 7.7, 89.1, 66.6, 4, 0, -1],
  [252, 77.4, 86, 66.6, -1, 0, -1],
  [341.1, 79.2, 89.1, 66.6, -1, 0, 1],
  [429.3, 76.5, 74.7, 66.6, -1, 0, -1],
  [252, 150.3, 45, 66.6, -1, 0, -1],
  [294.8, 152.1, 89.1, 66.6, 1, 0, -1],
  [384.8, 153.5, 89.1, 66.6, -1, 0, -1],
  [474.8, 152.1, 29.3, 66.6, 10, 0, -1],
  [253.3, 217.3, 89.1, 66.6, -1, 0, -1],
  [339.3, 218.7, 89.1, 66.6, 7, 0, -1],
  [426.1, 217.3, 77.8, 66.6, -1, 0, -1],
  [296.6, 287.1, 89.1, 66.6, -1, 0, -1],
  [390.1, 288.4, 89.1, 66.6, -1, 0, -1],
  [506.9, 134.6, 66.8, 82.1, -1, 0, -1],
  [594.2, 134.6, 67.3, 82.1, 8, 0, -1],
  [682.5, 134.6, 66.8, 82.1, -1, 0, -1],
  [504, 235.8, 27.7, 82.1, -1, 0, -1],
  [553.6, 235.8, 66.8, 82.1, 2, 0, -1],
  [636.2, 235.8, 67.3, 82.1, -1, 0, -1],
  [726.4, 235.8, 29.6, 82.1, -1, 0, -1],
  [504, 337, 27.7, 82.1, -1, 0, -1],
  [552.7, 337, 66.8, 82.1, 11, 0, -1],
  [637.6, 337, 66.8, 82.1, -1, 0, 2],
  [726.4, 337, 29.6, 82.1, 5, 0, -1],
  [504.5, 439.1, 67.3, 13.9, -1, 0, -1],
  [593.3, 439.1, 68.3, 13.9, -1, 0, -1],
  [684.4, 439.1, 66.8, 13.9, -1, 0, -1],
];

const pct = (a: number, b: number) => `${((a / b) * 100).toFixed(2)}%`;

function DailyPresent() {
  return (
    <div className="dp-stage" style={{ "--shut": imageSet("dailypresent-shut") } as CSSProperties}>
      <Picture name="dailypresent-open" width={ART_W} height={ART_H} />
      {DOORS.map(([x, y, w, h, order, swings, hover]) => (
        <div
          className={`door${swings ? " swings" : ""}${order < 0 ? "" : " opens"}${hover < 0 ? "" : " on-hover"}`}
          style={
            {
              left: pct(x, ART_W),
              top: pct(y, ART_H),
              width: pct(w, ART_W),
              height: pct(h, ART_H),
              "--n": order,
              "--h": hover,
              "--size": `${pct(ART_W, w)} ${pct(ART_H, h)}`,
              "--pos": `${pct(x, ART_W - w)} ${pct(y, ART_H - h)}`,
            } as CSSProperties
          }
          key={`${x}-${y}`}
        >
          {swings === 1 && (
            <>
              <i />
              <i />
            </>
          )}
        </div>
      ))}
    </div>
  );
}

const HAND = [
  { card: "schellen-unter", pip: "schellen", x: -108, y: 14, turn: -15 },
  { card: "laub-ober", pip: "laub", x: -38, y: 0, turn: -5 },
  { card: "herz-sau", pip: "herz", x: 34, y: 2, turn: 5 },
  { card: "eichel-koenig", pip: "eichel", x: 106, y: 16, turn: 15 },
];

const Mulatschak = () =>
  HAND.map(({ card, pip, x, y, turn }, n) => {
    const half = { backgroundImage: `${imageSet(`pip-${pip}`)}, ${imageSet(`card-${card}`)}` };
    return (
      <div
        className="playing-card"
        style={
          { "--n": n, "--tx": `${x}px`, "--ty": `${y}px`, "--turn": `${turn}deg` } as CSSProperties
        }
        key={card}
      >
        <span style={half} />
        <span style={half} />
      </div>
    );
  });

const BARS = "3112113212311213112132112311213211231".split("").map(Number);
const BARCODE_W = BARS.reduce((a, b) => a + b * 2, 0);

const Barcode = () => {
  let x = 0;
  const bars = BARS.map((w, i) => {
    const left = x;
    x += w * 2;
    return i % 2 ? null : <rect x={left} width={w * 2} height="70" key={left} />;
  });
  return (
    <svg viewBox={`0 0 ${BARCODE_W} 70`} fill="#e9e4f5" aria-hidden="true">
      {bars}
    </svg>
  );
};

const Verso = () => (
  <div className="phone">
    <Picture name="verso" width={560} height={640} />
    <div className="barcode">
      <Barcode />
    </div>
  </div>
);

const Riddlewisp = () => (
  <>
    <Picture name="riddlewisp" width={1024} height={820} />
    <div className="wisp-light" />
    <div className="wisp-light" />
    <span className="nest">
      <Wisp />
    </span>
  </>
);

const ART: Record<Art, () => React.ReactNode> = {
  riddlewisp: Riddlewisp,
  dailypresent: DailyPresent,
  mulatschak: Mulatschak,
  verso: Verso,
  callit: () => <Picture name="callit" width={560} height={640} />,
  tempo: () => <Picture name="tempo" width={608} height={564} />,
};

export function ProjectArt({ art }: { art: Art }) {
  const Content = ART[art];
  return (
    <div className={`card-art art-${art}`} ref={playInView} aria-hidden="true">
      <Content />
    </div>
  );
}
