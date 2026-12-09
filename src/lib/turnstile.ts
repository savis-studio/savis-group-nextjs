/**
 * Cloudflare Turnstile on the public forms. Off unless both TURNSTILE_SITE_KEY and TURNSTILE_SECRET_KEY are set:
 * then the forms show the widget and the server actions refuse a submission without a valid token.
 */
const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

/** Name of the hidden field the widget adds to its form. */
const TOKEN_FIELD = "cf-turnstile-response";

const secretKey = () => process.env.TURNSTILE_SECRET_KEY?.trim() || undefined;

/** The public site key, for the widget. Undefined when Turnstile is off. Read it at request time, not at build. */
export const turnstileSiteKey = (): string | undefined => {
  const site = process.env.TURNSTILE_SITE_KEY?.trim();
  return site && secretKey() ? site : undefined;
};

/**
 * True when the submission may go on: Turnstile is off, or Cloudflare accepted the token for this widget action.
 * A token works once. Network errors count as a refusal (logged without the secret or the token).
 */
export async function turnstilePassed(form: FormData, action: string, ip: string): Promise<boolean> {
  const secret = secretKey();
  if (!secret || !turnstileSiteKey()) return true;
  const token = String(form.get(TOKEN_FIELD) ?? "");
  // Cloudflare tokens are at most 2048 characters.
  if (!token || token.length > 2048) return false;
  try {
    const body = new URLSearchParams({ secret, response: token });
    if (ip && ip !== "unknown") body.set("remoteip", ip);
    const res = await fetch(VERIFY_URL, { method: "POST", body, signal: AbortSignal.timeout(5000) });
    const out = (await res.json()) as { success?: boolean; action?: string };
    return out.success === true && (!out.action || out.action === action);
  } catch (err) {
    console.error("turnstile: could not verify the token", err instanceof Error ? err.message : "unknown error");
    return false;
  }
}
