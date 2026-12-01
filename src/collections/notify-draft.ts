import type { CollectionAfterChangeHook } from "payload";
import { draftCard, draftEvent, postToTeams, teamsWebhook } from "../lib/teams";
import { isMcpRequest } from "../mcp";

/** Posts a notice to Teams when an article draft starts to wait for review. The save does not wait for Teams. */
export const notifyDraft: CollectionAfterChangeHook = ({ doc, previousDoc, operation, req }) => {
  const byAssistant = isMcpRequest(req);
  const event = draftEvent(operation, doc._status, previousDoc?._status, byAssistant);
  const webhook = event && teamsWebhook();
  if (!event || !webhook) return doc;
  const email = (req.user as { email?: string | null } | null)?.email ?? "system";
  const base = (process.env.SERVER_URL ?? "http://localhost:3000").replace(/\/+$/, "");
  void postToTeams(webhook, draftCard({
    event,
    title: String(doc.title ?? ""),
    summary: String(doc.summary ?? ""),
    type: String(doc.type ?? ""),
    category: String(doc.cat ?? ""),
    author: byAssistant ? `AI (${email})` : email,
    url: `${base}/admin/collections/insights/${doc.id}`,
  }));
  return doc;
};
