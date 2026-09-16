import { Link } from 'react-router-dom';
import { ChevronLeft, Clock } from 'lucide-react';
import { useCategories } from '@/features/categories/hooks';
import { useViewMode } from '@/hooks/useViewMode';
import { useScrollMemory } from '@/hooks/useScrollMemory';
import { CategoryCollection } from '@/components/shared/CategoryCollection';
import { ViewToggle } from '@/components/shared/ViewToggle';
import { formatNumber } from '@/lib/utils';

export function TemporaryPage() {
  const [viewMode, setViewMode] = useViewMode();
  const { data, isLoading } = useCategories({ temporary: 'true', limit: 500 });
  useScrollMemory(!isLoading);

  const categories = data?.data ?? [];

  return (
    <div className="space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ChevronLeft className="h-4 w-4" /> На главную
      </Link>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight sm:text-3xl">
            <Clock className="h-6 w-6 text-warning" /> Временное хранение
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Категорий: <span className="font-semibold text-foreground">{formatNumber(categories.length)}</span>
          </p>
        </div>
        <ViewToggle mode={viewMode} onChange={setViewMode} />
      </div>

      <CategoryCollection
        categories={categories}
        mode={viewMode}
        isLoading={isLoading}
        linkState={{ fromList: true }}
        emptyTitle="Нет категорий временного хранения"
        emptyDescription="Отметьте категорию флажком «Временное хранение» в админ-панели."
      />
    </div>
  );
}
