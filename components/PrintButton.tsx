"use client";
export function PrintButton() { return <button type="button" onClick={() => window.print()} className="min-h-11 rounded bg-navy px-5 font-semibold text-white">Print or save as PDF</button>; }
