import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Pagination as PaginationMeta } from '@/types';

interface PaginationProps {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
}

export function Pagination({ pagination, onPageChange }: PaginationProps) {
  const { page, totalPages, total, hasNext, hasPrev } = pagination;
  if (totalPages <= 1) return null;

  // Compact page window.
  const pages: number[] = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(totalPages, start + 4);
  for (let i = start; i <= end; i++) pages.push(i);

  return (
    <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
      <p className="text-sm text-muted-foreground">
        Стр. {page} из {totalPages} · {total} шт.
      </p>
      <div className="flex items-center gap-1">
        <Button variant="outline" size="icon" disabled={!hasPrev} onClick={() => onPageChange(page - 1)}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        {start > 1 && (
          <Button variant="ghost" size="icon" onClick={() => onPageChange(1)}>
            1
          </Button>
        )}
        {start > 2 && <span className="px-1 text-muted-foreground">…</span>}
        {pages.map((p) => (
          <Button
            key={p}
            variant={p === page ? 'default' : 'ghost'}
            size="icon"
            onClick={() => onPageChange(p)}
          >
            {p}
          </Button>
        ))}
        {end < totalPages - 1 && <span className="px-1 text-muted-foreground">…</span>}
        {end < totalPages && (
          <Button variant="ghost" size="icon" onClick={() => onPageChange(totalPages)}>
            {totalPages}
          </Button>
        )}
        <Button variant="outline" size="icon" disabled={!hasNext} onClick={() => onPageChange(page + 1)}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
