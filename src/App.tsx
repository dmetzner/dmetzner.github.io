import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { initAnalytics } from "./analytics";
import { config, type Lang } from "./config";
import Legal, { type LegalKind } from "./Legal";
import {
  reveal,
  toggleMotion,
  useIdlePause,
  useReducedMotion,
  useRevealAtOnce,
  useSystemIsCalm,
} from "./motion";
import { NewTab } from "./NewTab";
import { Picture } from "./Picture";
import { JobCard, SideCard } from "./Projects";
import Room from "./Room";
import Terminal from "./Terminal";
import { useLang } from "./useLang";
import { nextTheme, useTheme } from "./useTheme";
import { type TilPost, useTil } from "./useTil";
import { Wisp } from "./WispFigure";
import { mountWisp } from "./wisp";
import "./App.css";

const SunIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);
const MoonIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
  </svg>
);
const SystemIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="2" y="4" width="20" height="13" rx="2" />
    <path d="M8 21h8M12 17v4" />
  </svg>
);

const MotionIcon = ({ paused }: { paused: boolean }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d={paused ? "M7 4.5v15l12.5-7.5z" : "M6.5 5h4v14h-4zM13.5 5h4v14h-4z"} />
  </svg>
);

// Copies the runtime-assembled email to the clipboard with brief feedback.
// We never render a mailto: link (and never expose the address in an
// aria-label/title), so harvesters can't scrape it from the DOM.
function CopyEmailButton({
  className,
  idleLabel,
  copiedLabel,
  label,
}: {
  className?: string;
  label?: string; // read out instead of a short idleLabel, which it has to contain
  idleLabel: string;
  copiedLabel: string;
}) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(config.email).then(
      () => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      },
      () => {},
    );
  };
  return (
    <>
      <button
        type="button"
        className={className}
        onClick={copy}
        aria-label={copied ? undefined : label}
      >
        {copied ? copiedLabel : idleLabel}
      </button>
      <span className="sr-only" role="status">
        {copied && copiedLabel}
      </span>
    </>
  );
}

// The profile portrait is a coin: tap to spin it on its Y-axis. The wisp sits on the shoulder
// in front and fills the reverse side.
function Coin({ lang }: { lang: Lang }) {
  // +540° per tap = 1.5 turns, so it always lands on the opposite face with a
  // satisfying coin-toss spin (180° would also alternate, but reads as a flip).
  const [taps, setTaps] = useState(0);
  return (
    <button
      type="button"
      className={`coin rise${taps % 2 ? " flipped" : ""}`}
      style={{ transform: `rotateY(${taps * 540}deg)` }}
      onClick={() => setTaps((n) => n + 1)}
      aria-label={config.copy[lang].coin}
      title={config.copy[lang].coinTip}
    >
      <span className="coin-face coin-front">
        <Picture name="portrait" width={358} height={391} lazy={false} />
        <span className="perch">
          <Wisp />
        </span>
      </span>
      <span className="coin-face coin-back" aria-hidden="true">
        <span className="big-wisp">
          <Wisp />
        </span>
      </span>
    </button>
  );
}

const Stroke = ({ d }: { d: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
);

const sideCards = (sizes: string[], lang: Lang) =>
  config.side
    .filter((p) => sizes.includes(p.size))
    .map((p) => <SideCard project={p} lang={lang} key={p.name} />);

// Riddlewisp and three cards are always there; the button unfolds the rest in two steps.
function SideProjects({ lang }: { lang: Lang }) {
  const t = config.copy[lang];
  const [step, setStep] = useState(0);
  const folds = useRef<(HTMLDivElement | null)[]>([]);

  const next = (e: React.MouseEvent<HTMLButtonElement>) => {
    const to = (step + 1) % 3;
    const section = e.currentTarget.parentElement;
    flushSync(() => setStep(to));
    if (to === 0) section?.scrollIntoView({ block: "start" });
    // detail 0 = pressed with the keyboard: go on in the cards that just opened
    else if (e.detail === 0) folds.current[to - 1]?.querySelector("a")?.focus();
  };

  return (
    <section className="wrap">
      <h2 className="reveal" ref={reveal}>
        {t.sideTitle}
      </h2>
      <div className="grid">{sideCards(["wide", "third"], lang)}</div>
      {["half", "tool"].map((size, i) => (
        <div
          className={`fold${step > i ? "" : " shut"}`}
          id={`more-${size}`}
          inert={step <= i}
          ref={(el) => {
            folds.current[i] = el;
          }}
          key={size}
        >
          <div>
            <div className="grid">{sideCards([size], lang)}</div>
          </div>
        </div>
      ))}
      <button
        type="button"
        className="more reveal"
        ref={reveal}
        onClick={next}
        aria-expanded={step > 0}
        data-all={step === 2}
        aria-controls="more-half more-tool"
      >
        {[t.moreProjects, t.moreTools, t.showLess][step]}
        <Stroke d="m6 9 6 6 6-6" />
      </button>
    </section>
  );
}

function Post({ post, lang }: { post: TilPost; lang: Lang }) {
  const date = new Date(post.pubDate);
  return (
    <li className="reveal" ref={reveal}>
      {/* the blog is written in English */}
      <a href={post.url} target="_blank" rel="noreferrer" lang="en">
        <time dateTime={post.pubDate} lang={lang}>
          <b>{date.getDate()}</b>{" "}
          {date.toLocaleDateString(lang === "de" ? "de-AT" : "en-US", {
            year: "numeric",
            month: "short",
          })}
        </time>
        <div>
          <h3>{post.title}</h3>
          <p>{post.description}</p>
          <span className="card-tag">
            {post.tags
              .filter((tag) => tag !== "til")
              .slice(0, 3)
              .join(" · ")}
          </span>
        </div>
        <span className="post-arrow">
          <Stroke d="M5 12h14M13 6l6 6-6 6" />
        </span>
        <NewTab lang={lang} />
      </a>
    </li>
  );
}

type Edits = Partial<Record<Lang, Record<string, string>>>;

function loadEdits(): Edits {
  try {
    return JSON.parse(localStorage.getItem("edits") ?? "{}");
  } catch {
    return {};
  }
}

export default function App() {
  const [lang, setLang] = useLang();
  const [themePref, , cycleTheme, setThemePref] = useTheme();
  const til = useTil();
  const t = config.copy[lang];

  // ── root mode: locally-persisted, editable page text ──
  const [root, setRoot] = useState(false);
  const [edits, setEdits] = useState<Edits>(loadEdits);
  const [legal, setLegal] = useState<LegalKind>(null);

  useIdlePause();
  useRevealAtOnce();

  // Escape hides the tooltip of the controls until the mouse or the focus moves on
  const [tipsOff, setTipsOff] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setTipsOff(true);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const wispRef = useRef<HTMLDivElement>(null);
  const calm = useReducedMotion();
  const systemIsCalm = useSystemIsCalm();
  const motionLabel = calm ? t.motionPlay : t.motionPause;
  useEffect(() => {
    if (wispRef.current) return mountWisp(wispRef.current, calm);
  }, [calm]);

  useEffect(() => {
    document.title = t.title;
  }, [t.title]);

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    if (root) document.documentElement.dataset.root = "";
    else delete document.documentElement.dataset.root;
  }, [root]);

  const val = (key: string, fallback: string) => edits[lang]?.[key] ?? fallback;

  const saveEdit = (key: string, text: string) => {
    const v = text.replace(/\s+/g, " ").trim();
    setEdits((prev) => {
      const forLang = { ...(prev[lang] ?? {}) };
      if (v) forLang[key] = v;
      else delete forLang[key];
      const next = { ...prev, [lang]: forLang };
      localStorage.setItem("edits", JSON.stringify(next));
      return next;
    });
  };

  const resetEdits = () => {
    setEdits({});
    localStorage.removeItem("edits");
  };

  // props that turn an element into an inline editor while root is active
  const ed = (key: string) =>
    root
      ? {
          contentEditable: true,
          suppressContentEditableWarning: true,
          spellCheck: false,
          onBlur: (e: React.FocusEvent<HTMLElement>) =>
            saveEdit(key, e.currentTarget.textContent ?? ""),
        }
      : {};

  const themeLabel = { system: t.toSystem, light: t.toLight, dark: t.toDark }[nextTheme(themePref)];
  const themeIcon =
    themePref === "system" ? <SystemIcon /> : themePref === "light" ? <SunIcon /> : <MoonIcon />;

  return (
    <>
      <a className="skip" href="#work" aria-label={`${t.skip} ${t.projectsTitle}`}>
        {t.projectsTitle}
      </a>
      <main>
        <div className="hero-top wrap">
          {/* ── CONTROLS: theme + language ── */}
          <div
            className={`controls${tipsOff ? " tips-off" : ""}`}
            onPointerOver={() => setTipsOff(false)}
            onPointerLeave={() => setTipsOff(false)}
            onFocus={() => setTipsOff(false)}
          >
            {root && (
              <span className="root-badge mono" title={t.rootTip}>
                ● root
              </span>
            )}
            {!systemIsCalm && (
              <button
                type="button"
                className="round-btn"
                onClick={toggleMotion}
                aria-label={motionLabel}
                data-tip={motionLabel}
              >
                <MotionIcon paused={calm} />
              </button>
            )}
            <button
              type="button"
              className="round-btn"
              onClick={cycleTheme}
              aria-label={themeLabel}
              data-tip={themeLabel}
            >
              {themeIcon}
            </button>
            {/* biome-ignore lint/a11y/useSemanticElements: a styled segmented toggle, not a form fieldset */}
            <div className="lang-toggle" role="group" aria-label={t.language}>
              <button
                type="button"
                className={lang === "en" ? "on" : ""}
                aria-pressed={lang === "en"}
                aria-label="EN, English"
                lang="en"
                data-tip={lang === "en" ? undefined : t.toOtherLang}
                onClick={() => setLang("en")}
              >
                EN
              </button>
              <span aria-hidden>/</span>
              <button
                type="button"
                className={lang === "de" ? "on" : ""}
                aria-pressed={lang === "de"}
                aria-label="DE, Deutsch"
                lang="de"
                data-tip={lang === "de" ? undefined : t.toOtherLang}
                onClick={() => setLang("de")}
              >
                DE
              </button>
            </div>
          </div>

          <section className="hero">
            <div>
              <p className="status rise">{t.status}</p>
              <h1 className="rise">
                <span className={root ? "editable" : undefined} {...ed("name1")}>
                  {val("name1", "DANIEL")}
                </span>
                <span className={`name-glow${root ? " editable" : ""}`} {...ed("name2")}>
                  {val("name2", "METZNER")}
                </span>
              </h1>
              <p className="role rise">
                <span aria-hidden="true">&gt;{"\u00a0"}</span>
                {/* split on " · " so each later segment (e.g. "Dipl.-Ing.") stays in one
                    piece — avoids ugly mid-word wraps on narrow screens. In root mode we
                    render the raw string so contentEditable round-trips the separator. */}
                <span className={root ? "editable" : undefined} {...ed("role")}>
                  {root
                    ? val("role", t.role)
                    : val("role", t.role)
                        .split(" · ")
                        .flatMap((part, i, arr) => {
                          const seg = (
                            <span className="role-line" key={part}>
                              {part}
                            </span>
                          );
                          // " ·" glues the dot to the preceding segment; the
                          // trailing normal space is the only break point, so a wrap
                          // gives "… ·" / "next" rather than a dangling "· next".
                          return i < arr.length - 1
                            ? [seg, <span key={`${part}-sep`}>{" · "}</span>]
                            : [seg];
                        })}
                </span>
                <span className="caret" />
              </p>
              <p className={`about rise${root ? " editable" : ""}`} {...ed("about")}>
                {val("about", t.about)}
              </p>
              <p className="cta-line rise">{t.cta}</p>
              <div className="cta rise">
                <a className="btn primary" href={config.linkedin} target="_blank" rel="noreferrer">
                  LinkedIn
                  <NewTab lang={lang} />
                </a>
                <a
                  className="btn"
                  href={`https://github.com/${config.githubUser}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  GitHub
                  <NewTab lang={lang} />
                </a>
                <CopyEmailButton className="btn" idleLabel={t.email} copiedLabel={t.copied} />
              </div>
            </div>
            <div className="avatar">
              <Coin lang={lang} />
            </div>
          </section>
        </div>

        <section className="wrap" id="work">
          <h2 className="reveal" ref={reveal}>
            {t.projectsTitle}
          </h2>
          <div className="grid">
            {config.featured.map((job) => (
              <JobCard job={job} lang={lang} key={job.name} />
            ))}
          </div>
        </section>

        <SideProjects lang={lang} />

        {til.posts.length > 0 && (
          <section className="wrap">
            <h2 className="reveal" ref={reveal}>
              {t.writingTitle}
            </h2>
            <p className="section-sub reveal" ref={reveal}>
              {t.writingSub}
            </p>
            <ul className="posts">
              {til.posts.map((p) => (
                <Post post={p} lang={lang} key={p.url} />
              ))}
            </ul>
            <a
              className="posts-all reveal"
              ref={reveal}
              href={config.blog.url}
              target="_blank"
              rel="noreferrer"
            >
              {t.writingAll}
              <NewTab lang={lang} />
            </a>
          </section>
        )}

        <section className="wrap">
          <h2 className="reveal" ref={reveal}>
            Playground
          </h2>
          <div className="reveal" ref={reveal}>
            <Terminal
              lang={lang}
              setLang={setLang}
              themePref={themePref}
              setTheme={setThemePref}
              root={root}
              setRoot={setRoot}
              onResetEdits={resetEdits}
            />
          </div>
        </section>
      </main>

      <footer className="footer wrap">
        <span className="footer-line" aria-hidden="true">
          <span className="footer-walk">
            <Wisp small />
          </span>
        </span>
        <div>
          <a href={config.linkedin} target="_blank" rel="noreferrer">
            linkedin
            <NewTab lang={lang} />
          </a>
          <a href={`https://github.com/${config.githubUser}`} target="_blank" rel="noreferrer">
            github
            <NewTab lang={lang} />
          </a>
          <CopyEmailButton idleLabel="email" copiedLabel={t.copied} label={t.emailFooter} />
          <a href={config.buymeacoffee} target="_blank" rel="noreferrer">
            coffee
            <NewTab lang={lang} />
          </a>
        </div>
        <div>
          <button type="button" onClick={() => setLegal("impressum")}>
            {t.impressum}
          </button>
          <button type="button" onClick={() => setLegal("privacy")}>
            {t.privacy}
          </button>
          <p>© {config.name}</p>
        </div>
      </footer>

      <div className="wisp" ref={wispRef} aria-hidden="true">
        <Wisp />
      </div>

      <Legal kind={legal} lang={lang} onClose={() => setLegal(null)} />
      <Room lang={lang} />
    </>
  );
}
