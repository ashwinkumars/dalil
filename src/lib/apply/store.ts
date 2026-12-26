import "server-only";
import { randomUUID } from "node:crypto";
import { ensureSchema, sql } from "@/lib/db";
import { uniBySlug } from "@/data/universities";
import { open, openJson, seal, sealJson } from "./crypto";
import { CLOSED, clean, DOC_KINDS, missing, progress, SELF_STATUSES, UNI_STATUSES, ageOn, type FormData_, type Status } from "./fields";
import type { Me } from "./auth";

export class Oops extends Error {
  constructor(public code: string, public status = 400) {
    super(code);
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const id = (v: unknown) => {
  if (typeof v !== "string" || !UUID.test(v)) throw new Oops("bad_id");
  return v;
};
const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

async function db() {
  const s = sql();
  if (!s) throw new Oops("unavailable", 503);
  await ensureSchema();
  return s;
}

const audit = async (u: Me, action: string, ref: string) => {
  const s = await db();
  await s`INSERT INTO app_audit (user_id, action, ref) VALUES (${u.id}, ${action}, ${ref})`;
};

/* ------------------------------ student and parent ------------------------------ */

/** Profile the person owns, or one that was shared with their verified email. */
async function profileFor(u: Me, pid: unknown, owner = false) {
  const s = await db();
  const p = id(pid);
  const [r] = await s`SELECT * FROM app_profiles p WHERE p.id = ${p} AND (p.user_id = ${u.id}
    OR EXISTS (SELECT 1 FROM app_shares x WHERE x.profile_id = p.id AND x.email = ${u.email}))`;
  if (!r) throw new Oops("not_found", 404);
  if (owner && r.user_id !== u.id) throw new Oops("owner_only", 403);
  return r;
}

async function targetFor(u: Me, tid: unknown) {
  const s = await db();
  const [t] = await s`SELECT * FROM app_targets WHERE id = ${id(tid)}`;
  if (!t) throw new Oops("not_found", 404);
  await profileFor(u, t.profile_id);
  return t;
}

const readForm = (r: Record<string, unknown>): FormData_ => (r.data ? openJson<FormData_>(r.data as string, `profile:${r.id}`) : {});

export async function directSlugs(): Promise<string[]> {
  const s = await db();
  const r = await s`SELECT DISTINCT uni_slug FROM uni_members WHERE status = 'approved'`;
  return r.map((x) => x.uni_slug as string);
}

export async function studentState(u: Me) {
  const s = await db();
  const profiles = await s`SELECT p.* FROM app_profiles p WHERE p.user_id = ${u.id}
    OR EXISTS (SELECT 1 FROM app_shares x WHERE x.profile_id = p.id AND x.email = ${u.email}) ORDER BY p.created_at`;
  const ids = profiles.map((p) => p.id as string);
  if (!ids.length) return { profiles: [], direct: await directSlugs() };
  const [docs, targets, shares, events, direct] = await Promise.all([
    s`SELECT id, profile_id, kind, name, size, created_at FROM app_docs WHERE profile_id = ANY(${ids}::uuid[]) ORDER BY created_at`,
    s`SELECT id, profile_id, uni_slug, programme, route, status, doc_ids, sent_at, updated_at FROM app_targets WHERE profile_id = ANY(${ids}::uuid[]) ORDER BY created_at`,
    s`SELECT profile_id, email FROM app_shares WHERE profile_id = ANY(${ids}::uuid[])`,
    s`SELECT e.* FROM app_events e JOIN app_targets t ON t.id = e.target_id WHERE t.profile_id = ANY(${ids}::uuid[]) ORDER BY e.at`,
    directSlugs(),
  ]);
  return {
    direct,
    profiles: profiles.map((p) => ({
      id: p.id as string,
      label: p.label as string,
      owner: p.user_id === u.id,
      form: readForm(p),
      updated: p.updated_at,
      docs: docs.filter((d) => d.profile_id === p.id).map((d) => ({ id: d.id, kind: d.kind, name: d.name, size: d.size })),
      shares: p.user_id === u.id ? shares.filter((x) => x.profile_id === p.id).map((x) => x.email) : [],
      targets: targets
        .filter((t) => t.profile_id === p.id)
        .map((t) => ({
          id: t.id,
          uni: t.uni_slug,
          programme: t.programme,
          route: t.route,
          status: t.status,
          sent: t.sent_at,
          docIds: t.doc_ids,
          events: events.filter((e) => e.target_id === t.id).map(readEvent),
        })),
    })),
  };
}

const readEvent = (e: Record<string, unknown>) => ({
  at: e.at,
  actor: e.actor,
  status: e.status,
  body: e.body ? open(e.body as string, `event:${e.target_id}`).toString("utf8") : null,
});

async function addEvent(target: string, actor: "student" | "university", status: Status | null, body = "") {
  const s = await db();
  await s`INSERT INTO app_events (target_id, actor, status, body) VALUES (${target}, ${actor}, ${status}, ${body ? seal(body, `event:${target}`) : null})`;
}

export async function studentAction(u: Me, b: Record<string, unknown>) {
  const s = await db();
  switch (b.action) {
    case "create": {
      const [{ n }] = await s`SELECT count(*)::int AS n FROM app_profiles WHERE user_id = ${u.id}`;
      if (n >= 6) throw new Oops("limit");
      const pid = randomUUID();
      await s`INSERT INTO app_profiles (id, user_id, label) VALUES (${pid}, ${u.id}, ${text(b.label, 80) || u.name.slice(0, 80)})`;
      return { id: pid };
    }
    case "save": {
      const p = await profileFor(u, b.profile);
      const form = clean(b.form);
      await s`UPDATE app_profiles SET data = ${sealJson(form, `profile:${p.id}`)}, progress = ${progress(form)}, updated_at = now() WHERE id = ${p.id}`;
      return { progress: progress(form) };
    }
    case "delete": {
      const p = await profileFor(u, b.profile, true);
      await s`DELETE FROM app_profiles WHERE id = ${p.id}`;
      await audit(u, "profile_delete", p.id);
      return {};
    }
    case "share": {
      const p = await profileFor(u, b.profile, true);
      const email = text(b.email, 200).toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new Oops("email");
      const [{ n }] = await s`SELECT count(*)::int AS n FROM app_shares WHERE profile_id = ${p.id}`;
      if (n >= 4) throw new Oops("limit");
      await s`INSERT INTO app_shares (profile_id, email) VALUES (${p.id}, ${email}) ON CONFLICT DO NOTHING`;
      await audit(u, "share", p.id);
      return {};
    }
    case "unshare": {
      const p = await profileFor(u, b.profile, true);
      await s`DELETE FROM app_shares WHERE profile_id = ${p.id} AND email = ${text(b.email, 200).toLowerCase()}`;
      return {};
    }
    case "add": {
      const p = await profileFor(u, b.profile);
      const uni = uniBySlug(text(b.uni, 120));
      const programme = text(b.programme, 200);
      if (!uni || !programme) throw new Oops("uni");
      const [{ n }] = await s`SELECT count(*)::int AS n FROM app_targets WHERE profile_id = ${p.id}`;
      if (n >= 20) throw new Oops("limit");
      const r = await s`INSERT INTO app_targets (id, profile_id, uni_slug, programme) VALUES (${randomUUID()}, ${p.id}, ${uni.slug}, ${programme})
        ON CONFLICT DO NOTHING RETURNING id`;
      if (!r.length) throw new Oops("duplicate");
      return { id: r[0].id };
    }
    case "remove": {
      const t = await targetFor(u, b.target);
      // Something a university already holds has to be withdrawn, not silently removed.
      if (t.route === "direct" && !["withdrawn"].includes(t.status)) throw new Oops("withdraw_first");
      await s`DELETE FROM app_targets WHERE id = ${t.id}`;
      return {};
    }
    case "submit": {
      const p = await profileFor(u, b.profile);
      const form = readForm(p);
      if (missing(form).length) throw new Oops("incomplete");
      if (b.consent !== true) throw new Oops("consent");
      const age = ageOn(form.dob);
      if ((age === null || age < 18) && b.guardian !== true) throw new Oops("guardian");
      const want = Array.isArray(b.targets) ? b.targets.map(id) : [];
      const rows = await s`SELECT * FROM app_targets WHERE profile_id = ${p.id} AND id = ANY(${want}::uuid[]) AND (status IS NULL OR status = 'ready')`;
      if (!rows.length) throw new Oops("nothing");
      const direct = new Set(await directSlugs());
      const docIds = (await s`SELECT id FROM app_docs WHERE profile_id = ${p.id}`).map((d) => d.id as string);
      let sent = 0;
      for (const t of rows) {
        const go = direct.has(t.uni_slug);
        const status: Status = go ? "received" : "ready";
        // The status check in WHERE stops a double click from sending twice.
        const done = go
          ? await s`UPDATE app_targets SET route = 'direct', status = 'received', snapshot = ${sealJson(form, `target:${t.id}`)}, doc_ids = ${docIds}::uuid[],
              consent_at = now(), sent_at = now(), updated_at = now() WHERE id = ${t.id} AND (status IS NULL OR status = 'ready') RETURNING id`
          : await s`UPDATE app_targets SET route = 'self', status = 'ready', consent_at = now(), updated_at = now() WHERE id = ${t.id} AND status IS NULL RETURNING id`;
        if (!done.length) continue;
        if (go) sent++;
        await addEvent(t.id, "student", status);
        if (go) await notifyUniversity(t.uni_slug);
      }
      return { sent, ready: rows.length - sent };
    }
    case "mark": {
      // Student's own record for universities that don't take applications here.
      const t = await targetFor(u, b.target);
      const st = b.status as Status;
      if (t.route !== "self" || !(SELF_STATUSES as readonly string[]).includes(st)) throw new Oops("status");
      await s`UPDATE app_targets SET status = ${st}, sent_at = COALESCE(sent_at, now()), updated_at = now() WHERE id = ${t.id}`;
      await addEvent(t.id, "student", st);
      return {};
    }
    case "answer": {
      const t = await targetFor(u, b.target);
      const st = b.status as Status;
      const ok = st === "withdrawn" ? !CLOSED.includes(t.status) : ["accepted", "declined"].includes(st) && ["offer", "conditional"].includes(t.status);
      if (!t.status || !ok) throw new Oops("status");
      if (st === "withdrawn") {
        await s`UPDATE app_targets SET status = 'withdrawn', snapshot = NULL, doc_ids = '{}', updated_at = now() WHERE id = ${t.id}`;
      } else {
        await s`UPDATE app_targets SET status = ${st}, updated_at = now() WHERE id = ${t.id}`;
      }
      await addEvent(t.id, "student", st);
      if (t.route === "direct") await notifyUniversity(t.uni_slug);
      return {};
    }
    case "message": {
      const t = await targetFor(u, b.target);
      const body = text(b.body, 2000);
      if (t.route !== "direct" || CLOSED.includes(t.status) || !body) throw new Oops("status");
      await addEvent(t.id, "student", null, body);
      await notifyUniversity(t.uni_slug);
      return {};
    }
    case "resend": {
      // Give the university the current form and documents, for example after it asked for more.
      const t = await targetFor(u, b.target);
      if (t.route !== "direct" || CLOSED.includes(t.status)) throw new Oops("status");
      const p = await profileFor(u, t.profile_id);
      const form = readForm(p);
      if (missing(form).length) throw new Oops("incomplete");
      const docIds = (await s`SELECT id FROM app_docs WHERE profile_id = ${p.id}`).map((d) => d.id as string);
      const next = t.status === "docs_needed" ? "received" : t.status;
      await s`UPDATE app_targets SET snapshot = ${sealJson(form, `target:${t.id}`)}, doc_ids = ${docIds}::uuid[], status = ${next}, updated_at = now() WHERE id = ${t.id}`;
      await addEvent(t.id, "student", "received");
      await notifyUniversity(t.uni_slug);
      return {};
    }
    case "deldoc": {
      const did = id(b.doc);
      const [d] = await s`SELECT profile_id FROM app_docs WHERE id = ${did}`;
      if (!d) throw new Oops("not_found", 404);
      await profileFor(u, d.profile_id);
      await s`UPDATE app_targets SET doc_ids = array_remove(doc_ids, ${did}::uuid) WHERE profile_id = ${d.profile_id}`;
      await s`DELETE FROM app_docs WHERE id = ${did}`;
      return {};
    }
  }
  throw new Oops("action");
}

/* ----------------------------------- documents ---------------------------------- */

export const MAX_DOC = 4 * 1024 * 1024;

/** The real type, from the first bytes. The file name and the browser's own claim are not trusted. */
function sniff(b: Buffer): string | null {
  if (b.subarray(0, 5).toString("latin1") === "%PDF-") return "application/pdf";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  return null;
}

export async function addDoc(u: Me, pid: unknown, kind: unknown, file: File) {
  const s = await db();
  const p = await profileFor(u, pid);
  if (!(DOC_KINDS as readonly unknown[]).includes(kind)) throw new Oops("kind");
  if (!file.size || file.size > MAX_DOC) throw new Oops("size", 413);
  const [{ n }] = await s`SELECT count(*)::int AS n FROM app_docs WHERE profile_id = ${p.id}`;
  if (n >= 20) throw new Oops("limit");
  const buf = Buffer.from(await file.arrayBuffer());
  const mime = sniff(buf);
  if (!mime) throw new Oops("type", 415);
  const did = randomUUID();
  // eslint-disable-next-line no-control-regex
  const name = file.name.replace(/[\u0000-\u001f\u007f"\\/]/g, "_").slice(-120) || "document";
  await s`INSERT INTO app_docs (id, profile_id, kind, name, mime, size, bytes)
    VALUES (${did}, ${p.id}, ${kind as string}, ${name}, ${mime}, ${buf.length}, decode(${seal(buf, `doc:${did}`)}, 'base64'))`;
  return { id: did, kind, name, size: buf.length };
}

export async function readDoc(u: Me, docId: unknown) {
  const s = await db();
  const did = id(docId);
  const [d] = await s`SELECT id, profile_id, name, mime, encode(bytes, 'base64') AS b FROM app_docs WHERE id = ${did}`;
  if (!d) throw new Oops("not_found", 404);
  try {
    await profileFor(u, d.profile_id);
  } catch {
    // Otherwise only an approved member of a university this document was sent to.
    const ok = await s`SELECT 1 FROM app_targets t JOIN uni_members m ON m.uni_slug = t.uni_slug
      WHERE m.user_id = ${u.id} AND m.status = 'approved' AND t.route = 'direct' AND t.status <> 'withdrawn' AND ${did}::uuid = ANY(t.doc_ids) LIMIT 1`;
    if (!ok.length) throw new Oops("not_found", 404);
    await audit(u, "doc_view", did);
  }
  return { name: d.name as string, mime: d.mime as string, body: open((d.b as string).replace(/\s/g, ""), `doc:${did}`) };
}

/* ---------------------------------- universities --------------------------------- */

const host = (url: string) => new URL(url).hostname.replace(/^www\./, "");
/** Whether an email address is on the university's own website domain. */
export function domainMatches(email: string, website: string) {
  const e = email.split("@")[1] ?? "";
  const w = host(website);
  return e === w || e.endsWith("." + w) || w.endsWith("." + e);
}

async function memberOf(u: Me, slug: string) {
  const s = await db();
  const r = await s`SELECT 1 FROM uni_members WHERE user_id = ${u.id} AND uni_slug = ${slug} AND status = 'approved'`;
  if (!r.length) throw new Oops("not_found", 404);
}

export async function portalState(u: Me) {
  const s = await db();
  const members = await s`SELECT uni_slug, status FROM uni_members WHERE user_id = ${u.id} ORDER BY created_at`;
  const slugs = members.filter((m) => m.status === "approved").map((m) => m.uni_slug as string);
  const rows = slugs.length
    ? await s`SELECT id, uni_slug, programme, status, snapshot, sent_at, updated_at, cardinality(doc_ids) AS docs FROM app_targets
        WHERE uni_slug = ANY(${slugs}) AND route = 'direct' AND snapshot IS NOT NULL ORDER BY sent_at DESC LIMIT 1000`
    : [];
  const withdrawn = slugs.length
    ? await s`SELECT uni_slug, count(*)::int AS n FROM app_targets WHERE uni_slug = ANY(${slugs}) AND route = 'direct' AND status = 'withdrawn' GROUP BY uni_slug`
    : [];
  return {
    admin: u.admin,
    members: members.map((m) => ({ uni: m.uni_slug, status: m.status })),
    withdrawn: Object.fromEntries(withdrawn.map((w) => [w.uni_slug, w.n])),
    apps: rows.map((r) => {
      const f = openJson<FormData_>(r.snapshot as string, `target:${r.id}`);
      return { id: r.id, uni: r.uni_slug, programme: r.programme, status: r.status, sent: r.sent_at, docs: r.docs, name: `${f.given} ${f.family}`, nationality: f.nationality, level: f.level, start: f.start, score: f.schoolScore, email: f.email };
    }),
  };
}

export async function portalApp(u: Me, tid: unknown) {
  const s = await db();
  const [t] = await s`SELECT * FROM app_targets WHERE id = ${id(tid)} AND route = 'direct' AND snapshot IS NOT NULL`;
  if (!t) throw new Oops("not_found", 404);
  await memberOf(u, t.uni_slug);
  await audit(u, "application_view", t.id);
  const docs = await s`SELECT id, kind, name, size FROM app_docs WHERE id = ANY(${t.doc_ids}::uuid[])`;
  const events = await s`SELECT * FROM app_events WHERE target_id = ${t.id} ORDER BY at`;
  return { id: t.id, uni: t.uni_slug, programme: t.programme, status: t.status, sent: t.sent_at, form: openJson<FormData_>(t.snapshot, `target:${t.id}`), docs, events: events.map(readEvent) };
}

export async function portalAction(u: Me, b: Record<string, unknown>) {
  const s = await db();
  switch (b.action) {
    case "join": {
      const uni = uniBySlug(text(b.uni, 120));
      const name = text(b.name, 120);
      if (!uni || !name) throw new Oops("uni");
      const [{ n }] = await s`SELECT count(*)::int AS n FROM uni_members WHERE user_id = ${u.id}`;
      if (n >= 5) throw new Oops("limit");
      await s`INSERT INTO uni_members (id, user_id, email, name, job, uni_slug) VALUES (${randomUUID()}, ${u.id}, ${u.email}, ${name}, ${text(b.job, 120)}, ${uni.slug}) ON CONFLICT DO NOTHING`;
      const { notifyAdmins } = await import("./notify");
      await notifyAdmins(`${name} asked for access to ${uni.name} on Dalil. Review it in the admin page.`);
      return {};
    }
    case "decide": {
      const [t] = await s`SELECT * FROM app_targets WHERE id = ${id(b.target)} AND route = 'direct' AND snapshot IS NOT NULL`;
      if (!t) throw new Oops("not_found", 404);
      await memberOf(u, t.uni_slug);
      const st = b.status ? (b.status as Status) : null;
      const body = text(b.body, 2000);
      if (st && !(UNI_STATUSES as readonly string[]).includes(st)) throw new Oops("status");
      if (["accepted", "declined", "withdrawn"].includes(t.status) || (!st && !body)) throw new Oops("status");
      if (st) await s`UPDATE app_targets SET status = ${st}, updated_at = now() WHERE id = ${t.id}`;
      await addEvent(t.id, "university", st, body);
      await audit(u, `decide:${st ?? "message"}`, t.id);
      const [p] = await s`SELECT id, data FROM app_profiles WHERE id = ${t.profile_id}`;
      const { notifyStudent } = await import("./notify");
      await notifyStudent(openJson<FormData_>(t.snapshot, `target:${t.id}`).email ?? readForm(p).email, uniBySlug(t.uni_slug)?.name ?? t.uni_slug);
      return {};
    }
  }
  throw new Oops("action");
}

async function notifyUniversity(slug: string) {
  const s = await db();
  const m = await s`SELECT email FROM uni_members WHERE uni_slug = ${slug} AND status = 'approved'`;
  const { notifyMembers } = await import("./notify");
  await notifyMembers(m.map((x) => x.email as string), uniBySlug(slug)?.name ?? slug);
}

/* -------------------------------------- admin ------------------------------------ */

export async function adminState(u: Me) {
  if (!u.admin) throw new Oops("not_found", 404);
  const s = await db();
  const rows = await s`SELECT * FROM uni_members ORDER BY (status = 'pending') DESC, created_at DESC LIMIT 500`;
  const [c] = await s`SELECT (SELECT count(*)::int FROM app_profiles) AS profiles,
    (SELECT count(*)::int FROM app_targets WHERE route = 'direct') AS direct, (SELECT count(*)::int FROM app_targets WHERE route = 'self') AS self`;
  // Demand per university helps decide which ones to invite next.
  const demand = await s`SELECT uni_slug, count(*)::int AS n FROM app_targets GROUP BY uni_slug ORDER BY n DESC LIMIT 25`;
  const alumni = await s`SELECT id, name, email, uni_slug, year, home, lives, job, employer, link, tip, status, created_at FROM alumni ORDER BY (status = 'pending') DESC, created_at DESC LIMIT 200`;
  const messages = await s`SELECT id, kind, name, email, phone, role, message, page, created_at FROM leads WHERE kind <> 'reminder' ORDER BY created_at DESC LIMIT 60`;
  return {
    counts: c,
    alumni: alumni.map((a) => ({ ...a, uni: uniBySlug(a.uni_slug as string)?.name ?? a.uni_slug })),
    messages,
    demand: demand.map((d) => ({ uni: uniBySlug(d.uni_slug as string)?.name ?? d.uni_slug, n: d.n })),
    members: rows.map((r) => {
      const uni = uniBySlug(r.uni_slug as string);
      return { id: r.id, email: r.email, name: r.name, job: r.job, uni: uni?.name ?? r.uni_slug, website: uni?.website, status: r.status, at: r.created_at, match: uni ? domainMatches(r.email as string, uni.website) : false };
    }),
  };
}

export async function adminAction(u: Me, b: Record<string, unknown>) {
  if (!u.admin) throw new Oops("not_found", 404);
  const s = await db();
  const st = b.status;
  if (b.alum) {
    // "removed" deletes the entry for good, so a removal request is really honoured.
    if (st === "removed") await s`DELETE FROM alumni WHERE id = ${id(b.alum)}`;
    else if (st === "approved") await s`UPDATE alumni SET status = 'approved', decided_at = now(), decided_by = ${u.email} WHERE id = ${id(b.alum)}`;
    else throw new Oops("status");
    await audit(u, `alumni_${st}`, b.alum as string);
    return {};
  }
  if (st !== "approved" && st !== "rejected") throw new Oops("status");
  const r = await s`UPDATE uni_members SET status = ${st}, decided_at = now(), decided_by = ${u.email} WHERE id = ${id(b.member)} RETURNING email, uni_slug`;
  if (!r.length) throw new Oops("not_found", 404);
  await audit(u, `member_${st}`, b.member as string);
  if (st === "approved") {
    const { notifyApproved } = await import("./notify");
    await notifyApproved(r[0].email as string, uniBySlug(r[0].uni_slug as string)?.name ?? "");
  }
  return {};
}
