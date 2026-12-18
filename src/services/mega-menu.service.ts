import { API_BASE_URL, USE_MOCK_DATA } from "@/config/env";
import {
  MEGA_MENU_DEFAULT_SOLUTION_ID,
  MEGA_MENU_PROGRAMS,
  MEGA_MENU_SOLUTIONS,
  type MegaMenuProgram,
} from "@/data/mega-menu.data";

export interface DynamicMegaMenuSectionItem {
  label: string;
  href?: string;
}

export interface DynamicMegaMenuSection {
  title: string;
  items: DynamicMegaMenuSectionItem[];
}

export interface DynamicMegaMenuSolution {
  id: string;
  name: string;
  slug: string;
  sections: DynamicMegaMenuSection[];
  cta: {
    label: string;
    href: string;
  };
}

export interface MegaMenuData {
  activities: MegaMenuProgram[];
  solutions: DynamicMegaMenuSolution[];
  defaultSolutionId: string;
}

export function getFallbackMegaMenu(): MegaMenuData {
  return {
    activities: MEGA_MENU_PROGRAMS,
    solutions: MEGA_MENU_SOLUTIONS.map((s) => ({
      ...s,
      sections: s.sections.map((sec) => ({
        title: sec.title,
        items: sec.items.map((it) => ({ label: it })),
      })),
    })),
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
          .map((a: { label: string; href: string }) => ({
            label: a.label,
            href: a.href || "/programs",
          }))
      : MEGA_MENU_PROGRAMS;

    const solutions: DynamicMegaMenuSolution[] = Array.isArray(
      payload.solutions,
    )
      ? payload.solutions
          .filter((s: { isActive?: boolean }) => s.isActive !== false)
          .map(
            (s: {
              id: string;
              name: string;
              slug: string;
              sections?: {
                title?: string;
                items?: Array<string | { label: string; href?: string }>;
              }[];
              cta?: { label?: string; href?: string };
            }) => ({
              id: s.id,
              name: s.name,
              slug: s.slug,
              sections: (s.sections ?? []).map((sec) => ({
                title: sec.title ?? "",
                items: (sec.items ?? []).map((it) =>
                  typeof it === "string" ? { label: it } : it,
                ),
              })),
              cta: {
                label: s.cta?.label || `Xem giải pháp ${s.name}`,
                href: s.cta?.href || "/solution",
              },
            }),
          )
      : getFallbackMegaMenu().solutions;

    const defaultSolutionId =
      payload.defaultSolutionId &&
      solutions.some((s) => s.id === payload.defaultSolutionId)
        ? payload.defaultSolutionId
        : (solutions[0]?.id ?? MEGA_MENU_DEFAULT_SOLUTION_ID);

    return {
      activities: activities.length > 0 ? activities : MEGA_MENU_PROGRAMS,
      solutions:
        solutions.length > 0 ? solutions : getFallbackMegaMenu().solutions,
      defaultSolutionId,
    };
  } catch (err) {
    console.warn("Mega menu API fetch failed, fallback to static data:", err);
    return getFallbackMegaMenu();
  }
}
