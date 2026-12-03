import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

/**
 * Product films: /film/<slug>.mp4, read from the films/ folder next to the app (a bind mount on the VPS, see DEPLOY.md).
 * They are too big for git and the image, so they are not in public/. Answers range requests, which browsers need to seek.
 * Local development only: on the VPS the same folder is also mounted at public/film, so Next serves the files itself and
 * Cloudflare handles range requests. (From this route, which streams without a Content-Length, Cloudflare returned the whole file.)
 */
const DIR = path.join(process.cwd(), "films");
const NAME = /^[a-z0-9][a-z0-9-]*\.mp4$/;
const HEADERS = {
  "Content-Type": "video/mp4",
  "Accept-Ranges": "bytes",
  "Cache-Control": "public, max-age=86400",
  "X-Content-Type-Options": "nosniff",
};

export async function GET(request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (!NAME.test(file)) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  const full = path.join(DIR, file);
  const info = await stat(full).catch(() => null);
  if (!info?.isFile()) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });

  const size = info.size;
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") ?? "");
  let start = 0;
  let end = size - 1;
  if (range && (range[1] || range[2])) {
    if (range[1]) {
      start = Number(range[1]);
      if (range[2]) end = Math.min(Number(range[2]), size - 1);
    } else {
      start = Math.max(size - Number(range[2]), 0); // "bytes=-N": the last N bytes
    }
    if (start > end || start >= size) {
      return new Response(null, { status: 416, headers: { ...HEADERS, "Content-Range": `bytes */${size}` } });
    }
    const body = Readable.toWeb(createReadStream(full, { start, end })) as ReadableStream;
    return new Response(body, { status: 206, headers: { ...HEADERS, "Content-Length": String(end - start + 1), "Content-Range": `bytes ${start}-${end}/${size}` } });
  }
  const body = Readable.toWeb(createReadStream(full)) as ReadableStream;
  return new Response(body, { headers: { ...HEADERS, "Content-Length": String(size) } });
}
