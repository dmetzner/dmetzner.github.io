import { type CSSProperties, useCallback, useState } from "react";
import { config, type Job, type Lang, niceshopsBrands, type SideProject } from "./config";
import { onceInView, reveal } from "./motion";
import { NewTab } from "./NewTab";
import { ProjectArt } from "./ProjectArt";
import { OrderScene, UploadScene } from "./Scenes";
import { fetchTrending, type TrendingProject } from "./trending";

// niceshops smiley
const NiceshopsLogo = () => (
  <svg viewBox="0 0 52.437 56.654" fill="currentColor" aria-hidden="true">
    <g transform="translate(-201.129 -214.732)">
      <circle cx="2.387" cy="2.387" r="2.387" transform="translate(217.014 237.509)" />
      <circle
        cx="2.387"
        cy="2.387"
        r="2.387"
        transform="matrix(0.967,-0.253,0.253,0.967,234.419,233.236)"
      />
      <path d="M236.9,270.332a28.028,28.028,0,0,1-34.8-19.843,28.436,28.436,0,0,1,20.179-34.734c6.924-1.855,13.179-1.206,20.284,2.1a1.162,1.162,0,0,1,.594,1.414l-.027.068-.251.544a1.1,1.1,0,0,1-1.56.468c-6.3-3.038-11.967-3.643-18.328-1.939a25.681,25.681,0,0,0-18.23,31.361,25.471,25.471,0,0,0,46.267,6.731,1.154,1.154,0,0,1,.793-.542,1,1,0,0,1,.8.208l.468.33a1.041,1.041,0,0,1,.336,1.424A27.236,27.236,0,0,1,236.9,270.332Z" />
      <path
        d="M232.793,231.237l-1.434-.441a.715.715,0,0,0-.839.5,11.5,11.5,0,0,1-7.528,6.638h0l-.037.01h0a11.5,11.5,0,0,1-9.838-1.983.714.714,0,0,0-.975-.01l-1.02,1.1a.572.572,0,0,0,0,.849,14.061,14.061,0,0,0,22.1-5.919A.571.571,0,0,0,232.793,231.237Z"
        transform="translate(9.238 15.129)"
      />
    </g>
  </svg>
);

const accent = (color: string) => ({ "--accent": color }) as CSSProperties;

// Starts the logos (the strip hides most of them, so lazy loading alone would come too late)
// and lets an idle strip glide on until no tile is cut off (events from motion.ts).
// It stops through the style: after a pause() from JavaScript the hover rule would do nothing.
const runStrip = (track: HTMLUListElement | null) => {
  if (!track) return;
  let timer = 0;
  const strip = () => track.getAnimations()[0];
  const rest = () => {
    const step = Number(strip()?.effect?.getTiming().duration) / niceshopsBrands.length;
    if (step)
      timer = window.setTimeout(
        () => {
          track.style.animationPlayState = "paused";
        },
        step - (Number(strip().currentTime) % step),
      );
  };
  const go = () => {
    clearTimeout(timer);
    track.style.animationPlayState = "";
  };
  const load = () => {
    for (const img of track.querySelectorAll("img")) img.loading = "eager";
  };
  const stop = onceInView(track, load, { rootMargin: "300px" });
  window.addEventListener("idle", rest);
  window.addEventListener("awake", go);
  return () => {
    stop?.();
    clearTimeout(timer);
    window.removeEventListener("idle", rest);
    window.removeEventListener("awake", go);
  };
};

// Two copies side by side make the loop seamless. Without motion, one copy wraps into rows.
const Brands = ({ lang }: { lang: Lang }) => (
  <>
    <span className="label">{config.copy[lang].brands}</span>
    <div className="brands">
      <ul className="brands-track" ref={runStrip}>
        {["a", "b"].flatMap((copy) =>
          niceshopsBrands.map((b) => (
            <li className="brand" key={copy + b.name} aria-hidden={copy === "b" || undefined}>
              <img src={b.logo} alt={copy === "a" ? b.name : ""} loading="lazy" decoding="async" />
            </li>
          )),
        )}
      </ul>
    </div>
  </>
);

// Loads from share.catrobat.org only once the card is on screen, because the request
// shows the visitor's IP address to that server (see the privacy policy in Legal.tsx).
function Trending({ lang }: { lang: Lang }) {
  const [projects, setProjects] = useState<TrendingProject[] | null>(null);
  const seen = useCallback((el: HTMLElement | null) => {
    const load = () => fetchTrending().then(setProjects, () => setProjects([]));
    if (!el) return;
    // on a tall screen the card is in view right away, so wait for the first scroll as well
    let stop: (() => void) | undefined;
    const watch = () => {
      stop = onceInView(el, load, { rootMargin: "80px" });
    };
    if (scrollY > 0) watch();
    else addEventListener("scroll", watch, { once: true, passive: true });
    return () => {
      removeEventListener("scroll", watch);
      stop?.();
    };
  }, []);
  if (projects?.length === 0) return null;
  return (
    <div ref={seen}>
      <span className="label">{config.copy[lang].trending}</span>
      <div className="trending">
        {projects
          ? projects.map((p) => (
              <picture key={p.id}>
                {p.avif && <source srcSet={p.avif} type="image/avif" />}
                <img src={p.webp ?? p.avif} alt={p.name} loading="lazy" decoding="async" />
              </picture>
            ))
          : [0, 1, 2, 3].map((i) => <span className="trending-empty" key={i} />)}
      </div>
    </div>
  );
}

const JOB_PARTS = {
  niceshops: { Logo: NiceshopsLogo, Scene: OrderScene, Strip: Brands },
  catrobat: {
    Logo: () => <img className="cat" src="/catrobat.svg" alt="" />,
    Scene: UploadScene,
    Strip: Trending,
  },
};

// The scene has a replay button, so the card cannot be one <a>: the heading link
// is stretched over the card instead (.card-job h3 a::after).
export function JobCard({ job, lang }: { job: Job; lang: Lang }) {
  const { Logo, Scene, Strip } = JOB_PARTS[job.kind];
  return (
    <article className="card card-half card-job reveal" ref={reveal} style={accent(job.accent)}>
      <h3>
        <Logo />
        <a href={job.url} target="_blank" rel="noreferrer">
          {job.name}
          <NewTab lang={lang} />
        </a>
      </h3>
      <p>{job.description[lang]}</p>
      <Scene lang={lang} />
      <Strip lang={lang} />
      <p className="card-tag">{job.tags[lang].join(" · ")}</p>
    </article>
  );
}

const SIZE = { wide: "card-wide", third: "", half: "card-half", tool: "card-tool" };

export function SideCard({ project, lang }: { project: SideProject; lang: Lang }) {
  return (
    <a
      className={`card reveal ${SIZE[project.size]}`}
      ref={reveal}
      style={accent(project.accent)}
      href={project.url[lang]}
      target="_blank"
      rel="noreferrer"
    >
      {project.art && <ProjectArt art={project.art} />}
      <div className="card-text">
        <h3>
          {project.icon && <img src={project.icon} alt="" width={34} height={34} />}
          {project.name}
        </h3>
        <p>{project.blurb[lang]}</p>
        <span className="card-tag">{project.tag[lang]}</span>
      </div>
      <NewTab lang={lang} />
    </a>
  );
}
