import { guard } from "@/lib/apply/http";
import { addDoc, MAX_DOC, Oops } from "@/lib/apply/store";

export const POST = (req: Request) =>
  guard(req, async (u) => {
    if (Number(req.headers.get("content-length") ?? 0) > MAX_DOC + 100_000) throw new Oops("size", 413);
    const f = await req.formData();
    const file = f.get("file");
    if (!(file instanceof File)) throw new Oops("file");
    return { doc: await addDoc(u, f.get("profile"), f.get("kind"), file) };
  });
