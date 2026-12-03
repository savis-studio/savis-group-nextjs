/** Checks of an article body sent by an AI assistant. Pure functions: the database lookups live in src/mcp.ts. */

/** Editor blocks an article body may contain (see src/blocks/insights.ts). */
export const BODY_BLOCKS = [
  "gallery", "keyPoint", "note", "cardGrid", "steps", "chips", "stats", "table", "timeline", "arch", "layers", "landscape", "diagramHtml", "htmlBlock",
] as const;

const LINK_URL = /^(https?:\/\/|mailto:|tel:|\/|#)/i;
const TEXT_NODES = new Set(["text", "linebreak", "tab", "horizontalrule"]);
const CONTAINER_NODES = new Set(["paragraph", "quote", "listitem"]);

export interface BodyCheck {
  problems: string[];
  /** Media ids the body points at (images and gallery photos). */
  mediaIds: Array<number | string>;
  /** Article ids behind internal links. */
  articleIds: Array<number | string>;
}

type Node = Record<string, unknown>;
const isObject = (v: unknown): v is Node => !!v && typeof v === "object" && !Array.isArray(v);
const idOf = (v: unknown): number | string | undefined => {
  const raw = isObject(v) ? v.id : v;
  return typeof raw === "number" || (typeof raw === "string" && raw !== "") ? raw : undefined;
};

/** Walks a Lexical body and lists what is wrong with it. */
export function checkBody(body: unknown): BodyCheck {
  const out: BodyCheck = { problems: [], mediaIds: [], articleIds: [] };
  const bad = (path: string, msg: string) => { if (out.problems.length < 12) out.problems.push(`${path}: ${msg}`); };

  const children = (node: Node, path: string) => {
    if (node.children === undefined) return;
    if (!Array.isArray(node.children)) return bad(path, "children must be an array");
    node.children.forEach((c, i) => visit(c, `${path}.children[${i}]`));
  };

  const needItems = (fields: Node, key: string, path: string): Node[] => {
    const v = fields[key];
    if (!Array.isArray(v) || v.length === 0) { bad(path, `${key} needs at least one item`); return []; }
    return v.filter(isObject);
  };

  const block = (node: Node, path: string) => {
    const fields = node.fields;
    if (!isObject(fields)) return bad(path, "a block needs fields");
    const type = fields.blockType;
    if (typeof type !== "string" || !(BODY_BLOCKS as readonly string[]).includes(type)) return bad(path, `unknown blockType "${String(type)}" (allowed: ${BODY_BLOCKS.join(", ")})`);
    if (type === "gallery") {
      needItems(fields, "photos", path).forEach((p, i) => {
        const id = idOf(p.image);
        if (id === undefined) bad(`${path}.photos[${i}]`, "image must be a Media id (find one with findMedia)");
        else out.mediaIds.push(id);
      });
    } else if (type === "table") {
      needItems(fields, "rows", path).forEach((r, i) => {
        if (!Array.isArray(r.cells) || r.cells.length === 0) bad(`${path}.rows[${i}]`, "a row needs cells");
      });
    } else if (["steps", "chips", "stats", "layers"].includes(type)) {
      needItems(fields, "items", path);
    }
  };

  const visit = (raw: unknown, path: string) => {
    if (!isObject(raw)) return bad(path, "a node must be an object");
    const type = raw.type;
    if (typeof type !== "string") return bad(path, "a node needs a type");
    if (TEXT_NODES.has(type)) return;
    if (CONTAINER_NODES.has(type)) return children(raw, path);
    switch (type) {
      case "heading":
        if (raw.tag !== "h2" && raw.tag !== "h3") bad(path, `heading tag must be "h2" or "h3" (the page title is the only h1), not "${String(raw.tag)}"`);
        return children(raw, path);
      case "list":
        if (!["bullet", "number", "check"].includes(String(raw.listType))) bad(path, 'list listType must be "bullet", "number" or "check"');
        return children(raw, path);
      case "link":
      case "autolink": {
        const f = isObject(raw.fields) ? raw.fields : {};
        if (f.linkType === "internal") {
          const doc = isObject(f.doc) ? f.doc : {};
          const id = idOf(doc.value);
          if (doc.relationTo !== "insights" || id === undefined) bad(path, 'an internal link needs doc { relationTo: "insights", value: <article id> }');
          else out.articleIds.push(id);
        } else if (typeof f.url !== "string" || !LINK_URL.test(f.url.trim())) {
          bad(path, "a link url must start with https://, http://, mailto:, tel:, / or #");
        }
        return children(raw, path);
      }
      case "upload": {
        const id = idOf(raw.value);
        if (raw.relationTo !== "media" || id === undefined) bad(path, 'an image needs relationTo "media" and value <Media id> (find one with findMedia)');
        else out.mediaIds.push(id);
        return;
      }
      case "block":
        return block(raw, path);
      default:
        return bad(path, `node type "${type}" is not allowed in an article body`);
    }
  };

  const root = isObject(body) && isObject(body.root) ? body.root : undefined;
  if (!root || root.type !== "root") bad("body", 'must be { "root": { "type": "root", "children": [...] } }');
  else children(root, "body.root");
  return out;
}
