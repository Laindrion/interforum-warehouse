import { Layers } from 'lucide-react';
import { CategoryCard, CategoryRow, CategoryCardSkeleton } from './CategoryCard';
import { EmptyState } from './EmptyState';
import type { ViewMode } from '@/hooks/useViewMode';
import type { Category } from '@/types';

interface Props {
  categories: Category[];
  mode: ViewMode;
  isLoading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  /** Passed to each card as router state (enables Back-to-search). */
  linkState?: unknown;
  skeletonCount?: number;
}

export function CategoryCollection({
  categories,
  mode,
  isLoading = false,
  emptyTitle = 'Категории не найдены',
  emptyDescription,
  linkState,
  skeletonCount = 10,
}: Props) {
  if (isLoading) {
    return mode === 'grid' ? (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {Array.from({ length: skeletonCount }).map((_, i) => (
          <CategoryCardSkeleton key={i} />
        ))}
      </div>
    ) : (
      <div className="space-y-2">
        {Array.from({ length: skeletonCount }).map((_, i) => (
          <div key={i} className="h-[72px] w-full rounded-xl skeleton" />
        ))}
      </div>
    );
  }

  if (categories.length === 0) {
    return (
      <EmptyState icon={<Layers className="h-8 w-8" />} title={emptyTitle} description={emptyDescription} />
    );
  }

  return mode === 'grid' ? (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {categories.map((c) => (
        <CategoryCard key={c.id} category={c} state={linkState} />
      ))}
    </div>
  ) : (
    <div className="space-y-2">
      {categories.map((c) => (
        <CategoryRow key={c.id} category={c} state={linkState} />
      ))}
    </div>
  );
}
