import { z } from "zod";

/**
 * Server environment, validated once. Import `env` instead of reading process.env.
 * `instrumentation.ts` imports this module at boot so a bad configuration fails fast.
 */
const serverSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  NEXT_PUBLIC_SITE_URL: z.url().default("http://localhost:3000"),
  RESEND_API_KEY: z.string().min(1).optional(),
  CONTACT_TO_EMAIL: z.email().optional(),
  CONTACT_FROM_EMAIL: z.string().min(3).default("Portfolio <onboarding@resend.dev>"),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(5),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(10 * 60 * 1000),
});

export type ServerEnv = z.infer<typeof serverSchema>;

export function parseEnv(source: Record<string, string | undefined>): ServerEnv {
  // Empty strings in .env files mean "not set".
  const cleaned = Object.fromEntries(
    Object.entries(source).filter(([, v]) => v !== undefined && v !== ""),
  );
  const result = serverSchema.safeParse(cleaned);
  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `  - ${i.path.join(".")}: ${i.message}`)
      .join("\n");
    throw new Error(`Invalid environment variables:\n${issues}\nSee .env.example.`);
  }
  const env = result.data;
  const building = source.NEXT_PHASE === "phase-production-build";
  if (!building && env.NODE_ENV === "production" && !isMailConfigured(env)) {
    console.warn(
      "[env] RESEND_API_KEY or CONTACT_TO_EMAIL is missing: the contact form will answer 503.",
    );
  }
  return env;
}

export const env = parseEnv(process.env);

/** True when the contact form can actually send email. */
export function isMailConfigured(e: ServerEnv = env): boolean {
  return Boolean(e.RESEND_API_KEY && e.CONTACT_TO_EMAIL);
}
