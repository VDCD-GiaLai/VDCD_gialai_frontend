"use client";

import * as React from "react";
import { useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { CaretDown, ArrowRight } from "@phosphor-icons/react";
import type { MegaMenuProgram, MegaMenuSolution } from "@/data/mega-menu.data";
import {
  fetchMegaMenuFromApi,
  getFallbackMegaMenu,
  type MegaMenuData,
} from "@/services/mega-menu.service";

let gsapInstance: any = null;
const loadGsap = async () => {
  if (gsapInstance) return gsapInstance;
  const mod = await import("gsap");
  gsapInstance = mod.default || mod;
  return gsapInstance;
};

/* ── Types ────────────────────────────────────────────── */

interface MegaMenuProps {
  /** Whether the header is in solid (scrolled / non-home) state */
  showSolidHeader: boolean;
  /** Current pathname for active route highlighting */
  pathname: string;
  /** Callback to close mobile menu when navigating */
  onMobileNavigate?: () => void;
}

/* ── Desktop Mega Menu ────────────────────────────────── */

const DesktopMegaMenu = ({
  pathname,
  activities,
  solutions,
  defaultSolutionId,
}: Pick<MegaMenuProps, "showSolidHeader" | "pathname"> & {
  activities: MegaMenuProgram[];
  solutions: MegaMenuSolution[];
  defaultSolutionId: string;
}) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const [activeSolutionId, setActiveSolutionId] =
    React.useState(defaultSolutionId);
  const [visibleSolutionId, setVisibleSolutionId] =
    React.useState(defaultSolutionId);

  const resolvedSolutionId = solutions.some((s) => s.id === activeSolutionId)
    ? activeSolutionId
    : defaultSolutionId;
  const resolvedVisibleId = solutions.some((s) => s.id === visibleSolutionId)
    ? visibleSolutionId
    : defaultSolutionId;

  const containerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  /* ── Close when clicking outside ── */
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  /* ── Keyboard support ── */
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setIsOpen(false);
    }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setIsOpen((prev) => !prev);
    }
  }, []);

  /* ── Close on route change ── */
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsOpen(false);
    }, 0);
    return () => clearTimeout(timer);
  }, [pathname]);

  /* ── Listen for global open-mega-menu trigger ── */
  useEffect(() => {
    const handleOpenMenu = () => {
      setIsOpen(true);
    };
    window.addEventListener("open-mega-menu", handleOpenMenu);
    return () => window.removeEventListener("open-mega-menu", handleOpenMenu);
  }, []);

  const handleSolutionHover = useCallback((solutionId: string) => {
    setActiveSolutionId(solutionId);
  }, []);

  const handleSolutionClick = useCallback((solutionId: string) => {
    setActiveSolutionId(solutionId);
  }, []);

  const activeSolution = solutions.find((s) => s.id === resolvedSolutionId);

  /* ── GSAP panel animation ── */
  useEffect(() => {
    if (!panelRef.current) return;

    if (isOpen) {
      loadGsap().then((gsap) => {
        if (!panelRef.current) return;
        gsap.set(panelRef.current, { display: "block" });
        gsap.fromTo(
          panelRef.current,
          { opacity: 0, y: -8 },
          { opacity: 1, y: 0, duration: 0.2, ease: "power2.out" },
        );
      });
    } else {
      if (gsapInstance) {
        gsapInstance.to(panelRef.current, {
          opacity: 0,
          y: -8,
          duration: 0.15,
          ease: "power2.in",
          onComplete: () => {
            if (panelRef.current && gsapInstance) {
              gsapInstance.set(panelRef.current, { display: "none" });
            }
          },
        });
      } else if (panelRef.current) {
        panelRef.current.style.display = "none";
      }
    }
  }, [isOpen]);

  /* ── Content fade transition ── */
  useEffect(() => {
    // When activeSolution changes, fade out then swap content
    const timer = setTimeout(() => {
      setVisibleSolutionId(resolvedSolutionId);
    }, 50);
    return () => clearTimeout(timer);
  }, [resolvedSolutionId]);

  /* ── Close on route change ── */
  const prevPathnameRef = useRef(pathname);
  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;
      const timer = setTimeout(() => setIsOpen(false), 0);
      return () => clearTimeout(timer);
    }
  }, [pathname]);

  const isActiveRoute =
    pathname === "/programs" ||
    pathname.startsWith("/programs/") ||
    pathname.startsWith("/solution/");

  return (
    <div ref={containerRef} className="relative">
      {/* ── Trigger ── */}
      <button
        type="button"
        className={`hover:text-accent-red transition-colors cursor-pointer uppercase ${
          isActiveRoute ? "text-accent-red font-semibold" : ""
        }`}
        aria-expanded={isOpen}
        aria-haspopup="true"
        onClick={() => setIsOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
        tabIndex={0}
      >
        Giải pháp
      </button>

      {/* ── Desktop Panel ── */}
      <div
        ref={panelRef}
        role="menu"
        aria-label="Hoạt động và Giải pháp"
        style={{ display: "none", opacity: 0 }}
        className="mega-menu-panel fixed left-0 right-0 top-20 z-50"
      >
        <div className="max-w-[1600px] mx-auto px-4 md:px-8">
          <div className="grid grid-cols-[1fr_auto_1fr_auto_1.3fr] gap-0 py-6">
            {/* ── Column 1: Hoạt động ── */}
            <div className="pr-6" role="none">
              <Link
                href="/programs"
                prefetch={false}
                onClick={() => setIsOpen(false)}
                className="mega-menu-col-header"
              >
                Hoạt động
              </Link>
              <ul role="menu" aria-label="Hoạt động">
                {activities.map((program) => (
                  <li key={`${program.label}-${program.href}`} role="none">
                    <Link
                      href={program.href}
                      prefetch={false}
                      role="menuitem"
                      tabIndex={0}
                      onClick={() => setIsOpen(false)}
                      className="mega-menu-program-item block"
                    >
                      {program.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* ── Divider ── */}
            <div className="mega-menu-col-divider" aria-hidden="true" />

            {/* ── Column 2: Giải pháp Selector ── */}
            <div className="px-6" role="none">
              <span className="mega-menu-col-header cursor-default select-none">
                Giải pháp
              </span>
              <ul role="menu" aria-label="Giải pháp">
                {solutions.map((solution) => (
                  <li key={solution.id} role="none">
                    <Link
                      href={solution.cta.href || `/solution/${solution.slug}`}
                      prefetch={false}
                      role="menuitem"
                      tabIndex={0}
                      className="mega-menu-solution-item block w-full text-left font-heading text-sm font-medium"
                      data-active={resolvedSolutionId === solution.id}
                      onMouseEnter={() => handleSolutionHover(solution.id)}
                      onClick={() => {
                        handleSolutionClick(solution.id);
                        setIsOpen(false);
                      }}
                      aria-current={
                        resolvedSolutionId === solution.id ? "true" : undefined
                      }
                    >
                      {solution.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* ── Divider ── */}
            <div className="mega-menu-col-divider" aria-hidden="true" />

            {/* ── Column 3: Detail ── */}
            <div className="pl-6 relative min-h-[200px]" role="none">
              {activeSolution && (
                <SolutionDetail
                  solution={activeSolution}
                  isVisible={resolvedVisibleId === activeSolution.id}
                  onNavigate={() => setIsOpen(false)}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ── Solution Detail (Column 3) ───────────────────────── */

const SolutionDetail = ({
  solution,
  isVisible,
  onNavigate,
}: {
  solution: MegaMenuSolution;
  isVisible: boolean;
  onNavigate?: () => void;
}) => {
  return (
    <div
      className="mega-menu-detail-content"
      data-visible={isVisible}
      aria-label={`Chi tiết giải pháp ${solution.name}`}
    >
      <Link
        href={solution.cta.href}
        prefetch={false}
        onClick={onNavigate}
        className="mega-menu-col-header"
      >
        {solution.name}
      </Link>

      <ul className="space-y-0.5" role="menu">
        {solution.items.map((item) => {
          const label = typeof item === "string" ? item : item.label;
          const href = typeof item === "string" ? undefined : item.href;
          return (
            <li key={label} role="none">
              {href ? (
                <Link
                  href={href}
                  prefetch={false}
                  role="menuitem"
                  tabIndex={0}
                  onClick={onNavigate}
                  className="mega-menu-section-item block"
                >
                  {label}
                </Link>
              ) : (
                <span className="mega-menu-section-item block select-none">
                  {label}
                </span>
              )}
            </li>
          );
        })}
      </ul>

      <Link
        href={solution.cta.href}
        prefetch={false}
        onClick={onNavigate}
        className="mega-menu-cta"
      >
        {solution.cta.label}
        <ArrowRight className="w-3.5 h-3.5" weight="thin" />
      </Link>
    </div>
  );
};

/* ── Mobile Mega Menu ─────────────────────────────────── */

const MobileMegaMenu = ({
  onMobileNavigate,
  activities,
  solutions,
}: Pick<MegaMenuProps, "onMobileNavigate"> & {
  activities: MegaMenuProgram[];
  solutions: MegaMenuSolution[];
}) => {
  const [isProgramsOpen, setIsProgramsOpen] = React.useState(false);
  const [isSolutionsOpen, setIsSolutionsOpen] = React.useState(false);
  const [activeSolutionId, setActiveSolutionId] = React.useState<string | null>(
    null,
  );

  const programsContentRef = useRef<HTMLDivElement>(null);
  const solutionsContentRef = useRef<HTMLDivElement>(null);

  /* ── GSAP accordion toggle ── */
  useEffect(() => {
    if (!programsContentRef.current) return;
    if (isProgramsOpen) {
      loadGsap().then((gsap) => {
        if (!programsContentRef.current) return;
        gsap.fromTo(
          programsContentRef.current,
          { height: 0, opacity: 0 },
          {
            height: "auto",
            opacity: 1,
            duration: 0.25,
            ease: "power2.inOut",
          },
        );
      });
    } else {
      if (gsapInstance) {
        gsapInstance.to(programsContentRef.current, {
          height: 0,
          opacity: 0,
          duration: 0.2,
          ease: "power2.in",
        });
      } else if (programsContentRef.current) {
        programsContentRef.current.style.height = "0px";
        programsContentRef.current.style.opacity = "0";
      }
    }
  }, [isProgramsOpen]);

  useEffect(() => {
    if (!solutionsContentRef.current) return;
    if (isSolutionsOpen) {
      loadGsap().then((gsap) => {
        if (!solutionsContentRef.current) return;
        gsap.fromTo(
          solutionsContentRef.current,
          { height: 0, opacity: 0 },
          {
            height: "auto",
            opacity: 1,
            duration: 0.25,
            ease: "power2.inOut",
          },
        );
      });
    } else {
      if (gsapInstance) {
        gsapInstance.to(solutionsContentRef.current, {
          height: 0,
          opacity: 0,
          duration: 0.2,
          ease: "power2.in",
        });
      } else if (solutionsContentRef.current) {
        solutionsContentRef.current.style.height = "0px";
        solutionsContentRef.current.style.opacity = "0";
      }
    }
  }, [isSolutionsOpen]);

  const handleTogglePrograms = useCallback(() => {
    setIsProgramsOpen((prev) => !prev);
  }, []);

  const handleToggleSolutions = useCallback(() => {
    setIsSolutionsOpen((prev) => !prev);
  }, []);

  const handleSolutionToggle = useCallback((solutionId: string) => {
    setActiveSolutionId((prev) => (prev === solutionId ? null : solutionId));
  }, []);

  return (
    <>
      {/* ── Chương trình Accordion ── */}
      <div className="mega-menu-mobile-section">
        <button
          type="button"
          className="mega-menu-mobile-trigger"
          data-open={isProgramsOpen}
          onClick={handleTogglePrograms}
          aria-expanded={isProgramsOpen}
        >
          Chương trình
          <CaretDown
            className="mega-menu-mobile-trigger-chevron"
            weight="thin"
          />
        </button>
        <div
          ref={programsContentRef}
          className="mega-menu-mobile-content overflow-hidden"
          style={{ height: 0, opacity: 0 }}
        >
          {activities.map((program) => (
            <Link
              key={`${program.label}-${program.href}`}
              href={program.href}
              prefetch={false}
              onClick={onMobileNavigate}
              className="block py-1.5 text-sm text-zinc-600 dark:text-zinc-400 hover:text-accent-red transition-colors"
            >
              {program.label}
            </Link>
          ))}
        </div>
      </div>

      {/* ── Giải pháp Accordion ── */}
      <div className="mega-menu-mobile-section">
        <button
          type="button"
          className="mega-menu-mobile-trigger"
          data-open={isSolutionsOpen}
          onClick={handleToggleSolutions}
          aria-expanded={isSolutionsOpen}
        >
          Giải pháp
          <CaretDown
            className="mega-menu-mobile-trigger-chevron"
            weight="thin"
          />
        </button>
        <div
          ref={solutionsContentRef}
          className="mega-menu-mobile-content overflow-hidden"
          style={{ height: 0, opacity: 0 }}
        >
          {solutions.map((solution) => (
            <div key={solution.id} className="mb-1">
              <button
                type="button"
                className="flex items-center justify-between w-full py-1.5 text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:text-accent-red transition-colors"
                onClick={() => handleSolutionToggle(solution.id)}
                aria-expanded={activeSolutionId === solution.id}
              >
                {solution.name}
                <CaretDown
                  weight="thin"
                  className={`w-3 h-3 transition-transform duration-200 ${
                    activeSolutionId === solution.id ? "rotate-180" : ""
                  }`}
                />
              </button>
              {activeSolutionId === solution.id && (
                <div className="pl-3 pb-2">
                  {solution.items.map((item) => {
                    const label = typeof item === "string" ? item : item.label;
                    const href =
                      typeof item === "string" ? undefined : item.href;
                    return href ? (
                      <Link
                        key={label}
                        href={href}
                        prefetch={false}
                        onClick={onMobileNavigate}
                        className="block text-sm text-zinc-600 dark:text-zinc-400 hover:text-accent-red py-1 transition-colors"
                      >
                        {label}
                      </Link>
                    ) : (
                      <p
                        key={label}
                        className="text-sm text-zinc-600 dark:text-zinc-400 py-0.5"
                      >
                        {label}
                      </p>
                    );
                  })}
                  <Link
                    href={solution.cta.href}
                    prefetch={false}
                    onClick={onMobileNavigate}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent-red mt-1"
                  >
                    {solution.cta.label}
                    <ArrowRight className="w-3.5 h-3.5" weight="thin" />
                  </Link>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

/* ── Exported Mega Menu Component ─────────────────────── */

export const MegaMenu = ({
  showSolidHeader,
  pathname,
  onMobileNavigate,
}: MegaMenuProps) => {
  const fallback = getFallbackMegaMenu();
  return {
    desktop: (
      <DesktopMegaMenu
        showSolidHeader={showSolidHeader}
        pathname={pathname}
        activities={fallback.activities}
        solutions={fallback.solutions}
        defaultSolutionId={fallback.defaultSolutionId}
      />
    ),
    mobile: (
      <MobileMegaMenu
        onMobileNavigate={onMobileNavigate}
        activities={fallback.activities}
        solutions={fallback.solutions}
      />
    ),
  };
};

/** Hook-style export for cleaner usage in header */
export const useMegaMenu = (props: MegaMenuProps) => {
  const [menuData, setMenuData] = React.useState<MegaMenuData>(() =>
    getFallbackMegaMenu(),
  );

  useEffect(() => {
    let mounted = true;
    fetchMegaMenuFromApi().then((data) => {
      if (mounted) {
        setMenuData(data);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const menu = React.useMemo(
    () => ({
      desktop: (
        <DesktopMegaMenu
          showSolidHeader={props.showSolidHeader}
          pathname={props.pathname}
          activities={menuData.activities}
          solutions={menuData.solutions}
          defaultSolutionId={menuData.defaultSolutionId}
        />
      ),
      mobile: (
        <MobileMegaMenu
          onMobileNavigate={props.onMobileNavigate}
          activities={menuData.activities}
          solutions={menuData.solutions}
        />
      ),
    }),
    [props.showSolidHeader, props.pathname, props.onMobileNavigate, menuData],
  );

  return menu;
};
