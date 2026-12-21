"use client";

import React from "react";
import { OptimizedImage } from "@/components/ui/optimized-image";
import type { OrganizationInfo } from "@/services/hero.service";

type OperationField = NonNullable<OrganizationInfo["operationFields"]>[number];

/** Lĩnh vực hoạt động: dữ liệu từ admin (Tổ chức > Lĩnh vực hoạt động) */
export function OperationFieldsSection({
  fields,
}: {
  fields?: OperationField[] | null;
}) {
  const items = (fields || [])
    .filter((f) => f.title?.trim())
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  if (items.length === 0) return null;

  return (
    <section className="space-y-8" aria-labelledby="operation-fields-heading">
      <div className="max-w-3xl space-y-3">
        <span className="font-mono text-xs font-bold text-accent-red tracking-widest uppercase block">
          LĨNH VỰC HOẠT ĐỘNG
        </span>
        <h2
          id="operation-fields-heading"
          className="text-2xl md:text-4xl font-bold tracking-tighter text-zinc-950 dark:text-white font-heading leading-tight uppercase"
        >
          Các lĩnh vực trọng tâm
        </h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-zinc-200 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-800">
        {items.map((field, i) => (
          <article
            key={field.title}
            className="bg-white dark:bg-zinc-950 p-6 md:p-8 flex flex-col gap-4"
          >
            {field.imageUrl ? (
              <div className="relative w-full aspect-[16/9] overflow-hidden bg-zinc-100 dark:bg-zinc-900">
                <OptimizedImage
                  src={field.imageUrl}
                  alt={field.title}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
            ) : null}
            <span className="font-mono text-xs font-bold text-accent-red">
              {String(i + 1).padStart(2, "0")}
            </span>
            <h3 className="text-lg font-bold text-zinc-950 dark:text-white font-heading">
              {field.title}
            </h3>
            {field.description ? (
              <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {field.description}
              </p>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  );
}
