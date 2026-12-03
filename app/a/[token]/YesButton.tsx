"use client";

import { useEffect, useState } from "react";

// The page's one next step: a single tap, nothing to fill, nothing to pay.
// Every YesButton on the page shares the state, so after one tap they all
// show "done" (and the optional "text me instead" box shows once).
const EVT = "sv-pitch-yes";
const KEY = (t: string) => `sv-yes-${t}`;

export function YesButton({ token, label = "Yes, put it live", big = false, dark = false, withNext = false }: { token: string; label?: string; big?: boolean; dark?: boolean; withNext?: boolean }) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [contact, setContact] = useState("");
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (localStorage.getItem(KEY(token))) setState("done");
    const on = () => setState("done");
    addEventListener(EVT, on);
    return () => removeEventListener(EVT, on);
  }, [token]);

  const send = async (c?: string) => {
    const r = await fetch("/api/pitch-yes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, contact: c, session: sessionStorage.getItem("sv-pitch-session") || undefined }),
    });
    return r.ok;
  };
  const yes = async () => {
    setState("busy");
    if (await send()) {
      localStorage.setItem(KEY(token), "1");
      setState("done");
      dispatchEvent(new Event(EVT));
    } else setState("error");
  };

  if (state === "done") {
    return (
      <div className={`rounded-2xl border p-5 ${dark ? "border-gain/40 bg-gain/10 text-white" : "border-gain/40 bg-gain/5 text-ink"}`}>
        <p className="flex items-center gap-2 text-[17px] font-semibold">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-gain text-[12px] text-white">✓</span> Done. I&apos;m on it.
        </p>
        <p className={`mt-1.5 text-[14.5px] ${dark ? "text-white/70" : "text-ink-soft"}`}>
          I&apos;ll message you today to set it up. Nothing to pay now.
        </p>
        {withNext &&
          (sent ? (
            <p className="mt-3 text-[14px] font-medium text-gain">Got it, I&apos;ll text you there.</p>
          ) : (
            <form
              className="mt-3 flex gap-2"
              onSubmit={async (e) => {
                e.preventDefault();
                if (contact.trim() && (await send(contact.trim()))) setSent(true);
              }}
            >
              <input
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="Rather I text you? Your number (optional)"
                className={`min-w-0 flex-1 rounded-full border px-4 py-2.5 text-[14px] outline-none ${dark ? "border-white/20 bg-white/10 text-white placeholder:text-white/40" : "border-line bg-bg"}`}
              />
              <button className="rounded-full bg-ink px-4 py-2.5 text-[14px] font-semibold text-white">Send</button>
            </form>
          ))}
      </div>
    );
  }

  return (
    <button
      type="button"
      data-notrack
      onClick={yes}
      disabled={state === "busy"}
      className={`group inline-flex w-full items-center justify-center gap-2 rounded-full bg-amber font-semibold text-white shadow-lg shadow-amber/30 transition hover:bg-amber-deep disabled:opacity-70 sm:w-auto ${big ? "px-8 py-4 text-[17px]" : "px-6 py-3.5 text-[16px]"}`}
    >
      {state === "busy" ? "One sec…" : state === "error" ? "Try again" : label}
      <span className="transition group-hover:translate-x-0.5">→</span>
    </button>
  );
}
