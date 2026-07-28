import { useMemo, useState } from 'react';
import { FileSpreadsheet, FileText, FileType, Download } from 'lucide-react';
import { Dialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { CheckboxList } from '@/components/ui/checkbox-list';
import { useCategoryOptions } from '@/features/categories/hooks';
import { useFurnitureList } from '@/features/furniture/hooks';
import { furnitureApi } from '@/lib/services';
import { useToast } from '@/components/ui/toast';
import { getApiErrorMessage } from '@/lib/api';
import { cn } from '@/lib/utils';
import type { ExportFormat } from '@/types';

const FORMATS: { value: ExportFormat; label: string; hint: string; icon: React.ReactNode }[] = [
  {
    value: 'docx',
    label: 'Word',
    hint: 'Каталог с фото',
    icon: <FileText className="h-5 w-5" />,
  },
  {
    value: 'pdf',
    label: 'PDF',
    hint: 'Каталог с фото',
    icon: <FileType className="h-5 w-5" />,
  },
  {
    value: 'xlsx',
    label: 'Excel',
    hint: 'Таблица',
    icon: <FileSpreadsheet className="h-5 w-5" />,
  },
];

const MANAGEMENT_CHOICES: { value: 'all' | 'only' | 'without'; label: string }[] = [
  { value: 'all', label: 'Вся мебель' },
  { value: 'only', label: 'Только мебель руководства' },
  { value: 'without', label: 'Без отметки руководства' },
];

const FILE_NAMES: Record<ExportFormat, string> = {
  docx: 'Каталог мебели.docx',
  pdf: 'Каталог мебели.pdf',
  xlsx: 'Мебель.xlsx',
};

interface ExportDialogProps {
  open: boolean;
  onClose: () => void;
}

export function ExportDialog({ open, onClose }: ExportDialogProps) {
  const { toast } = useToast();
  const [format, setFormat] = useState<ExportFormat>('docx');
  const [management, setManagement] = useState<'all' | 'only' | 'without'>('all');
  const [categoryIds, setCategoryIds] = useState<number[]>([]);
  const [furnitureIds, setFurnitureIds] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);

  const isManagement = management === 'all' ? undefined : management === 'only';

  const { data: categories, isLoading: categoriesLoading } = useCategoryOptions();

  // Items available for cherry-picking, narrowed by the choices above.
  const { data: furnitureData, isLoading: furnitureLoading } = useFurnitureList({
    categoryIds: categoryIds.length ? categoryIds : undefined,
    isManagement,
    limit: 100,
    sortBy: 'name',
    sortDir: 'asc',
  });

  const categoryOptions = useMemo(
    () => (categories ?? []).map((c) => ({ value: c.id, label: c.name })),
    [categories]
  );

  const furnitureOptions = useMemo(
    () =>
      (furnitureData?.data ?? []).map((f) => ({
        value: f.id,
        label: f.name,
        hint: `${f.quantity} шт.`,
      })),
    [furnitureData]
  );

  const totalMatching = furnitureData?.pagination.total ?? 0;
  const selectedCount = furnitureIds.length || totalMatching;

  const handleExport = async () => {
    setBusy(true);
    try {
      const blob = await furnitureApi.exportFile({
        format,
        // An empty selection means "everything matching the filters above".
        ids: furnitureIds.length ? furnitureIds : undefined,
        categoryIds: categoryIds.length ? categoryIds : undefined,
        isManagement,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = FILE_NAMES[format];
      a.click();
      URL.revokeObjectURL(url);
      toast('Файл сформирован', 'success');
      onClose();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} title="Экспорт" className="max-w-2xl">
      <div className="space-y-5">
        {/* Формат */}
        <div className="space-y-2">
          <Label>Формат файла</Label>
          <div className="grid grid-cols-3 gap-2">
            {FORMATS.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => setFormat(f.value)}
                className={cn(
                  'flex flex-col items-center gap-1 rounded-lg border p-3 text-sm transition-colors',
                  format === f.value
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border hover:bg-accent/50'
                )}
              >
                {f.icon}
                <span className="font-medium">{f.label}</span>
                <span className="text-xs text-muted-foreground">{f.hint}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Отметка руководства */}
        <div className="space-y-2">
          <Label>Мебель руководства</Label>
          <div className="grid gap-2 sm:grid-cols-3">
            {MANAGEMENT_CHOICES.map((choice) => (
              <label
                key={choice.value}
                className={cn(
                  'flex cursor-pointer items-center gap-2 rounded-lg border p-2.5 text-sm transition-colors',
                  management === choice.value
                    ? 'border-primary bg-primary/10'
                    : 'border-border hover:bg-accent/50'
                )}
              >
                <input
                  type="checkbox"
                  checked={management === choice.value}
                  onChange={() => {
                    setManagement(choice.value);
                    setFurnitureIds([]);
                  }}
                  className="h-4 w-4 cursor-pointer accent-primary"
                />
                <span>{choice.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Категории */}
        <div className="space-y-2">
          <Label>Категории</Label>
          <CheckboxList
            options={categoryOptions}
            selected={categoryIds}
            onChange={(next) => {
              setCategoryIds(next);
              setFurnitureIds([]);
            }}
            searchPlaceholder="Поиск категорий…"
            emptyText="Категории не найдены"
            loading={categoriesLoading}
            className="max-h-40"
          />
          <p className="text-xs text-muted-foreground">
            Ничего не отмечено — в файл попадут все категории.
          </p>
        </div>

        {/* Позиции мебели */}
        <div className="space-y-2">
          <Label>Позиции мебели</Label>
          <CheckboxList
            options={furnitureOptions}
            selected={furnitureIds}
            onChange={setFurnitureIds}
            searchPlaceholder="Поиск мебели…"
            emptyText="Мебель не найдена"
            loading={furnitureLoading}
            className="max-h-52"
          />
          <p className="text-xs text-muted-foreground">
            Ничего не отмечено — в файл попадёт вся мебель, подходящая под фильтры выше
            {totalMatching > furnitureOptions.length && ` (всего ${totalMatching} шт.)`}.
          </p>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
          <p className="text-sm text-muted-foreground">
            К экспорту: <span className="font-semibold text-foreground">{selectedCount}</span> поз.
          </p>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose} disabled={busy}>
              Отмена
            </Button>
            <Button onClick={handleExport} loading={busy} className="gap-2">
              <Download className="h-4 w-4" /> Скачать
            </Button>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
