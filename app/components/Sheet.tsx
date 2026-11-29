"use client";

import { useEffect, useRef } from "react";
import { CloseIcon } from "./icons";

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  closeLabel: string;
  children: React.ReactNode;
  wide?: boolean;
};

/** Bottom sheet on phones, centered panel on larger screens. */
export function Sheet({ open, onClose, title, closeLabel, children, wide }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6" role="presentation">
      <div className="absolute inset-0 bg-night/50" onClick={onClose} aria-hidden />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        style={{ outline: "none" }}
        className={`sheet-in relative flex max-h-[88svh] w-full flex-col rounded-t-[30px] bg-card shadow-[0_-16px_50px_rgba(11,18,48,0.25)] outline-none sm:rounded-[30px] ${wide ? "sm:max-w-3xl" : "sm:max-w-lg"}`}
      >
        <div className="flex items-center justify-between gap-4 px-6 pb-2 pt-6">
          <h2 className="font-display text-[26px] font-extrabold leading-tight tracking-[-0.02em] text-ink">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-cream text-ink transition hover:bg-line"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>
        <div className="thin-scroll overflow-y-auto px-6 pb-6 pt-3">{children}</div>
      </div>
    </div>
  );
}
