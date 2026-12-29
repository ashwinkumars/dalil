import { body, guard } from "@/lib/apply/http";
import { adminApp, adminDo, adminTab } from "@/lib/apply/admin";

export const GET = (req: Request) =>
  guard(req, async (u) => {
    const q = new URL(req.url).searchParams;
    return q.get("app") ? { app: await adminApp(u, q.get("app")) } : adminTab(u, q.get("tab") ?? "home");
  });
export const POST = (req: Request) => guard(req, async (u) => adminDo(u, await body(req)));
