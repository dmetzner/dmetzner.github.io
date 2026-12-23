import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { initAnalytics } from "./analytics";
import { config, type Lang } from "./config";
import Legal, { type LegalKind } from "./Legal";
import { reveal, useIdlePause, useReducedMotion, useRevealAtOnce } from "./motion";
import { Picture } from "./Picture";
import { JobCard, SideCard } from "./Projects";
import Room from "./Room";
import Terminal from "./Terminal";
import { useLang } from "./useLang";
import { useTheme } from "./useTheme";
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

// Copies the runtime-assembled email to the clipboard with brief feedback.
// We never render a mailto: link (and never expose the address in an
// aria-label/title), so harvesters can't scrape it from the DOM.
function CopyEmailButton({
  className,
  idleLabel,
  copiedLabel,
}: {
  className?: string;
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
    <button
      type="button"
      className={className}
      onClick={copy}
      aria-label="copy email address to clipboard"
    >
      {copied ? copiedLabel : idleLabel}
    </button>
  );
}

// the profile portrait, but a flippable coin: tap to spin it on its Y-axis;
// on the portrait side the wisp sits on
// the shoulder, on the reverse side it fills the coin.
function Coin() {
  // +540° per tap = 1.5 turns, so it always lands on the opposite face with a
  // satisfying coin-toss spin (180° would also alternate, but reads as a flip).
  const [taps, setTaps] = useState(0);
  return (
    <button
      type="button"
      className={`coin rise${taps % 2 ? " flipped" : ""}`}
      style={{ transform: `rotateY(${taps * 540}deg)` }}
      onClick={() => setTaps((n) => n + 1)}
      aria-label="flip the coin"
      title="flip me"
    >
      <span className="coin-face coin-front">
        <Picture name="portrait" width={358} height={391} alt={config.name} lazy={false} />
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
        <time dateTime={post.pubDate}>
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
  // Stable on purpose: Legal's focus effect depends on onClose, and a fresh arrow per
  // render re-ran it on every App update (e.g. the TIL feed landing), yanking focus
  // back to the close button mid-read.
  const closeLegal = useCallback(() => setLegal(null), []);

  useIdlePause();
  useRevealAtOnce();

  const wispRef = useRef<HTMLDivElement>(null);
  const calm = useReducedMotion();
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

  const themeIcon =
    themePref === "system" ? <SystemIcon /> : themePref === "light" ? <SunIcon /> : <MoonIcon />;

  return (
    <>
      <a className="skip" href="#work">
        {t.projectsTitle}
      </a>
      <main>
        <div className="hero-top wrap">
          {/* ── CONTROLS: theme + language ── */}
          <div className="controls">
            {root && (
              <span className="root-badge mono" title="root mode — text is editable">
                ● root
              </span>
            )}
            <button
              type="button"
              className="theme-btn"
              onClick={cycleTheme}
              aria-label={`theme: ${themePref} (click to change)`}
              title={`theme: ${themePref}`}
            >
              {themeIcon}
            </button>
            {/* biome-ignore lint/a11y/useSemanticElements: a styled segmented toggle, not a form fieldset */}
            <div className="lang-toggle" role="group" aria-label="language">
              <button
                type="button"
                className={lang === "en" ? "on" : ""}
                aria-pressed={lang === "en"}
                onClick={() => setLang("en")}
              >
                EN
              </button>
              <span aria-hidden>/</span>
              <button
                type="button"
                className={lang === "de" ? "on" : ""}
                aria-pressed={lang === "de"}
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
                &gt;{"\u00a0"}
                {/* split on " · " so each segment (e.g. "Dipl.-Ing.") sits on its own
                    line — avoids ugly mid-word wraps on narrow screens. In root mode we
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
                </a>
                <a
                  className="btn"
                  href={`https://github.com/${config.githubUser}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  GitHub
                </a>
                <CopyEmailButton className="btn" idleLabel={t.email} copiedLabel={t.copied} />
              </div>
            </div>
            <div className="avatar">
              <Coin />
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
          </a>
          <a href={`https://github.com/${config.githubUser}`} target="_blank" rel="noreferrer">
            github
          </a>
          <CopyEmailButton idleLabel="email" copiedLabel={t.copied} />
          <a href={config.buymeacoffee} target="_blank" rel="noreferrer">
            coffee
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

      <Legal kind={legal} lang={lang} onClose={closeLegal} />
      <Room lang={lang} />
    </>
  );
}
