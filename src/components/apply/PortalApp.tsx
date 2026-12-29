"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { sections, statusTone, UNI_STATUSES, visible, type FormData_, type Status } from "@/lib/apply/fields";
import { AuthBox } from "./AuthBox";
import { api, ApiError, Btn, Err, inputCls, signOut } from "./bits";

/** University staff portal. English only for now. */
type L = Record<string, string>;
interface Row { id: string; uni: string; programme: string; status: Status; sent: string; docs: number; name: string; nationality: string; level: string; start: string; score: string; email: string }
interface State { me: { name: string; email: string }; admin: boolean; members: { uni: string; status: string }[]; withdrawn: Record<string, number>; apps: Row[] }
interface Full { id: string; uni: string; programme: string; status: Status; sent: string; form: FormData_; docs: { id: string; kind: string; name: string }[]; events: { at: string; actor: string; status: Status | null; body: string | null }[] }

const ST: Record<string, string> = { received: "New", in_review: "In review", docs_needed: "Documents requested", interview: "Interview", waitlist: "Waiting list", conditional: "Conditional offer", offer: "Offer", accepted: "Student accepted", rejected: "Rejected", declined: "Student declined", withdrawn: "Withdrawn" };
const day = (d: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(d));
const region = new Intl.DisplayNames(["en"], { type: "region" });

export function PortalApp({ t, levels, lang, unis, ready }: { t: L; levels: L; lang: string; unis: { slug: string; name: string }[]; ready: boolean }) {
  const [s, setS] = useState<State | null>(null);
  const [phase, setPhase] = useState<"load" | "out" | "in" | "err">("load");
  const [uni, setUni] = useState("");
  const [f, setF] = useState({ q: "", status: "", level: "", programme: "" });
  const [openId, setOpenId] = useState<string | null>(null);
  const name = useCallback((slug: string) => unis.find((u) => u.slug === slug)?.name ?? slug, [unis]);

  const load = useCallback(async () => {
    try {
      const r = await api<State>("/api/portal");
      setS(r);
      setPhase("in");
      setUni((u) => u || r.members.find((m) => m.status === "approved")?.uni || "");
    } catch (e) {
      setPhase(e instanceof ApiError && e.code === "signin" ? "out" : "err");
    }
  }, []);
  useEffect(() => {
    if (ready) void load();
  }, [ready, load]);

  const mine = useMemo(() => (s?.apps ?? []).filter((a) => a.uni === uni), [s, uni]);
  const rows = mine.filter((a) => (!f.status || a.status === f.status) && (!f.level || a.level === f.level) && (!f.programme || a.programme === f.programme) && (!f.q || `${a.name} ${a.email} ${a.programme}`.toLowerCase().includes(f.q.toLowerCase())));

  if (!ready) return <p className="card p-5 font-semibold">{t.off}</p>;
  if (phase === "load") return <div className="card h-72 animate-pulse" aria-busy="true" />;
  if (phase === "err") return <div className="card p-5"><Err>{t.x_server}</Err></div>;
  if (phase === "out" || !s) return <div className="mx-auto max-w-xl"><p className="mb-3 text-sm text-muted">Use your university work email. We check it before giving access to any application.</p><AuthBox t={t} lang={lang} onIn={() => void load()} /></div>;

  const approved = s.members.filter((m) => m.status === "approved");
  const waiting = s.members.filter((m) => m.status !== "approved");
  const count = (x: string[]) => mine.filter((a) => x.includes(a.status)).length;

  function csv() {
    // A leading apostrophe stops a spreadsheet from running a cell that starts like a formula.
    const q = (v: unknown) => { const x = String(v ?? ""); return `"${(/^[=+\-@\t\r]/.test(x) ? "'" + x : x).replace(/"/g, '""')}"`; };
    const head = ["Name", "Email", "Programme", "Level", "Nationality", "Start", "School result", "Status", "Received", "Documents"];
    const body = rows.map((a) => [a.name, a.email, a.programme, levels[a.level] ?? a.level, region.of(a.nationality), a.start, a.score, ST[a.status], day(a.sent), a.docs].map(q).join(","));
    const url = URL.createObjectURL(new Blob(["\ufeff" + [head.map(q).join(","), ...body].join("\r\n")], { type: "text/csv" }));
    const l = document.createElement("a");
    l.href = url;
    l.download = `applications-${uni}.csv`;
    l.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="grid gap-4" dir="ltr">
      <div className="flex flex-wrap items-center justify-between gap-x-5 text-sm">
        <span className="min-w-0 truncate text-muted">{s.me.email}</span>
        <span className="flex gap-5">
          {s.admin ? <a className="inline-flex min-h-11 items-center font-bold text-palm underline" href={`/${lang}/portal/admin`}>Admin</a> : null}
          <button type="button" className="min-h-11 font-bold underline" onClick={async () => { await signOut(); setS(null); setPhase("out"); }}>Sign out</button>
        </span>
      </div>
      {waiting.map((m) => (
        <p key={m.uni} className={`rounded-2xl p-4 font-semibold ${m.status === "pending" ? "bg-warn-soft text-warn" : "bg-risk-soft text-risk"}`}>
          {m.status === "pending" ? `Your request for ${name(m.uni)} is waiting for a check. You'll see applications here once it's approved.` : `Your request for ${name(m.uni)} wasn't approved. Contact us if that's a mistake.`}
        </p>
      ))}
      {!s.members.length ? <Join unis={unis} me={s.me} reload={load} /> : null}
      {approved.length > 1 ? (
        <select className={inputCls} value={uni} onChange={(e) => { setUni(e.target.value); setOpenId(null); }} aria-label="University">
          {approved.map((m) => <option key={m.uni} value={m.uni}>{name(m.uni)}</option>)}
        </select>
      ) : null}
      {uni ? (
        openId ? (
          <Detail key={openId} id={openId} t={t} levels={levels} back={() => setOpenId(null)} reload={load} />
        ) : (
          <>
            <h2 className="font-display text-2xl font-extrabold">{name(uni)}</h2>
            <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              {([["All", mine.length, ""], ["New", count(["received"]), "received"], ["In progress", count(["in_review", "docs_needed", "interview", "waitlist"]), "in_review"], ["Offers", count(["offer", "conditional"]), "offer"], ["Accepted by student", count(["accepted"]), "accepted"]] as const).map(([l, n]) => (
                <div key={l} className="rounded-2xl border-2 border-night bg-white p-3">
                  <dt className="text-xs font-semibold text-muted">{l}</dt>
                  <dd className="font-display text-3xl font-extrabold">{n}</dd>
                </div>
              ))}
            </dl>
            {s.withdrawn[uni] ? <p className="text-sm text-muted">{s.withdrawn[uni]} withdrawn by students. Their details are no longer available.</p> : null}
            {mine.length ? (
              <>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                  <input className={inputCls} type="search" placeholder="Name, email or programme" aria-label="Search" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} />
                  <select className={inputCls} aria-label="Status" value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })}>
                    <option value="">Any status</option>
                    {[...new Set(mine.map((a) => a.status))].map((x) => <option key={x} value={x}>{ST[x]}</option>)}
                  </select>
                  <select className={inputCls} aria-label="Level" value={f.level} onChange={(e) => setF({ ...f, level: e.target.value })}>
                    <option value="">Any level</option>
                    {[...new Set(mine.map((a) => a.level))].map((x) => <option key={x} value={x}>{levels[x] ?? x}</option>)}
                  </select>
                  <select className={inputCls} aria-label="Programme" value={f.programme} onChange={(e) => setF({ ...f, programme: e.target.value })}>
                    <option value="">Any programme</option>
                    {[...new Set(mine.map((a) => a.programme))].sort().map((x) => <option key={x}>{x}</option>)}
                  </select>
                </div>
                <div className="flex items-center justify-between text-sm"><span>{rows.length} shown</span><button type="button" className="min-h-11 font-bold text-palm underline" onClick={csv}>Download CSV</button></div>
                <ul className="grid gap-2">
                  {rows.map((a) => (
                    <li key={a.id}>
                      <button type="button" onClick={() => setOpenId(a.id)} className="grid w-full gap-1 rounded-2xl border-2 border-night/20 bg-white p-3.5 text-start hover:border-night sm:grid-cols-[1fr_auto] sm:items-center">
                        <span className="min-w-0">
                          <span className="block font-bold" dir="auto">{a.name}</span>
                          <span className="block text-sm text-muted">{a.programme} ({levels[a.level] ?? a.level})</span>
                          <span className="block text-xs text-muted">{region.of(a.nationality)}, result {a.score}, starts {a.start}, {a.docs} documents, received {day(a.sent)}</span>
                        </span>
                        <span className={`justify-self-start rounded-full px-3 py-1 text-xs font-bold ${statusTone[a.status]}`}>{ST[a.status]}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="card p-5">No applications yet. Students now see that {name(uni)} takes applications directly through Dalil.</p>
            )}
          </>
        )
      ) : null}
    </div>
  );
}

function Join({ unis, me, reload }: { unis: { slug: string; name: string }[]; me: { name: string }; reload: () => Promise<void> }) {
  const [v, setV] = useState({ uni: "", name: me.name, job: "" });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  return (
    <form className="card mx-auto grid w-full max-w-xl gap-3 p-5" onSubmit={async (e) => {
      e.preventDefault();
      setBusy(true);
      try { await api("/api/portal", { action: "join", ...v }); await reload(); } catch { setErr("That didn't go through. Please try again."); setBusy(false); }
    }}>
      <h2 className="font-display text-2xl font-extrabold">Ask for access</h2>
      <p className="text-sm text-muted">We check that you work in admissions at this university before you can see any application. Your email should be on the university&apos;s own domain.</p>
      <label className="grid gap-1 text-sm font-bold">University
        <select required className={inputCls} value={v.uni} onChange={(e) => setV({ ...v, uni: e.target.value })}><option value="">Choose</option>{unis.map((u) => <option key={u.slug} value={u.slug}>{u.name}</option>)}</select>
      </label>
      <label className="grid gap-1 text-sm font-bold">Your name<input required maxLength={120} className={inputCls} value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} /></label>
      <label className="grid gap-1 text-sm font-bold">Job title<input required maxLength={120} className={inputCls} value={v.job} onChange={(e) => setV({ ...v, job: e.target.value })} /></label>
      <Err>{err}</Err>
      <Btn type="submit" busy={busy}>Ask for access</Btn>
    </form>
  );
}

function Detail({ id, t, levels, back, reload }: { id: string; t: L; levels: L; back: () => void; reload: () => Promise<void> }) {
  const [a, setA] = useState<Full | null>(null);
  const [st, setSt] = useState("");
  const [body, setBody] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const get = useCallback(async () => {
    try { setA((await api<{ app: Full }>(`/api/portal/${id}`)).app); } catch { setErr("This application isn't available any more."); }
  }, [id]);
  useEffect(() => void get(), [get]);
  if (!a) return <div className="card grid gap-3 p-5"><Err>{err}</Err><Btn tone="white" onClick={back}>Back</Btn></div>;
  const closed = ["accepted", "declined", "withdrawn"].includes(a.status);
  const final = st === "offer" || st === "conditional" || st === "rejected";
  const show = (fid: string, type: string, v: string) => (type === "country" ? (region.of(v) ?? v) : type === "select" ? (fid === "level" ? levels[v] : t[`o_${v}`]) ?? v : v);
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_22rem]">
      <div className="card grid gap-4 p-4 sm:p-6">
        <div className="no-print flex flex-wrap gap-2"><Btn tone="white" onClick={back}>Back to list</Btn><Btn tone="white" onClick={() => window.print()}>Print</Btn></div>
        <div>
          <h2 className="font-display text-2xl font-extrabold" dir="auto">{a.form.given} {a.form.family}</h2>
          <p>{a.programme}</p>
          <p className="text-sm text-muted">Received {day(a.sent)}</p>
        </div>
        {sections.map((s) => (
          <section key={s.id}>
            <h3 className="font-display text-lg font-bold">{t[`s_${s.id}`]}</h3>
            <dl className="grid gap-x-6 sm:grid-cols-2">
              {s.fields.filter((f) => visible(f, a.form) && a.form[f.id]).map((f) => (
                <div key={f.id} className={`border-b border-night/10 py-2 ${f.type === "textarea" ? "sm:col-span-2" : ""}`}>
                  <dt className="text-xs text-muted">{t[`f_${f.id}`]}</dt>
                  <dd className="whitespace-pre-wrap break-words font-semibold" dir="auto">{show(f.id, f.type, a.form[f.id])}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
        <section>
          <h3 className="font-display text-lg font-bold">Documents</h3>
          {a.docs.length ? <ul>{a.docs.map((d) => <li key={d.id}><a className="inline-flex min-h-11 items-center font-bold text-palm underline" target="_blank" href={`/api/apply/doc/${d.id}`}>{t[`d_${d.kind}`]}: {d.name}</a></li>)}</ul> : <p className="text-sm text-muted">None attached. Choose &quot;Documents requested&quot; to ask for them.</p>}
        </section>
      </div>
      <div className="no-print grid content-start gap-4">
        {closed ? <p className="card p-4 font-bold">{ST[a.status]}</p> : (
          <form className="card grid gap-3 p-4" onSubmit={async (e) => {
            e.preventDefault();
            if (final && !window.confirm(`Tell the student: ${ST[st]}?`)) return;
            setBusy(true); setErr("");
            try { await api("/api/portal", { action: "decide", target: a.id, status: st || undefined, body }); setBody(""); setSt(""); await Promise.all([get(), reload()]); }
            catch { setErr("That didn't save. Refresh and try again."); } finally { setBusy(false); }
          }}>
            <h3 className="font-display text-lg font-bold">Update the student</h3>
            <p className="text-sm">Now: <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusTone[a.status]}`}>{ST[a.status]}</span></p>
            <label className="grid gap-1 text-sm font-bold">New status
              <select className={inputCls} value={st} onChange={(e) => setSt(e.target.value)}><option value="">Message only</option>{UNI_STATUSES.map((x) => <option key={x} value={x}>{ST[x]}</option>)}</select>
            </label>
            <label className="grid gap-1 text-sm font-bold">Message to the student
              <textarea rows={5} maxLength={2000} className={`${inputCls} h-auto py-2`} value={body} onChange={(e) => setBody(e.target.value)} required={!st || st === "docs_needed" || st === "conditional"} />
            </label>
            <Err>{err}</Err>
            <Btn type="submit" busy={busy}>{st ? `Send: ${ST[st]}` : "Send message"}</Btn>
          </form>
        )}
        <div className="card p-4">
          <h3 className="font-display text-lg font-bold">History</h3>
          <ol className="mt-2 grid gap-3 text-sm">{a.events.map((e, i) => <li key={i}><span className="font-bold">{e.actor === "university" ? "University" : e.actor === "dalil" ? "Dalil" : "Student"}</span> <span className="text-xs text-muted">{day(e.at)}</span>{e.status ? <span className="block">{ST[e.status] ?? e.status}</span> : null}{e.body ? <p className="mt-1 whitespace-pre-wrap rounded-xl bg-sand-50 p-2.5" dir="auto">{e.body}</p> : null}</li>)}</ol>
        </div>
      </div>
    </div>
  );
}
