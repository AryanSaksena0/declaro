import { json } from "@/app/lib/server/guard";
import { STATE_BY_CODE } from "@/app/lib/usStates";

export const runtime = "nodejs";

/**
 * Suggests the person's US state from the approximate region Vercel attaches to
 * every request (from the connection's IP). Nothing is logged or stored; the
 * browser only uses it to pre-select a state the person can change.
 */
export function GET(req: Request) {
  const country = req.headers.get("x-vercel-ip-country");
  const region = (req.headers.get("x-vercel-ip-country-region") ?? "").toUpperCase();
  const state = country === "US" && STATE_BY_CODE[region] ? region : null;
  return json({ state });
}
