import { body, guard } from "@/lib/apply/http";
import { portalAction, portalState } from "@/lib/apply/store";

export const GET = (req: Request) => guard(req, async (u) => ({ me: { name: u.name, email: u.email }, ...(await portalState(u)) }));
export const POST = (req: Request) => guard(req, async (u) => portalAction(u, await body(req)));
