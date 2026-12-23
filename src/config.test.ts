import { existsSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { config } from "./config";

describe("config copy", () => {
  it("has identical keys in en and de (no missing translations)", () => {
    expect(Object.keys(config.copy.en).sort()).toEqual(Object.keys(config.copy.de).sort());
  });

  it("has no empty strings", () => {
    for (const lang of ["en", "de"] as const) {
      for (const [key, value] of Object.entries(config.copy[lang])) {
        expect(value, `${lang}.${key}`).not.toBe("");
      }
    }
  });
});

describe("side projects", () => {
  it("each has a name, url, picture and both-language text", () => {
    for (const p of config.side) {
      expect(p.name).toBeTruthy();
      expect(p.art ?? p.icon, p.name).toBeTruthy();
      // a missing file or one forgotten in `git add` would ship a broken <img>
      if (p.icon) expect(existsSync(resolve("public", `.${p.icon}`)), p.icon).toBe(true);
      for (const lang of ["en", "de"] as const) {
        expect(p.url[lang], `${p.name}.url.${lang}`).toMatch(/^https:\/\//);
        expect(p.blurb[lang], `${p.name}.blurb.${lang}`).toBeTruthy();
        expect(p.tag[lang], `${p.name}.tag.${lang}`).toBeTruthy();
      }
    }
  });
});

describe("featured projects", () => {
  it("each has a name, url and both-language descriptions", () => {
    for (const p of config.featured) {
      expect(p.name).toBeTruthy();
      expect(p.url).toMatch(/^https?:\/\//);
      expect(p.description.en).toBeTruthy();
      expect(p.description.de).toBeTruthy();
    }
  });
});

describe("pictures", () => {
  it("each exists as AVIF and as WebP", () => {
    const files = readdirSync("public/img");
    const names = (ext: string) =>
      files.filter((f) => f.endsWith(ext)).map((f) => f.slice(0, -ext.length));
    expect(names(".avif").length).toBeGreaterThan(0);
    expect(names(".avif")).toEqual(names(".webp"));
  });
});
