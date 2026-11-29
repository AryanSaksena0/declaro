"use client";

import type { ConversationApi } from "@/app/lib/useConversation";
import { MicIcon, StopIcon } from "./icons";

/**
 * The talk button. Works as hold-to-talk and tap-to-toggle. "hero" sits in the
 * Ask panel on the landing page (on navy); "dock" sits in the conversation (on white).
 */
export function MicButton({ convo, size, label }: { convo: ConversationApi; size: "hero" | "dock"; label: string }) {
  const { listening, busy, level, micHandlers } = convo;
  const hero = size === "hero";
  const dim = hero ? "h-[104px] w-[104px]" : "h-[68px] w-[68px]";

  const idle = hero ? "bg-amber text-navy hover:bg-amber-deep" : "bg-navy text-white hover:bg-navy-3";
  const live = hero ? "bg-white text-red" : "bg-red text-white";

  return (
    <div className="relative grid place-items-center">
      {hero && !listening && !busy && <span aria-hidden className={`pulse-ring absolute rounded-full border-2 border-amber ${dim}`} />}
      <span
        aria-hidden
        className={`absolute rounded-full transition-transform duration-75 ${hero ? "bg-white/25" : "bg-red/20"} ${dim}`}
        style={{ transform: `scale(${listening ? 1.1 + level * 0.45 : 1})`, opacity: listening ? 1 : 0 }}
      />
      <button
        type="button"
        disabled={!!busy}
        aria-label={label}
        {...micHandlers}
        onContextMenu={(e) => e.preventDefault()}
        style={{ touchAction: "none", WebkitUserSelect: "none", userSelect: "none" }}
        className={`relative grid place-items-center rounded-full shadow-[0_10px_30px_rgba(0,0,0,0.25)] transition duration-150 active:scale-[0.96] disabled:cursor-wait ${dim} ${listening ? live : idle}`}
      >
        {busy ? (
          <span className={`animate-spin rounded-full border-[3px] ${hero ? "h-10 w-10 border-navy/20 border-t-navy" : "h-7 w-7 border-white/30 border-t-white"}`} />
        ) : listening ? (
          <StopIcon className={hero ? "h-10 w-10" : "h-7 w-7"} />
        ) : (
          <MicIcon className={hero ? "h-11 w-11" : "h-8 w-8"} />
        )}
      </button>
    </div>
  );
}
