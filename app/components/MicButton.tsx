"use client";

import type { ConversationApi } from "@/app/lib/useConversation";
import { MicIcon, StopIcon } from "./icons";

/**
 * The talk button. Works as hold-to-talk and tap-to-toggle. "panel" sits in the
 * Talk to Declaro panel on the home screen; "dock" sits in the conversation.
 */
export function MicButton({ convo, size, label }: { convo: ConversationApi; size: "panel" | "dock"; label: string }) {
  const { listening, busy, level, micHandlers } = convo;
  const panel = size === "panel";
  const dim = panel ? "h-[92px] w-[92px] sm:h-[84px] sm:w-[84px]" : "h-[68px] w-[68px]";
  const idle = panel ? "bg-amber text-navy hover:bg-amber-deep" : "bg-navy text-white hover:bg-navy-3";

  return (
    <div className="relative grid shrink-0 place-items-center">
      {panel && !listening && !busy && <span aria-hidden className={`pulse-ring absolute rounded-full border-2 border-amber ${dim}`} />}
      <span
        aria-hidden
        className={`absolute rounded-full bg-red/20 transition-transform duration-75 ${dim}`}
        style={{ transform: `scale(${listening ? 1.1 + level * 0.45 : 1})`, opacity: listening ? 1 : 0 }}
      />
      <button
        type="button"
        disabled={!!busy}
        aria-label={label}
        {...micHandlers}
        onContextMenu={(e) => e.preventDefault()}
        style={{ touchAction: "none", WebkitUserSelect: "none", userSelect: "none" }}
        className={`relative grid place-items-center rounded-full shadow-[0_10px_24px_rgba(10,26,51,0.22)] transition duration-150 active:scale-[0.96] disabled:cursor-wait ${dim} ${listening ? "bg-red text-white" : idle}`}
      >
        {busy ? (
          <span className={`animate-spin rounded-full border-[3px] ${panel ? "h-9 w-9 border-navy/20 border-t-navy" : "h-7 w-7 border-white/30 border-t-white"}`} />
        ) : listening ? (
          <StopIcon className={panel ? "h-9 w-9" : "h-7 w-7"} />
        ) : (
          <MicIcon className={panel ? "h-10 w-10" : "h-8 w-8"} />
        )}
      </button>
    </div>
  );
}
