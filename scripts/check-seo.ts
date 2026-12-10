import { buildMetadata, clip, breadcrumbLd, articleLd } from "../src/lib/seo";
import { hashToPath } from "../src/lib/routes";
const eq = (n: string, a: unknown, b: unknown) => { const ok = JSON.stringify(a) === JSON.stringify(b); console.log(ok ? "ok  " : "FAIL", n, ok ? "" : `\n   got ${JSON.stringify(a)}\n   exp ${JSON.stringify(b)}`); if (!ok) process.exitCode = 1; };

const long = "National Root CA for Vietnam’s digital signature ecosystem, for NEAC and the wider trust community";
const m = buildMetadata({ title: long, description: "x ".repeat(200), path: "/customers/neac-national-pki" });
console.log("title:", m.title, `(${String(m.title).length}+12 suffix)`);
eq("title fits 60 with suffix", String(m.title).length + " | SAVIS Group".length <= 60, true);
eq("description <= 160", String(m.description).length <= 160, true);
eq("canonical", (m.alternates as any).canonical, "https://savis-group.com/customers/neac-national-pki");
eq("short title untouched", clip("Hello world", 40), "Hello world");
eq("noindex", (buildMetadata({ title: "a", description: "b", path: "/x", noindex: true }).robots as any).index, false);
// article slugs and categories
import { slugFromTitle, validateSlug } from "../src/lib/slug";
import { buildRss } from "../src/lib/rss";
import { fileArticle, validateTopic } from "../src/lib/insight-categories";
import bundledNews from "../src/data/mockup/news.json";
eq("slug from a Vietnamese title", slugFromTitle("Định danh số: 11 ngành phải liên kết VNeID!"), "dinh-danh-so-11-nganh-phai-lien-ket-vneid");
eq("long slug cut between words", slugFromTitle("alpha beta gamma delta", 12), "alpha-beta");
eq("long slug ending on a word", slugFromTitle("alpha beta gamma", 10), "alpha-beta");
eq("long single word", slugFromTitle("abcdefghij", 4), "abcd");
eq("generated slug is valid", validateSlug(slugFromTitle(long)), true);
eq("topic of its category", validateTopic("Award", "press"), true);
eq("topic of another category", validateTopic("Award", "news") === true, false);
eq("topic without a category", validateTopic("Award", undefined), "Choose a category first.");
eq("a category without topics takes none", validateTopic("Event", "insight") === true, false);
eq("a category without topics may be empty", [validateTopic("", "regulation"), validateTopic(null, "bulletin")], [true, true]);
eq("bundled articles file under listed topics", bundledNews.filter((n) => { const f = fileArticle({ ...n, sources: (n as { sources?: unknown[] }).sources, text: n.title + " " + n.sum }); return validateTopic(f.cat, f.type) !== true; }).map((n) => n.id), []);
eq("old regulation news moves to Regulation & Policy", fileArticle({ type: "news", cat: "Regulation", iso: "2026-11-01" }), { type: "regulation", cat: "" });
eq("sourced news from the first bulletin day is a bulletin", fileArticle({ type: "news", cat: "Industry news", iso: "2026-11-03", sources: [{}] }), { type: "bulletin", cat: "" });
eq("sourced regulation news in the bulletin period is a bulletin", fileArticle({ type: "news", cat: "Regulation", iso: "2026-11-17", sources: [{}] }), { type: "bulletin", cat: "" });
eq("unsourced news in the bulletin period stays news", fileArticle({ type: "news", cat: "Industry news", iso: "2026-11-10", sources: [], topic: "Digital government" }), { type: "news", cat: "Digital government" });
eq("sourced news before 3 Nov stays news", fileArticle({ type: "news", cat: "Industry news", iso: "2026-11-02", sources: [{}], topic: "Digital government" }), { type: "news", cat: "Digital government" });
eq("old press categories", ["Company", "Press release", "Event", "Case study"].map((cat) => fileArticle({ type: "press", cat })), [{ type: "press", cat: "Corporate" }, { type: "press", cat: "Corporate" }, { type: "press", cat: "Event" }, { type: "case-study", cat: "" }]);

eq("breadcrumb positions",(breadcrumbLd([{ name: "Solutions", path: "/solutions" }, { name: "Identity", path: "/solutions/identity" }]) as any).itemListElement.map((i: any) => i.position + ":" + i.item), ["1:https://savis-group.com/","2:https://savis-group.com/solutions","3:https://savis-group.com/solutions/identity"]);
eq("article date", (articleLd({ title: "t", description: "d", path: "/insights/a", published: "2026-11-22" }) as any).datePublished, "2026-11-22");
eq("news kinds are NewsArticle", ["news", "regulation", "bulletin"].map((type) => (articleLd({ title: "t", description: "d", path: "/insights/a", type }) as any)["@type"]), ["NewsArticle", "NewsArticle", "NewsArticle"]);
eq("other kinds stay Article", ["insight", "press", "case-study", undefined].map((type) => (articleLd({ title: "t", description: "d", path: "/insights/a", type }) as any)["@type"]), ["Article", "Article", "Article", "Article"]);
eq("modified date, image, keywords", (({ dateModified, image, keywords }: any) => ({ dateModified, image, keywords }))(articleLd({ title: "t", description: "d", path: "/insights/a", published: "2026-11-22", modified: "2026-12-01", image: "/x.jpg", keywords: ["a", "b"] })), { dateModified: "2026-12-01", image: ["https://savis-group.com/x.jpg"], keywords: "a, b" });
eq("modified defaults to published", (articleLd({ title: "t", description: "d", path: "/insights/a", published: "2026-11-22" }) as any).dateModified, "2026-11-22");
{
  const feed = buildRss([{ id: "a&b", cat: "News", type: "news", date: "", iso: "2026-12-01", title: "Tom & <Jerry>", sum: "x", tags: [], sources: [], body: null, html: "" }, { id: "undated", cat: "", type: "news", date: "", title: "u", sum: "s", tags: [], sources: [], body: null, html: "" }]);
  eq("rss escapes and skips undated", [feed.includes("Tom &amp; &lt;Jerry&gt;"), feed.includes("undated"), feed.includes("<pubDate>Tue, 01 Dec 2026 00:00:00 GMT</pubDate>"), feed.includes("<category>News</category>")], [true, false, true, true]);
}

// route mapper
const cases: Array<[string, string]> = [
  ["#home", "/"], ["#solutions", "/solutions"], ["#p-trustpass", "/products/trustpass"], ["#ds-econtract", "/products/econtract/datasheet"],
  ["#case-neac-national-pki", "/customers/neac-national-pki"], ["#uc-zero-trust", "/use-cases/zero-trust"], ["#ind-bfsi", "/industries/bfsi"],
  ["#news-asocio-smart-city-2026", "/insights/asocio-smart-city-2026"], ["#pillar-gov", "/solutions/gov"], ["#grp-zero-trust", "/solutions/cyber/zero-trust"],
  ["#pqc-lab", "/innovation/pqc-lab"], ["#culture", "/about/culture"], ["#partners", "/partners"], ["#partner-portal", "/partners"],
  ["#p-smart-ekyc", "/products/trustonboard"], ["#ds-digital-id-mobile", "/products/national-eid-trust"],
  ["#services-advise", "/services#professional"], ["#developers", "/services/developers"], ["#resources-blog", "/insights#insights"], ["#resources", "/resources"], ["#resources-datasheets", "/resources/datasheets"], ["#resources-reports", "/resources/reports"], ["#resources-unknown", "/resources"], ["#tech-bulletins", "/insights#bulletins"], ["#services-pro", "/services#professional"], ["#report-nd-case-2026", "/insights"], ["#use-cases-matrix", "/use-cases#matrix"], ["/already/a/path", "/already/a/path"], ["mailto:a@b.c", "mailto:a@b.c"],
];
for (const [h, p] of cases) eq(`route ${h}`, hashToPath(h), p);

// site search
import { fold, search as siteSearch, type SearchEntry } from "../src/lib/search";
const idx: SearchEntry[] = [
  { t: "Digital Identity & Trust", u: "/solutions/identity", k: "Solution", s: "Verify people and sign.", x: "Định danh số eKYC" },
  { t: "TrustOnboard", u: "/products/trustonboard", k: "Product", s: "Remote onboarding with liveness." },
  { t: "National Root CA for NEAC", u: "/customers/neac", k: "Customer story", s: "Root CA and PKI.", x: "NEAC VietNam" },
  { t: "Passkey payments", u: "/use-cases/passkey-payments", k: "Use case", s: "Strong customer authentication." },
];
eq("fold accents", fold("Định danh số"), "dinh danh so");
eq("search by title", siteSearch(idx, "trustonboard").map((e) => e.u), ["/products/trustonboard"]);
eq("search by accented keyword", siteSearch(idx, "dinh danh").map((e) => e.u), ["/solutions/identity"]);
eq("search needs every word", siteSearch(idx, "root pki neac").map((e) => e.u), ["/customers/neac"]);
eq("search no match", siteSearch(idx, "zzz"), []);
eq("search empty query", siteSearch(idx, "  "), []);
eq("title word beats summary", siteSearch(idx, "identity")[0]?.u, "/solutions/identity");

// HubSpot payload
import { buildPayload, splitName } from "../src/lib/hubspot";
eq("split name", splitName("Nguyen Van An"), { firstname: "Nguyen Van", lastname: "An" });
eq("split single name", splitName("Madonna"), { firstname: "Madonna", lastname: "" });
const hs = buildPayload({ name: "Le Minh", email: "a@b.co", organization: "ACME", topic: "Get a quote", message: "Need PKI for 5 banks", sourcePath: "/contact" }, { pageUri: "https://savis-group.com/contact", hutk: "abc" });
eq("hubspot fields", hs.fields.map((f) => f.name), ["email", "firstname", "lastname", "company", "inquiry_topic", "message"]);
eq("hubspot message is the visitor's text", hs.fields.at(-1)?.value, "Need PKI for 5 banks");
const full = buildPayload({ name: "Le Minh", email: "a@b.co", topic: "Get a quote", pillar: "Services", services: "Trust Services, Managed Services", timeline: "6–12 months", message: "Need PKI for 5 banks" }, { pageUri: "https://savis-group.com/contact" });
eq("hubspot properties", Object.fromEntries(full.fields.filter((f) => /^(inquiry_|chu_)/.test(f.name)).map((f) => [f.name, f.value])), { chu_e_quan_tam: "Services", inquiry_topic: "Get a quote", inquiry_services: "Trust Services;Managed Services", inquiry_timeline: "6–12 months" });
eq("hubspot context", hs.context, { pageUri: "https://savis-group.com/contact", pageName: "Contact | SAVIS Group", hutk: "abc" });

// request for a report or whitepaper
import { buildRequestPayload } from "../src/lib/hubspot";
import { REQUEST_COUNTRIES, readRequest } from "../src/lib/request-options";
const form = (o: Record<string, string>) => { const f = new FormData(); for (const [k, v] of Object.entries(o)) f.set(k, v); return f; };
const visitor = { firstName: " An ", lastName: "Le", email: "AN@Gmail.com", company: "ACME", country: "Vietnam", consent: "yes" };
const read = readRequest(form(visitor));
eq("request accepted, free email too", [read.errors, read.values.firstName, read.values.email, read.values.marketingOptIn], [{}, "An", "an@gmail.com", false]);
eq("request needs its required fields", Object.keys(readRequest(form({})).errors), ["firstName", "lastName", "email", "company", "country", "consent"]);
eq("request refuses an unlisted country", Object.keys(readRequest(form({ ...visitor, country: "Atlantis" })).errors), ["country"]);
eq("other is a country choice", REQUEST_COUNTRIES.includes("Other"), true);
const rq = buildRequestPayload({ firstName: "An", lastName: "Le", email: "an@gmail.com", company: "ACME", country: "Vietnam", jobTitle: "", marketingOptIn: false, document: "Secure AI" }, { pageUri: "https://savis-group.com/resources/reports/secure-ai-2026" });
eq("resource request fields", rq.fields.map((f) => f.name), ["email", "firstname", "lastname", "company", "country", "requested_document", "resource_marketing_optin"]);
eq("opt-in is sent when not ticked", rq.fields.at(-1)?.value, "false");

// report links inside articles
import { relink, reportLinks } from "../src/lib/report-links";
const targets = reportLinks('<a href="#report-a-2026">Part one: the case</a> <a href="#report-b-2026">Read it</a> <a href="#report-c-2026">Read it</a> <a href="#p-x">Other</a>');
eq("report link words", [...targets], [["part one the case", "report-a-2026"]]);
const hits: string[] = [];
const body = { children: [{ type: "link", fields: { url: "/insights" }, children: [{ text: "Part one: " }, { text: "the case" }] }, { type: "link", fields: { url: "/insights" }, children: [{ text: "All insights" }] }, { fields: { text: "See [**Part one: the case**](/insights).", html: '<a href="/insights">Part one: the case</a>' } }] };
const linked = JSON.stringify(relink(body, (w) => (targets.has(w) ? "/resources/reports/a-2026" : undefined), hits));
eq("report links changed", [hits.length, linked.split("/resources/reports/a-2026").length - 1, linked.split('"/insights"').length - 1], [3, 3, 1]);

// Teams notice for article drafts
import { draftCard, draftEvent, teamsWebhook } from "../src/lib/teams";
eq("new draft is announced", draftEvent("create", "draft", undefined, false), "new");
eq("assistant draft over a published article", draftEvent("update", "draft", "published", true), "revision");
eq("later saves of a draft are quiet", draftEvent("update", "draft", "draft", true), null);
eq("a person editing a published article is quiet", draftEvent("update", "draft", "published", false), null);
eq("a person publishing is quiet", [draftEvent("create", "published", undefined, false), draftEvent("update", "published", "draft", false), draftEvent("update", "published", "published", false)], [null, null, null]);
eq("an assistant going live is announced", [draftEvent("create", "published", undefined, true), draftEvent("update", "published", "draft", true), draftEvent("update", "published", "published", true)], ["published", "published", "updated"]);
const card = draftCard({ event: "new", title: "[click](https://evil.example) **x**", summary: "", type: "news", category: "Digital government", author: "AI (a@b.c)", url: "https://savis-group.com/admin/collections/insights/1" }).attachments[0].content;
eq("card text is never Markdown", [...new Set(card.body.map((b) => b.type))], ["RichTextBlock"]);
eq("card names the section", (card.body[2] as any).inlines[0].text, "News · Digital government · AI (a@b.c)");
eq("card opens the admin", card.actions[0].url, "https://savis-group.com/admin/collections/insights/1");
eq("webhook must be https", [teamsWebhook("https://x.example/hook?sig=1"), teamsWebhook("http://x.example/hook"), teamsWebhook("nonsense"), teamsWebhook("")], ["https://x.example/hook?sig=1", undefined, undefined, undefined]);

// MCP: the schema tool needs the TypeScript JS API, and an assistant's article body is checked
import * as tsApi from "typescript";
import { checkBody } from "../src/lib/mcp-body";
eq("TypeScript has the API the MCP plugin uses (stay below 7)", typeof tsApi.transpileModule, "function");
const T = (text: string) => ({ type: "text", text });
const P = (...c: unknown[]) => ({ type: "paragraph", children: c });
const root = (...c: unknown[]) => ({ root: { type: "root", children: c } });
eq("a plain body passes", checkBody(root(P(T("Hello")), { type: "heading", tag: "h2", children: [T("Title")] }, { type: "list", listType: "bullet", children: [{ type: "listitem", children: [T("a")] }] })).problems, []);
eq("h1 is refused", checkBody(root({ type: "heading", tag: "h1", children: [T("Title")] })).problems.length, 1);
eq("unknown node and block", checkBody(root({ type: "table", children: [] }, { type: "block", fields: { blockType: "video" } })).problems.length, 2);
eq("javascript link is refused", checkBody(root(P({ type: "link", fields: { linkType: "custom", url: "javascript:alert(1)" }, children: [T("x")] }))).problems.length, 1);
eq("safe links pass", checkBody(root(P({ type: "link", fields: { linkType: "custom", url: "https://a.example" }, children: [T("x")] }, { type: "link", fields: { linkType: "custom", url: "/insights/x" }, children: [T("y")] }))).problems, []);
eq("table without rows or cells", checkBody(root({ type: "block", fields: { blockType: "table", rows: [] } }, { type: "block", fields: { blockType: "table", rows: [{ cells: [] }] } })).problems.length, 2);
const imgs = checkBody(root({ type: "upload", relationTo: "media", value: 7 }, { type: "block", fields: { blockType: "gallery", photos: [{ image: 9 }, { image: { id: 11 } }] } }));
eq("image ids are collected for the lookup", [imgs.problems, imgs.mediaIds], [[], [7, 9, 11]]);
eq("body without a root", checkBody({ children: [] }).problems.length, 1);

// Group pages: every group has a pillar page to live under, and the mockup hash maps to it.
import { GROUP_PILLAR, groupPath } from "../src/data/group-paths";
import { getGroups, pillarBySlug } from "../src/lib/content";
eq("every group sits under the right pillar", getGroups().filter((g) => GROUP_PILLAR[g.slug] !== pillarBySlug(g.pillar)?.id).map((g) => g.slug), []);
eq("group count matches the map", Object.keys(GROUP_PILLAR).length, getGroups().length);
eq("#grp- hash goes to the group page", hashToPath("#grp-biometrics"), "/solutions/identity/biometrics");
eq("group path", groupPath("quantum-safe"), "/solutions/cyber/quantum-safe");
// the date of an article that records only a label
import { dateFromLabel } from "../src/lib/published-date";
eq("a label with a day", dateFromLabel("6 November 2026"), "2026-11-06T00:00:00.000Z");
eq("a label with a month", dateFromLabel("November 2026"), "2026-11-01T00:00:00.000Z");
eq("a short month", dateFromLabel("Mar 2026"), "2026-03-01T00:00:00.000Z");
eq("a year", dateFromLabel("2026"), "2026-01-01T00:00:00.000Z");
eq("a day that does not exist", dateFromLabel("31 February 2026"), null);
eq("a label that is no date", [dateFromLabel("Q3 launch"), dateFromLabel(""), dateFromLabel(undefined), dateFromLabel("[Date]")], [null, null, null, null]);

// Social card, breadcrumbs, organisation, sitemap and redirect targets.
import { softwareLd } from "../src/lib/seo";
import { readyRoutes } from "../src/lib/sitemap-routes";
import { REDIRECTS } from "../src/data/redirects";
import { LEGACY_REDIRECTS } from "../src/data/legacy-redirects";
import { getDetailSlugs, getProducts } from "../src/lib/content";
import { existsSync } from "node:fs";
{
  const plain = buildMetadata({ title: "a", description: "b", path: "/x" });
  const ogImages = (m: typeof plain) => ((m.openGraph as any).images as any[]).map((i) => i.url);
  const card = "https://savis-group.com/brand/og-default.png";
  eq("default og:image on every page", [ogImages(plain), (plain.twitter as any).images], [[card], [card]]);
  eq("default og:image file exists", existsSync(new URL("../public/brand/og-default.png", import.meta.url)), true);
  eq("a page picture replaces the default", ogImages(buildMetadata({ title: "a", description: "b", path: "/x", image: { url: "/media/c.jpg", alt: "c" } })), ["https://savis-group.com/media/c.jpg"]);
  eq("breadcrumb leaves out section crumbs", (breadcrumbLd([{ name: "Insights", path: "/insights" }, { name: "News", path: "/insights#news" }, { name: "A", path: "/insights/a" }]) as any).itemListElement.map((i: any) => `${i.position}:${i.name}`), ["1:Home", "2:Insights", "3:A"]);
  const article = articleLd({ title: "t", description: "d", path: "/insights/a" }) as any;
  eq("author and publisher are named", [article.author.name, article.publisher.name, (softwareLd({ name: "n", description: "d", path: "/products/n" }) as any).publisher.name], ["SAVIS Group", "SAVIS Group", "SAVIS Group"]);

  const live = new Set(readyRoutes().map((r) => r.path));
  const datasheets = getProducts().filter((p) => getDetailSlugs().includes(p.slug)).map((p) => `/products/${p.slug}/datasheet`);
  eq("every datasheet is in the sitemap", [datasheets.length > 0, datasheets.filter((p) => !live.has(p))], [true, []]);
  // Redirects to a fixed page must land on one that exists (rules with parameters: scripts/check-legacy.ts).
  const fixed = [...REDIRECTS, ...LEGACY_REDIRECTS].filter((r) => !r.to.includes(":"));
  eq("every redirect lands on a page", fixed.filter((r) => !live.has(r.to.split("#")[0])).map((r) => `${r.from} -> ${r.to}`), []);
  eq("renamed product hashes land on a page", ["#ds-smart-ekyc", "#ds-digital-id-mobile", "#p-digital-id-mobile"].map(hashToPath).filter((p) => !live.has(p)), []);
  eq("job pages are in the sitemap", readyRoutes([], [], [{ slug: "a", updatedAt: "2026-12-10" }]).filter((r) => r.path.startsWith("/careers/")).map((r) => [r.path, r.lastModified]), [["/careers/a", "2026-12-10"]]);
  eq("old group URLs go to the group page", LEGACY_REDIRECTS.find((r) => r.from === "/en/solutions/digital-identity-trust/biometrics")?.to, "/solutions/identity/biometrics");
}

// Open positions (/careers and /careers/<slug>).
import { mockupJobs } from "../src/lib/mockup-jobs";
import { isOpen } from "../src/lib/job-options";
import { jobPostingLd } from "../src/lib/seo";
import { renderOpenRoles } from "../src/components/careers/open-roles";
{
  const jobs = mockupJobs();
  eq("mockup jobs are read", [jobs.length, jobs.filter((j) => j.hot).length, jobs.every((j) => j.summary && j.responsibilities?.length && j.requirements?.length)], [9, 2, true]);
  eq("standard offers are not stored", jobs.filter((j) => !j.offers?.length).length > 0, true);
  const post = { slug: "a-b", title: "R&D <lead>", team: "technology" as const, teamLabel: "Technology", hot: true, location: "Hanoi", type: "FULL_TIME" as const, typeLabel: "Full time", openings: 2, summary: "S", responsibilities: [], requirements: [], offers: [] };
  const html = renderOpenRoles([post]);
  eq("open roles link to job pages and escape text", [html.includes('href="/careers/a-b"'), html.includes('id="job-a-b"'), html.includes("R&amp;D &lt;lead&gt;"), html.includes("2 openings"), html.includes("1 open position in Hanoi")], [true, true, true, true, true]);
  eq("no open roles", renderOpenRoles([]).includes("no open positions"), true);
  const now = new Date("2026-12-10T20:00:00Z"); // 11 December in Hanoi
  eq("closing date ends a job after its day in Hanoi", [isOpen({}, now), isOpen({ validThrough: "2026-12-11T00:00:00.000Z" }, now), isOpen({ validThrough: "2026-12-10T00:00:00.000Z" }, now)], [true, true, false]);
  const ld = jobPostingLd({ title: "t", descriptionHtml: "<p>d</p>", path: "/careers/t", datePosted: "2026-12-10T03:00:00.000Z", validThrough: "2026-12-31T00:00:00.000Z", employmentType: "FULL_TIME", openings: 1, address: { addressLocality: "Hanoi", addressCountry: "VN" } }) as any;
  eq("job posting structured data", [ld["@type"], ld.datePosted, ld.validThrough, ld.hiringOrganization.name, ld.jobLocation.address.addressCountry, ld.url], ["JobPosting", "2026-12-10", "2026-12-31T23:59:59+07:00", "SAVIS Group", "VN", "https://savis-group.com/careers/t"]);
}
