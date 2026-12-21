"use client";

import React, { useEffect, useState } from "react";
import { OrganizationStatsGrid } from "@/components/ui/organization-stats-grid";
import {
  fetchProvincesFromApi,
  type ProvinceItem,
} from "@/services/province.service";
import type {
  OrganizationStats,
  OrganizationStatItem,
} from "@/services/hero.service";

interface EcosystemNetworkProps {
  stats?: OrganizationStats | null;
  statsList?: OrganizationStatItem[] | null;
}

export function EcosystemNetwork({ stats, statsList }: EcosystemNetworkProps) {
  const [provinces, setProvinces] = useState<ProvinceItem[]>([]);

  useEffect(() => {
    fetchProvincesFromApi()
      .then((items) => setProvinces(items.filter((p) => p.hasProject)))
      .catch(() => setProvinces([]));
  }, []);

  return (
    <section className="space-y-8 select-none">
      {/* Section Header */}
      <div className="max-w-3xl space-y-3">
        <span className="font-mono text-xs font-bold text-accent-red tracking-widest uppercase block">
          NĂNG LỰC & HỆ SINH THÁI
        </span>
        <h2 className="text-2xl md:text-4xl font-bold tracking-tighter text-zinc-950 dark:text-white font-heading leading-tight uppercase transition-colors duration-300">
          Quy mô và mạng lưới toàn quốc
        </h2>
      </div>

      {/* Grid Stats with 1px border lines */}
      <OrganizationStatsGrid
        stats={stats}
        statsList={statsList}
        showDescription={true}
      />

      {provinces.length > 0 && (
        <div className="space-y-4">
          <p className="font-mono text-xs font-bold text-zinc-500 dark:text-zinc-400 tracking-widest uppercase">
            Địa phương đã triển khai ({provinces.length})
          </p>
          <ul className="flex flex-wrap gap-2">
            {provinces.map((p) => (
              <li
                key={p.id}
                className="px-3 py-1.5 text-sm border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300"
              >
                {p.name}
                {p.centerCount > 0 && (
                  <span className="ml-2 font-mono text-xs text-accent-red">
                    {p.centerCount} TT
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
