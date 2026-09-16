import { useState } from 'react';
import { Plus, Pencil, Trash2, Layers, Clock } from 'lucide-react';
import { useCategories, useCategoryMutations } from '@/features/categories/hooks';
import { useDebounce } from '@/hooks/useDebounce';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog } from '@/components/ui/dialog';
import { LazyImage } from '@/components/shared/LazyImage';
import { SearchBar } from '@/components/shared/SearchBar';
import { Pagination } from '@/components/shared/Pagination';
import { EmptyState } from '@/components/shared/EmptyState';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { CategoryForm } from '@/features/admin/CategoryForm';
import { useToast } from '@/components/ui/toast';
import { getApiErrorMessage } from '@/lib/api';
import { formatNumber } from '@/lib/utils';
import type { Category } from '@/types';

export function AdminCategoriesPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const debounced = useDebounce(search, 300);

  const { data, isLoading } = useCategories({ search: debounced || undefined, page, limit: 10 });
  const { remove } = useCategoryMutations();
  const { toast } = useToast();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (category: Category) => {
    setEditing(category);
    setFormOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await remove.mutateAsync(deleting.id);
      toast('Категория удалена', 'success');
      setDeleting(null);
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const categories = data?.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Категории</h1>
          <p className="text-muted-foreground">Управление категориями мебели.</p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="h-4 w-4" /> Добавить категорию
        </Button>
      </div>

      <SearchBar
        value={search}
        onChange={(v) => {
          setSearch(v);
          setPage(1);
        }}
        placeholder="Поиск категорий…"
        className="max-w-sm"
      />

      <div className="text-sm text-muted-foreground">
        Категорий:{' '}
        <span className="font-semibold text-foreground">{formatNumber(data?.pagination.total ?? 0)}</span>
      </div>

      <Card>
        {isLoading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <EmptyState
            icon={<Layers className="h-8 w-8" />}
            title="Категорий нет"
            description="Создайте первую категорию, чтобы начать."
            action={
              <Button onClick={openCreate} className="gap-2">
                <Plus className="h-4 w-4" /> Добавить категорию
              </Button>
            }
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Фото</TableHead>
                <TableHead>Название</TableHead>
                <TableHead className="hidden md:table-cell">Описание</TableHead>
                <TableHead>Позиций</TableHead>
                <TableHead className="text-right">Действия</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories.map((category) => (
                <TableRow key={category.id}>
                  <TableCell>
                    <div className="h-11 w-11 overflow-hidden rounded-full ring-1 ring-border">
                      <LazyImage src={category.image} alt={category.name} className="h-full w-full" />
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">
                    <span className="flex items-center gap-2">
                      {category.name}
                      {category.isTemporary && (
                        <Badge variant="warning" className="gap-1">
                          <Clock className="h-3 w-3" /> Врем.
                        </Badge>
                      )}
                    </span>
                  </TableCell>
                  <TableCell className="hidden max-w-xs truncate text-muted-foreground md:table-cell">
                    {category.description || '—'}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{category.furnitureCount}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(category)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeleting(category)}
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

      {data && (
        <Pagination pagination={data.pagination} onPageChange={setPage} />
      )}

      <Dialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Редактировать категорию' : 'Новая категория'}
      >
        <CategoryForm
          category={editing}
          onSuccess={() => setFormOpen(false)}
          onCancel={() => setFormOpen(false)}
        />
      </Dialog>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        title="Удалить категорию?"
        description={`Категория «${deleting?.name}» будет удалена. Категорию, в которой ещё есть мебель, удалить нельзя.`}
        confirmLabel="Удалить"
        loading={remove.isPending}
      />
    </div>
  );
}
