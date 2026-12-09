import { mcpPlugin } from "@payloadcms/plugin-mcp";
import { APIError, type CollectionBeforeChangeHook, type CollectionBeforeOperationHook, type Field, type PayloadRequest } from "payload";
import { adminOnlyField, isAdmin } from "./access";
import { auditChange, auditDelete } from "./collections/audit";
import { z } from "zod";
import { INSIGHT_SECTIONS } from "./lib/insight-categories";
import { BODY_BLOCKS, checkBody } from "./lib/mcp-body";

/** True when the request comes from an AI assistant through /api/mcp. */
export const isMcpRequest = (req: PayloadRequest): boolean =>
  req.payloadAPI === "MCP" || (req.user as { _strategy?: string } | null)?._strategy === "mcp-api-key";

/**
 * An assistant saves drafts: publishing stays with a person in the admin panel. Forced before Payload reads the draft
 * flag, so a draft saved over a published article leaves the live page as it is. It also may not write over an article
 * that someone has open in the editor.
 *
 * The exception is a key an administrator marked "Publish directly" (see `publishDirectField`): what it saves goes live
 * at once, unless the call asks for `draft: true`. Every other limit below still applies to it, deleting included.
 */
export const draftOnlyForMcp: CollectionBeforeOperationHook = ({ args, operation, req }) => {
  if (!isMcpRequest(req)) return args;
  if (operation === "delete") throw new APIError("Assistants cannot delete articles.", 403);
  if (operation !== "create" && operation !== "update") return args;
  const incoming = args as { data?: Record<string, unknown>; draft?: boolean };
  const publish = req.context?.mcpPublishDirect === true && incoming.draft !== true;
  return {
    ...args,
    draft: !publish,
    overrideLock: false,
    publishAllLocales: false,
    unpublishAllLocales: false,
    data: { ...incoming.data, _status: publish ? "published" : "draft" },
  };
};

/** Blocks whose content is raw markup. Only people may write them. */
const RAW_HTML_BLOCKS = new Set(["htmlBlock", "diagramHtml"]);

/** Every raw-markup block anywhere in an editor body, as a comparable string. */
function rawHtmlBlocks(node: unknown, found: string[] = []): string[] {
  if (!node || typeof node !== "object") return found;
  const { blockType, html } = node as { blockType?: unknown; html?: unknown };
  if (typeof blockType === "string" && RAW_HTML_BLOCKS.has(blockType)) found.push(JSON.stringify([blockType, html]));
  for (const child of Object.values(node)) rawHtmlBlocks(child, found);
  return found;
}

/**
 * An assistant may keep, move or remove the HTML blocks an article already has, but not add one, copy one or change its
 * markup: text it read elsewhere must not be able to put markup on the site.
 */
export const keepHtmlBlocks: CollectionBeforeChangeHook = ({ data, originalDoc, req }) => {
  if (!isMcpRequest(req) || data.body === undefined || data.body === null) return data;
  if (typeof data.body !== "object") throw new APIError("body must be a Lexical JSON object.", 400, undefined, true);
  const left = rawHtmlBlocks(originalDoc?.body);
  for (const block of rawHtmlBlocks(data.body)) {
    const at = left.indexOf(block);
    if (at < 0) {
      throw new APIError("Assistants cannot add or change HTML blocks. Send the article's existing HTML blocks back exactly as they are, or leave them out.", 403, undefined, true);
    }
    left.splice(at, 1);
  }
  return data;
};

/** Ids that do not exist in a collection, among the ones the assistant sent. */
async function missingIds(req: PayloadRequest, collection: "media" | "insights", ids: Array<number | string>): Promise<Array<number | string>> {
  const unique = [...new Set(ids)];
  if (unique.length === 0) return [];
  const found = await req.payload.find({ collection, where: { id: { in: unique } }, limit: unique.length, depth: 0, pagination: false, select: {}, req });
  const have = new Set(found.docs.map((d) => String(d.id)));
  return unique.filter((id) => !have.has(String(id)));
}

/**
 * Checks what an assistant sends before it is saved as a draft: body nodes the article page cannot show, headings other
 * than h2 and h3, links that are not http, mailto or tel, tables without rows, and images or articles that do not exist.
 * People in the admin panel are not affected: the editor already limits them.
 */
export const checkBodyForMcp: CollectionBeforeChangeHook = async ({ data, req }) => {
  if (!isMcpRequest(req)) return data;
  const problems: string[] = [];
  const mediaIds: Array<number | string> = [];
  const articleIds: Array<number | string> = [];
  if (data.body !== undefined && data.body !== null && typeof data.body === "object") {
    const found = checkBody(data.body);
    problems.push(...found.problems);
    mediaIds.push(...found.mediaIds);
    articleIds.push(...found.articleIds);
  }
  const cover = data.cover;
  if (cover !== undefined && cover !== null && cover !== "") mediaIds.push(typeof cover === "object" ? (cover as { id: number | string }).id : (cover as number | string));
  for (const id of await missingIds(req, "media", mediaIds)) problems.push(`Media ${id} does not exist (use findMedia to get a valid id)`);
  for (const id of await missingIds(req, "insights", articleIds)) problems.push(`Article ${id} does not exist (internal links need an article id)`);
  if (problems.length) throw new APIError(`The article was not saved. Fix and send it again: ${problems.join("; ")}`, 400, undefined, true);
  return data;
};

/** The key's switch for publishing straight to the website. Off unless an administrator turns it on, key by key. */
const publishDirectField: Field = {
  name: "publishDirect",
  type: "checkbox",
  label: "Publish directly",
  defaultValue: false,
  access: { create: adminOnlyField, update: adminOnlyField },
  admin: {
    position: "sidebar",
    description: "Off: everything this key saves is a draft that a person publishes. On: articles it creates or updates go live on the website at once, without review (it still cannot delete). Turn on only for a key you trust.",
  },
};

/** Lists images in the Media library, so an assistant can use an existing one instead of guessing an id. */
const findMediaTool = {
  name: "findMedia",
  description: "Search the website's Media library (images and PDFs) by file name or alt text, newest first. Returns id, alt, file name, public url and size. Use the id for an article's cover or for an image or gallery photo in the body. Only images that are already in the library can be used.",
  parameters: {
    search: z.string().max(100).optional().describe("Part of the file name or alt text. Leave empty to list the newest files."),
    limit: z.number().int().min(1).max(20).optional().describe("How many files to return (default 10, at most 20)."),
  },
  handler: async (args: Record<string, unknown>, req: PayloadRequest) => {
    const search = typeof args.search === "string" ? args.search.trim() : "";
    const limit = typeof args.limit === "number" ? Math.min(20, Math.max(1, Math.floor(args.limit))) : 10;
    const found = await req.payload.find({
      collection: "media",
      where: search ? { or: [{ filename: { contains: search } }, { alt: { contains: search } }] } : {},
      sort: "-createdAt",
      limit,
      depth: 0,
      req,
    });
    const files = found.docs.map((d) => ({ id: d.id, alt: d.alt, filename: d.filename, url: d.url, mimeType: d.mimeType, width: d.width ?? null, height: d.height ?? null }));
    return { content: [{ type: "text" as const, text: JSON.stringify({ total: found.totalDocs, files }) }] };
  },
};

const ARTICLES = [
  "SAVIS website articles (research, regulatory news, press), written in English and shown at /insights/<slug>.",
  "Unless your key is allowed to publish directly, everything saved here is a draft: a person reviews and publishes it in the admin panel; with that permission an article you save goes live on the website at once, so check it before sending, or pass draft: true to keep it as a draft. Deleting is not possible.",
  "Required: title; type (the article's Category on the website); summary (about 150 characters). cat is its Topic: required for news and press, left empty for the other categories.",
  `Allowed values: ${INSIGHT_SECTIONS.map((s) => `type ${s.value} (${s.label}) ${s.topics.length ? `with cat ${s.topics.join(" | ")}` : "with no cat"}`).join("; ")}.`,
  "slug (lowercase letters, digits and single hyphens, unique): send an empty string to have it made from the title.",
  'body is Lexical JSON: { "root": { "type": "root", "children": [...] } }. Allowed nodes: paragraph, heading (tag h2 or h3 only: never h1), list (listType bullet or number) with listitem, quote, text, linebreak, horizontalrule, link, upload and block. Nothing else is accepted.',
  'link: { "type": "link", "fields": { "linkType": "custom", "url": "https://...", "newTab": true }, "children": [text nodes] }; url must start with https://, http://, mailto:, tel:, / or #. To link another article use { "linkType": "internal", "doc": { "relationTo": "insights", "value": <article id> } }.',
  'image in the body: { "type": "upload", "relationTo": "media", "value": <Media id> }. cover is a Media id. Only images already in the library can be used: call findMedia to get an id; never invent one.',
  `block: { "type": "block", "version": 2, "fields": { "id": "<any unique string>", "blockType": "<name>", ... } }. blockType is one of ${BODY_BLOCKS.filter((b) => b !== "htmlBlock" && b !== "diagramHtml").join(", ")}. Fields: keyPoint and note: text. steps: items [{ title, text, tag }]. chips: items [{ text }]. stats: items [{ value, label }]. table: label, head [{ text }], rows [{ cells: [{ text }] }] (every row needs cells). gallery: photos [{ image: <Media id>, caption }]. Use few blocks; plain paragraphs, headings and lists are usually enough.`,
  "htmlBlock and diagramHtml blocks are for people only: never add or edit one; when updating, send existing ones back unchanged.",
  "Never invent facts, figures, quotes or sources. Pass draft: true when finding, to see unpublished changes.",
].join(" ");

/**
 * MCP server at /api/mcp. Nothing can be reached until an administrator creates an API key.
 *
 * The plugin builds each tool's input schema with TypeScript's JavaScript API (`transpileModule`). Keep `typescript` below
 * version 7, which has no such API: otherwise create and update silently accept no article fields at all.
 * `npm run check` fails when that API is missing.
 */
export const savisMcp = mcpPlugin({
  collections: { insights: { description: ARTICLES, enabled: { find: true, create: true, update: true } } },
  mcp: { tools: [findMediaTool] },
  // Remember on the request whether this key may publish; the article hook reads it.
  overrideAuth: async (req, getDefaultMcpAccessSettings) => {
    const settings = await getDefaultMcpAccessSettings();
    req.context = { ...req.context, mcpPublishDirect: (settings as { publishDirect?: boolean }).publishDirect === true };
    return settings;
  },
  // Only administrators issue keys, and they choose which account a key acts as.
  overrideApiKeyCollection: (collection) => ({
    ...collection,
    access: { create: isAdmin, read: isAdmin, update: isAdmin, delete: isAdmin, unlock: isAdmin },
    hooks: { ...collection.hooks, afterChange: [auditChange], afterDelete: [auditDelete] },
    fields: [...collection.fields, publishDirectField].map((field): Field =>
      field.type === "relationship" && field.name === "user"
        ? ({
            ...field,
            access: { create: adminOnlyField, update: adminOnlyField },
            admin: { ...field.admin, description: "The account the assistant acts as. Use an Editor account made for it." },
          } as Field)
        : field,
    ),
  }),
});
