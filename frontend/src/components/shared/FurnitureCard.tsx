import { Link } from 'react-router-dom';
import { Ruler, Package } from 'lucide-react';
import { LazyImage } from './LazyImage';
import { ManagementBadge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { formatNumber } from '@/lib/utils';
import type { Furniture } from '@/types';

export function FurnitureCard({ furniture }: { furniture: Furniture }) {
  const cover = furniture.images[0]?.url ?? null;

  return (
    <Link to={`/furniture/${furniture.id}`} className="group block">
      <Card className="h-full overflow-hidden transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-md">
        <div className="relative aspect-[4/3] w-full">
          <LazyImage src={cover} alt={furniture.name} className="h-full w-full" />
          {furniture.isManagement && (
            <div className="absolute left-2 top-2">
              <ManagementBadge />
            </div>
          )}
        </div>
        <div className="space-y-3 p-4">
          <h3 className="line-clamp-1 text-base font-semibold text-foreground">{furniture.name}</h3>

          {/* Количество — крупно и заметно */}
          <div className="flex items-center gap-2">
            <Package className="h-5 w-5 text-primary" />
            <span className="text-2xl font-bold leading-none text-primary">
              {formatNumber(furniture.quantity)}
            </span>
            <span className="text-sm text-muted-foreground">шт.</span>
          </div>

          {furniture.size && (
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Ruler className="h-4 w-4 shrink-0" /> {furniture.size}
            </p>
          )}
        </div>
      </Card>
    </Link>
  );
}

export function FurnitureCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <div className="aspect-[4/3] w-full skeleton" />
      <div className="space-y-3 p-4">
        <div className="h-5 w-3/4 rounded skeleton" />
        <div className="h-7 w-1/2 rounded skeleton" />
        <div className="h-4 w-2/3 rounded skeleton" />
      </div>
    </Card>
  );
}
