import type { Metadata } from "next";
import { AdminApp } from "@/components/apply/AdminApp";
import { Container } from "@/components/ui";
import { ctx } from "@/lib/page";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminPage({ params }: PageProps<"/[lang]/portal/admin">) {
  const { lang, d } = await ctx(params);
  const ready = !!(process.env.NEON_AUTH_BASE_URL && process.env.NEON_AUTH_COOKIE_SECRET && process.env.APP_DATA_KEY && process.env.DATABASE_URL);
  return (
    <Container className="py-8">
      <h1 className="mb-5 font-display text-4xl font-extrabold">Admin</h1>
      <AdminApp t={d.ap} levels={d.levels} lang={lang} ready={ready} />
    </Container>
  );
}
