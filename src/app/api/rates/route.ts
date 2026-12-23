import { NextResponse } from "next/server";
import { fallbackRates, ratesAsOf } from "@/data/countries";

export const revalidate = 43200; // 12h

export async function GET() {
  try {
    const r = await fetch("https://open.er-api.com/v6/latest/AED", { next: { revalidate: 43200 } });
    const j = (await r.json()) as { result: string; rates: Record<string, number>; time_last_update_utc: string };
    if (j.result !== "success") throw new Error("rates");
    const rates: Record<string, number> = {};
    for (const k of Object.keys(fallbackRates)) rates[k] = j.rates[k] ?? fallbackRates[k];
    for (const k of ["CAD", "AUD", "SAR", "QAR", "OMR", "BHD", "KWD"]) if (j.rates[k]) rates[k] = j.rates[k];
    return NextResponse.json({ rates, asOf: j.time_last_update_utc, live: true });
  } catch {
    return NextResponse.json({ rates: fallbackRates, asOf: ratesAsOf, live: false });
  }
}
