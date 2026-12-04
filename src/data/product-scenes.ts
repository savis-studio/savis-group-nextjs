import heroes from "@/data/mockup/product-heroes.json";

/** The right side of the hero of a product, as the mockup draws it (isometric scene with its tags and caption). Not for products with a device render or the camera carousel. */
export const productScene = (slug: string): string | undefined => (heroes as Record<string, string>)[slug];
