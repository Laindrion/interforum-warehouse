import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Boxes, Layers, PackageCheck } from 'lucide-react';
import { statsApi } from '@/lib/services';
import { useCategories } from '@/features/categories/hooks';
import { useDebounce } from '@/hooks/useDebounce';
import { CategoryCard, CategoryCardSkeleton } from '@/components/shared/CategoryCard';
import { SearchBar } from '@/components/shared/SearchBar';
import { EmptyState } from '@/components/shared/EmptyState';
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
   const [search, setSearch] = useState('');
   const debouncedSearch = useDebounce(search, 300);

   const { data: stats } = useQuery({
      queryKey: ['stats', 'dashboard'],
      queryFn: statsApi.dashboard,
   });

   const { data: categoriesData, isLoading } = useCategories({
      search: debouncedSearch || undefined,
      limit: 100,
   });

   const categories = categoriesData?.data ?? [];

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
         {/* Статистика */}
         <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {statCards.map((s) => (
               <StatCard key={s.label} {...s} />
            ))}
         </section>

         {/* Поиск */}
         <section className="space-y-2">
            <SearchBar
               value={search}
               onChange={setSearch}
               placeholder="Поиск категорий…"
               className="max-w-md"
            />
            <p className="text-sm text-muted-foreground">
               Категорий:{' '}
               <span className="font-semibold text-foreground">
                  {formatNumber(categoriesData?.pagination.total ?? categories.length)}
               </span>
            </p>
         </section>

         {/* Сетка категорий */}
         <section>
            {isLoading ? (
               <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                  {Array.from({ length: 10 }).map((_, i) => (
                     <CategoryCardSkeleton key={i} />
                  ))}
               </div>
            ) : categories.length === 0 ? (
               <EmptyState
                  icon={<Layers className="h-8 w-8" />}
                  title="Категории не найдены"
                  description={
                     debouncedSearch
                        ? `Нет категорий по запросу «${debouncedSearch}».`
                        : 'Категории появятся здесь после того, как администратор их добавит.'
                  }
               />
            ) : (
               <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                  {categories.map((category) => (
                     <CategoryCard key={category.id} category={category} />
                  ))}
               </div>
            )}
         </section>
      </div>
   );
}
