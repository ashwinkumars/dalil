import { guard } from "@/lib/apply/http";
import { readDoc } from "@/lib/apply/store";

export const GET = (req: Request, { params }: { params: Promise<{ id: string }> }) =>
  guard(req, async (u) => {
    const d = await readDoc(u, (await params).id);
    return new Response(new Uint8Array(d.body), {
      headers: {
        "Content-Type": d.mime,
        "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(d.name)}`,
        "Cache-Control": "private, no-store",
        "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",
        "X-Content-Type-Options": "nosniff",
      },
    });
  });
