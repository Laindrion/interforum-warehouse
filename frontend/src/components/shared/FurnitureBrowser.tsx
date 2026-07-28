import { useState } from 'react';
import { ArrowUpDown, Crown } from 'lucide-react';
import { useFurnitureList } from '@/features/furniture/hooks';
import { useDebounce } from '@/hooks/useDebounce';
import { FurnitureCard, FurnitureCardSkeleton } from '@/components/shared/FurnitureCard';
import { SearchBar } from '@/components/shared/SearchBar';
import { CategorySelect } from '@/components/shared/CategorySelect';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { Pagination } from '@/components/shared/Pagination';
import { EmptyState } from '@/components/shared/EmptyState';
import { formatNumber } from '@/lib/utils';
import type { FurnitureFilters } from '@/types';

const SORT_OPTIONS = [
  { value: 'createdAt:desc', label: 'Сначала новые' },
  { value: 'createdAt:asc', label: 'Сначала старые' },
  { value: 'name:asc', label: 'Название (А–Я)' },
  { value: 'name:desc', label: 'Название (Я–А)' },
  { value: 'quantity:desc', label: 'Количество (по убыванию)' },
  { value: 'quantity:asc', label: 'Количество (по возрастанию)' },
];

const MANAGEMENT_OPTIONS = [
  { value: 'all', label: 'Вся мебель' },
  { value: 'management', label: 'Мебель руководства' },
  { value: 'without', label: 'Без отметки руководства' },
];

interface FurnitureBrowserProps {
  /** Если задано, категория фиксирована и её фильтр скрыт. */
  fixedCategoryId?: number;
  showCategoryFilter?: boolean;
  pageSize?: number;
}

export function FurnitureBrowser({
  fixedCategoryId,
  showCategoryFilter = true,
  pageSize = 12,
}: FurnitureBrowserProps) {
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState<number | null>(fixedCategoryId ?? null);
  const [managementFilter, setManagementFilter] = useState('all');
  const [sort, setSort] = useState('createdAt:desc');
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 350);
  const [sortBy, sortDir] = sort.split(':') as [FurnitureFilters['sortBy'], FurnitureFilters['sortDir']];

  const filters: FurnitureFilters = {
    search: debouncedSearch || undefined,
    categoryId: fixedCategoryId ?? categoryId ?? undefined,
    isManagement:
      managementFilter === 'management' ? true : managementFilter === 'without' ? false : undefined,
    sortBy,
    sortDir,
    page,
    limit: pageSize,
  };

  const { data, isLoading, isFetching } = useFurnitureList(filters);
  const items = data?.data ?? [];

  const resetPage = () => setPage(1);

  return (
    <div className="space-y-6">
      {/* Панель фильтров */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:flex-wrap sm:items-center">
        <SearchBar
          value={search}
          onChange={(v) => {
            setSearch(v);
            resetPage();
          }}
          placeholder="Поиск по названию…"
          className="w-full sm:max-w-xs"
        />
        {showCategoryFilter && !fixedCategoryId && (
          <div className="w-full sm:w-52">
            <CategorySelect
              value={categoryId}
              onChange={(v) => {
                setCategoryId(v);
                resetPage();
              }}
              placeholder="Все категории"
            />
          </div>
        )}
        <div className="flex w-full items-center gap-2 sm:w-56">
          <Crown className="hidden h-4 w-4 shrink-0 text-muted-foreground sm:block" />
          <SearchableSelect
            options={MANAGEMENT_OPTIONS}
            value={managementFilter}
            onChange={(v) => {
              setManagementFilter((v as string) ?? 'all');
              resetPage();
            }}
            placeholder="Вся мебель"
            clearable={false}
          />
        </div>
        <div className="flex w-full items-center gap-2 sm:ml-auto sm:w-60">
          <ArrowUpDown className="hidden h-4 w-4 shrink-0 text-muted-foreground sm:block" />
          <SearchableSelect
            options={SORT_OPTIONS}
            value={sort}
            onChange={(v) => setSort((v as string) ?? 'createdAt:desc')}
            placeholder="Сортировка"
            clearable={false}
          />
        </div>
      </div>

      {/* Живой счётчик — обновляется при поиске и фильтрации */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        <span className="text-muted-foreground">
          Позиций:{' '}
          <span className="font-semibold text-foreground">
            {formatNumber(data?.pagination.total ?? 0)}
          </span>
        </span>
        <span className="text-muted-foreground">
          Единиц:{' '}
          <span className="font-semibold text-foreground">
            {formatNumber(data?.summary.totalUnits ?? 0)}
          </span>
        </span>
      </div>

      {/* Результаты */}
      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: pageSize }).map((_, i) => (
            <FurnitureCardSkeleton key={i} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title="Мебель не найдена"
          description="Попробуйте изменить поиск или фильтры."
        />
      ) : (
        <div
          className={`grid grid-cols-2 gap-4 transition-opacity md:grid-cols-3 lg:grid-cols-4 ${
            isFetching ? 'opacity-60' : ''
          }`}
        >
          {items.map((furniture) => (
            <FurnitureCard key={furniture.id} furniture={furniture} />
          ))}
        </div>
      )}

      {data && <Pagination pagination={data.pagination} onPageChange={setPage} />}
    </div>
  );
}
