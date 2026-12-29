import "server-only";
import { uniBySlug } from "@/data/universities";
import { countryName } from "@/data/countries";
import { cOf } from "@/data/countries-gcc";
import { openJson, open, seal } from "./crypto";
import { UNI_STATUSES, type FormData_, type Status } from "./fields";
import type { Me } from "./auth";
import { addEvent, audit, db, emailMatches, notifyUniversity, Oops, readEvent, text, uuid } from "./store";

/** Everything the admin panel shows and does. Every read of someone's application is logged. */

const uniName = (slug: unknown) => uniBySlug(slug as string)?.name ?? String(slug);
const uniCountry = (slug: unknown) => {
  const u = uniBySlug(slug as string);
  return u ? countryName(cOf(u), "en") : "";
};
const only = (u: Me) => {
  if (!u.admin) throw new Oops("not_found", 404);
};

export const LEAD_STATUSES = ["new", "open", "done", "rejected"] as const;
export const LEAD_KINDS = { edu: ["edutour"], people: ["contact"], unimsg: ["university"], reminders: ["reminder"] } as const;

/** Account name and email, read from the sign-in service's own table. Missing table = no names, never an error page. */
async function people(ids: string[]) {
  const s = await db();
  if (!ids.length) return new Map<string, { name: string; email: string }>();
  try {
    const r = await s`SELECT id::text AS id, name, email FROM neon_auth."user" WHERE id::text = ANY(${ids})`;
    return new Map(r.map((x) => [x.id as string, { name: x.name as string, email: x.email as string }]));
  } catch {
    return new Map<string, { name: string; email: string }>();
  }
}

export async function adminBadges(u: Me) {
  only(u);
  const s = await db();
  const [c] = await s`SELECT
    (SELECT count(*)::int FROM uni_members WHERE status = 'pending') AS unis,
    (SELECT count(*)::int FROM app_targets WHERE status = 'checking') AS apps,
    (SELECT count(*)::int FROM leads WHERE kind = 'edutour' AND status = 'new') AS edu,
    (SELECT count(*)::int FROM leads WHERE kind = 'contact' AND status = 'new') AS people,
    (SELECT count(*)::int FROM leads WHERE kind = 'university' AND status = 'new') AS unimsg,
    (SELECT count(*)::int FROM alumni WHERE status = 'pending') AS alumni`;
  return c as Record<string, number>;
}

export async function adminTab(u: Me, tab: string) {
  only(u);
  const s = await db();
  const badges = await adminBadges(u);
  switch (tab) {
    case "home": {
      const [t] = await s`SELECT
        (SELECT count(*)::int FROM app_profiles) AS forms,
        (SELECT count(*)::int FROM app_targets) AS choices,
        (SELECT count(*)::int FROM app_targets WHERE sent_at IS NOT NULL AND route IN ('direct','dalil')) AS sent,
        (SELECT count(*)::int FROM app_targets WHERE status IN ('offer','conditional','accepted')) AS offers,
        (SELECT count(*)::int FROM leads) AS requests,
        (SELECT count(*)::int FROM leads WHERE created_at > now() - interval '7 days') AS week,
        (SELECT count(*)::int FROM uni_members WHERE status = 'approved') AS staff`;
      const demand = await s`SELECT uni_slug, count(*)::int AS n FROM app_targets GROUP BY uni_slug ORDER BY n DESC, uni_slug LIMIT 15`;
      const recent = await s`(SELECT 'lead' AS type, kind AS a, coalesce(name, email) AS b, created_at AS at FROM leads ORDER BY created_at DESC LIMIT 12)
        UNION ALL (SELECT 'member', uni_slug, name, created_at FROM uni_members ORDER BY created_at DESC LIMIT 12)
        UNION ALL (SELECT 'alumni', uni_slug, name, created_at FROM alumni ORDER BY created_at DESC LIMIT 12)
        UNION ALL (SELECT 'event', t.uni_slug, e.actor || ':' || coalesce(e.status, 'message'), e.at FROM app_events e JOIN app_targets t ON t.id = e.target_id ORDER BY e.at DESC LIMIT 12)
        ORDER BY at DESC LIMIT 15`;
      return {
        badges,
        totals: t,
        demand: demand.map((d) => ({ uni: uniName(d.uni_slug), n: d.n })),
        recent: recent.map((r) => ({ type: r.type, a: r.type === "lead" ? r.a : uniName(r.a), b: r.b, at: r.at })),
      };
    }
    case "unis": {
      const rows = await s`SELECT m.*, (SELECT count(*)::int FROM app_targets t WHERE t.uni_slug = m.uni_slug AND t.route = 'direct') AS apps
        FROM uni_members m ORDER BY (m.status = 'pending') DESC, m.created_at DESC LIMIT 1000`;
      return {
        badges,
        rows: rows.map((r) => {
          const uni = uniBySlug(r.uni_slug as string);
          return { id: r.id, name: r.name, email: r.email, job: r.job, uni: uniName(r.uni_slug), country: uniCountry(r.uni_slug), website: uni?.website, status: r.status, at: r.created_at, decidedAt: r.decided_at, decidedBy: r.decided_by, apps: r.apps, match: uni ? emailMatches(r.email as string, uni.website) : false };
        }),
      };
    }
    case "apps": {
      const rows = await s`SELECT t.id, t.profile_id, t.uni_slug, t.programme, t.route, t.status, t.sent_at, t.created_at, t.updated_at, t.note IS NOT NULL AS noted, t.snapshot, cardinality(t.doc_ids) AS docs,
          p.label, p.progress, p.user_id, EXISTS (SELECT 1 FROM uni_members m WHERE m.uni_slug = t.uni_slug AND m.status = 'approved') AS portal
        FROM app_targets t JOIN app_profiles p ON p.id = t.profile_id ORDER BY (t.status = 'checking') DESC NULLS LAST, t.updated_at DESC LIMIT 2000`;
      const drafts = await s`SELECT p.id, p.label, p.progress, p.user_id, p.created_at, p.updated_at FROM app_profiles p
        WHERE NOT EXISTS (SELECT 1 FROM app_targets t WHERE t.profile_id = p.id) ORDER BY p.updated_at DESC LIMIT 500`;
      const who = await people([...new Set([...rows, ...drafts].map((r) => r.user_id as string))]);
      return {
        badges,
        rows: [
          ...rows.map((r) => {
            const f = r.snapshot ? openJson<FormData_>(r.snapshot as string, `target:${r.id}`) : null;
            const a = who.get(r.user_id as string);
            return {
              id: r.id, open: !!f, student: f ? `${f.given} ${f.family}` : r.label, email: f?.email ?? a?.email ?? "", phone: f?.phone ?? "", nationality: f?.nationality ?? "", level: f?.level ?? "", start: f?.start ?? "",
              uni: uniName(r.uni_slug), country: uniCountry(r.uni_slug), programme: r.programme, route: r.route, status: r.status ?? "draft", progress: r.progress, docs: r.docs, portal: r.portal, noted: r.noted, sent: r.sent_at, at: r.updated_at,
            };
          }),
          ...drafts.map((r) => {
            const a = who.get(r.user_id as string);
            return { id: r.id, open: false, student: r.label, email: a?.email ?? "", phone: "", nationality: "", level: "", start: "", uni: "", country: "", programme: "", route: null, status: "draft", progress: r.progress, docs: 0, portal: false, noted: false, sent: null, at: r.updated_at };
          }),
        ],
      };
    }
    case "edu":
    case "people":
    case "unimsg":
    case "reminders": {
      const kinds = [...LEAD_KINDS[tab]] as string[];
      const rows = await s`SELECT * FROM leads WHERE kind = ANY(${kinds}) ORDER BY (status = 'new') DESC, created_at DESC LIMIT 2000`;
      return { badges, rows: rows.map((r) => ({ id: String(r.id), at: r.created_at, name: r.name, email: r.email, phone: r.phone, country: r.country, role: r.role, message: r.message, page: r.page, locale: r.locale, status: r.status, note: r.note, by: r.handled_by, byAt: r.handled_at, meta: r.meta ?? null })) };
    }
    case "alumni": {
      const rows = await s`SELECT * FROM alumni ORDER BY (status = 'pending') DESC, created_at DESC LIMIT 2000`;
      return { badges, rows: rows.map((a) => ({ id: a.id, name: a.name, email: a.email, uni: uniName(a.uni_slug), year: a.year, home: a.home, lives: a.lives, job: a.job, employer: a.employer, link: a.link, tip: a.tip, status: a.status, at: a.created_at })) };
    }
    case "accounts": {
      let users: Record<string, unknown>[] = [];
      try {
        users = await s`SELECT id::text AS id, name, email, "emailVerified" AS verified, "createdAt" AS at FROM neon_auth."user" ORDER BY "createdAt" DESC LIMIT 2000`;
      } catch {
        /* The sign-in service keeps its own tables; without them this list stays empty. */
      }
      const forms = await s`SELECT user_id, count(*)::int AS n FROM app_profiles GROUP BY user_id`;
      const mem = await s`SELECT user_id, string_agg(uni_slug, ',') AS u FROM uni_members WHERE status = 'approved' GROUP BY user_id`;
      const f = new Map(forms.map((x) => [x.user_id as string, x.n as number]));
      const m = new Map(mem.map((x) => [x.user_id as string, (x.u as string).split(",").map(uniName).join(", ")]));
      return { badges, rows: users.map((x) => ({ id: x.id, name: x.name, email: x.email, verified: x.verified, at: x.at, forms: f.get(x.id as string) ?? 0, staff: m.get(x.id as string) ?? "" })) };
    }
    case "log": {
      const rows = await s`SELECT id, at, user_id, action, ref FROM app_audit ORDER BY at DESC LIMIT 500`;
      const who = await people([...new Set(rows.map((r) => r.user_id as string))]);
      return { badges, rows: rows.map((r) => ({ id: String(r.id), at: r.at, who: who.get(r.user_id as string)?.email ?? r.user_id, action: r.action, ref: r.ref })) };
    }
  }
  throw new Oops("tab");
}

export async function adminApp(u: Me, tid: unknown) {
  only(u);
  const s = await db();
  const [t] = await s`SELECT * FROM app_targets WHERE id = ${uuid(tid)} AND snapshot IS NOT NULL`;
  if (!t) throw new Oops("not_found", 404);
  await audit(u, "admin_application_view", t.id);
  const docs = await s`SELECT id, kind, name, size FROM app_docs WHERE id = ANY(${t.doc_ids}::uuid[])`;
  const events = await s`SELECT * FROM app_events WHERE target_id = ${t.id} ORDER BY at`;
  const staff = await s`SELECT name, email FROM uni_members WHERE uni_slug = ${t.uni_slug} AND status = 'approved'`;
  const uni = uniBySlug(t.uni_slug);
  return {
    id: t.id, uni: uniName(t.uni_slug), country: uniCountry(t.uni_slug), website: uni?.website, programme: t.programme, route: t.route, status: t.status, sent: t.sent_at, consent: t.consent_at,
    note: t.note ? open(t.note, `note:${t.id}`).toString("utf8") : "", staff, docs, events: events.map(readEvent), form: openJson<FormData_>(t.snapshot, `target:${t.id}`),
  };
}

export async function adminDo(u: Me, b: Record<string, unknown>) {
  only(u);
  const s = await db();
  const st = b.status as string;
  switch (b.action) {
    case "member": {
      if (st !== "approved" && st !== "rejected") throw new Oops("status");
      const r = await s`UPDATE uni_members SET status = ${st}, decided_at = now(), decided_by = ${u.email} WHERE id = ${uuid(b.id)} RETURNING email, uni_slug`;
      if (!r.length) throw new Oops("not_found", 404);
      await audit(u, `member_${st}`, b.id as string);
      if (st === "approved") {
        const { notifyApproved } = await import("./notify");
        await notifyApproved(r[0].email as string, uniName(r[0].uni_slug));
      }
      return {};
    }
    case "alumni": {
      // "removed" deletes the entry for good, so a removal request is really honoured.
      if (st === "removed") await s`DELETE FROM alumni WHERE id = ${uuid(b.id)}`;
      else if (st === "approved" || st === "pending") await s`UPDATE alumni SET status = ${st}, decided_at = now(), decided_by = ${u.email} WHERE id = ${uuid(b.id)}`;
      else throw new Oops("status");
      await audit(u, `alumni_${st}`, b.id as string);
      return {};
    }
    case "lead": {
      const lid = String(b.id ?? "");
      if (!/^\d{1,18}$/.test(lid)) throw new Oops("bad_id");
      if (st === "removed") {
        await s`DELETE FROM leads WHERE id = ${lid}::bigint`;
      } else {
        if (!(LEAD_STATUSES as readonly string[]).includes(st)) throw new Oops("status");
        await s`UPDATE leads SET status = ${st}, note = ${text(b.note, 2000) || null}, handled_by = ${u.email}, handled_at = now() WHERE id = ${lid}::bigint`;
      }
      await audit(u, `request_${st}`, lid);
      return {};
    }
    case "app": {
      const [t] = await s`SELECT * FROM app_targets WHERE id = ${uuid(b.id)} AND snapshot IS NOT NULL`;
      if (!t) throw new Oops("not_found", 404);
      const body = text(b.body, 2000);
      const early = ["checking", "fix", "ready"].includes(t.status) && t.route !== "direct" && t.route !== "dalil";
      const tell = async () => {
        const { notifyStudent } = await import("./notify");
        await notifyStudent(openJson<FormData_>(t.snapshot, `target:${t.id}`).email, uniName(t.uni_slug));
      };
      switch (b.do) {
        case "note":
          await s`UPDATE app_targets SET note = ${body ? seal(body, `note:${t.id}`) : null} WHERE id = ${t.id}`;
          return {};
        case "forward": {
          // Straight into the university's Dalil account, only when someone there can open it.
          if (!early) throw new Oops("status");
          const m = await s`SELECT 1 FROM uni_members WHERE uni_slug = ${t.uni_slug} AND status = 'approved' LIMIT 1`;
          if (!m.length) throw new Oops("no_portal");
          const r = await s`UPDATE app_targets SET route = 'direct', status = 'received', sent_at = now(), updated_at = now() WHERE id = ${t.id} AND status = ${t.status} RETURNING id`;
          if (!r.length) throw new Oops("status");
          await addEvent(t.id, "dalil", "received", body);
          await notifyUniversity(t.uni_slug);
          break;
        }
        case "external":
          // Dalil sent it another way. The record must say how, because the student relies on it.
          if (!early) throw new Oops("status");
          if (!body) throw new Oops("reason");
          await s`UPDATE app_targets SET route = 'dalil', status = 'applied', sent_at = now(), updated_at = now() WHERE id = ${t.id}`;
          await addEvent(t.id, "dalil", "applied", body);
          break;
        case "self":
          if (!early) throw new Oops("status");
          await s`UPDATE app_targets SET route = 'self', status = 'ready', updated_at = now() WHERE id = ${t.id}`;
          await addEvent(t.id, "dalil", "ready", body);
          break;
        case "fix":
          if (!early) throw new Oops("status");
          if (!body) throw new Oops("reason");
          await s`UPDATE app_targets SET route = NULL, status = 'fix', updated_at = now() WHERE id = ${t.id}`;
          await addEvent(t.id, "dalil", "fix", body);
          break;
        case "reject":
          if (!early) throw new Oops("status");
          if (!body) throw new Oops("reason");
          await s`UPDATE app_targets SET route = NULL, status = 'not_sent', updated_at = now() WHERE id = ${t.id}`;
          await addEvent(t.id, "dalil", "not_sent", body);
          break;
        case "reopen":
          if (t.status !== "not_sent") throw new Oops("status");
          await s`UPDATE app_targets SET status = 'checking', updated_at = now() WHERE id = ${t.id}`;
          await addEvent(t.id, "dalil", "checking", body);
          break;
        case "status":
          // A decision the university gave outside Dalil, recorded by the team.
          if (!["direct", "dalil"].includes(t.route) || ["accepted", "declined", "withdrawn"].includes(t.status)) throw new Oops("status");
          if (!(UNI_STATUSES as readonly string[]).includes(st)) throw new Oops("status");
          await s`UPDATE app_targets SET status = ${st}, updated_at = now() WHERE id = ${t.id}`;
          await addEvent(t.id, "dalil", st as Status, body);
          break;
        case "message":
          if (!body) throw new Oops("reason");
          await addEvent(t.id, "dalil", null, body);
          break;
        default:
          throw new Oops("action");
      }
      await audit(u, `admin_app_${b.do}`, t.id);
      await tell();
      return {};
    }
  }
  throw new Oops("action");
}
