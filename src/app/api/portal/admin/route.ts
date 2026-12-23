import { body, guard } from "@/lib/apply/http";
import { adminAction, adminState } from "@/lib/apply/store";

export const GET = (req: Request) => guard(req, async (u) => adminState(u));
export const POST = (req: Request) => guard(req, async (u) => adminAction(u, await body(req)));
