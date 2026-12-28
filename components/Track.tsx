"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const send = (body: object) => fetch("/api/hit", { method: "POST", body: JSON.stringify(body), headers: { "Content-Type": "application/json" }, keepalive: true }).catch(() => {});

/** Tells the site a page was opened. No cookie, nothing kept in the browser. */
export function Track() {
  const path = usePathname();
  const sent = useRef("");
  useEffect(() => {
    if (sent.current === path || path.startsWith("/write") && !path.startsWith("/writing")) return;
    sent.current = path;
    send({ path });
  }, [path]);
  return null;
}

/** Goes at the end of an article. Reaching it only counts as reading if enough time went by. */
export function ReadMark({ path, minutes }: { path: string; minutes: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let seconds = 0, end = false, done = false;
    const need = Math.max(15, minutes * 60 * 0.35);
    const check = () => { if (!done && end && seconds >= need) { done = true; send({ path, read: true }); } };
    const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting) { end = true; check(); } });
    if (ref.current) watch.observe(ref.current);
    const tick = setInterval(() => { if (!document.hidden) { seconds++; check(); } }, 1000);
    return () => { watch.disconnect(); clearInterval(tick); };
  }, [path, minutes]);
  return <div ref={ref} aria-hidden="true" style={{ height: 1 }} />;
}
