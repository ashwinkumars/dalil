"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { fmt } from "@/i18n/format";
import { ageOn, CLOSED, DOC_KINDS, fieldOk, missing, neededDocs, progress, sections, statusTone, visible, type DocKind, type Field, type FormData_, type Status } from "@/lib/apply/fields";
import { ISO } from "@/lib/iso";
import { AuthBox } from "./AuthBox";
import { api, ApiError, Btn, Err, inputCls, signOut } from "./bits";

type L = Record<string, string>;
export interface UniOpt { slug: string; name: string; flag: string; url: string }
interface Doc { id: string; kind: DocKind; name: string; size: number }
interface Ev { at: string; actor: "student" | "university" | "dalil"; status: Status | null; body: string | null }
interface Target { id: string; uni: string; programme: string; route: "direct" | "self" | "dalil" | null; status: Status | null; sent: string | null; docIds: string[]; events: Ev[] }
interface Profile { id: string; label: string; owner: boolean; form: FormData_; docs: Doc[]; shares: string[]; targets: Target[] }
interface State { me: { name: string; email: string }; direct: string[]; profiles: Profile[] }
type Tab = "form" | "docs" | "unis" | "track";

const KNOWN = ["limit", "duplicate", "incomplete", "size", "type", "email", "status", "net"];
const errText = (t: L, e: unknown) => (e instanceof ApiError && KNOWN.includes(e.code) ? t[`x_${e.code}`] : t.x_server);

export function ApplyApp({ t, levels, lang, locale, unis, ready }: { t: L; levels: L; lang: string; locale: string; unis: UniOpt[]; ready: boolean }) {
  const [state, setState] = useState<State | null>(null);
  const [phase, setPhase] = useState<"load" | "out" | "in" | "err">("load");
  const [pid, setPid] = useState("");
  const [tab, setTab] = useState<Tab>("form");
  const [pack, setPack] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  const load = useCallback(async () => {
    try {
      const s = await api<State & { ok: true }>("/api/apply");
      setState(s);
      setPhase("in");
      setPid((p) => (s.profiles.some((x) => x.id === p) ? p : (s.profiles[0]?.id ?? "")));
    } catch (e) {
      setPhase(e instanceof ApiError && e.code === "signin" ? "out" : "err");
    }
  }, []);
  useEffect(() => {
    if (ready) void load();
  }, [ready, load]);
  // A university link brings its slug along, so open the right tab once signed in.
  const wanted = useMemo(() => (typeof window === "undefined" ? "" : (new URLSearchParams(window.location.search).get("uni") ?? "")), []);

  useEffect(() => {
    if (phase === "in" && wanted) setTab("unis");
  }, [phase, wanted]);

  if (!ready) return <p className="card p-5 font-semibold">{t.off}</p>;
  if (phase === "load") return <div className="card h-72 animate-pulse p-5" aria-busy="true" />;
  if (phase === "err")
    return (
      <div className="card grid gap-3 p-5">
        <Err>{t.x_server}</Err>
        <Btn onClick={() => { setPhase("load"); void load(); }}>↻</Btn>
      </div>
    );
  if (phase === "out" || !state) return <AuthBox t={t} lang={lang} onIn={() => void load()} />;

  const p = state.profiles.find((x) => x.id === pid);
  const patch = (fn: (x: Profile) => Profile) => setState((s) => s && { ...s, profiles: s.profiles.map((x) => (x.id === pid ? fn(x) : x)) });
  const packTarget = p?.targets.find((x) => x.id === pack);

  if (p && packTarget)
    return <Pack t={t} levels={levels} locale={locale} p={p} target={packTarget} uni={unis.find((u) => u.slug === packTarget.uni)} back={() => setPack(null)} />;

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="min-w-0 truncate text-muted" dir="ltr">{state.me.email}</span>
        <button type="button" className="min-h-11 font-bold underline" onClick={async () => { await signOut(); setState(null); setPhase("out"); }}>{t.signOut}</button>
      </div>
      {state.profiles.length > 0 && !adding ? (
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
          {state.profiles.map((x) => (
            <button key={x.id} type="button" aria-pressed={x.id === pid} onClick={() => setPid(x.id)} className="min-h-11 shrink-0 rounded-full border-2 border-night bg-white px-4 font-bold aria-pressed:bg-gold">
              🎓 {x.label}
            </button>
          ))}
          {state.profiles.filter((x) => x.owner).length < 6 ? (
            <button type="button" onClick={() => setAdding(true)} className="min-h-11 shrink-0 rounded-full border-2 border-dashed border-night/40 px-4 text-sm font-bold">+ {t.another}</button>
          ) : null}
        </div>
      ) : null}
      {!p || adding ? (
        <Start t={t} back={p ? () => setAdding(false) : undefined} onDone={async (id) => { await load(); setPid(id); setTab("form"); setAdding(false); }} />
      ) : (
        <>
          <nav className="grid grid-cols-4 gap-1 rounded-2xl border-2 border-night bg-white p-1" aria-label={t.title}>
            {(["form", "docs", "unis", "track"] as Tab[]).map((x) => (
              <button key={x} type="button" aria-current={tab === x ? "step" : undefined} onClick={() => setTab(x)} className="min-h-14 min-w-0 rounded-xl px-1 text-[0.72rem] font-bold leading-tight aria-[current=step]:bg-night aria-[current=step]:text-white sm:text-sm">
                <span className="block text-lg" aria-hidden>{{ form: "📋", docs: "📎", unis: "🏛️", track: "📬" }[x]}</span>
                {t[`t_${x}`]}
              </button>
            ))}
          </nav>
          {tab === "form" ? <FormTab key={p.id} t={t} levels={levels} locale={locale} p={p} onForm={(form) => patch((x) => ({ ...x, form }))} next={() => setTab("docs")} /> : null}
          {tab === "docs" ? <DocsTab t={t} p={p} patch={patch} next={() => setTab("unis")} /> : null}
          {tab === "unis" ? <UnisTab t={t} lang={lang} p={p} unis={unis} direct={state.direct} wanted={wanted} reload={load} toForm={() => setTab("form")} done={() => setTab("track")} /> : null}
          {tab === "track" ? <TrackTab t={t} locale={locale} p={p} unis={unis} direct={state.direct} reload={load} openPack={setPack} toUnis={() => setTab("unis")} /> : null}
          {p.owner ? <Manage key={`m${p.id}`} t={t} p={p} reload={load} /> : null}
        </>
      )}
    </div>
  );
}

function Start({ t, onDone, back }: { t: L; onDone: (id: string) => void; back?: () => void }) {
  const [label, setLabel] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  return (
    <form
      className="card grid gap-3 p-5"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        try {
          onDone((await api<{ id: string }>("/api/apply", { action: "create", label })).id);
        } catch (x) {
          setErr(errText(t, x));
          setBusy(false);
        }
      }}
    >
      <h2 className="font-display text-2xl font-extrabold">{t.startT}</h2>
      <label className="grid gap-1 text-sm">
        <span className="text-muted">{t.startH}</span>
        <input className={inputCls} value={label} onChange={(e) => setLabel(e.target.value)} placeholder={t.startPh} aria-label={t.startPh} required maxLength={80} />
      </label>
      <Err>{err}</Err>
      <Btn type="submit" busy={busy}>{t.startB}</Btn>
      {back ? <Btn tone="white" onClick={back}>{t.back}</Btn> : null}
    </form>
  );
}

const optLabel = (t: L, levels: L, f: Field, o: string) => (f.id === "level" ? levels[o] : t[`o_${o}`]) ?? o;

function useCountries(locale: string) {
  return useMemo(() => {
    const n = new Intl.DisplayNames([locale], { type: "region" });
    return ISO.map((v) => ({ v, l: n.of(v) ?? v })).sort((a, b) => a.l.localeCompare(b.l, locale));
  }, [locale]);
}

function FormTab({ t, levels, locale, p, onForm, next }: { t: L; levels: L; locale: string; p: Profile; onForm: (f: FormData_) => void; next: () => void }) {
  const [form, setForm] = useState<FormData_>(p.form);
  const [step, setStep] = useState(() => Math.max(0, sections.findIndex((s) => missing(p.form, s.id).length)));
  const [show, setShow] = useState(false);
  const [save, setSave] = useState<"saved" | "saving" | "dirty">("saved");
  const [err, setErr] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef(form);
  const queue = useRef<Promise<void>>(Promise.resolve());
  const top = useRef<HTMLDivElement>(null);
  const countries = useCountries(locale);
  const s = sections[step];
  const miss = missing(form, s.id);

  // Saves run one after another, so an older version can never overwrite a newer one.
  const flush = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    queue.current = queue.current.then(async () => {
      const sending = latest.current;
      setSave("saving");
      try {
        await api("/api/apply", { action: "save", profile: p.id, form: sending });
        setErr("");
        setSave(latest.current === sending ? "saved" : "dirty");
      } catch (e) {
        setErr(errText(t, e));
        setSave("dirty");
      }
    });
    return queue.current;
  }, [p.id, t]);
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (timer.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("beforeunload", warn);
      if (timer.current) void flush();
    };
  }, [flush]);

  const set = (id: string, v: string) => {
    const f = { ...latest.current, [id]: v };
    latest.current = f;
    setForm(f);
    onForm(f);
    setSave("dirty");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => void flush(), 900);
  };
  const go = (i: number) => {
    setStep(i);
    setShow(false);
    top.current?.scrollIntoView({ block: "start" });
  };

  const input = (f: Field) => {
    const v = form[f.id] ?? "";
    const bad = show && !fieldOk(f, v);
    const c = { id: `f-${f.id}`, value: v, "aria-invalid": bad || undefined, onChange: (e: { target: { value: string } }) => set(f.id, e.target.value), className: inputCls };
    if (f.type === "textarea") return <textarea {...c} rows={f.id === "statement" ? 8 : 4} maxLength={f.max} className={`${inputCls} h-auto py-3`} />;
    if (f.type === "select" || f.type === "country")
      return (
        <select {...c}>
          <option value="">{t.choose}</option>
          {f.type === "country" ? countries.map((o) => <option key={o.v} value={o.v}>{o.l}</option>) : f.opts!.map((o) => <option key={o} value={o}>{optLabel(t, levels, f, o)}</option>)}
        </select>
      );
    return <input {...c} type={f.type} maxLength={f.type === "text" ? f.max : undefined} autoComplete={f.ac ?? "off"} dir={f.ltr ? "ltr" : undefined} inputMode={f.type === "tel" ? "tel" : f.type === "email" ? "email" : undefined} placeholder={f.type === "month" ? "2027-09" : undefined} />;
  };

  return (
    <div ref={top} className="card scroll-mt-20 p-4 sm:p-6">
      <div className="flex items-center justify-between gap-3 text-sm font-bold">
        <span>{progress(form)}%</span>
        <span role="status" className={save === "saved" ? "text-ok" : "text-muted"}>{save === "saved" ? `✓ ${t.saved}` : save === "saving" ? t.saving : t.notSaved}</span>
      </div>
      <div className="mt-1.5 h-3 overflow-hidden rounded-full border-2 border-night bg-white">
        <div className="h-full bg-palm transition-[width]" style={{ width: `${progress(form)}%` }} />
      </div>
      <ol className="mt-4 grid grid-cols-5 gap-1.5">
        {sections.map((x, i) => {
          const n = missing(form, x.id).length;
          return (
            <li key={x.id}>
              <button type="button" onClick={() => go(i)} aria-current={i === step ? "step" : undefined} aria-label={`${t[`s_${x.id}`]}: ${n ? fmt(t.left, { n }) : t.done}`} className="relative flex h-12 w-full items-center justify-center rounded-xl border-2 border-night/20 text-xl aria-[current=step]:border-night aria-[current=step]:bg-gold">
                {x.emoji}
                {!n ? <span aria-hidden className="absolute -end-1 -top-1.5 flex size-5 items-center justify-center rounded-full bg-ok text-xs text-white">✓</span> : null}
              </button>
            </li>
          );
        })}
      </ol>
      <h2 className="mt-5 font-display text-2xl font-extrabold">{t[`s_${s.id}`]}</h2>
      <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {s.fields.filter((f) => visible(f, form)).map((f) => (
          <div key={f.id} className={`grid content-start gap-1 ${f.type === "textarea" || f.id === "address" || f.id === "support" ? "sm:col-span-2" : ""}`}>
            <label htmlFor={`f-${f.id}`} className="text-sm font-bold">
              {t[`f_${f.id}`]} {f.req ? null : <span className="font-normal text-muted">({t.optional})</span>}
            </label>
            {input(f)}
            {t[`h_${f.id}`] ? <p className="text-xs text-muted">{t[`h_${f.id}`]}</p> : null}
          </div>
        ))}
      </div>
      <div className="mt-5 grid gap-3">
        {show && miss.length ? <Err>{fmt(t.left, { n: miss.length })}</Err> : null}
        <Err>{err}</Err>
        <div className="flex gap-3">
          {step > 0 ? <Btn tone="white" onClick={() => go(step - 1)}>{t.back}</Btn> : null}
          <Btn
            className="flex-1"
            onClick={() => {
              if (miss.length && !show) return setShow(true);
              void flush();
              if (step < sections.length - 1) go(step + 1);
              else next();
            }}
          >
            {t.next}
          </Btn>
        </div>
      </div>
    </div>
  );
}

function DocsTab({ t, p, patch, next }: { t: L; p: Profile; patch: (fn: (x: Profile) => Profile) => void; next: () => void }) {
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const need = neededDocs(p.form.level);
  const rest = DOC_KINDS.filter((k) => !need.includes(k));

  async function up(kind: DocKind, file?: File) {
    if (!file) return;
    setErr("");
    if (file.size > 4 * 1024 * 1024) return setErr(t.x_size);
    setBusy(kind);
    try {
      const fd = new FormData();
      fd.set("profile", p.id);
      fd.set("kind", kind);
      fd.set("file", file);
      const { doc } = await api<{ doc: Doc }>("/api/apply/doc", fd);
      patch((x) => ({ ...x, docs: [...x.docs, doc] }));
    } catch (e) {
      setErr(errText(t, e));
    } finally {
      setBusy("");
    }
  }
  async function del(id: string) {
    if (!window.confirm(t.delAsk)) return;
    try {
      await api("/api/apply", { action: "deldoc", doc: id });
      patch((x) => ({ ...x, docs: x.docs.filter((d) => d.id !== id) }));
    } catch (e) {
      setErr(errText(t, e));
    }
  }
  const row = (k: DocKind) => {
    const mine = p.docs.filter((d) => d.kind === k);
    return (
      <li key={k} className="rounded-2xl border-2 border-night/15 p-3">
        <div className="flex items-center justify-between gap-3">
          <span className="min-w-0 font-bold">{mine.length ? "✅" : "⬜️"} {t[`d_${k}`]}</span>
          <label className={`btn-pop inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-xl px-3 text-sm font-bold focus-within:outline-3 focus-within:outline-sun ${mine.length ? "bg-white" : "bg-gold"}`}>
            {busy === k ? t.uploading : mine.length ? t.replace : t.upload}
            <input type="file" accept="application/pdf,image/jpeg,image/png" className="sr-only" disabled={!!busy} onChange={(e) => { void up(k, e.target.files?.[0]); e.target.value = ""; }} />
          </label>
        </div>
        {mine.map((d) => (
          <div key={d.id} className="mt-2 flex items-center gap-4 text-sm">
            <span className="min-w-0 flex-1 truncate text-muted">{d.name}</span>
            <a className="inline-flex min-h-11 items-center font-bold text-palm underline" href={`/api/apply/doc/${d.id}`} target="_blank">{t.open}</a>
            <button type="button" className="min-h-11 font-bold text-risk underline" onClick={() => void del(d.id)}>{t.del}</button>
          </div>
        ))}
      </li>
    );
  };
  return (
    <div className="card grid gap-4 p-4 sm:p-6">
      <p className="text-sm text-muted">{t.docsH}</p>
      <Err>{err}</Err>
      <h2 className="font-display text-xl font-extrabold">{t.docsUsual}</h2>
      <ul className="grid gap-2.5">{need.map(row)}</ul>
      <details>
        <summary className="min-h-11 cursor-pointer py-2 font-bold">{t.docsMore}</summary>
        <ul className="mt-2 grid gap-2.5">{rest.map(row)}</ul>
      </details>
      <Btn onClick={next}>{t.next}</Btn>
    </div>
  );
}

function RouteTag({ t, direct }: { t: L; direct: boolean }) {
  return <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold ${direct ? "bg-ok-soft text-ok" : "bg-mango-soft text-night"}`}>{direct ? `⚡ ${t.direct}` : `📋 ${t.self}`}</span>;
}

function UnisTab({ t, lang, p, unis, direct, wanted, reload, toForm, done }: { t: L; lang: string; p: Profile; unis: UniOpt[]; direct: string[]; wanted: string; reload: () => Promise<void>; toForm: () => void; done: () => void }) {
  const [q, setQ] = useState("");
  const [pick, setPick] = useState<UniOpt | null>(() => unis.find((u) => u.slug === wanted) ?? null);
  const [prog, setProg] = useState(() => (wanted && typeof window !== "undefined" ? (new URLSearchParams(window.location.search).get("programme") ?? "").slice(0, 200) : ""));
  const [progs, setProgs] = useState<string[]>([]);
  const [c, setC] = useState({ share: false, truth: false, guard: false });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [res, setRes] = useState<{ sent: number; ready: number } | null>(null);
  const isD = (s: string) => direct.includes(s);
  const open = p.targets.filter((x) => !x.status || (x.status === "ready" && isD(x.uni)));
  const nD = open.filter((x) => isD(x.uni)).length;
  const age = ageOn(p.form.dob);
  const minor = age === null || age < 18;
  const full = !missing(p.form).length;

  useEffect(() => {
    setProgs([]);
    if (!pick) return;
    let on = true;
    fetch(`/api/programs/${pick.slug}`).then((r) => r.json()).then((x) => on && setProgs(x)).catch(() => {});
    return () => {
      on = false;
    };
  }, [pick]);

  const hits = q.trim().length > 1 ? unis.filter((u) => u.name.toLowerCase().includes(q.trim().toLowerCase())).sort((a, b) => a.name.toLowerCase().indexOf(q.trim().toLowerCase()) - b.name.toLowerCase().indexOf(q.trim().toLowerCase())).slice(0, 8) : [];
  async function act(b: object) {
    setErr("");
    setBusy(true);
    try {
      const r = await api<{ sent?: number; ready?: number }>("/api/apply", b);
      await reload();
      return r;
    } catch (e) {
      setErr(errText(t, e));
      return null;
    } finally {
      setBusy(false);
    }
  }

  if (res)
    return (
      <div className="card grid gap-3 p-5" role="status">
        <h2 className="font-display text-2xl font-extrabold">🎉 {t.sentT}</h2>
        {res.sent ? <p className="font-semibold text-ok">{fmt(t.sentD, { n: res.sent })}</p> : null}
                <Btn onClick={done}>{t.t_track}</Btn>
      </div>
    );

  return (
    <div className="grid gap-4">
      <div className="card grid gap-3 p-4 sm:p-6">
        <p className="text-sm text-muted">{t.unisH}</p>
        {pick ? (
          <div className="grid gap-3 rounded-2xl bg-sand-50 p-3">
            <div className="flex items-start justify-between gap-3">
              <p className="min-w-0 font-bold">{pick.flag} {pick.name}</p>
              <button type="button" className="min-h-11 shrink-0 text-sm font-bold underline" onClick={() => setPick(null)}>{t.back}</button>
            </div>
            <div><RouteTag t={t} direct={isD(pick.slug)} /></div>
            <label className="grid gap-1 text-sm font-bold">
              {t.progPh}
              <input className={inputCls} list="ap-progs" value={prog} onChange={(e) => setProg(e.target.value)} maxLength={200} />
              <datalist id="ap-progs">{progs.map((x) => <option key={x} value={x} />)}</datalist>
            </label>
            <Btn busy={busy} disabled={!prog.trim()} onClick={async () => { if (await act({ action: "add", profile: p.id, uni: pick.slug, programme: prog })) { setPick(null); setProg(""); setQ(""); } }}>{t.add}</Btn>
          </div>
        ) : (
          <>
            <input className={inputCls} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.uniPh} aria-label={t.uniPh} />
            {hits.length ? (
              <ul className="grid gap-1.5">
                {hits.map((u) => (
                  <li key={u.slug}>
                    <button type="button" onClick={() => setPick(u)} className="flex min-h-12 w-full items-center gap-2 rounded-xl border-2 border-night/15 px-3 py-2 text-start text-sm font-semibold">
                      <span aria-hidden>{u.flag}</span> <span className="min-w-0 flex-1">{u.name}</span> {isD(u.slug) ? <span aria-label={t.direct}>⚡</span> : null}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </>
        )}
        <Err>{err}</Err>
      </div>
      {open.length ? (
        <div className="card grid gap-3 p-4 sm:p-6">
          <h2 className="font-display text-xl font-extrabold">{t.sendT}</h2>
          <ul className="grid gap-2">
            {open.map((x) => (
              <li key={x.id} className="flex items-start justify-between gap-3 rounded-2xl border-2 border-night/15 p-3">
                <div className="min-w-0">
                  <p className="font-bold leading-tight">{unis.find((u) => u.slug === x.uni)?.name ?? x.uni}</p>
                  <p className="mb-1.5 text-sm text-muted">{x.programme}</p>
                  <RouteTag t={t} direct={isD(x.uni)} />
                </div>
                <button type="button" className="min-h-11 shrink-0 text-sm font-bold text-risk underline" onClick={() => void act({ action: "remove", target: x.id })}>{t.remove}</button>
              </li>
            ))}
          </ul>
          {full ? (
            <form
              className="grid gap-2"
              onSubmit={async (e) => {
                e.preventDefault();
                const r = await act({ action: "submit", profile: p.id, targets: open.map((x) => x.id), consent: c.share && c.truth, guardian: c.guard });
                if (r) setRes({ sent: r.sent ?? 0, ready: r.ready ?? 0 });
              }}
            >
              <p className="text-sm text-muted">{t.sendH}</p>
              {nD ? <p className="font-semibold text-ok">⚡ {fmt(t.sendDirect, { n: nD })}</p> : null}
              {open.length - nD ? <p className="font-semibold">📋 {fmt(t.sendSelf, { n: open.length - nD })}</p> : null}
              {([["share", t.c_share], ["truth", t.c_true], ...(minor ? [["guard", t.c_guard]] : [])] as [keyof typeof c, string][]).map(([k, l]) => (
                <label key={k} className="flex min-h-11 items-start gap-3 py-1.5 text-sm">
                  <input type="checkbox" required checked={c[k]} onChange={(e) => setC({ ...c, [k]: e.target.checked })} className="mt-0.5 size-5 shrink-0 accent-[var(--color-sun)]" />
                  {l}
                </label>
              ))}
              <Btn type="submit" busy={busy}>{t.send}</Btn>
            </form>
          ) : (
            <Btn tone="white" onClick={toForm}>{t.needForm}</Btn>
          )}
        </div>
      ) : !p.targets.length ? (
        <p className="text-center text-sm text-muted">{t.noTargets}</p>
      ) : (
        <Btn tone="white" onClick={done}>{t.t_track}</Btn>
      )}
      <a className="text-center text-sm font-bold text-palm underline" href={`/${lang}/universities`}>{t.t_unis} →</a>
    </div>
  );
}

function TrackTab({ t, locale, p, unis, direct, reload, openPack, toUnis }: { t: L; locale: string; p: Profile; unis: UniOpt[]; direct: string[]; reload: () => Promise<void>; openPack: (id: string) => void; toUnis: () => void }) {
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState<Record<string, string>>({});
  const when = (d: string) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(d));
  async function act(id: string, b: object) {
    setErr("");
    setBusy(id);
    try {
      await api("/api/apply", { target: id, ...b });
      return true;
    } catch (e) {
      setErr(errText(t, e));
      return false;
    } finally {
      await reload();
      setBusy("");
    }
  }
  if (!p.targets.length)
    return (
      <div className="card grid gap-3 p-5">
        <p>{t.noTargets}</p>
        <Btn onClick={toUnis}>{t.t_unis}</Btn>
      </div>
    );
  return (
    <div className="grid gap-4">
      <Err>{err}</Err>
      {p.targets.map((x) => {
        const u = unis.find((y) => y.slug === x.uni);
        const st = x.status;
        const closed = !!st && CLOSED.includes(st);
        const offer = st === "offer" || st === "conditional";
        const b = busy === x.id;
        return (
          <article key={x.id} className="card grid gap-3 p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <h2 className="font-display text-lg font-bold leading-tight">{u?.flag} {u?.name ?? x.uni}</h2>
                <p className="text-sm text-muted">{x.programme}</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-sm font-bold ${st ? statusTone[st] : "bg-sand-100"}`}>{st === "applied" && x.route === "dalil" ? t.st_sentby : t[`st_${st ?? "draft"}`]}</span>
            </div>
            {x.route === "self" && direct.includes(x.uni) && st === "ready" ? <p className="rounded-xl bg-ok-soft p-3 text-sm font-semibold text-ok">⚡ {t.nowDirect}</p> : null}
            {x.events.length ? (
              <ol className="grid gap-2 border-s-4 border-sand-200 ps-3 text-sm">
                {x.events.map((e, i) => (
                  <li key={i}>
                    <span className="font-bold">{e.actor === "university" ? t.uni : e.actor === "dalil" ? "Dalil" : t.you}</span> <span className="text-xs text-muted">{when(e.at)}</span>
                    {e.status ? <span className="block">{e.status === "applied" && e.actor === "dalil" ? t.st_sentby : t[`st_${e.status}`]}</span> : null}
                    {e.body ? <p className="mt-1 whitespace-pre-wrap rounded-xl bg-sand-50 p-2.5" dir="auto">{e.body}</p> : null}
                  </li>
                ))}
              </ol>
            ) : null}
            <div className="flex flex-wrap gap-2.5">
              {!st ? <Btn tone="white" onClick={toUnis}>{t.sendT}</Btn> : null}
              {x.route === "self" && st === "ready" ? (
                <>
                  <Btn onClick={() => openPack(x.id)}>{t.packOpen}</Btn>
                  <Btn tone="white" busy={b} onClick={() => void act(x.id, { action: "mark", status: "applied" })}>{t.markApplied}</Btn>
                </>
              ) : null}
              {x.route === "self" && st === "applied" ? (
                <>
                  <Btn tone="white" busy={b} onClick={() => void act(x.id, { action: "mark", status: "offer" })}>{t.markOffer}</Btn>
                  <Btn tone="white" busy={b} onClick={() => void act(x.id, { action: "mark", status: "rejected" })}>{t.markRejected}</Btn>
                </>
              ) : null}
              {offer ? (
                <>
                  <Btn tone="ok" busy={b} onClick={() => void act(x.id, { action: "answer", status: "accepted" })}>{t.accept}</Btn>
                  <Btn tone="white" busy={b} onClick={() => void act(x.id, { action: "answer", status: "declined" })}>{t.decline}</Btn>
                </>
              ) : null}
              {(x.route === "direct" && !closed) || st === "fix" ? <Btn tone={st === "fix" ? "sun" : "white"} busy={b} onClick={() => void act(x.id, { action: "resend" })}>{t.updateSend}</Btn> : null}
            </div>
            {offer && x.route === "direct" ? <p className="text-xs text-muted">{t.fees}</p> : null}
            {(x.route === "direct" || x.route === "dalil" || st === "checking" || st === "fix") && !closed ? (
              <details open={st === "fix"}>
                <summary className="min-h-11 cursor-pointer py-2 text-sm font-bold">{x.route === "direct" ? t.reply : t.replyD}</summary>
                <textarea rows={3} maxLength={2000} aria-label={x.route === "direct" ? t.reply : t.replyD} className={`${inputCls} h-auto py-2`} value={msg[x.id] ?? ""} onChange={(e) => setMsg({ ...msg, [x.id]: e.target.value })} />
                <Btn tone="white" busy={b} disabled={!msg[x.id]?.trim()} className="mt-2" onClick={async () => { if (await act(x.id, { action: "message", body: msg[x.id] })) setMsg({ ...msg, [x.id]: "" }); }}>{t.replyB}</Btn>
              </details>
            ) : null}
            {st && !closed && !(x.route === "self" && st === "ready") ? (
              <button type="button" className="min-h-11 justify-self-start text-sm font-bold text-risk underline" onClick={() => { if (window.confirm(t.withdrawAsk)) void act(x.id, { action: "answer", status: "withdrawn" }); }}>{t.withdraw}</button>
            ) : null}
            {!st || x.route === "self" || st === "withdrawn" || st === "not_sent" ? (
              <button type="button" className="min-h-11 justify-self-start text-sm font-bold text-muted underline" onClick={() => void act(x.id, { action: "remove" })}>{t.remove}</button>
            ) : null}
          </article>
        );
      })}
    </div>
  );
}

/** Every answer on one page: copy buttons for the university's own form, and a clean print version. */
function Pack({ t, levels, locale, p, target, uni, back }: { t: L; levels: L; locale: string; p: Profile; target: Target; uni?: UniOpt; back: () => void }) {
  const [copied, setCopied] = useState("");
  const names = useMemo(() => new Intl.DisplayNames([locale], { type: "region" }), [locale]);
  const val = (f: Field) => {
    const v = p.form[f.id] ?? "";
    return !v ? "" : f.type === "select" ? optLabel(t, levels, f, v) : f.type === "country" ? (names.of(v) ?? v) : v;
  };
  return (
    <div className="card grid gap-4 p-4 sm:p-6">
      <div className="no-print flex flex-wrap gap-2.5">
        <Btn tone="white" onClick={back}>{t.back}</Btn>
        <Btn tone="white" onClick={() => window.print()}>{t.print}</Btn>
        {uni ? <a className="btn-pop inline-flex min-h-12 items-center rounded-2xl bg-sun px-5 font-bold text-white" href={uni.url} target="_blank" rel="noopener">{t.packLink} ↗</a> : null}
      </div>
      <div>
        <h2 className="font-display text-2xl font-extrabold">{uni?.name}</h2>
        <p className="font-semibold">{target.programme}</p>
        <p className="no-print mt-1 text-sm text-muted">{t.packH}</p>
      </div>
      {sections.map((s) => (
        <section key={s.id}>
          <h3 className="mb-1 font-display text-lg font-bold">{t[`s_${s.id}`]}</h3>
          <dl className="divide-y divide-night/10">
            {s.fields.filter((f) => visible(f, p.form) && p.form[f.id]).map((f) => (
              <div key={f.id} className="flex items-start gap-3 py-2">
                <div className="min-w-0 flex-1">
                  <dt className="text-xs text-muted">{t[`f_${f.id}`]}</dt>
                  <dd className="whitespace-pre-wrap break-words font-semibold" dir="auto">{val(f)}</dd>
                </div>
                <button
                  type="button"
                  className="no-print min-h-11 shrink-0 text-sm font-bold text-palm underline"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(val(f));
                      setCopied(f.id);
                    } catch {}
                  }}
                >
                  {copied === f.id ? t.copied : t.copy}
                </button>
              </div>
            ))}
          </dl>
        </section>
      ))}
      <section>
        <h3 className="mb-1 font-display text-lg font-bold">{t.t_docs}</h3>
        <ul className="grid gap-1 text-sm">{p.docs.map((d) => <li key={d.id}>{t[`d_${d.kind}`]}: {d.name}</li>)}</ul>
      </section>
    </div>
  );
}

function Manage({ t, p, reload }: { t: L; p: Profile; reload: () => Promise<void> }) {
  const [email, setEmail] = useState("");
  const [del, setDel] = useState("");
  const [err, setErr] = useState("");
  const act = async (b: object) => {
    setErr("");
    try {
      await api("/api/apply", { profile: p.id, ...b });
      await reload();
      setEmail("");
    } catch (e) {
      setErr(errText(t, e));
    }
  };
  return (
    <div className="grid gap-2">
      <details className="rounded-2xl border-2 border-night/15 bg-white px-4">
        <summary className="min-h-12 cursor-pointer py-3 font-bold">👨‍👩‍👧 {t.shareT}</summary>
        <div className="grid gap-3 pb-4">
          <p className="text-sm text-muted">{t.shareH}</p>
          {p.shares.map((m) => (
            <div key={m} className="flex items-center justify-between gap-3 text-sm">
              <span className="min-w-0 truncate font-semibold" dir="ltr">{m}</span>
              <button type="button" className="min-h-11 shrink-0 font-bold text-risk underline" onClick={() => void act({ action: "unshare", email: m })}>{t.shareX}</button>
            </div>
          ))}
          <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); void act({ action: "share", email }); }}>
            <input className={`${inputCls} min-w-0 flex-1 basis-48`} dir="ltr" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} aria-label={t.email} placeholder={t.email} />
            <Btn tone="white" type="submit">{t.shareB}</Btn>
          </form>
        </div>
      </details>
      <details className="rounded-2xl border-2 border-night/15 bg-white px-4">
        <summary className="min-h-12 cursor-pointer py-3 font-bold">🗑️ {t.delT}</summary>
        <div className="grid gap-3 pb-4">
          <p className="text-sm text-muted">{t.delH}</p>
          <label className="grid gap-1 text-sm font-bold">{t.delConfirm}<input className={inputCls} dir="ltr" value={del} onChange={(e) => setDel(e.target.value)} autoComplete="off" /></label>
          <Btn tone="white" disabled={del.trim() !== "DELETE"} onClick={() => void act({ action: "delete" })}>{t.delB}</Btn>
        </div>
      </details>
      <Err>{err}</Err>
    </div>
  );
}
