import { useParams, Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { useCategory } from '@/features/categories/hooks';
import { FurnitureBrowser } from '@/components/shared/FurnitureBrowser';
import { LazyImage } from '@/components/shared/LazyImage';
import { Skeleton } from '@/components/ui/skeleton';
import { formatNumber } from '@/lib/utils';

export function CategoryPage() {
  const { id } = useParams<{ id: string }>();
  const categoryId = Number(id);
  const { data: category, isLoading, isError } = useCategory(categoryId);

  return (
    <div className="space-y-8">
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ChevronLeft className="h-4 w-4" /> Все категории
      </Link>

      <div className="flex items-center gap-5">
        {isLoading ? (
          <>
            <Skeleton className="h-24 w-24 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-7 w-48" />
              <Skeleton className="h-4 w-64" />
            </div>
          </>
        ) : isError || !category ? (
          <p className="text-destructive">Категория не найдена.</p>
        ) : (
          <>
            <div className="h-24 w-24 shrink-0 overflow-hidden rounded-full ring-1 ring-border">
              <LazyImage src={category.image} alt={category.name} className="h-full w-full" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{category.name}</h1>
              {category.description && (
                <p className="mt-1 max-w-2xl text-muted-foreground">{category.description}</p>
              )}
              <p className="mt-1 text-sm text-muted-foreground">
                {formatNumber(category.furnitureCount)} шт. в этой категории
              </p>
            </div>
          </>
        )}
      </div>

      {!isError && <FurnitureBrowser fixedCategoryId={categoryId} showCategoryFilter={false} />}
    </div>
  );
}
