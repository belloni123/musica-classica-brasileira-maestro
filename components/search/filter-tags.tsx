import Link from "next/link";
import { X } from "lucide-react";
import type { FilterTag } from "@/lib/catalog/filter-tags";

export function FilterTags({ tags }: { tags: FilterTag[] }) {
  if (!tags.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm" aria-label="Filtros em uso">
      <span className="text-[var(--muted-foreground)]">Filtros:</span>
      {tags.map((tag) => (
        <Link
          aria-label={`Remover filtro ${tag.label}`}
          className="inline-flex items-center gap-1 rounded-full border border-[var(--border-strong)] bg-white px-3 py-1 hover:bg-[var(--muted)]"
          href={tag.href}
          key={tag.key}
        >
          {tag.label}
          <X size={14} aria-hidden="true" />
        </Link>
      ))}
    </div>
  );
}
