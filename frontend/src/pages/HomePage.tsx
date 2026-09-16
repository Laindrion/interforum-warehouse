import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Boxes, Layers, PackageCheck } from 'lucide-react';
import { statsApi } from '@/lib/services';
import { useCategories } from '@/features/categories/hooks';
import { useDebounce } from '@/hooks/useDebounce';
import { useViewMode } from '@/hooks/useViewMode';
import { useScrollMemory } from '@/hooks/useScrollMemory';
import { CategoryCollection } from '@/components/shared/CategoryCollection';
import { TemporaryRow } from '@/components/shared/TemporaryRow';
import { ViewToggle } from '@/components/shared/ViewToggle';
import { SearchBar } from '@/components/shared/SearchBar';
import { Card, CardContent } from '@/components/ui/card';
import { formatNumber } from '@/lib/utils';

function StatCard({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  accent: string;
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-5">
        <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${accent}`}>{icon}</div>
        <div>
          <p className="text-3xl font-bold leading-tight">{value}</p>
          <p className="text-sm text-muted-foreground">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export function HomePage() {
  // Search lives in the URL (?q=…) so Back restores it automatically.
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('q') ?? '';
  const setSearch = (value: string) => {
    setSearchParams(value ? { q: value } : {}, { replace: true });
  };
  const debouncedSearch = useDebounce(search, 300);

  const [viewMode, setViewMode] = useViewMode();

  const { data: stats } = useQuery({
    queryKey: ['stats', 'dashboard'],
    queryFn: statsApi.dashboard,
  });

  // Main grid: everything EXCEPT temporary-storage categories.
  const { data: mainData, isLoading: mainLoading } = useCategories({
    search: debouncedSearch || undefined,
    temporary: 'false',
    limit: 200,
  });

  // Bottom strip: temporary-storage categories.
  const { data: tempData, isLoading: tempLoading } = useCategories({
    temporary: 'true',
    limit: 200,
  });

  const categories = mainData?.data ?? [];
  const temporary = tempData?.data ?? [];

  // Only restore scroll once the categories are actually rendered.
  useScrollMemory(!mainLoading);

  const statCards = useMemo(
    () => [
      {
        icon: <Layers className="h-6 w-6 text-primary" />,
        label: 'Категории',
        value: formatNumber(stats?.totalCategories ?? 0),
        accent: 'bg-primary/10',
      },
      {
        icon: <Boxes className="h-6 w-6 text-success" />,
        label: 'Позиций мебели',
        value: formatNumber(stats?.totalFurniture ?? 0),
        accent: 'bg-success/10',
      },
      {
        icon: <PackageCheck className="h-6 w-6 text-primary" />,
        label: 'Всего единиц',
        value: formatNumber(stats?.totalUnits ?? 0),
        accent: 'bg-primary/10',
      },
    ],
    [stats]
  );

  return (
    <div className="space-y-10">
      {/* Заголовок */}
      <section className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Категории мебели</h1>
        <p className="max-w-2xl text-base text-muted-foreground">
          Просматривайте склад по категориям. Количество позиций обновляется из базы данных в реальном времени.
        </p>
      </section>

      {/* Статистика */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {statCards.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </section>

      {/* Поиск + переключатель вида */}
      <section className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Поиск категорий…"
            className="w-full sm:max-w-md"
          />
          <ViewToggle mode={viewMode} onChange={setViewMode} />
        </div>
        <p className="text-sm text-muted-foreground">
          Категорий:{' '}
          <span className="font-semibold text-foreground">
            {formatNumber(mainData?.pagination.total ?? categories.length)}
          </span>
        </p>
      </section>

      {/* Категории (без временного хранения) */}
      <section>
        <CategoryCollection
          categories={categories}
          mode={viewMode}
          isLoading={mainLoading}
          linkState={{ fromList: true }}
          emptyDescription={
            debouncedSearch
              ? `Нет категорий по запросу «${debouncedSearch}».`
              : 'Категории появятся здесь после того, как администратор их добавит.'
          }
        />
      </section>

      {/* Временное хранение — внизу страницы */}
      {!tempLoading && <TemporaryRow categories={temporary} />}
    </div>
  );
}
