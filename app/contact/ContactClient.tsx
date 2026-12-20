"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

export default function ContactClient() {
  const sp = useSearchParams();
  const mode = (sp.get("mode") || "audit").toLowerCase();

  const title = useMemo(() => {
    if (mode === "call") return "Book a call";
    return "Get in touch";
  }, [mode]);

  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    setErr(null);

    const fd = new FormData(e.currentTarget);
    const payload = {
      kind: mode,
      name: String(fd.get("name") || "").trim(),
      email: String(fd.get("email") || "").trim(),
      website: String(fd.get("website") || "").trim(),
      message: String(fd.get("message") || "").trim(),
      createdAtMs: Date.now(),
    };

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const j = await res.json();
      if (!j?.ok) throw new Error(j?.error || "failed");
      setStatus("sent");
      (e.target as HTMLFormElement).reset();
    } catch (e: unknown) {
      setStatus("error");
      setErr(e instanceof Error ? e.message : "failed");
    }
  }

  return (
    <div className="contact-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28 }}>
      <section>
        <div className="gq-kicker">Contact</div>
        <h1 className="gq-h" style={{ fontSize: "clamp(34px, 5vw, 52px)" }}>{title}</h1>
        <p className="gq-p" style={{ marginTop: 18 }}>
          Tell us the job you would otherwise hire for. We review every message and reply with the fastest next step.
        </p>
        <ul style={{ listStyle: "none", marginTop: 24, display: "flex", flexDirection: "column", gap: 10, fontSize: 15, color: "rgba(205,218,255,.7)" }}>
          <li>1. We review what you send.</li>
          <li>2. We reply with the fastest next step.</li>
          <li>3. If it is a fit, we book a call and scope the build.</li>
        </ul>
      </section>

      <section className="gq-glass" style={{ padding: 28 }}>
        <form style={{ display: "flex", flexDirection: "column", gap: 12 }} onSubmit={onSubmit}>
          <input className="gq-input" name="name" placeholder="Name" aria-label="Name" required />
          <input className="gq-input" name="email" type="email" placeholder="Email" aria-label="Email" required />
          <input className="gq-input" name="website" placeholder="Website / IG" aria-label="Website or Instagram" />
          <textarea className="gq-input" style={{ height: 120 }} name="message" placeholder="What job is eating your time?" aria-label="Message" required />
          <button className="gq-btn" style={{ justifyContent: "center" }} disabled={status === "sending"}>
            {status === "sending" ? "Submitting..." : "Submit"}
          </button>
          {status === "sent" ? <div style={{ fontSize: 14, color: "#00e87b" }}>Submitted. We will be in touch.</div> : null}
          {status === "error" ? <div style={{ fontSize: 14, color: "#fcd34d" }}>Something went wrong ({err}). Please try again.</div> : null}
        </form>
      </section>
      <style>{`@media(max-width:820px){.contact-grid{grid-template-columns:1fr !important}}`}</style>
    </div>
  );
}
