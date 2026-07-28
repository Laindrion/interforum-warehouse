import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ScrollText } from 'lucide-react';
import { statsApi } from '@/lib/services';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Pagination } from '@/components/shared/Pagination';
import { EmptyState } from '@/components/shared/EmptyState';
import { formatDate } from '@/lib/utils';
import type { AuditEntry } from '@/types';

const ACTION_VARIANT: Record<AuditEntry['action'], 'success' | 'default' | 'destructive'> = {
  create: 'success',
  update: 'default',
  delete: 'destructive',
};

const ACTION_LABEL: Record<AuditEntry['action'], string> = {
  create: 'Создание',
  update: 'Изменение',
  delete: 'Удаление',
};

const ENTITY_LABEL: Record<AuditEntry['entity'], string> = {
  category: 'категория',
  furniture: 'мебель',
};

function describe(entry: AuditEntry): string {
  const meta = entry.metadata as { name?: string } | null;
  const label = ENTITY_LABEL[entry.entity] ?? entry.entity;
  const name = meta?.name ? ` «${meta.name}»` : '';
  return `${label}${name}${entry.entityId ? ` (#${entry.entityId})` : ''}`;
}

export function AuditPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({
    queryKey: ['stats', 'audit', page],
    queryFn: () => statsApi.audit({ page, limit: 20 }),
    placeholderData: (prev) => prev,
  });

  const entries = data?.data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Журнал действий</h1>
        <p className="text-muted-foreground">Записи всех изменений, внесённых администраторами.</p>
      </div>

      <Card>
        {isLoading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : entries.length === 0 ? (
          <EmptyState
            icon={<ScrollText className="h-8 w-8" />}
            title="Пока нет активности"
            description="Здесь будут отображаться изменения, сделанные администраторами."
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Действие</TableHead>
                <TableHead>Объект</TableHead>
                <TableHead className="hidden sm:table-cell">Пользователь</TableHead>
                <TableHead className="text-right">Когда</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell>
                    <Badge variant={ACTION_VARIANT[entry.action]}>
                      {ACTION_LABEL[entry.action] ?? entry.action}
                    </Badge>
                  </TableCell>
                  <TableCell className="capitalize">{describe(entry)}</TableCell>
                  <TableCell className="hidden text-muted-foreground sm:table-cell">
                    {entry.username ?? 'система'}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground">
                    {formatDate(entry.createdAt)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      {data && <Pagination pagination={data.pagination} onPageChange={setPage} />}
    </div>
  );
}
