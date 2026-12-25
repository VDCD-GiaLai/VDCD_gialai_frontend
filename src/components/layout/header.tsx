"use client";

import * as React from "react";
import { useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { Sun, Moon, List, X, FileText } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { APP_ROUTES } from "@/lib/constants";
import { useMegaMenu } from "@/components/layout/mega-menu";

const emptySubscribe = () => () => {};

export function Header() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const mounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const pathname = usePathname();
  const isHome = pathname === "/";

  const normalizedPath =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname;

  /** Pages with a hero banner that need a transparent glass header at top */
  const hasHeroBanner =
    normalizedPath === "/" ||
    normalizedPath === "/about-us" ||
    normalizedPath === "/contact" ||
    normalizedPath === "/programs" ||
    normalizedPath === "/projects" ||
    normalizedPath === "/news" ||
    normalizedPath === "/careers";

  const [isScrolled, setIsScrolled] = React.useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [prevPathname, setPrevPathname] = React.useState(pathname);

  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setIsMobileMenuOpen(false);
  }

  /* ── Lightweight passive scroll detection ── */
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    const rId = requestAnimationFrame(() => {
      if (window.scrollY > 50) setIsScrolled(true);
    });
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rId);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  /* ── Sync scroll state when route changes ── */
  useEffect(() => {
    const timer = setTimeout(() => {
      if (typeof window !== "undefined") {
        setIsScrolled(window.scrollY > 50);
      }
    }, 50);
    return () => clearTimeout(timer);
  }, [pathname]);

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  const showSolidHeader = !hasHeroBanner || isScrolled || isMobileMenuOpen;

  const handleMobileNavigate = useCallback(() => {
    setIsMobileMenuOpen(false);
  }, []);

  const megaMenu = useMegaMenu({
    showSolidHeader,
    pathname,
    onMobileNavigate: handleMobileNavigate,
  });

  const logoSrc = React.useMemo(() => {
    if (!mounted) {
      return hasHeroBanner
        ? "/VDCD_gialai_white.webp"
        : "/VDCD_gialai_black.webp";
    }

    if (!showSolidHeader) {
      // Dark background at the top of hero banner pages -> use white logo
      return "/VDCD_gialai_white.webp";
    }

    return resolvedTheme === "dark"
      ? "/VDCD_gialai_white.webp"
      : "/VDCD_gialai_black.webp";
  }, [mounted, hasHeroBanner, showSolidHeader, resolvedTheme]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 w-full z-50 h-20 transition-all duration-300 ${
        showSolidHeader
          ? "bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xl border-b border-zinc-200/60 dark:border-zinc-800/60 shadow-sm"
          : "bg-transparent backdrop-blur-[6px] border-b border-white/10"
      }`}
    >
      <div className="max-w-[1600px] mx-auto flex justify-between items-center h-full px-4 md:px-8">
        <Link
          href={APP_ROUTES.HOME}
          prefetch={false}
          className="flex items-center gap-2"
        >
          <div className="relative sm:w-[300px] sm:h-[80px] w-[220px] h-[80px]">
            <img
              alt="VDCD Logo"
              className="object-contain w-full h-full"
              src={logoSrc}
              width={300}
              height={80}
              loading="lazy"
              decoding="async"
            />
          </div>
        </Link>

        {/* Navigation Links - Desktop */}
        <nav
          className={`hidden xl:flex items-center gap-5 xl:gap-7 font-mono-label text-xs uppercase tracking-wider transition-colors duration-300 ${
            showSolidHeader
              ? "text-zinc-700 dark:text-zinc-300"
              : "text-zinc-200/90"
          }`}
        >
          <Link
            href="/about-us"
            prefetch={false}
            className={`hover:text-primary transition-colors ${
              pathname === "/about-us" ? "text-primary font-semibold" : ""
            }`}
          >
            Về chúng tôi
          </Link>
          {megaMenu.desktop}
          <Link
            href="/projects"
            prefetch={false}
            className={`hover:text-primary transition-colors ${
              pathname === "/projects" || pathname.startsWith("/projects/")
                ? "text-primary font-semibold"
                : ""
            }`}
          >
            Dự án
          </Link>
          <Link
            href="/news"
            prefetch={false}
            className={`hover:text-primary transition-colors ${
              pathname === "/news" || pathname.startsWith("/news/")
                ? "text-primary font-semibold"
                : ""
            }`}
          >
            Tin tức
          </Link>
          <Link
            href="/blog"
            prefetch={false}
            className={`hover:text-primary transition-colors ${
              pathname === "/blog" || pathname.startsWith("/blog/")
                ? "text-primary font-semibold"
                : ""
            }`}
          >
            Blog
          </Link>
          <Link
            href="/careers"
            prefetch={false}
            className={`hover:text-primary transition-colors ${
              pathname === "/careers" ? "text-primary font-semibold" : ""
            }`}
          >
            Tuyển dụng
          </Link>
          <Link
            href="/contact"
            prefetch={false}
            className={`hover:text-primary transition-colors ${
              pathname === "/contact" ? "text-primary font-semibold" : ""
            }`}
          >
            Liên hệ
          </Link>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Theme Toggle */}
          {mounted && (
            <Button
              isIconOnly
              variant="light"
              radius="full"
              onClick={toggleTheme}
              aria-label={
                theme === "dark"
                  ? "Chuyển sang giao diện sáng"
                  : "Chuyển sang giao diện tối"
              }
              className={`transition-colors duration-300 ${
                showSolidHeader
                  ? "text-zinc-600 dark:text-zinc-400 hover:text-accent-red"
                  : "text-zinc-200 hover:text-white"
              }`}
            >
              {theme === "dark" ? (
                <Sun className="w-5 h-5" weight="thin" aria-hidden="true" />
              ) : (
                <Moon className="w-5 h-5" weight="thin" aria-hidden="true" />
              )}
            </Button>
          )}

          <Button
            as="a"
            href="/company-profile"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Hồ sơ năng lực"
            title="Hồ sơ năng lực"
            startContent={
              <FileText className="w-4 h-4" weight="bold" aria-hidden="true" />
            }
            className={`inline-flex items-center gap-1.5 sm:gap-2 px-2.5 py-1.5 sm:px-4 sm:py-2 rounded-none font-mono-label text-[11px] sm:text-xs font-bold uppercase tracking-wider sm:tracking-widest transition-all duration-300 shadow-sm ${
              showSolidHeader
                ? "bg-accent-red hover:bg-accent-red-hover text-white border border-accent-red shadow-accent-red/20"
                : "bg-white/10 hover:bg-accent-red text-white border border-white/60 hover:border-accent-red backdrop-blur-md"
            }`}
          >
            <span className="hidden sm:inline">Hồ sơ năng lực</span>
          </Button>

          {/* Hamburger Menu Toggle for Mobile */}
          <Button
            isIconOnly
            variant="light"
            radius="full"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label={
              isMobileMenuOpen ? "Đóng menu điều hướng" : "Mở menu điều hướng"
            }
            className={`xl:hidden transition-colors duration-300 ${
              showSolidHeader
                ? "text-zinc-600 dark:text-zinc-400 hover:text-accent-red"
                : "text-zinc-200 hover:text-white"
            }`}
          >
            {isMobileMenuOpen ? (
              <X className="w-5 h-5" weight="thin" aria-hidden="true" />
            ) : (
              <List className="w-5 h-5" weight="thin" aria-hidden="true" />
            )}
          </Button>
        </div>
      </div>

      {/* Mobile Menu Panel — pure CSS transition */}
      <div
        className={`xl:hidden absolute top-20 left-0 right-0 bg-white dark:bg-zinc-950 border-b border-zinc-200/80 dark:border-zinc-800/80 shadow-md flex-col font-mono-label text-xs uppercase tracking-wider divide-y divide-zinc-100 dark:divide-zinc-900/50 transition-all duration-300 ease-in-out overflow-hidden ${
          isMobileMenuOpen
            ? "max-h-[600px] opacity-100 flex pointer-events-auto"
            : "max-h-0 opacity-0 hidden pointer-events-none"
        }`}
      >
        <Link
          href="/about-us"
          prefetch={false}
          onClick={() => setIsMobileMenuOpen(false)}
          className={`px-6 py-3.5 hover:text-accent-red hover:bg-zinc-50 dark:hover:bg-zinc-900/40 transition-colors ${
            pathname === "/about-us"
              ? "text-accent-red font-semibold bg-zinc-50 dark:bg-zinc-900/40"
              : "text-zinc-800 dark:text-zinc-200"
          }`}
        >
          Về chúng tôi
        </Link>
        {megaMenu.mobile}
        <Link
          href="/projects"
          prefetch={false}
          onClick={() => setIsMobileMenuOpen(false)}
          className={`px-6 py-3.5 hover:text-accent-red hover:bg-zinc-50 dark:hover:bg-zinc-900/40 transition-colors ${
            pathname === "/projects" || pathname.startsWith("/projects/")
              ? "text-accent-red font-semibold bg-zinc-50 dark:bg-zinc-900/40"
              : "text-zinc-800 dark:text-zinc-200"
          }`}
        >
          Dự án
        </Link>
        <Link
          href="/news"
          prefetch={false}
          onClick={() => setIsMobileMenuOpen(false)}
          className={`px-6 py-3.5 hover:text-accent-red hover:bg-zinc-50 dark:hover:bg-zinc-900/40 transition-colors ${
            pathname === "/news" || pathname.startsWith("/news/")
              ? "text-accent-red font-semibold bg-zinc-50 dark:bg-zinc-900/40"
              : "text-zinc-800 dark:text-zinc-200"
          }`}
        >
          Tin tức
        </Link>
        <Link
          href="/blog"
          prefetch={false}
          onClick={() => setIsMobileMenuOpen(false)}
          className={`px-6 py-3.5 hover:text-accent-red hover:bg-zinc-50 dark:hover:bg-zinc-900/40 transition-colors ${
            pathname === "/blog" || pathname.startsWith("/blog/")
              ? "text-accent-red font-semibold bg-zinc-50 dark:bg-zinc-900/40"
              : "text-zinc-800 dark:text-zinc-200"
          }`}
        >
          Blog
        </Link>
        <Link
          href="/careers"
          prefetch={false}
          onClick={() => setIsMobileMenuOpen(false)}
          className={`px-6 py-3.5 hover:text-accent-red hover:bg-zinc-50 dark:hover:bg-zinc-900/40 transition-colors ${
            pathname === "/careers" || pathname.startsWith("/careers/")
              ? "text-accent-red font-semibold bg-zinc-50 dark:bg-zinc-900/40"
              : "text-zinc-800 dark:text-zinc-200"
          }`}
        >
          Tuyển dụng
        </Link>
        <Link
          href="/contact"
          prefetch={false}
          onClick={() => setIsMobileMenuOpen(false)}
          className={`px-6 py-3.5 hover:text-accent-red hover:bg-zinc-50 dark:hover:bg-zinc-900/40 transition-colors ${
            pathname === "/contact"
              ? "text-accent-red font-semibold bg-zinc-50 dark:bg-zinc-900/40"
              : "text-zinc-800 dark:text-zinc-200"
          }`}
        >
          Liên hệ
        </Link>
        <div className="p-4 sm:p-5 bg-zinc-50/60 dark:bg-zinc-900/40 border-t border-zinc-100 dark:border-zinc-900">
          <Button
            as="a"
            href="/company-profile"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setIsMobileMenuOpen(false)}
            startContent={
              <FileText className="w-4 h-4" weight="bold" aria-hidden="true" />
            }
            className="w-full justify-center py-3 bg-accent-red hover:bg-accent-red-hover text-white rounded-none font-mono-label text-xs font-bold uppercase tracking-widest transition-all duration-300 shadow-sm"
          >
            Hồ sơ năng lực
          </Button>
        </div>
      </div>
    </header>
  );
}
