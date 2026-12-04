import { getProductDetail, getProduct, getUseCase } from "./content";

export const JOURNEY_STEPS = ["Discover", "Explore", "Evaluate", "Trust", "Engage"];

export interface JourneyBarSpec { stage: number; next: Array<[label: string, href: string]> }

const TALK: [string, string] = ["Talk to an expert", "/contact"];
const CASES: [string, string] = ["See case studies", "/customers"];

/** Where the visitor is on the journey and the next steps to offer, by page path. Pages without a mapping get no bar. */
export function journeyFor(path: string): JourneyBarSpec | null {
  const p = path.replace(/\/+$/, "") || "/";
  if (p === "/") return null;
  const [, top, id] = p.split("/");
  switch (top) {
    case "industries":
      return id
        ? { stage: 1, next: [["Case studies in this sector", "/customers"], ["Talk to an industry expert", "/contact"]] }
        : { stage: 1, next: [["Find what matters to you", "/"], TALK] };
    case "use-cases": {
      if (!id) return { stage: 1, next: [["Find what matters to you", "/"], TALK] };
      const first = getUseCase(id)?.products?.map((s) => getProduct(s)).find(Boolean);
      return { stage: 1, next: [first ? [`Explore ${first.name}`, `/products/${first.slug}`] : ["Explore the solutions", "/solutions"], CASES] };
    }
    case "solutions":
      return { stage: 1, next: [["Find your industry", "/industries"], CASES] };
    case "services":
      return { stage: 1, next: [["See our work at customers", "/customers"], ["Talk to an expert", "/contact"]] };
    case "products": {
      if (!id) return null;
      const sheet = getProductDetail(id) ? (["Download the datasheet", `/products/${id}/datasheet`] as [string, string]) : (["Visit the Trust Center", "/trust-center"] as [string, string]);
      return { stage: 2, next: [["See it in production", "/customers"], sheet, ["Request a demo", "/contact"]] };
    }
    case "customers":
      return { stage: 3, next: [["Visit the Trust Center", "/trust-center"], TALK] };
    default:
      return null;
  }
}
