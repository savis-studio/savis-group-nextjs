import heroes from "@/data/mockup/page-heroes.json";

type Device = [string[], string];
const H = heroes as unknown as { groups: Record<string, string>; useCases: Record<string, string>; useCaseDevices: Record<string, Device> };

/** Right side of the hero of a product group page, as the mockup draws it (GROUP_SCENE). */
export const groupScene = (slug: string): string | undefined => H.groups[slug];

/** Right side of the hero of a use case page, as the mockup draws it (UC_SCENE). */
export const useCaseScene = (id: string): string | undefined => H.useCases[id];

/** Use cases the mockup shows with hardware renders instead of a scene: [device keys, caption]. */
export const useCaseDevice = (id: string): Device | undefined => H.useCaseDevices[id];
