"use client";

import { usePrefs } from "../Preferences";

export default function Marquee() {
  const { t } = usePrefs();
  const items = [...t.marquee, ...t.marquee];
  const row = (hidden: boolean) => (
    <div className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((w, i) => (
        <span key={i} className="flex items-center">
          <span className="display px-10 text-[clamp(3rem,7vw,7rem)] leading-none">{w}</span>
          <span className="h-4 w-4 rounded-full bg-ink" aria-hidden="true" />
        </span>
      ))}
    </div>
  );
  return (
    <div className="overflow-hidden border-y border-ink/20 py-10">
      <div className="marquee-track flex w-max">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
