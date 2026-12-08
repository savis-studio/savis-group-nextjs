"use server";

import config from "@payload-config";
import { cookies, headers } from "next/headers";
import { after } from "next/server";
import { getPayload } from "payload";
import { INQUIRY_SERVICES, INQUIRY_TIMELINES, INQUIRY_TOPICS } from "@/lib/contact-options";
import { hubspotEnabled, sendToHubSpot, type HubSpotLead } from "@/lib/hubspot";
import { clientIp, rateLimiter } from "@/lib/rate-limit";
import { absoluteUrl } from "@/lib/site";
import { turnstilePassed } from "@/lib/turnstile";

export interface ContactState {
  status: "idle" | "ok" | "error";
  message?: string;
  /** Field-level errors keyed by field name. */
  errors?: Partial<Record<"name" | "email" | "topic" | "message", string>>;
  /** What the visitor sent, so that the form keeps it after an error. */
  values?: ContactValues;
}

export interface ContactValues {
  name: string;
  organization: string;
  email: string;
  country: string;
  phone: string;
  topic: string;
  pillar: string;
  services: string[];
  timeline: string;
  message: string;
}

const limited = rateLimiter();

const text = (f: FormData, k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** A path on this site: a single leading slash ("//host" is another site), no scheme, backslash or query. */
const SITE_PATH = /^\/(?!\/)[\w\-./]*$/;
/** Where the form was sent from. Anything but a same-site path is dropped, so HubSpot never gets another site as the page. */
const sourcePathOf = (f: FormData) => {
  const p = text(f, "sourcePath", 200);
  return SITE_PATH.test(p) ? p : "";
};

export async function submitInquiry(_prev: ContactState, form: FormData): Promise<ContactState> {
  // Honeypot: real visitors never fill this hidden field. Pretend success so bots learn nothing.
  if (text(form, "website", 200)) return { status: "ok" };

  const values: ContactValues = {
    name: text(form, "name", 120),
    organization: text(form, "organization", 160),
    email: text(form, "email", 200).toLowerCase(),
    country: text(form, "country", 80),
    phone: text(form, "phone", 40),
    topic: text(form, "topic", 60),
    pillar: text(form, "pillar", 120),
    services: form.getAll("services").map(String).filter((x) => (INQUIRY_SERVICES as readonly string[]).includes(x)),
    // HubSpot rejects a whole submission over one unknown option, so only listed values go through.
    timeline: INQUIRY_TIMELINES.find((x) => x === text(form, "timeline", 60)) ?? "",
    message: text(form, "message", 4000),
  };
  const { name, email, topic, message } = values;

  const errors: NonNullable<ContactState["errors"]> = {};
  if (!name) errors.name = "Enter your name.";
  if (!EMAIL.test(email)) errors.email = "Enter a valid work email.";
  if (!(INQUIRY_TOPICS as readonly string[]).includes(topic)) errors.topic = "Choose what you need.";
  if (message.length < 10) errors.message = "Tell us a little more (at least 10 characters).";
  if (Object.keys(errors).length) return { status: "error", errors, values };

  const h = await headers();
  const ip = clientIp(h);
  if (limited(ip)) return { status: "error", values, message: "Too many messages from your network. Please try again in a few minutes." };
  if (!(await turnstilePassed(form, "contact", ip))) return { status: "error", values, message: "Please complete the security check and send again." };

  try {
    const payload = await getPayload({ config });
    const lead: HubSpotLead = {
      name,
      email,
      topic,
      message,
      organization: values.organization,
      country: values.country,
      phone: values.phone,
      pillar: values.pillar,
      services: values.services.join(", "),
      timeline: values.timeline,
      sourcePath: sourcePathOf(form),
    };
    const saved = await payload.create({
      collection: "inquiries",
      data: { ...lead, topic: topic as (typeof INQUIRY_TOPICS)[number] },
      // The form's own write is not a staff action; the inquiry itself is the record.
      context: { skipAudit: true },
    });
    // Copy to HubSpot after the visitor already has their answer. The saved inquiry is the record; a failure here is logged and flagged.
    if (hubspotEnabled()) {
      const hutk = (await cookies()).get("hubspotutk")?.value;
      after(async () => {
        let hubspot: "sent" | "failed" = "sent";
        try {
          await sendToHubSpot(lead, { pageUri: absoluteUrl(lead.sourcePath || "/contact"), hutk, ip: ip === "unknown" ? undefined : ip });
        } catch (err) {
          hubspot = "failed";
          console.error("contact form: HubSpot rejected the lead", err instanceof Error ? err.message : err);
        }
        await payload.update({ collection: "inquiries", id: saved.id, data: { hubspot }, overrideAccess: true, context: { skipAudit: true } }).catch(() => undefined);
      });
    }
    return { status: "ok" };
  } catch (err) {
    console.error("contact form: could not save inquiry", err);
    return { status: "error", values, message: "We could not send your message. Please email sales@savis-group.com instead." };
  }
}
