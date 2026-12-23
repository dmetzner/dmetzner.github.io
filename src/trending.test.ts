import { describe, expect, it } from "vitest";
import { parseTrending } from "./trending";

const project = (id: string, card: object | null = { webp_1x: `${id}.webp`, avif_1x: null }) => ({
  id,
  name: `Project ${id}`,
  screenshot: { card },
});

describe("parseTrending", () => {
  it("keeps the first four projects that have a picture", () => {
    const list = parseTrending({
      data: [project("a"), project("b", null), ...["c", "d", "e", "f"].map((id) => project(id))],
    });
    expect(list.map((p) => p.id)).toEqual(["a", "c", "d", "e"]);
    expect(list[0]).toMatchObject({ name: "Project a", webp: "a.webp", avif: undefined });
  });

  it("returns nothing for an unexpected answer", () => {
    for (const bad of [null, {}, { data: "x" }, { data: [null, { id: 1 }] }]) {
      expect(parseTrending(bad)).toEqual([]);
    }
  });
});
