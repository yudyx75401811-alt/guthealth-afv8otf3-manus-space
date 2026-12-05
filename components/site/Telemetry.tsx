"use client";

// Records page_view at the moment each route is actually viewed by the
// browser (initial view and every client-side route change) — not a batch
// fired somewhere unrelated — and reports a tool job the visitor leaves
// behind on pagehide.
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { pageViewProps, sendJob, track } from "../../lib/telemetry";

export default function Telemetry() {
  const pathname = usePathname();
  useEffect(() => {
    track("page_view", pageViewProps());
    const onHide = () => sendJob("leave");
    window.addEventListener("pagehide", onHide);
    return () => window.removeEventListener("pagehide", onHide);
  }, [pathname]);
  return null;
}
