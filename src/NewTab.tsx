import { config, type Lang } from "./config";

// Goes into every link that opens a new tab, for screen readers only.
export const NewTab = ({ lang }: { lang: Lang }) => (
  <span className="sr-only" lang={lang}>
    {config.copy[lang].newTab}
  </span>
);
