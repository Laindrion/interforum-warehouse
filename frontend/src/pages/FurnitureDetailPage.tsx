import { useParams, Link } from 'react-router-dom';
import { ChevronLeft, Package, Ruler, CalendarDays, Layers } from 'lucide-react';
import { useFurniture } from '@/features/furniture/hooks';
import { ImageGallery } from '@/components/shared/ImageGallery';
import { ManagementBadge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDate, formatNumber } from '@/lib/utils';

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 border-b border-border py-3 last:border-0">
      <span className="mt-0.5 text-muted-foreground">{icon}</span>
      <div className="flex-1">
        <p className="text-sm uppercase tracking-wide text-muted-foreground">{label}</p>
        <p className="text-base font-medium">{value}</p>
      </div>
    </div>
  );
}

export function FurnitureDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: furniture, isLoading, isError } = useFurniture(Number(id));

  if (isError) {
    return (
      <div className="py-16 text-center">
        <p className="text-destructive">Мебель не найдена.</p>
        <Link to="/" className="mt-2 inline-block text-sm text-primary hover:underline">
          На главную
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to={furniture?.category ? `/categories/${furniture.category.id}` : '/'}
        className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ChevronLeft className="h-4 w-4" /> Назад
      </Link>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Галерея */}
        <div>
          {isLoading ? (
            <Skeleton className="aspect-square w-full rounded-xl" />
          ) : (
            <ImageGallery images={furniture!.images} alt={furniture!.name} />
          )}
        </div>

        {/* Информация */}
        <div className="space-y-6">
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-8 w-2/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>
          ) : (
            furniture && (
              <>
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{furniture.name}</h1>
                    {furniture.isManagement && <ManagementBadge />}
                  </div>
                  {furniture.description && (
                    <p className="text-base text-muted-foreground">{furniture.description}</p>
                  )}

                  {/* Количество — крупно */}
                  <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
                    <Package className="h-8 w-8 text-primary" />
                    <div>
                      <p className="text-sm uppercase tracking-wide text-muted-foreground">В наличии</p>
                      <p className="text-3xl font-bold leading-none text-primary">
                        {formatNumber(furniture.quantity)} <span className="text-lg">шт.</span>
                      </p>
                    </div>
                  </div>
                </div>

                <Card>
                  <CardContent className="p-5">
                    <DetailRow
                      icon={<Layers className="h-4 w-4" />}
                      label="Категория"
                      value={
                        furniture.category ? (
                          <Link to={`/categories/${furniture.category.id}`} className="text-primary hover:underline">
                            {furniture.category.name}
                          </Link>
                        ) : (
                          '—'
                        )
                      }
                    />
                    <DetailRow
                      icon={<Package className="h-4 w-4" />}
                      label="Количество"
                      value={`${formatNumber(furniture.quantity)} шт.`}
                    />
                    <DetailRow
                      icon={<Ruler className="h-4 w-4" />}
                      label="Размер"
                      value={furniture.size ?? '—'}
                    />
                    <DetailRow
                      icon={<CalendarDays className="h-4 w-4" />}
                      label="Дата добавления"
                      value={formatDate(furniture.createdAt)}
                    />
                  </CardContent>
                </Card>
              </>
            )
          )}
        </div>
      </div>
    </div>
  );
}
