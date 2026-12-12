import { handleContact } from "@/lib/contact-handler";
import { env } from "@/lib/env";
import { createResendMailer } from "@/lib/mailer";
import { createMemoryRateLimiter } from "@/lib/rate-limit";

const limiter = createMemoryRateLimiter(env.RATE_LIMIT_MAX, env.RATE_LIMIT_WINDOW_MS);
const mailer = createResendMailer();

export async function POST(request: Request) {
  return handleContact(request, { mailer, limiter });
}
