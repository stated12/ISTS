"use client";
import { useState } from "react";
import { documentLink } from "../../actions";
export function DocLink({ appId, path, name }: { appId: string; path: string; name: string }) {
  const [err, setErr] = useState("");
  return (<p><button type="button" className="underline" onClick={async () => { const u = await documentLink(path, appId); if (u) window.open(u, "_blank", "noopener"); else setErr("Could not open the file."); }}>{name}</button> {err && <span className="text-danger">{err}</span>}<span className="ml-2 text-xs text-slate">Opens a 2-minute link and is logged.</span></p>);
}
