import { Link } from 'react-router-dom';
import { LazyImage } from './LazyImage';
import { formatNumber } from '@/lib/utils';
import type { Category } from '@/types';

export function CategoryCard({ category }: { category: Category }) {
  return (
    <Link
      to={`/categories/${category.id}`}
      className="group flex flex-col items-center gap-3 rounded-xl p-4 text-center transition-colors hover:bg-accent/50"
    >
      <div className="relative h-32 w-32 overflow-hidden rounded-full border-4 border-background shadow-md ring-1 ring-border transition-transform duration-300 group-hover:scale-105 sm:h-36 sm:w-36">
        <LazyImage
          src={category.image}
          alt={category.name}
          className="h-full w-full"
          fallbackClassName="h-full w-full rounded-full"
        />
      </div>
      <div>
        <h3 className="font-semibold text-foreground">{category.name}</h3>
        <p className="text-sm text-muted-foreground">
          {formatNumber(category.furnitureCount)} шт.
        </p>
      </div>
    </Link>
  );
}

export function CategoryCardSkeleton() {
  return (
    <div className="flex flex-col items-center gap-3 p-4">
      <div className="h-32 w-32 rounded-full skeleton sm:h-36 sm:w-36" />
      <div className="h-4 w-24 rounded skeleton" />
      <div className="h-3 w-16 rounded skeleton" />
    </div>
  );
}
