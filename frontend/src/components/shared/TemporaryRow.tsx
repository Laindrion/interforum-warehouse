import { Link } from 'react-router-dom';
import { Clock, ArrowRight } from 'lucide-react';
import { LazyImage } from './LazyImage';
import { formatNumber } from '@/lib/utils';
import type { Category } from '@/types';

/**
 * Horizontal "Временное хранение" strip shown at the bottom of the home page.
 * Each item is a round image + name + count. A "Перейти в список" link opens
 * the full temporary-storage list.
 */
export function TemporaryRow({ categories }: { categories: Category[] }) {
  if (categories.length === 0) return null;

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Clock className="h-5 w-5 text-warning" /> Временное хранение
        </h2>
        <Link
          to="/temporary"
          className="flex shrink-0 items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          Перейти в список <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="scrollbar-thin flex gap-5 overflow-x-auto pb-2">
        {categories.map((c) => (
          <Link
            key={c.id}
            to={`/categories/${c.id}`}
            state={{ fromList: true }}
            className="group flex w-28 shrink-0 flex-col items-center gap-2 text-center"
          >
            <div className="h-24 w-24 overflow-hidden rounded-full bg-primary/5 ring-1 ring-border transition-transform group-hover:scale-105">
              <LazyImage src={c.image} alt={c.name} className="h-full w-full" fallbackClassName="h-full w-full rounded-full text-primary" />
            </div>
            <div>
              <p className="line-clamp-2 text-xs font-medium leading-tight">{c.name}</p>
              <p className="text-xs text-muted-foreground">{formatNumber(c.furnitureCount)} шт.</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
