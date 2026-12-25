"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function FooterHomeOnly({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname !== "/") return null;
  return <>{children}</>;
}

export function FooterSolutionsLink() {
  return (
    <Link
      href="/solution"
      prefetch={false}
      className="group flex items-center text-sm text-slate-600 dark:text-zinc-400 hover:text-accent-red dark:hover:text-accent-red transition-all duration-300 py-0.5"
    >
      <span className="transition-transform duration-300 group-hover:translate-x-1.5">
        Giải pháp công nghệ
      </span>
    </Link>
  );
}
