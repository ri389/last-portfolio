import { connection } from "next/server";
import { isMailConfigured } from "@/lib/env";

const startedAt = Date.now();

/** Health endpoint for Vigie. 200 = serving; `checks` details optional dependencies. */
export async function GET() {
  await connection(); // always evaluated at request time, never prerendered
  return Response.json(
    {
      status: "ok",
      time: new Date().toISOString(),
      uptimeSeconds: Math.round((Date.now() - startedAt) / 1000),
      version: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? process.env.npm_package_version ?? "dev",
      checks: { mail: isMailConfigured() ? "configured" : "not_configured" },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
