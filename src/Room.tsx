import { useEffect, useRef, useState } from "react";
import { config, type Lang } from "./config";
import { EMOJI } from "./reactions";
import { useRoom } from "./useRoom";

const focus = (el: HTMLElement | null) => el?.focus({ preventScroll: true });

// The live "room": an opt-in presence counter + shared floating emoji reactions.
// Renders nothing at all unless a Supabase channel is configured (config.room),
// and never connects until the visitor clicks "Join the room".
//
// UI is a quiet bottom-right pill that, at rest, only reads "·) live". Hover or
// a click expands it into a card that explains the feature before asking the
// visitor to join — subtle when idle, self-explanatory on intent. Escape closes it.
export default function Room({ lang }: { lang: Lang }) {
  const room = useRoom();
  const t = config.copy[lang];
  const [pinned, setPinned] = useState(false);
  const [hovered, setHovered] = useState(false);
  const open = pinned || hovered;
  const pill = useRef<HTMLButtonElement>(null);

  const close = () => {
    setPinned(false);
    setHovered(false);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      // the join button is about to disappear
      if (document.activeElement?.closest(".room-card")) focus(pill.current);
      close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Joining and leaving swap the pill for the dock. The focus moves along if it was in there,
  // but the connection can also change while the visitor is typing somewhere else.
  const count = useRef<HTMLSpanElement>(null);
  const wasJoined = useRef(room.joined);
  useEffect(() => {
    if (wasJoined.current === room.joined) return;
    wasJoined.current = room.joined;
    close();
    if (document.activeElement === document.body) focus(room.joined ? count.current : pill.current);
  }, [room.joined]);

  if (!room.available) return null;

  return (
    <>
      {/* full-viewport overlay the reactions float up through (click-through).
          Each reaction plays a one-shot CSS float-up (react-float, 3.6s); the
          useRoom timer unmounts it at REACTION_MS (3.8s), so no exit anim is
          needed — it's gone before the keyframe would loop. */}
      <div className="room-sky" aria-hidden>
        {room.reactions.map((r) => (
          <span key={r.id} className="room-react" style={{ left: `${r.x * 100}%` }}>
            {r.emoji}
          </span>
        ))}
      </div>

      {room.joined ? (
        <div className="room-dock room-joined mono">
          <span className="room-count" ref={count} tabIndex={-1}>
            <i className="room-dot" /> {room.count} {t.roomOnline}
          </span>
          <span className="room-emojis">
            {EMOJI.map((e) => (
              <button
                key={e}
                type="button"
                className="room-emoji"
                onClick={() => room.send(e)}
                aria-label={`${t.roomSend} ${e}`}
              >
                {e}
              </button>
            ))}
          </span>
          <button
            type="button"
            className="room-leave"
            onClick={room.leave}
            aria-label={t.roomLeave}
            title={t.roomLeave}
          >
            ✕
          </button>
        </div>
      ) : (
        <div
          className="room-fab mono"
          data-open={open || undefined}
          onPointerEnter={(e) => setHovered(e.pointerType === "mouse")}
          onPointerLeave={() => setHovered(false)}
          onBlur={(e) => {
            if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setPinned(false);
          }}
        >
          <button
            ref={pill}
            type="button"
            className="room-pill"
            onClick={() => setPinned(!pinned)}
            aria-expanded={open}
            aria-label={t.roomTitle}
          >
            <i className="room-dot" />
            <span className="room-pill-label">{t.roomIdle}</span>
          </button>
          <div className="room-card">
            <p className="room-card-title">
              <i className="room-dot" /> {t.roomTitle}
            </p>
            <p className="room-card-body">{t.roomBody}</p>
            <p className="room-card-hint">{t.roomHint}</p>
            <button
              type="button"
              className="room-join"
              onClick={room.join}
              disabled={room.connecting}
            >
              {room.connecting ? t.roomConnecting : t.roomJoin}
              {!room.connecting && <span aria-hidden> →</span>}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
