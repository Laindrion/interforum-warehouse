import { Link } from 'react-router-dom';
import { Clock, ChevronRight } from 'lucide-react';
import { LazyImage } from './LazyImage';
import { formatNumber } from '@/lib/utils';
import type { Category } from '@/types';

/**
 * Grid card. Icons are intentionally compact (h-20/h-24) per the requested
 * design. When `to` is provided the whole card is a link that preserves the
 * caller's location state (used for "back to search" behaviour).
 */
export function CategoryCard({
  category,
  state,
}: {
  category: Category;
  state?: unknown;
}) {
  return (
    <Link
      to={`/categories/${category.id}`}
      state={state}
      className="group flex flex-col items-center gap-3 rounded-xl border border-border/60 bg-card p-4 text-center transition-all hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-primary/5 ring-1 ring-border transition-transform duration-300 group-hover:scale-105">
        <LazyImage
          src={category.image}
          alt={category.name}
          className="h-full w-full"
          fallbackClassName="h-full w-full rounded-full text-primary"
        />
      </div>
      <div className="space-y-1">
        <h3 className="line-clamp-2 text-sm font-semibold text-foreground">{category.name}</h3>
        <span className="inline-block rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">
          {formatNumber(category.furnitureCount)} шт.
        </span>
      </div>
    </Link>
  );
}

/** List-row variant of a category (for the Список view). */
export function CategoryRow({
  category,
  state,
}: {
  category: Category;
  state?: unknown;
}) {
  return (
    <Link
      to={`/categories/${category.id}`}
      state={state}
      className="group flex items-center gap-4 rounded-xl border border-border/60 bg-card p-3 transition-colors hover:bg-accent/50"
    >
      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full bg-primary/5 ring-1 ring-border">
        <LazyImage
          src={category.image}
          alt={category.name}
          className="h-full w-full"
          fallbackClassName="h-full w-full rounded-full text-primary"
        />
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="truncate font-semibold text-foreground">{category.name}</h3>
        {category.isTemporary && (
          <span className="mt-0.5 inline-flex items-center gap-1 text-xs text-warning">
            <Clock className="h-3 w-3" /> Временное хранение
          </span>
        )}
      </div>
      <span className="shrink-0 rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">
        {formatNumber(category.furnitureCount)} шт.
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

export function CategoryCardSkeleton() {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-border/60 p-4">
      <div className="h-20 w-20 rounded-full skeleton" />
      <div className="h-4 w-24 rounded skeleton" />
      <div className="h-3 w-16 rounded skeleton" />
    </div>
  );
}
