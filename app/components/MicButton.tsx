"use client";

import type { ConversationApi } from "@/app/lib/useConversation";
import { MicIcon, StopIcon } from "./icons";

/**
 * The talk button. Works as hold-to-talk and tap-to-toggle. `size="hero"` is the
 * giant one on the landing page; "dock" is the one in the conversation.
 */
export function MicButton({ convo, size, label }: { convo: ConversationApi; size: "hero" | "dock"; label: string }) {
  const { listening, busy, level, micHandlers } = convo;
  const hero = size === "hero";
  const dim = hero ? "h-[148px] w-[148px] sm:h-[176px] sm:w-[176px]" : "h-[76px] w-[76px]";

  return (
    <div className="relative grid place-items-center">
      {/* Idle invitation rings (hero only) */}
      {hero && !listening && !busy && (
        <>
          <span aria-hidden className={`ripple absolute rounded-full border-2 border-sun/70 ${dim}`} />
          <span aria-hidden className={`ripple ripple-delay absolute rounded-full border-2 border-sun/70 ${dim}`} />
        </>
      )}
      {/* Live voice level */}
      <span
        aria-hidden
        className={`absolute rounded-full bg-sun/35 transition-transform duration-75 ${dim}`}
        style={{ transform: `scale(${listening ? 1.08 + level * 0.5 : 1})`, opacity: listening ? 1 : 0 }}
      />
      <button
        type="button"
        disabled={!!busy}
        aria-label={label}
        {...micHandlers}
        onContextMenu={(e) => e.preventDefault()}
        style={{ touchAction: "none", WebkitUserSelect: "none", userSelect: "none" }}
        className={`relative grid place-items-center rounded-full transition duration-150 active:scale-[0.96] disabled:cursor-wait ${dim} ${
          listening
            ? "bg-sun text-night shadow-[0_0_0_6px_rgba(255,194,51,0.35)]"
            : hero
              ? "bg-white text-cobalt shadow-[0_20px_50px_rgba(8,18,80,0.45)] hover:scale-[1.02]"
              : "bg-cobalt text-white shadow-[0_12px_30px_rgba(35,64,232,0.45)]"
        }`}
      >
        {busy ? (
          <span className={`animate-spin rounded-full border-[3px] ${hero ? "h-12 w-12 border-cobalt/25 border-t-cobalt" : "h-8 w-8 border-white/30 border-t-white"}`} />
        ) : listening ? (
          <StopIcon className={hero ? "h-14 w-14" : "h-8 w-8"} />
        ) : (
          <MicIcon className={hero ? "h-16 w-16 sm:h-20 sm:w-20" : "h-9 w-9"} />
        )}
      </button>
    </div>
  );
}
