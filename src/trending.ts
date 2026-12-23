// The four most popular projects on Catroweb, from its public API (CORS is open).

export type TrendingProject = { id: string; name: string; avif?: string; webp?: string };

const API =
  "https://share.catrobat.org/api/projects?category=trending&limit=8&attributes=id,name,screenshot";
const SHOWN = 4;

type Variant = { avif_1x?: string | null; webp_1x?: string | null } | null | undefined;

// every field is nullable in the API, so projects without a usable picture are skipped
export function parseTrending(json: unknown): TrendingProject[] {
  const data = (json as { data?: unknown } | null)?.data;
  if (!Array.isArray(data)) return [];
  return data
    .flatMap((raw): TrendingProject[] => {
      const p = raw as {
        id?: unknown;
        name?: unknown;
        screenshot?: Record<string, Variant>;
      } | null;
      if (typeof p?.id !== "string" || typeof p.name !== "string") return [];
      const s = p.screenshot;
      const image = s?.card ?? s?.detail ?? s?.thumb;
      const avif = image?.avif_1x ?? undefined;
      const webp = image?.webp_1x ?? undefined;
      return avif || webp ? [{ id: p.id, name: p.name, avif, webp }] : [];
    })
    .slice(0, SHOWN);
}

export async function fetchTrending(): Promise<TrendingProject[]> {
  const res = await fetch(API);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return parseTrending(await res.json());
}
