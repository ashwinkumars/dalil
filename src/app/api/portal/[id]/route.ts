import { guard } from "@/lib/apply/http";
import { portalApp } from "@/lib/apply/store";

export const GET = (req: Request, { params }: { params: Promise<{ id: string }> }) => guard(req, async (u) => ({ app: await portalApp(u, (await params).id) }));
