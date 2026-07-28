import { useState } from 'react';
import { Plus, Pencil, Trash2, Download, Boxes } from 'lucide-react';
import { useFurnitureList, useFurnitureMutations } from '@/features/furniture/hooks';
import { useDebounce } from '@/hooks/useDebounce';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ManagementBadge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog } from '@/components/ui/dialog';
import { LazyImage } from '@/components/shared/LazyImage';
import { SearchBar } from '@/components/shared/SearchBar';
import { CategorySelect } from '@/components/shared/CategorySelect';
import { Pagination } from '@/components/shared/Pagination';
import { EmptyState } from '@/components/shared/EmptyState';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { FurnitureForm } from '@/features/admin/FurnitureForm';
import { ExportDialog } from '@/features/admin/ExportDialog';
import { useToast } from '@/components/ui/toast';
import { getApiErrorMessage } from '@/lib/api';
import { formatNumber } from '@/lib/utils';
import type { Furniture, FurnitureFilters } from '@/types';

export function AdminFurniturePage() {
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const debounced = useDebounce(search, 350);
  const { toast } = useToast();

  const filters: FurnitureFilters = {
    search: debounced || undefined,
    categoryId: categoryId ?? undefined,
    page,
    limit: 10,
  };

  const { data, isLoading } = useFurnitureList(filters);
  const { remove } = useFurnitureMutations();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Furniture | null>(null);
  const [deleting, setDeleting] = useState<Furniture | null>(null);
  const [exportOpen, setExportOpen] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (item: Furniture) => {
    setEditing(item);
    setFormOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await remove.mutateAsync(deleting.id);
      toast('Мебель удалена', 'success');
      setDeleting(null);
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const items = data?.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Мебель</h1>
          <p className="text-muted-foreground">Управление позициями склада.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setExportOpen(true)} className="gap-2">
            <Download className="h-4 w-4" /> Экспорт
          </Button>
          <Button onClick={openCreate} className="gap-2">
            <Plus className="h-4 w-4" /> Добавить мебель
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <SearchBar
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Поиск по названию…"
          className="sm:max-w-sm"
        />
        <div className="sm:w-56">
          <CategorySelect
            value={categoryId}
            onChange={(v) => {
              setCategoryId(v);
              setPage(1);
            }}
            placeholder="Все категории"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        <span className="text-muted-foreground">
          Позиций:{' '}
          <span className="font-semibold text-foreground">{formatNumber(data?.pagination.total ?? 0)}</span>
        </span>
        <span className="text-muted-foreground">
          Единиц:{' '}
          <span className="font-semibold text-foreground">{formatNumber(data?.summary.totalUnits ?? 0)}</span>
        </span>
      </div>

      <Card>
        {isLoading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={<Boxes className="h-8 w-8" />}
            title="Мебель не найдена"
            description="Добавьте первую позицию или измените фильтры."
            action={
              <Button onClick={openCreate} className="gap-2">
                <Plus className="h-4 w-4" /> Добавить мебель
              </Button>
            }
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Фото</TableHead>
                <TableHead>Название</TableHead>
                <TableHead className="hidden md:table-cell">Категория</TableHead>
                <TableHead>Кол-во</TableHead>
                <TableHead className="hidden sm:table-cell">Размер</TableHead>
                <TableHead className="hidden lg:table-cell">Отметка</TableHead>
                <TableHead className="text-right">Действия</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <div className="h-11 w-11 overflow-hidden rounded-md ring-1 ring-border">
                      <LazyImage src={item.images[0]?.url} alt={item.name} className="h-full w-full" />
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">{item.name}</TableCell>
                  <TableCell className="hidden text-muted-foreground md:table-cell">
                    {item.category?.name ?? '—'}
                  </TableCell>
                  <TableCell>
                    <span className="text-lg font-bold text-primary">{formatNumber(item.quantity)}</span>
                    <span className="ml-1 text-sm text-muted-foreground">шт.</span>
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground sm:table-cell">
                    {item.size ?? '—'}
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    {item.isManagement ? <ManagementBadge /> : <span className="text-muted-foreground">—</span>}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(item)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeleting(item)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      {data && <Pagination pagination={data.pagination} onPageChange={setPage} />}

      <Dialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Редактировать мебель' : 'Новая мебель'}
        className="max-w-2xl"
      >
        <FurnitureForm
          furniture={editing}
          onSuccess={() => setFormOpen(false)}
          onCancel={() => setFormOpen(false)}
        />
      </Dialog>

      <ExportDialog open={exportOpen} onClose={() => setExportOpen(false)} />

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        title="Удалить мебель?"
        description={`Позиция «${deleting?.name}» будет удалена со склада.`}
        confirmLabel="Удалить"
        loading={remove.isPending}
      />
    </div>
  );
}
