import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { API_URL } from "../config";

/**
 * Records one page view per page the visitor opens (public site only).
 * Respects the browser's "Do Not Track" setting. Never blocks or breaks the page.
 */
export function usePageTracking() {
  const { pathname } = useLocation();
  const last = useRef(null);
  const firstReferrer = useRef(document.referrer);

  useEffect(() => {
    if (last.current === pathname) return; // React StrictMode runs effects twice in development
    last.current = pathname;
    if (navigator.doNotTrack === "1" || window.doNotTrack === "1") return;

    const body = JSON.stringify({
      path: pathname,
      // Only the first page of a visit has a meaningful outside referrer.
      referrer: firstReferrer.current,
      host: window.location.hostname,
    });
    firstReferrer.current = "";

    fetch(`${API_URL}/api/track`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => {});
  }, [pathname]);
}
