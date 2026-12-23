// ─────────────────────────────────────────────────────────────
//  EDIT THIS FILE — everything personal lives here.
// ─────────────────────────────────────────────────────────────

export type Lang = "en" | "de";

// The day job and the lead role: the two big cards at the top.
export type Job = {
  kind: "niceshops" | "catrobat"; // logo, scene and strip (Projects.tsx)
  name: string;
  url: string;
  accent: string;
  description: Record<Lang, string>;
  tags: Record<Lang, string[]>;
};

export type ProjectArt =
  "riddlewisp" | "dailypresent" | "mulatschak" | "verso" | "callit" | "tempo";

// `size` is also the place on the page: "wide" and "third" are always visible,
// "half" comes with the first click on the button, "tool" with the second.
export type SideProject = {
  name: string;
  url: Record<Lang, string>;
  size: "wide" | "third" | "half" | "tool";
  art?: ProjectArt; // picture on top (ProjectArt.tsx)
  icon?: string; // or a small mark from /public/icons beside the name
  accent: string;
  blurb: Record<Lang, string>;
  tag: Record<Lang, string>;
};

const everywhere = (url: string): Record<Lang, string> => ({ en: url, de: url });
const byLang = (host: string, path = "/"): Record<Lang, string> => ({
  en: `https://${host}/en${path === "/" ? "" : path}`,
  de: `https://${host}${path}`,
});

export const config = {
  name: "Daniel Metzner",

  githubUser: "dmetzner",

  // Links.
  linkedin: "https://www.linkedin.com/in/daniel-metzner/",
  buymeacoffee: "https://buymeacoffee.com/metzner",

  // Email is kept split into local-part + host so the full address never
  // appears verbatim in the source, JS bundle, or static HTML — it's only
  // assembled at runtime, which defeats naive address-harvesting bots. Read it
  // through `config.email`; never reintroduce the literal "user@host" string.
  emailUser: "contact",
  emailHost: "metzner.uk",
  get email() {
    return `${this.emailUser}@${this.emailHost}`;
  },

  // The address the LEGAL pages print, which is deliberately not the one above. `config.email`
  // is what a reader is invited to write to (the copy button, the terminal's `contact`); this is
  // a dedicated alias for the imprint and the privacy policy. § 5 ECG requires a contact that
  // WORKS, so it wants to be an address that can be re-pointed or, once harvested, burned
  // without taking the human contact address down with it. Same split-at-runtime treatment.
  legalUser: "legal",
  get legalEmail() {
    return `${this.legalUser}@${this.emailHost}`;
  },

  featured: [
    {
      kind: "niceshops",
      name: "niceshops",
      url: "https://www.niceshops.com",
      accent: "light-dark(#d97c00, #f2940e)",
      description: {
        en: "My day job. As a senior full-stack developer I help write the software our online shops run on: frontend, backend and DevOps.",
        de: "Mein Hauptjob. Als Senior Full-Stack-Entwickler schreibe ich mit an der Software, auf der unsere Onlineshops laufen: Frontend, Backend und DevOps.",
      },
      tags: {
        en: ["Day job", "Full-stack", "Austria"],
        de: ["Hauptjob", "Full-Stack", "Österreich"],
      },
    },
    {
      kind: "catrobat",
      name: "Catroid / Catroweb",
      url: "https://github.com/Catrobat",
      accent: "light-dark(#0a8a8a, #2ee6e6)",
      description: {
        en: "Catroid is an app that lets kids code their own games on the phone. On Catroweb they share their projects and remix the ones others made. Both are free and made by Catrobat, a non-profit open source project. I’m lead developer and product owner for Catroweb.",
        de: "Catroid ist eine App, mit der Kinder am Handy eigene Spiele programmieren. Auf Catroweb teilen sie ihre Projekte und bauen die von anderen um. Beides ist gratis, dahinter steht das gemeinnützige Open-Source-Projekt Catrobat. Für Catroweb bin ich Lead Developer und Product Owner.",
      },
      tags: {
        en: ["Lead dev & PO", "Symfony", "Open source"],
        de: ["Lead Dev & PO", "Symfony", "Open Source"],
      },
    },
  ] as Job[],

  side: [
    {
      name: "Riddlewisp",
      url: byLang("riddlewisp.metzner.uk", "/play/atlas"),
      size: "wide",
      art: "riddlewisp",
      accent: "light-dark(#c9780a, #ffb43d)",
      blurb: {
        en: "Painted riddle stories set in real places. A wisp shows you the way.",
        de: "Gemalte Rätselgeschichten an echten Orten. Ein Irrlicht zeigt dir den Weg.",
      },
      tag: { en: "Ready for your first adventure?", de: "Bereit für dein erstes Abenteuer?" },
    },
    {
      name: "DailyPresent",
      url: byLang("dailypresent.metzner.uk"),
      size: "third",
      art: "dailypresent",
      accent: "light-dark(#b8324a, #ff7d8f)",
      blurb: {
        en: "A calendar you make yourself. For Advent, a birthday or just because. You fill the doors and send one link, and one opens every day.",
        de: "Ein Kalender zum Selbermachen. Für den Advent, einen Geburtstag oder einfach so. Du füllst die Türchen und verschickst einen Link, jeden Tag geht eines auf.",
      },
      tag: { en: "Next.js · PWA", de: "Next.js · PWA" },
    },
    {
      name: "Mulatschak",
      url: everywhere("https://mulatschak.metzner.uk"),
      size: "third",
      art: "mulatschak",
      accent: "light-dark(#1b7656, #3fc795)",
      blurb: {
        en: "The Austrian card game, free in the browser and on Android. Against the computer or online with friends.",
        de: "Das österreichische Kartenspiel, gratis im Browser und auf Android. Gegen den Computer oder online mit Freunden.",
      },
      tag: { en: "TypeScript", de: "TypeScript" },
    },
    {
      name: "Verso",
      url: byLang("verso.metzner.uk"),
      size: "third",
      art: "verso",
      accent: "light-dark(#5f35b0, #a583ee)",
      blurb: {
        en: "Scan a book in the shop and see at once if it’s already on your shelf at home.",
        de: "Buch im Geschäft scannen und gleich sehen, ob es daheim schon im Regal steht.",
      },
      tag: { en: "SvelteKit · PWA", de: "SvelteKit · PWA" },
    },
    {
      name: "Call It",
      url: byLang("callit.metzner.uk"),
      size: "half",
      art: "callit",
      accent: "light-dark(#a87a12, #e8b84a)",
      blurb: {
        en: "The estimation question for your event. Everyone guesses on their own phone, and the closest one wins.",
        de: "Die Schätzfrage für dein Event. Alle tippen am eigenen Handy, und wer am nächsten liegt, gewinnt.",
      },
      tag: { en: "Next.js", de: "Next.js" },
    },
    {
      name: "Tempo",
      url: byLang("tempo.metzner.uk"),
      size: "half",
      art: "tempo",
      accent: "light-dark(#2f6fd0, #6ea4f5)",
      blurb: {
        en: "A training log that stays on your device. No feed, no ads.",
        de: "Ein Trainingstagebuch, das auf deinem Gerät bleibt. Kein Feed, keine Werbung.",
      },
      tag: { en: "Local-first", de: "Local-first" },
    },
    {
      name: "Notion Exporter",
      url: everywhere("https://github.com/dmetzner/notion-exporter"),
      size: "tool",
      icon: "/icons/notion-exporter.svg",
      accent: "light-dark(#2f6f5e, #5fbfa5)",
      blurb: {
        en: "Backs up a whole Notion workspace to your own disk, as HTML, Markdown and JSON, with every image and file.",
        de: "Sichert einen ganzen Notion-Workspace auf die eigene Festplatte, als HTML, Markdown und JSON, samt Bildern und Dateien.",
      },
      tag: { en: "CLI · Open source", de: "CLI · Open Source" },
    },
    {
      name: "Overhead",
      url: everywhere("https://overhead.metzner.uk"),
      size: "tool",
      icon: "/icons/overhead.svg",
      accent: "light-dark(#5457d6, #9395ff)",
      blurb: {
        en: "Browser extension for Chrome and Firefox. Sends exactly the request headers you set, per URL and local only.",
        de: "Browser-Erweiterung für Chrome und Firefox. Schickt genau die Request-Header mit, die du einstellst, pro URL und rein lokal.",
      },
      tag: { en: "Extension · Open source", de: "Erweiterung · Open Source" },
    },
    {
      name: "Earshot",
      url: everywhere("https://github.com/dmetzner/earshot"),
      size: "tool",
      icon: "/icons/earshot.svg",
      accent: "light-dark(#b4431f, #f0805a)",
      blurb: {
        en: "All your web chats in one window. The menu bar tells you where something new is waiting.",
        de: "Alle Web-Chats in einem Fenster. In der Menüleiste steht, wo etwas Neues wartet.",
      },
      tag: { en: "macOS, Windows · Open source", de: "macOS, Windows · Open Source" },
    },
  ] as SideProject[],

  // TIL blog — the portfolio fetches `feed` client-side to show the latest notes.
  blog: {
    url: "https://til.metzner.uk",
    feed: "https://til.metzner.uk/posts.json",
  },

  // Cookieless analytics (no banner). Paste your GoatCounter site code here
  // (e.g. "metzner" → https://metzner.goatcounter.com) to switch on both the
  // tracking AND its privacy-policy disclosure. Empty string = analytics off.
  analytics: {
    goatcounter: "metzner",
  },

  // Live "room" — opt-in presence + emoji reactions shared between visitors who
  // are on the page at the same time. Realtime is impossible on static GitHub
  // Pages, so it rides a Supabase Realtime channel (broadcast + presence only —
  // no database rows, nothing persisted). Both values empty = feature OFF and no
  // connection is ever made. The anon key is public by design (RLS-safe: there
  // are no tables to reach); paste a project from an EU region for clean GDPR.
  // Privacy is preserved by *opt-in*: the browser connects (and only then sends
  // an IP to Supabase) when the visitor clicks "Join the room" — never on load.
  room: {
    url: "https://ivvjxeirjofilyrhnkuu.supabase.co",
    anonKey: "sb_publishable_GvyuwPa9pPDx1yjSzwU4IA_Ny-V_jBc",
  },

  // ── ALL TRANSLATABLE COPY ──────────────────────────────────
  // Add or tweak wording per language. `de` = German, `en` = English.
  copy: {
    en: {
      title: "Daniel Metzner, Software Developer and Product Owner",
      status: "based in austria",
      role: "Software Developer & Product Owner",
      about:
        "I enjoy solving problems, whether they sit in the database or in the interface. What interests me most right now is AI: I like to try new things right away and see what I can build with them. Security and open source matter to me, and I write down what I learn. When I’m not with my family or coding, you’ll usually find me doing sport.",
      cta: "Got an idea? Let’s hear it.",
      copied: "copied ✓",
      email: "Copy email",
      emailFooter: "copy email",
      skip: "Skip to:",
      motionPause: "Pause motion",
      motionPlay: "Play motion",
      toSystem: "Use system theme",
      toLight: "Switch to light",
      toDark: "Switch to dark",
      toOtherLang: "Switch to German",
      language: "Language",
      coin: "Portrait of Daniel Metzner, flip the coin",
      coinTip: "flip me",
      rootTip: "root mode — text is editable",
      poke: "poke the wisp",
      pokeTip: "poke me",
      sheetClose: "close fullscreen terminal",
      close: "close",
      newTab: "(opens in a new tab)",
      projectsTitle: "Currently working on",
      orderTitle: "An order on its way",
      orderShop: "Shop",
      orderOrder: "Order",
      orderWarehouse: "Ware\u00adhouse",
      orderShipping: "Shipping",
      orderDevops: "DevOps",
      brands: "Shops & in-house brands",
      uploadFile: "Upload",
      uploadScan: "Virus scan",
      uploadOnline: "Online",
      uploadReview: "Image check",
      trending: "Trending on the platform",
      sceneReplay: "Play the animation again",
      sideTitle: "Side projects",
      moreProjects: "More projects",
      moreTools: "And the tools",
      showLess: "Show less",
      writingTitle: "Writing",
      writingSub: "Things I learned while building, from my blog til.metzner.uk",
      writingAll: "all posts →",
      impressum: "Imprint",
      privacy: "Privacy",
      roomIdle: "live",
      roomTitle: "Live visitors",
      roomBody: "See who else is here right now — and send everyone a reaction.",
      roomJoin: "Join the room",
      roomLeave: "leave",
      roomSend: "send",
      roomOnline: "here",
      roomConnecting: "connecting…",
      roomHint: "opt-in · connects only when you join · no cookies, nothing stored",
    },
    de: {
      title: "Daniel Metzner, Softwareentwickler und Product Owner",
      status: "aus österreich",
      role: "Softwareentwickler & Product Owner · Dipl.-Ing.",
      about:
        "Probleme zu lösen macht mir Spaß, egal ob sie in der Datenbank stecken oder in der Oberfläche. Am meisten beschäftigt mich gerade KI: Ich probiere Neues gern gleich aus und schaue, was sich damit bauen lässt. Sicherheit und Open Source sind mir wichtig, und was ich lerne, schreibe ich auf. Wenn ich nicht bei der Familie bin oder code, findet man mich meistens beim Sport.",
      cta: "Idee im Kopf? Her damit.",
      copied: "kopiert ✓",
      email: "E-Mail kopieren",
      emailFooter: "email kopieren",
      skip: "Springen zu:",
      motionPause: "Bewegung anhalten",
      motionPlay: "Bewegung fortsetzen",
      toSystem: "Systemfarben verwenden",
      toLight: "Zu Hell wechseln",
      toDark: "Zu Dunkel wechseln",
      toOtherLang: "Zu Englisch wechseln",
      language: "Sprache",
      coin: "Porträt von Daniel Metzner, Münze umdrehen",
      coinTip: "Dreh mich um",
      rootTip: "Root-Modus: Texte lassen sich ändern",
      poke: "Irrlicht anstupsen",
      pokeTip: "Stups mich an",
      sheetClose: "Vollbild-Terminal schließen",
      close: "Schließen",
      newTab: "(öffnet einen neuen Tab)",
      projectsTitle: "Woran ich gerade arbeite",
      orderTitle: "Eine Bestellung auf dem Weg",
      orderShop: "Shop",
      orderOrder: "Bestel\u00adlung",
      orderWarehouse: "Lager",
      orderShipping: "Versand",
      orderDevops: "DevOps",
      brands: "Shops & Eigenmarken",
      uploadFile: "Upload",
      uploadScan: "Viren\u00adscan",
      uploadOnline: "Online",
      uploadReview: "Bild\u00adprüfung",
      trending: "Gerade beliebt auf der Plattform",
      sceneReplay: "Animation noch einmal abspielen",
      sideTitle: "Eigene Projekte",
      moreProjects: "Mehr Projekte",
      moreTools: "Und die Werkzeuge",
      showLess: "Weniger zeigen",
      writingTitle: "Beiträge",
      writingSub: "Was ich beim Bauen lerne, aus meinem Blog til.metzner.uk",
      writingAll: "alle Beiträge →",
      impressum: "Impressum",
      privacy: "Datenschutz",
      roomIdle: "live",
      roomTitle: "Live-Besucher",
      roomBody: "Sieh, wer gerade noch hier ist — und schick allen eine Reaktion.",
      roomJoin: "Raum betreten",
      roomLeave: "verlassen",
      roomSend: "schicken:",
      roomOnline: "hier",
      roomConnecting: "verbinde…",
      roomHint: "freiwillig · verbindet erst beim Beitreten · keine Cookies, nichts gespeichert",
    },
  } satisfies Record<Lang, Record<string, string>>,
};

// ─────────────────────────────────────────────────────────────
//  The shops and in-house brands on the niceshops card. The logos are self-hosted
//  (public/brands/), so no visitor IP reaches niceshops.com before a click.
// ─────────────────────────────────────────────────────────────
export const niceshopsBrands = [
  { name: "3DJake", logo: "/brands/3djake.webp" },
  { name: "PURE SKIN FOOD", logo: "/brands/pure-skin-food.webp" },
  { name: "Ecco Verde", logo: "/brands/ecco-verde.webp" },
  { name: "Ayurveda101", logo: "/brands/ayurveda101.webp" },
  { name: "Ecosplendo", logo: "/brands/ecosplendo.webp" },
  { name: "bloomling", logo: "/brands/bloomling.webp" },
  { name: "Cosmeterie", logo: "/brands/cosmeterie.webp" },
  { name: "Equus Vitalis", logo: "/brands/equus-vitalis.webp" },
  { name: "From Austria", logo: "/brands/from-austria.webp" },
  { name: "Peganto", logo: "/brands/peganto.webp" },
  { name: "Babymondino", logo: "/brands/babymondino.webp" },
  { name: "Geero", logo: "/brands/geero.webp" },
  { name: "Interismo", logo: "/brands/interismo.webp" },
  { name: "oh feliz", logo: "/brands/oh-feliz.webp" },
  { name: "olibetta", logo: "/brands/olibetta.webp" },
  { name: "Piccantino", logo: "/brands/piccantino.webp" },
  { name: "playPolis", logo: "/brands/playpolis.webp" },
  { name: "pools.shop", logo: "/brands/pools-shop.webp" },
  { name: "saaza", logo: "/brands/saaza.webp" },
  { name: "VitalAbo", logo: "/brands/vitalabo.webp" },
  { name: "Zoolini", logo: "/brands/zoolini.webp" },
];
