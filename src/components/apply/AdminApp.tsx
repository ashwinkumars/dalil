"use client";

import { useCallback, useEffect, useState } from "react";
import { AuthBox } from "./AuthBox";
import { api, ApiError, Btn, Err } from "./bits";

interface M { id: string; email: string; name: string; job: string; uni: string; website?: string; status: string; at: string; match: boolean }
interface State { counts: { profiles: number; direct: number; self: number }; demand: { uni: string; n: number }[]; members: M[] }

export function AdminApp({ t, lang, ready }: { t: Record<string, string>; lang: string; ready: boolean }) {
  const [s, setS] = useState<State | null>(null);
  const [phase, setPhase] = useState<"load" | "out" | "in" | "no">("load");
  const [err, setErr] = useState("");
  const load = useCallback(async () => {
    try { setS(await api<State>("/api/portal/admin")); setPhase("in"); } catch (e) { setPhase(e instanceof ApiError && e.code === "signin" ? "out" : "no"); }
  }, []);
  useEffect(() => { if (ready) void load(); }, [ready, load]);
  if (!ready) return <p className="card p-5">{t.off}</p>;
  if (phase === "load") return <div className="card h-60 animate-pulse" />;
  if (phase === "out") return <AuthBox t={t} lang={lang} onIn={() => void load()} />;
  if (phase === "no" || !s) return <p className="card p-5">This account isn&apos;t an administrator.</p>;
  const decide = async (m: M, status: string) => {
    if (status === "approved" && !window.confirm(`Give ${m.email} access to every application sent to ${m.uni}?${m.match ? "" : " The email is NOT on the university's domain."}`)) return;
    setErr("");
    try { await api("/api/portal/admin", { member: m.id, status }); await load(); } catch { setErr("That didn't save. Try again."); }
  };
  return (
    <div className="grid gap-5" dir="ltr">
      <Err>{err}</Err>
      <p className="font-semibold">{s.counts.profiles} application forms, {s.counts.direct} sent to universities, {s.counts.self} prepared for students to submit themselves.</p>
      <section className="grid gap-3">
        <h2 className="font-display text-2xl font-extrabold">University access</h2>
        {!s.members.length ? <p>No requests yet.</p> : null}
        {s.members.map((m) => (
          <div key={m.id} className="card grid gap-2 p-4">
            <p className="font-bold">{m.uni} <span className="font-normal text-muted">({m.status})</span></p>
            <p className="text-sm">{m.name}, {m.job}<br />{m.email}</p>
            <p className={`text-sm font-bold ${m.match ? "text-ok" : "text-risk"}`}>{m.match ? "Email is on the university's domain" : `Email is not on ${m.website}. Phone the admissions office before approving.`}</p>
            <div className="flex flex-wrap gap-2">
              {m.status !== "approved" ? <Btn tone="ok" onClick={() => void decide(m, "approved")}>Approve</Btn> : null}
              {m.status !== "rejected" ? <Btn tone="white" onClick={() => void decide(m, "rejected")}>{m.status === "approved" ? "Remove access" : "Reject"}</Btn> : null}
            </div>
          </div>
        ))}
      </section>
      <section>
        <h2 className="font-display text-2xl font-extrabold">Most wanted universities</h2>
        <p className="text-sm text-muted">Invite these first.</p>
        <ol className="mt-2 list-decimal ps-6">{s.demand.map((d) => <li key={d.uni}>{d.uni}: {d.n}</li>)}</ol>
      </section>
    </div>
  );
}
