"use client";
import { useEffect } from "react";
export function ViewBeacon({ slug }: { slug: string }) {
  useEffect(() => {
    try {
      const k = `v-${slug}`; if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, "1");
      const first = !sessionStorage.getItem("v-session"); sessionStorage.setItem("v-session", "1");
      fetch("/api/articles/view", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ slug, first, ref: document.referrer }), keepalive: true }).catch(() => {});
    } catch {}
  }, [slug]);
  return null;
}
