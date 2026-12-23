import { body, guard } from "@/lib/apply/http";
import { studentAction, studentState } from "@/lib/apply/store";

export const GET = (req: Request) => guard(req, async (u) => ({ me: { name: u.name, email: u.email }, ...(await studentState(u)) }));
export const POST = (req: Request) => guard(req, async (u) => studentAction(u, await body(req)));
