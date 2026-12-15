"use client";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (<div className="mx-auto max-w-xl px-4 py-20 text-center"><h1 className="text-3xl">Something went wrong</h1><p className="mt-3 text-slate">An unexpected error occurred. Please try again. If it continues, tell us through the contact page.</p><button onClick={reset} className="mt-6 min-h-11 rounded-md bg-navy px-6 font-semibold text-ivory">Try again</button></div>);
}
