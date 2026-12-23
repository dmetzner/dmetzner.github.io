// AVIF with a WebP fallback, both in public/img.
export function Picture({
  name,
  width,
  height,
  alt = "",
  className,
  lazy = true,
}: {
  name: string;
  width: number;
  height: number;
  alt?: string;
  className?: string;
  lazy?: boolean;
}) {
  return (
    <picture className={className}>
      <source srcSet={`/img/${name}.avif`} type="image/avif" />
      <img
        src={`/img/${name}.webp`}
        width={width}
        height={height}
        alt={alt}
        loading={lazy ? "lazy" : undefined}
        decoding="async"
      />
    </picture>
  );
}

// The same pair for a CSS background.
export const imageSet = (name: string) =>
  `image-set(url(/img/${name}.avif) type("image/avif"), url(/img/${name}.webp) type("image/webp"))`;
