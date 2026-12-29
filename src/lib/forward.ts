import "server-only";

export interface LeadPayload {
  kind: "contact" | "reminder" | "university" | "edutour";
  name?: string;
  email?: string;
  phone?: string;
  country?: string;
  role?: string;
  message?: string;
  locale?: string;
  page?: string;
  meta?: Record<string, unknown>;
}

/** Optional: HubSpot Forms API (no private key needed). Set HUBSPOT_PORTAL_ID + HUBSPOT_FORM_GUID. */
export async function toHubSpot(l: LeadPayload) {
  const portal = process.env.HUBSPOT_PORTAL_ID;
  const form = process.env.HUBSPOT_FORM_GUID;
  if (!portal || !form || !l.email) return;
  const [firstname, ...rest] = (l.name || "").split(" ");
  const fields = [
    { name: "email", value: l.email },
    { name: "firstname", value: firstname || "" },
    { name: "lastname", value: rest.join(" ") },
    { name: "phone", value: l.phone || "" },
    { name: "country", value: l.country || "" },
    { name: "message", value: [l.role && `Role: ${l.role}`, l.message].filter(Boolean).join("\n") },
  ].filter((f) => f.value);
  await fetch(`https://api.hsforms.com/submissions/v3/integration/submit/${portal}/${form}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fields, context: { pageUri: l.page, pageName: `Dalil ${l.kind}` } }),
  }).catch(() => {});
}

/** Optional: email notification via Resend. Set RESEND_API_KEY + LEAD_NOTIFY_EMAIL (+ LEAD_FROM_EMAIL). */
export async function toEmail(l: LeadPayload): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.LEAD_NOTIFY_EMAIL;
  if (!key || !to) return false;
  const from = process.env.LEAD_FROM_EMAIL || "Dalil <onboarding@resend.dev>";
  const rows = Object.entries({ ...l, meta: l.meta ? JSON.stringify(l.meta) : undefined })
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td style="padding:4px 8px;color:#5b6480">${k}</td><td style="padding:4px 8px">${escapeHtml(String(v))}</td></tr>`)
    .join("");
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: to.split(","),
      reply_to: l.email || undefined,
      subject: `New Dalil ${l.kind} — ${l.name || l.email || "anonymous"} (${l.country || "?"})`,
      html: `<table>${rows}</table>`,
    }),
  }).catch(() => null);
  return !!r?.ok;
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
