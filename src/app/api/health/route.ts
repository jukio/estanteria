import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { checkDatabase } from "@/infrastructure/supabase/health";

const DEGRADED = { status: "degraded", db: "down" } as const;
const NO_STORE = { "Cache-Control": "no-store" };

/** Liveness plus a real database touch. Used by the keep-alive workflow. Never cached. */
export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();
    const { httpStatus, body } = await checkDatabase(supabase);
    return NextResponse.json(body, { status: httpStatus, headers: NO_STORE });
  } catch {
    // Missing configuration or any unexpected failure: no internal detail in the response (D-25).
    return NextResponse.json(DEGRADED, { status: 503, headers: NO_STORE });
  }
}
