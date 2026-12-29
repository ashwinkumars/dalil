"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Building2, Bell, FileText, GraduationCap, History, LayoutDashboard, Luggage, MessageCircle, MessageSquareWarning, RefreshCw, Users } from "lucide-react";
import { sections, UNI_STATUSES, visible, type FormData_, type Status, statusTone } from "@/lib/apply/fields";
import { AuthBox } from "./AuthBox";
import { api, ApiError, Btn, Err, inputCls, signOut } from "./bits";

/** Dalil's own back office. English only: it is for the team, not for visitors. */
type T = Record<string, string>;
type Row = Record<string, unknown> & { id: string };
interface Data { badges: Record<string, number>; rows?: Row[]; totals?: Record<string, number>; demand?: { uni: string; n: number }[]; recent?: { type: string; a: string; b: string; at: string }[] }

const TABS = [
  { id: "home", label: "Overview", I: LayoutDashboard },
  { id: "apps", label: "Applications", I: FileText },
  { id: "unis", label: "University logins", I: Building2 },
  { id: "edu", label: "Edu-tourism", I: Luggage },
  { id: "people", label: "Talk to a person", I: MessageCircle },
  { id: "unimsg", label: "University messages", I: MessageSquareWarning },
  { id: "alumni", label: "Alumni", I: GraduationCap },
  { id: "reminders", label: "Deadline reminders", I: Bell },
  { id: "accounts", label: "Accounts", I: Users },
  { id: "log", label: "Activity log", I: History },
] as const;
type Tab = (typeof TABS)[number]["id"];

const ST: Record<string, string> = {
  draft: "Draft, not submitted", checking: "Waiting for your check", fix: "Waiting for the student", not_sent: "Rejected by Dalil", ready: "Student submits it", received: "Received by university", applied: "Sent by Dalil or student",
  in_review: "University reviewing", docs_needed: "University wants documents", interview: "Interview", waitlist: "Waiting list", conditional: "Conditional offer", offer: "Offer", accepted: "Student accepted", rejected: "Rejected by university", declined: "Student declined", withdrawn: "Withdrawn by student",
};
const LEAD: Record<string, [string, string]> = { new: ["New", "bg-electric-soft text-electric"], open: ["In progress", "bg-warn-soft text-warn"], done: ["Done", "bg-ok-soft text-ok"], rejected: ["Closed, no action", "bg-sand-100 text-night"] };
const MEMBER: Record<string, [string, string]> = { pending: ["Waiting for you", "bg-electric-soft text-electric"], approved: ["Has access", "bg-ok-soft text-ok"], rejected: ["No access", "bg-risk-soft text-risk"] };
const ERR: Record<string, string> = { no_portal: "Nobody at this university has an approved login yet. Send it another way and record how.", reason: "Write a short message first. The student sees it.", status: "This changed since you opened it. Refresh and look again." };

const s = (v: unknown) => (v === null || v === undefined ? "" : String(v));
const day = (v: unknown) => (v ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(s(v))) : "");
const region = new Intl.DisplayNames(["en"], { type: "region" });
const land = (v: unknown) => { const x = s(v); try { return /^[A-Z]{2}$/.test(x) ? (region.of(x) ?? x) : x; } catch { return x; } };
const Tag = ({ v }: { v: [string, string] }) => <span className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${v[1]}`}>{v[0]}</span>;

function download(name: string, head: string[], rows: unknown[][]) {
  // A leading apostrophe stops a spreadsheet from running a cell that starts like a formula.
  const q = (v: unknown) => { const x = s(v); return `"${(/^[=+\-@\t\r]/.test(x) ? "'" + x : x).replace(/"/g, '""')}"`; };
  const url = URL.createObjectURL(new Blob(["\ufeff" + [head, ...rows].map((r) => r.map(q).join(",")).join("\r\n")], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `dalil-${name}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function AdminApp({ t, levels, lang, ready }: { t: T; levels: T; lang: string; ready: boolean }) {
  const [tab, setTab] = useState<Tab>("home");
  const [data, setData] = useState<Data | null>(null);
  const [phase, setPhase] = useState<"load" | "out" | "in" | "no">("load");
  const [err, setErr] = useState("");
  const [appId, setAppId] = useState("");

  const load = useCallback(async (x: Tab) => {
    try {
      setData(await api<Data & Record<string, unknown>>(`/api/portal/admin?tab=${x}`));
      setPhase("in");
    } catch (e) {
      const c = e instanceof ApiError ? e.code : "";
      if (c === "signin") setPhase("out");
      else if (c === "not_found") setPhase("no");
      else { setErr("That didn't load. Try again."); setPhase((p) => (p === "load" ? "no" : p)); }
    }
  }, []);
  useEffect(() => {
    if (!ready) return;
    const h = location.hash.slice(1) as Tab;
    const first = TABS.some((x) => x.id === h) ? h : "home";
    setTab(first);
    void load(first);
  }, [ready, load]);

  const go = (x: Tab) => { setTab(x); setData((d) => (d ? { badges: d.badges } : d)); setAppId(""); setErr(""); history.replaceState(null, "", `#${x}`); void load(x); };
  const act = async (b: object) => {
    setErr("");
    try { await api("/api/portal/admin", b); await load(tab); return true; } catch (e) { setErr(ERR[e instanceof ApiError ? e.code : ""] ?? "That didn't save. Try again."); return false; }
  };

  if (!ready) return <p className="card p-5">{t.off}</p>;
  if (phase === "load") return <div className="card h-60 animate-pulse" />;
  if (phase === "out") return <div className="mx-auto max-w-xl"><AuthBox t={t} lang={lang} onIn={() => void load(tab)} /></div>;
  if (phase === "no" || !data) return <div className="card grid gap-3 p-5"><p>{err || "This account isn't an administrator."}</p><Btn tone="white" onClick={async () => { await signOut(); setPhase("out"); }}>Sign out</Btn></div>;

  const b = data.badges;
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[15rem_minmax(0,1fr)]" dir="ltr">
      <nav aria-label="Admin" className="no-print -mx-4 overflow-x-auto px-4 lg:mx-0 lg:overflow-visible lg:px-0">
        <ul className="flex gap-1.5 lg:sticky lg:top-24 lg:flex-col">
          {TABS.map(({ id, label, I }) => (
            <li key={id}>
              <button type="button" onClick={() => go(id)} aria-current={tab === id ? "page" : undefined} className="flex min-h-11 w-full items-center gap-2.5 whitespace-nowrap rounded-xl px-3 text-start text-sm font-bold hover:bg-gold aria-[current=page]:bg-night aria-[current=page]:text-white">
                <I className="size-4.5 shrink-0" aria-hidden />
                <span className="flex-1">{label}</span>
                {b[id] ? <span className="rounded-full bg-sun px-2 py-0.5 text-xs text-white">{b[id]}</span> : null}
              </button>
            </li>
          ))}
          <li><button type="button" className="min-h-11 whitespace-nowrap px-3 text-sm font-bold underline" onClick={async () => { await signOut(); setData(null); setPhase("out"); }}>Sign out</button></li>
        </ul>
      </nav>
      <div className="grid min-w-0 content-start gap-4">
        <div className="no-print flex items-center justify-between gap-3">
          <h2 className="font-display text-3xl font-extrabold">{TABS.find((x) => x.id === tab)!.label}</h2>
          <button type="button" onClick={() => void load(tab)} className="inline-flex min-h-11 items-center gap-2 text-sm font-bold"><RefreshCw className="size-4" aria-hidden />Refresh</button>
        </div>
        <Err>{err}</Err>
        {appId ? <AppDetail key={appId} id={appId} t={t} levels={levels} act={act} back={() => setAppId("")} />
          : tab === "home" ? <Home d={data} go={go} />
          : !data.rows ? <div className="card h-48 animate-pulse" />
          : tab === "apps" ? <Apps rows={data.rows} levels={levels} open={setAppId} />
          : tab === "unis" ? <Unis rows={data.rows} act={act} />
          : tab === "alumni" ? <Alumni rows={data.rows} act={act} />
          : tab === "accounts" ? <Accounts rows={data.rows} />
          : tab === "log" ? <Log rows={data.rows} />
          : <Leads key={tab} kind={tab} rows={data.rows} act={act} />}
      </div>
    </div>
  );
}

type Act = (b: object) => Promise<boolean>;

/** Search, one status filter and a spreadsheet download, shared by every list. */
function useList(rows: Row[], statusOf: (r: Row) => string) {
  const [q, setQ] = useState("");
  const [st, setSt] = useState("");
  const shown = useMemo(() => rows.filter((r) => (!st || statusOf(r) === st) && (!q.trim() || JSON.stringify(r).toLowerCase().includes(q.trim().toLowerCase()))), [rows, q, st, statusOf]);
  return { q, setQ, st, setSt, shown };
}
function Bar({ l, rows, statusOf, labels, onCsv }: { l: ReturnType<typeof useList>; rows: Row[]; statusOf?: (r: Row) => string; labels?: Record<string, string>; onCsv: () => void }) {
  const have = statusOf ? [...new Set(rows.map(statusOf))] : [];
  return (
    <div className="grid gap-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <input className={inputCls} type="search" placeholder="Search name, email, university…" aria-label="Search" value={l.q} onChange={(e) => l.setQ(e.target.value)} />
        <Btn tone="white" className="shrink-0" onClick={onCsv} disabled={!l.shown.length}>Download CSV</Btn>
      </div>
      {statusOf && have.length > 1 ? (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Status">
          {["", ...have].map((x) => (
            <button key={x} type="button" aria-pressed={l.st === x} onClick={() => l.setSt(x)} className="min-h-10 rounded-full border-2 border-night/20 bg-white px-3.5 text-sm font-bold aria-pressed:border-night aria-pressed:bg-gold">
              {x ? (labels?.[x] ?? x) : "All"} <span className="font-normal">{x ? rows.filter((r) => statusOf(r) === x).length : rows.length}</span>
            </button>
          ))}
        </div>
      ) : null}
      <p className="text-sm text-muted">{l.shown.length} shown</p>
    </div>
  );
}
const Empty = ({ children }: { children: React.ReactNode }) => <p className="rounded-2xl border-2 border-dashed border-night/25 p-6 text-center text-muted">{children}</p>;
const Contact = ({ r }: { r: Row }) => (
  <p className="flex flex-wrap gap-x-4 text-sm">
    {r.email ? <a className="inline-flex min-h-9 items-center break-all font-semibold text-palm underline" href={`mailto:${s(r.email)}`}>{s(r.email)}</a> : null}
    {r.phone ? <a className="inline-flex min-h-9 items-center font-semibold text-palm underline" href={`tel:${s(r.phone).replace(/[^\d+]/g, "")}`}>{s(r.phone)}</a> : null}
    {r.phone ? <a className="inline-flex min-h-9 items-center font-semibold text-palm underline" target="_blank" rel="noopener noreferrer" href={`https://wa.me/${s(r.phone).replace(/\D/g, "")}`}>WhatsApp</a> : null}
  </p>
);

function Home({ d, go }: { d: Data; go: (t: Tab) => void }) {
  const todo = [["apps", "applications to check"], ["unis", "university logins to approve"], ["edu", "new edu-tourism requests"], ["people", "people waiting for an answer"], ["unimsg", "new university messages"], ["alumni", "alumni entries to approve"]] as const;
  const t = d.totals ?? {};
  const word: Record<string, string> = { edutour: "Edu-tourism request", contact: "Message", university: "University message", reminder: "Deadline reminder" };
  return (
    <div className="grid gap-6">
      <section className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {todo.map(([id, l]) => (
          <button key={id} type="button" onClick={() => go(id)} className={`rounded-3xl border-2 border-night p-4 text-start hover:bg-gold ${d.badges[id] ? "bg-mango-soft" : "bg-white"}`}>
            <span className="block font-display text-4xl font-extrabold">{d.badges[id] ?? 0}</span>
            <span className="text-sm font-semibold">{l}</span>
          </button>
        ))}
      </section>
      <section>
        <h3 className="font-display text-xl font-bold">All time</h3>
        <dl className="mt-3 grid grid-cols-2 gap-x-6 sm:grid-cols-4">
          {([["Application forms", t.forms], ["Universities chosen", t.choices], ["Sent to universities", t.sent], ["Offers", t.offers], ["Requests and messages", t.requests], ["Requests this week", t.week], ["University staff with access", t.staff]] as const).map(([l, n]) => (
            <div key={l} className="flex flex-col-reverse border-b border-night/15 py-3"><dt className="text-sm text-muted">{l}</dt><dd className="font-display text-2xl font-extrabold">{n ?? 0}</dd></div>
          ))}
        </dl>
      </section>
      <div className="grid gap-6 xl:grid-cols-2">
        <section>
          <h3 className="font-display text-xl font-bold">Latest activity</h3>
          {d.recent?.length ? (
            <ol className="mt-2 divide-y divide-night/15 text-sm">
              {d.recent.map((r, i) => (
                <li key={i} className="py-2.5">
                  <span className="block font-semibold">{r.type === "lead" ? `${word[r.a] ?? r.a} from ${r.b}` : r.type === "member" ? `${r.b} asked for a login for ${r.a}` : r.type === "alumni" ? `${r.b} joined the alumni list (${r.a})` : `${r.a}: ${r.b.split(":")[0]}, ${ST[r.b.split(":")[1]] ?? "message"}`}</span>
                  <span className="text-muted">{day(r.at)}</span>
                </li>
              ))}
            </ol>
          ) : <p className="mt-2 text-muted">Nothing yet.</p>}
        </section>
        <section>
          <h3 className="font-display text-xl font-bold">Most wanted universities</h3>
          <p className="text-sm text-muted">Invite these first.</p>
          {d.demand?.length ? <ol className="mt-2 divide-y divide-night/15 text-sm">{d.demand.map((x) => <li key={x.uni} className="flex justify-between gap-4 py-2.5"><span className="font-semibold">{x.uni}</span><span>{x.n}</span></li>)}</ol> : <p className="mt-2 text-muted">Nobody has chosen a university yet.</p>}
        </section>
      </div>
    </div>
  );
}

const appStatus = (r: Row) => s(r.status);
function Apps({ rows, levels, open }: { rows: Row[]; levels: T; open: (id: string) => void }) {
  const l = useList(rows, appStatus);
  return (
    <div className="grid gap-4">
      <Bar l={l} rows={rows} statusOf={appStatus} labels={ST} onCsv={() => download("applications", ["Student", "Email", "Phone", "Nationality", "Level", "University", "Country", "Programme", "Stage", "Sent", "Updated"], l.shown.map((r) => [r.student, r.email, r.phone, land(r.nationality), levels[s(r.level)] ?? r.level, r.uni, r.country, r.programme, ST[s(r.status)], day(r.sent), day(r.at)]))} />
      {!rows.length ? <Empty>No applications yet.</Empty> : null}
      <ul className="grid gap-2.5">
        {l.shown.map((r) => (
          <li key={s(r.id)} className="grid gap-3 rounded-2xl border-2 border-night/20 bg-white p-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
            <div className="min-w-0">
              <p className="font-bold" dir="auto">{s(r.student)}</p>
              <p className="text-sm">{r.uni ? <>{s(r.uni)}, {s(r.country)}<br />{s(r.programme)}</> : "No university chosen yet"}</p>
              <p className="mt-1 text-xs text-muted">{[r.email, r.nationality ? land(r.nationality) : "", levels[s(r.level)], r.docs ? `${r.docs} documents` : "", r.status === "draft" ? `Form ${r.progress}% complete` : "", `updated ${day(r.at)}`].filter(Boolean).join(", ")}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2 md:justify-end">
              <Tag v={[ST[s(r.status)] ?? s(r.status), statusTone[r.status as Status] ?? "bg-sand-100 text-night"]} />
              {r.portal ? <Tag v={["Has a Dalil login", "bg-sand-100 text-night"]} /> : null}
              {r.open ? <Btn tone={r.status === "checking" ? "sun" : "white"} onClick={() => open(s(r.id))}>{r.status === "checking" ? "Check it" : "Open"}</Btn> : null}
            </div>
          </li>
        ))}
      </ul>
      {rows.some((r) => !r.open) ? <p className="text-sm text-muted">Drafts show only the name, progress and choices. The full form opens once the student submits it and agrees that Dalil may check it.</p> : null}
    </div>
  );
}

interface Full { id: string; uni: string; country: string; website?: string; programme: string; route: string | null; status: Status; sent: string | null; consent: string; note: string; staff: { name: string; email: string }[]; docs: { id: string; kind: string; name: string }[]; events: { at: string; actor: string; status: Status | null; body: string | null }[]; form: FormData_ }

function AppDetail({ id, t, levels, act, back }: { id: string; t: T; levels: T; act: Act; back: () => void }) {
  const [a, setA] = useState<Full | null>(null);
  const [err, setErr] = useState("");
  const [mode, setMode] = useState("");
  const [body, setBody] = useState("");
  const [st, setSt] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const get = useCallback(async () => {
    try { const r = (await api<{ app: Full }>(`/api/portal/admin?app=${id}`)).app; setA(r); setNote(r.note); } catch { setErr("This application isn't available any more. The student may have withdrawn it."); }
  }, [id]);
  useEffect(() => void get(), [get]);
  if (!a) return <div className="grid gap-3"><Err>{err}</Err><div className="card h-60 animate-pulse" hidden={!!err} /><Btn tone="white" onClick={back}>Back to list</Btn></div>;

  const early = ["checking", "fix", "ready"].includes(a.status) && a.route !== "direct" && a.route !== "dalil";
  const later = (a.route === "direct" || a.route === "dalil") && !["accepted", "declined", "withdrawn"].includes(a.status);
  const ways: [string, string, string, boolean][] = [
    ...(early ? [
      ...(a.staff.length ? [["forward", "Approve and send to the university", `Goes straight to ${a.staff.map((x) => x.name).join(", ")} in their Dalil account.`, false]] : []),
      ["external", "Approve: I sent it myself", "Use this after you email it or submit it on the university's own system. Write how, for example the address and the reference number.", true],
      ["self", "Approve: the student submits it", "The student gets the finished application and the official link.", false],
      ["fix", "Ask the student to change something", "Say exactly what is missing or wrong.", true],
      ["reject", "Reject", "It won't go to the university. Tell the student why.", true],
    ] as [string, string, string, boolean][] : []),
    ...(a.status === "not_sent" ? [["reopen", "Check it again", "Puts it back in your list.", false] as [string, string, string, boolean]] : []),
    ...(later ? [["status", "Record what the university decided", "Use this when the answer came by email or phone.", false] as [string, string, string, boolean]] : []),
    ["message", "Send a message only", "The student sees it on their progress page.", true],
  ];
  const w = ways.find((x) => x[0] === mode);
  const show = (fid: string, type: string, v: string) => (type === "country" ? land(v) : type === "select" ? (fid === "level" ? levels[v] : t[`o_${v}`]) ?? v : v);
  const who: Record<string, string> = { student: "Student", university: "University", dalil: "Dalil" };
  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_23rem]">
      <div className="card grid min-w-0 content-start gap-5 p-4 sm:p-6">
        <div className="no-print flex flex-wrap gap-2"><Btn tone="white" onClick={back}>Back to list</Btn><Btn tone="white" onClick={() => window.print()}>Print or save as PDF</Btn></div>
        <div>
          <h3 className="font-display text-2xl font-extrabold" dir="auto">{a.form.given} {a.form.family}</h3>
          <p className="font-semibold">{a.programme}</p>
          <p>{a.uni}, {a.country}</p>
          <p className="mt-2"><Tag v={[ST[a.status], statusTone[a.status]]} /></p>
          <p className="mt-1 text-sm text-muted">Student agreed to share it on {day(a.consent)}{a.sent ? `. Sent on ${day(a.sent)}` : ""}.</p>
        </div>
        {sections.map((x) => (
          <section key={x.id}>
            <h4 className="font-display text-lg font-bold">{t[`s_${x.id}`]}</h4>
            <dl className="grid gap-x-6 sm:grid-cols-2">
              {x.fields.filter((f) => visible(f, a.form) && a.form[f.id]).map((f) => (
                <div key={f.id} className={`border-b border-night/10 py-2 ${f.type === "textarea" ? "sm:col-span-2" : ""}`}>
                  <dt className="text-xs text-muted">{t[`f_${f.id}`]}</dt>
                  <dd className="whitespace-pre-wrap break-words font-semibold" dir="auto">{show(f.id, f.type, a.form[f.id])}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
        <section>
          <h4 className="font-display text-lg font-bold">Documents</h4>
          {a.docs.length ? <ul>{a.docs.map((d) => <li key={d.id}><a className="inline-flex min-h-11 items-center break-all font-bold text-palm underline" target="_blank" href={`/api/apply/doc/${d.id}`}>{t[`d_${d.kind}`]}: {d.name}</a></li>)}</ul> : <p className="text-sm text-muted">None attached.</p>}
        </section>
      </div>
      <div className="no-print grid min-w-0 content-start gap-4">
        <form className="card grid gap-3 p-4" onSubmit={async (e) => {
          e.preventDefault();
          if (!w || (["forward", "external", "reject"].includes(mode) && !window.confirm(`${w[1]}? The student will see this.`))) return;
          setBusy(true);
          const ok = await act({ action: "app", id: a.id, do: mode, body, status: st || undefined });
          if (ok) { setMode(""); setBody(""); setSt(""); }
          await get();
          setBusy(false);
        }}>
          <h4 className="font-display text-lg font-bold">Decide</h4>
          <p className="text-sm">{a.staff.length ? `${a.uni} has an approved login.` : `${a.uni} has no approved login, so it can't be sent through Dalil yet.`} {a.website ? <a className="font-bold text-palm underline" href={a.website} target="_blank" rel="noopener">University site</a> : null}</p>
          <div className="grid gap-1.5">
            {ways.map(([k, l]) => (
              <label key={k} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border-2 border-night/15 px-3 py-2 text-sm font-bold has-checked:border-night has-checked:bg-gold">
                <input type="radio" name="do" className="size-4 accent-[var(--color-night)]" checked={mode === k} onChange={() => setMode(k)} />{l}
              </label>
            ))}
          </div>
          {w ? (
            <>
              <p className="text-sm text-muted">{w[2]}</p>
              {mode === "status" ? <select required className={inputCls} aria-label="Decision" value={st} onChange={(e) => setSt(e.target.value)}><option value="">Choose the decision</option>{UNI_STATUSES.map((x) => <option key={x} value={x}>{ST[x]}</option>)}</select> : null}
              <label className="grid gap-1 text-sm font-bold">Message to the student{w[3] ? "" : " (optional)"}
                <textarea rows={4} maxLength={2000} required={w[3]} className={`${inputCls} h-auto py-2`} value={body} onChange={(e) => setBody(e.target.value)} />
              </label>
              <Btn type="submit" busy={busy}>{w[1]}</Btn>
            </>
          ) : null}
        </form>
        <div className="card p-4">
          <h4 className="font-display text-lg font-bold">History</h4>
          <ol className="mt-2 grid gap-3 text-sm">{a.events.map((e, i) => <li key={i}><span className="font-bold">{who[e.actor] ?? e.actor}</span> <span className="text-xs text-muted">{day(e.at)}</span>{e.status ? <span className="block">{ST[e.status] ?? e.status}</span> : null}{e.body ? <p className="mt-1 whitespace-pre-wrap rounded-xl bg-sand-50 p-2.5" dir="auto">{e.body}</p> : null}</li>)}</ol>
        </div>
        <form className="card grid gap-2 p-4" onSubmit={async (e) => { e.preventDefault(); await act({ action: "app", id: a.id, do: "note", body: note }); }}>
          <label className="grid gap-1 font-display text-lg font-bold">Private note
            <textarea rows={3} maxLength={2000} className={`${inputCls} h-auto py-2 font-sans text-base`} value={note} onChange={(e) => setNote(e.target.value)} />
          </label>
          <p className="text-xs text-muted">Only administrators see this.</p>
          <Btn tone="white" type="submit">Save note</Btn>
        </form>
      </div>
    </div>
  );
}

function Unis({ rows, act }: { rows: Row[]; act: Act }) {
  const l = useList(rows, appStatus);
  const decide = (r: Row, status: string) => {
    if (status === "approved" && !window.confirm(`Give ${s(r.email)} access to every application sent to ${s(r.uni)}?${r.match ? "" : " The email is NOT on the university's domain."}`)) return;
    if (status === "rejected" && r.status === "approved" && !window.confirm(`Remove ${s(r.email)}'s access?`)) return;
    void act({ action: "member", id: r.id, status });
  };
  return (
    <div className="grid gap-4">
      <Bar l={l} rows={rows} statusOf={appStatus} labels={Object.fromEntries(Object.entries(MEMBER).map(([k, v]) => [k, v[0]]))} onCsv={() => download("university-logins", ["Name", "Job", "Email", "University", "Country", "Status", "Email on domain", "Requested", "Decided", "Decided by"], l.shown.map((r) => [r.name, r.job, r.email, r.uni, r.country, MEMBER[s(r.status)]?.[0], r.match ? "Yes" : "No", day(r.at), day(r.decidedAt), r.decidedBy]))} />
      {!rows.length ? <Empty>No university has asked for a login yet. They ask at /en/portal after creating an account.</Empty> : null}
      <ul className="grid gap-2.5">
        {l.shown.map((r) => (
          <li key={s(r.id)} className="grid gap-2 rounded-2xl border-2 border-night/20 bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-2"><p className="font-display text-lg font-bold">{s(r.uni)}</p><Tag v={MEMBER[s(r.status)] ?? [s(r.status), "bg-sand-100"]} /></div>
            <p className="text-sm">{s(r.name)}, {s(r.job)}</p>
            <Contact r={r} />
            <p className={`text-sm font-bold ${r.match ? "text-ok" : "text-risk"}`}>{r.match ? "The email is on the university's own domain." : `The email is not on ${s(r.website)}. Phone the admissions office before you approve.`}</p>
            <p className="text-xs text-muted">Asked {day(r.at)}{r.decidedAt ? `. Decided ${day(r.decidedAt)} by ${s(r.decidedBy)}` : ""}. {s(r.apps)} applications sent to this university.</p>
            <div className="flex flex-wrap gap-2">
              {r.status !== "approved" ? <Btn tone="ok" onClick={() => decide(r, "approved")}>Approve</Btn> : null}
              {r.status !== "rejected" ? <Btn tone="white" onClick={() => decide(r, "rejected")}>{r.status === "approved" ? "Remove access" : "Reject"}</Btn> : null}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

const META: Record<string, string> = { adults: "Adults", students: "Students", month: "When", flexible: "Flexible dates", passport: "Passport", level: "Level", field: "Subject", universities: "Universities to visit", needs: "Needs help with", intake: "Start", org: "Organisation", university: "University" };
const metaText = (v: unknown): string => (Array.isArray(v) ? v.map(s).join(", ") : typeof v === "boolean" ? (v ? "Yes" : "No") : typeof v === "object" && v ? JSON.stringify(v) : s(v));

function Leads({ kind, rows, act }: { kind: string; rows: Row[]; act: Act }) {
  const l = useList(rows, appStatus);
  const edu = kind === "edu";
  const empty: Record<string, string> = { edu: "No edu-tourism requests yet.", people: "Nobody has written yet.", unimsg: "No messages from universities yet.", reminders: "Nobody has asked for a deadline reminder yet." };
  return (
    <div className="grid gap-4">
      <Bar l={l} rows={rows} statusOf={appStatus} labels={Object.fromEntries(Object.entries(LEAD).map(([k, v]) => [k, v[0]]))} onCsv={() => download(kind, ["Name", "Email", "Phone", "Country", "Topic", "Message", "Details", "Status", "Note", "Received", "Page"], l.shown.map((r) => [r.name, r.email, r.phone, land(r.country), r.role, r.message, Object.entries((r.meta ?? {}) as object).map(([k, v]) => `${META[k] ?? k}: ${metaText(v)}`).join("; "), LEAD[s(r.status)]?.[0], r.note, day(r.at), r.page]))} />
      {!rows.length ? <Empty>{empty[kind]}</Empty> : null}
      <ul className="grid gap-2.5">{l.shown.map((r) => <Lead key={`${r.id}${s(r.status)}`} r={r} edu={edu} act={act} />)}</ul>
    </div>
  );
}
function Lead({ r, edu, act }: { r: Row; edu: boolean; act: Act }) {
  const [note, setNote] = useState(s(r.note));
  const meta = Object.entries((r.meta ?? {}) as Record<string, unknown>).filter(([, v]) => metaText(v));
  const set = (status: string) => void act({ action: "lead", id: r.id, status, note });
  return (
    <li className="grid gap-3 rounded-2xl border-2 border-night/20 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div><p className="font-display text-lg font-bold" dir="auto">{s(r.name) || s(r.email)}</p><p className="text-xs text-muted">{[r.role, land(r.country), s(r.locale).toUpperCase(), day(r.at)].filter(Boolean).join(", ")}</p></div>
        <Tag v={LEAD[s(r.status)] ?? [s(r.status), "bg-sand-100"]} />
      </div>
      <Contact r={r} />
      {meta.length ? <dl className={`grid gap-x-6 text-sm ${edu ? "sm:grid-cols-2" : ""}`}>{meta.map(([k, v]) => <div key={k} className="border-b border-night/10 py-1.5"><dt className="text-xs text-muted">{META[k] ?? k}</dt><dd className="break-words font-semibold" dir="auto">{metaText(v)}</dd></div>)}</dl> : null}
      {r.message ? <p className="whitespace-pre-wrap rounded-xl bg-sand-50 p-3 text-sm" dir="auto">{s(r.message)}</p> : null}
      <label className="grid gap-1 text-sm font-bold">Private note<textarea rows={2} maxLength={2000} className={`${inputCls} h-auto py-2 text-sm`} value={note} onChange={(e) => setNote(e.target.value)} /></label>
      <div className="flex flex-wrap gap-2">
        {r.status !== "open" ? <Btn tone="white" onClick={() => set("open")}>{r.status === "new" ? "Start" : "Reopen"}</Btn> : <Btn tone="white" onClick={() => set("open")}>Save note</Btn>}
        {r.status !== "done" ? <Btn tone="ok" onClick={() => set("done")}>{edu ? "Approve and close" : "Mark as done"}</Btn> : null}
        {r.status !== "rejected" ? <Btn tone="white" onClick={() => set("rejected")}>{edu ? "Reject" : "No action needed"}</Btn> : null}
        <button type="button" className="min-h-11 px-2 text-sm font-bold text-risk underline" onClick={() => { if (window.confirm("Delete this for good?")) void act({ action: "lead", id: r.id, status: "removed" }); }}>Delete</button>
      </div>
      {r.by ? <p className="text-xs text-muted">Last handled by {s(r.by)}, {day(r.byAt)}. The person isn&apos;t told automatically: write or call them.</p> : null}
    </li>
  );
}

function Alumni({ rows, act }: { rows: Row[]; act: Act }) {
  const l = useList(rows, appStatus);
  return (
    <div className="grid gap-4">
      <Bar l={l} rows={rows} statusOf={appStatus} labels={{ pending: "Waiting for you", approved: "Shown on Dalil" }} onCsv={() => download("alumni", ["Name", "Email", "University", "Year", "From", "Lives in", "Job", "Employer", "Link", "Tip", "Status"], l.shown.map((r) => [r.name, r.email, r.uni, r.year, land(r.home), land(r.lives), r.job, r.employer, r.link, r.tip, r.status]))} />
      {!rows.length ? <Empty>No graduates have added themselves yet.</Empty> : null}
      <ul className="grid gap-2.5">
        {l.shown.map((r) => (
          <li key={s(r.id)} className="grid gap-2 rounded-2xl border-2 border-night/20 bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-2"><p className="font-display text-lg font-bold" dir="auto">{s(r.name)}</p><Tag v={r.status === "approved" ? ["Shown on Dalil", "bg-ok-soft text-ok"] : ["Waiting for you", "bg-electric-soft text-electric"]} /></div>
            <p className="text-sm">{s(r.uni)}{r.year ? `, ${r.year}` : ""}<br />From {land(r.home)}, lives in {land(r.lives)}<br />{[r.job, r.employer].filter(Boolean).map(s).join(" at ")}</p>
            <Contact r={r} />
            {r.link ? <a className="break-all text-sm font-semibold text-palm underline" href={s(r.link)} target="_blank" rel="noopener noreferrer nofollow">{s(r.link)}</a> : null}
            {r.tip ? <p className="rounded-xl bg-sand-50 p-3 text-sm" dir="auto">{s(r.tip)}</p> : null}
            <div className="flex flex-wrap gap-2">
              {r.status !== "approved" ? <Btn tone="ok" onClick={() => void act({ action: "alumni", id: r.id, status: "approved" })}>Show on Dalil</Btn> : <Btn tone="white" onClick={() => void act({ action: "alumni", id: r.id, status: "pending" })}>Hide</Btn>}
              <Btn tone="white" onClick={() => { if (window.confirm(`Delete ${s(r.name)}'s entry for good?`)) void act({ action: "alumni", id: r.id, status: "removed" }); }}>Delete</Btn>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

const accStatus = (r: Row) => (r.staff ? "staff" : r.forms ? "student" : "none");
function Accounts({ rows }: { rows: Row[] }) {
  const l = useList(rows, accStatus);
  return (
    <div className="grid gap-4">
      <Bar l={l} rows={rows} statusOf={accStatus} labels={{ staff: "University staff", student: "With an application", none: "No application yet" }} onCsv={() => download("accounts", ["Name", "Email", "Email confirmed", "Forms", "Staff at", "Joined"], l.shown.map((r) => [r.name, r.email, r.verified ? "Yes" : "No", r.forms, r.staff, day(r.at)]))} />
      {!rows.length ? <Empty>No accounts yet.</Empty> : null}
      <Table head={["Name", "Email", "Role", "Joined"]} rows={l.shown.map((r) => [s(r.name), <>{s(r.email)}{r.verified ? "" : <span className="block text-xs text-warn">Email not confirmed</span>}</>, r.staff ? `Staff at ${s(r.staff)}` : r.forms ? `${s(r.forms)} application form${r.forms === 1 ? "" : "s"}` : "No application yet", day(r.at)])} />
    </div>
  );
}
const logStatus = (r: Row) => s(r.action);
function Log({ rows }: { rows: Row[] }) {
  const l = useList(rows, logStatus);
  return (
    <div className="grid gap-4">
      <p className="text-sm text-muted">Who opened an application or a file, and every decision. It can&apos;t be edited here.</p>
      <Bar l={l} rows={rows} onCsv={() => download("activity", ["When", "Who", "What", "Record"], l.shown.map((r) => [day(r.at), r.who, r.action, r.ref]))} />
      {!rows.length ? <Empty>Nothing logged yet.</Empty> : <Table head={["When", "Who", "What"]} rows={l.shown.map((r) => [day(r.at), s(r.who), s(r.action).replace(/[_:]/g, " ")])} />}
    </div>
  );
}
function Table({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  if (!rows.length) return null;
  return (
    <div className="overflow-x-auto rounded-2xl border-2 border-night/20 bg-white">
      <table className="w-full min-w-[36rem] text-sm">
        <thead className="bg-sand-100 text-start"><tr>{head.map((h) => <th key={h} className="p-3 text-start font-bold">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-night/10">{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className="p-3 align-top">{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}
