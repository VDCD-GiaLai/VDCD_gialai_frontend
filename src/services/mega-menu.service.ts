import { API_BASE_URL, USE_MOCK_DATA } from "@/config/env";
import {
  MEGA_MENU_DEFAULT_SOLUTION_ID,
  MEGA_MENU_PROGRAMS,
  MEGA_MENU_SOLUTIONS,
  type MegaMenuChildItem,
  type MegaMenuProgram,
  type MegaMenuSolution,
} from "@/data/mega-menu.data";

export interface MegaMenuData {
  activities: MegaMenuProgram[];
  solutions: MegaMenuSolution[];
  defaultSolutionId: string;
}

export function getFallbackMegaMenu(): MegaMenuData {
  return {
    activities: MEGA_MENU_PROGRAMS,
    solutions: MEGA_MENU_SOLUTIONS,
    defaultSolutionId: MEGA_MENU_DEFAULT_SOLUTION_ID,
  };
}

export async function fetchMegaMenuFromApi(): Promise<MegaMenuData> {
  if (USE_MOCK_DATA) {
    return getFallbackMegaMenu();
  }

  try {
    const res = await fetch(`${API_BASE_URL}/mega-menu`, {
      cache: "no-store",
    });

    if (!res.ok) throw new Error(`HTTP error ${res.status}`);

    const body = await res.json();
    const payload = body.data ?? body;

    const activities: MegaMenuProgram[] = Array.isArray(payload.activities)
      ? payload.activities
          .filter((a: { isActive?: boolean }) => a.isActive !== false)
          .map(
            (a: {
              label: string;
              href: string;
              programId?: string | null;
            }) => ({
              label: a.label,
              href: a.href || "/programs",
              programId: a.programId ?? null,
            }),
          )
      : MEGA_MENU_PROGRAMS;

    const solutions: MegaMenuSolution[] = Array.isArray(payload.solutions)
      ? payload.solutions
          .filter((s: { isActive?: boolean }) => s.isActive !== false)
          .map(
            (s: {
              id: string;
              name: string;
              slug: string;
              solutionId?: string | null;
              items?: Array<
                string | (MegaMenuChildItem & { isActive?: boolean })
              >;
              sections?: {
                title?: string;
                items?: Array<
                  string | (MegaMenuChildItem & { isActive?: boolean })
                >;
              }[];
              cta?: { label?: string; href?: string };
            }) => {
              const rawItems: Array<
                string | (MegaMenuChildItem & { isActive?: boolean })
              > =
                Array.isArray(s.items) && s.items.length > 0
                  ? s.items
                  : (s.sections ?? []).flatMap((sec) => sec.items ?? []);

              const items: MegaMenuChildItem[] = rawItems
                .filter((it) => typeof it === "string" || it.isActive !== false)
                .map((it) =>
                  typeof it === "string"
                    ? { label: it }
                    : { label: it.label, href: it.href || undefined },
                );

              return {
                id: s.id,
                name: s.name,
                slug: s.slug,
                solutionId: s.solutionId ?? null,
                items,
                cta: {
                  label: s.cta?.label || `Xem giải pháp ${s.name}`,
                  href: s.cta?.href || `/solution/${s.slug}`,
                },
              };
            },
          )
      : MEGA_MENU_SOLUTIONS;

    const defaultSolutionId =
      payload.defaultSolutionId &&
      solutions.some((s) => s.id === payload.defaultSolutionId)
        ? payload.defaultSolutionId
        : (solutions[0]?.id ?? MEGA_MENU_DEFAULT_SOLUTION_ID);

    return {
      activities: activities.length > 0 ? activities : MEGA_MENU_PROGRAMS,
      solutions: solutions.length > 0 ? solutions : MEGA_MENU_SOLUTIONS,
      defaultSolutionId,
    };
  } catch (err) {
    console.warn("Mega menu API fetch failed, fallback to static data:", err);
    return getFallbackMegaMenu();
  }
}
