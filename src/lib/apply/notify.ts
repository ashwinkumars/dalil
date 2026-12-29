import "server-only";
import { siteUrl } from "@/lib/site";

/** Emails say only that something changed; names, results and documents stay behind sign-in. Sent only when Resend is configured. */
async function send(to: string[], subject: string, text: string) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.LEAD_FROM_EMAIL;
  if (!key || !from || !to.length) return;
  await Promise.all(
    to.map((t) =>
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from, to: t, subject, text }),
      }).catch(() => {}),
    ),
  );
}

export const notifyStudent = (email: string | undefined, uni: string) =>
  send(email ? [email] : [], `Update from ${uni}`, `${uni} has updated your application.\n\nSee it here: ${siteUrl}/en/apply\n\nDalil`);
export const notifyMembers = (emails: string[], uni: string) =>
  send(emails, `Application update for ${uni}`, `There is a new application or reply for ${uni}.\n\nOpen the portal: ${siteUrl}/en/portal\n\nDalil`);
export const notifyApproved = (email: string, uni: string) =>
  send([email], `Your access to ${uni} is ready`, `You can now see and answer applications for ${uni}.\n\nOpen the portal: ${siteUrl}/en/portal\n\nDalil`);
export const notifyAdmins = (text: string) =>
  send((process.env.ADMIN_EMAILS || "").split(",").map((s) => s.trim()).filter(Boolean), "Something needs you on Dalil", `${text}\n\n${siteUrl}/en/portal/admin`);
