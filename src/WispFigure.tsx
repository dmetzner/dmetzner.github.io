import { Picture } from "./Picture";

// The wisp is one character that moves through the page. Its resting places (.perch and .big-wisp
// on the coin, .nest, .cli-pet, .footer-walk) each hold a copy; `html[data-wisp]` says which one
// shows (App.css), and wisp.ts flies the overlay .wisp from one to the next.
export function Wisp({ small = false }: { small?: boolean }) {
  const size = small ? "-small" : "";
  const [width, height] = small ? [100, 128] : [300, 384];
  return (
    <span className="wisp-figure">
      <Picture name={`wisp${size}`} width={width} height={height} lazy={false} />
      <Picture
        name={`wisp-blink${size}`}
        width={width}
        height={height}
        lazy={false}
        className="wisp-blink"
      />
    </span>
  );
}
