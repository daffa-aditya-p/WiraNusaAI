"use client";

import React from "react";

interface ErrorBannerProps {
  message: string;
  onDismiss?: () => void;
}

export default function ErrorBanner({
  message,
  onDismiss,
}: ErrorBannerProps): React.JSX.Element {
  return (
    <div
      id="error-banner"
      className="flex items-center justify-between border-l-3 border-rose-500 bg-rose-500/10 px-4 py-3 rounded-r mt-3.5 shadow-[0_0_15px_rgba(244,63,94,0.1)]"
    >
      <div className="flex items-center gap-2">
        <span className="text-rose-500 text-sm animate-pulse font-mono">⚠</span>
        <span className="text-rose-400 text-xs font-mono tracking-wide leading-none">
          SYSTEM_ALERT: {message.toUpperCase()}
        </span>
      </div>
      {onDismiss && (
        <button
          id="error-dismiss-btn"
          onClick={onDismiss}
          className="bg-transparent border-none text-rose-500 hover:text-rose-400 font-bold font-mono text-sm leading-none pl-3 cursor-pointer"
          aria-label="Dismiss error"
        >
          ✕
        </button>
      )}
    </div>
  );
}
// EOF: src/components/ErrorBanner.tsx
