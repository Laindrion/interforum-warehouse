import { useState, FormEvent, useRef } from 'react';
import { ImagePlus, X, GripVertical, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { CategorySelect } from '@/components/shared/CategorySelect';
import { LazyImage } from '@/components/shared/LazyImage';
import { useFurnitureMutations } from '@/features/furniture/hooks';
import { useToast } from '@/components/ui/toast';
import { getApiErrorMessage } from '@/lib/api';
import type { Furniture, FurnitureImage } from '@/types';

interface FurnitureFormProps {
  furniture?: Furniture | null;
  onSuccess: () => void;
  onCancel: () => void;
}

interface NewImage {
  file: File;
  preview: string;
}

export function FurnitureForm({ furniture, onSuccess, onCancel }: FurnitureFormProps) {
  const { create, update } = useFurnitureMutations();
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const isEdit = !!furniture;

  const [form, setForm] = useState({
    name: furniture?.name ?? '',
    description: furniture?.description ?? '',
    categoryId: furniture?.categoryId ?? null,
    quantity: furniture?.quantity ?? 0,
    size: furniture?.size ?? '',
    isManagement: furniture?.isManagement ?? false,
  });

  // Существующие изображения (режим редактирования) с перетаскиванием и удалением.
  const [existingImages, setExistingImages] = useState<FurnitureImage[]>(furniture?.images ?? []);
  const [removedIds, setRemovedIds] = useState<number[]>([]);
  const [newImages, setNewImages] = useState<NewImage[]>([]);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const isPending = create.isPending || update.isPending;
  const set = (key: keyof typeof form, value: unknown) => setForm((f) => ({ ...f, [key]: value }));

  const onFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    setNewImages((prev) => [
      ...prev,
      ...files.map((file) => ({ file, preview: URL.createObjectURL(file) })),
    ]);
    if (fileRef.current) fileRef.current.value = '';
  };

  const removeExisting = (img: FurnitureImage) => {
    setExistingImages((prev) => prev.filter((i) => i.id !== img.id));
    setRemovedIds((prev) => [...prev, img.id]);
  };

  const removeNew = (index: number) => {
    setNewImages((prev) => prev.filter((_, i) => i !== index));
  };

  const onDrop = (targetIndex: number) => {
    if (dragIndex === null || dragIndex === targetIndex) return;
    setExistingImages((prev) => {
      const next = [...prev];
      const [moved] = next.splice(dragIndex, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
    setDragIndex(null);
  };

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (!form.name.trim()) next.name = 'Укажите название';
    if (!form.categoryId) next.categoryId = 'Выберите категорию';
    if (Number(form.quantity) < 0) next.quantity = 'Количество должно быть ≥ 0';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const fd = new FormData();
    fd.append('name', form.name.trim());
    fd.append('description', form.description.trim());
    fd.append('categoryId', String(form.categoryId));
    fd.append('quantity', String(form.quantity));
    fd.append('size', form.size.trim());
    fd.append('isManagement', String(form.isManagement));

    newImages.forEach((img) => fd.append('images', img.file));

    if (isEdit) {
      if (removedIds.length) fd.append('removeImageIds', JSON.stringify(removedIds));
      fd.append('imageOrder', JSON.stringify(existingImages.map((i) => i.id)));
    }

    try {
      if (isEdit) {
        await update.mutateAsync({ id: furniture!.id, data: fd });
        toast('Мебель обновлена', 'success');
      } else {
        await create.mutateAsync(fd);
        toast('Мебель добавлена', 'success');
      }
      onSuccess();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="f-name">Название *</Label>
          <Input id="f-name" value={form.name} onChange={(e) => set('name', e.target.value)} />
          {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="f-desc">Описание</Label>
          <Textarea id="f-desc" value={form.description} onChange={(e) => set('description', e.target.value)} />
        </div>

        <div className="space-y-1.5">
          <Label>Категория *</Label>
          <CategorySelect value={form.categoryId} onChange={(v) => set('categoryId', v)} />
          {errors.categoryId && <p className="text-sm text-destructive">{errors.categoryId}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="f-qty">Количество *</Label>
          <Input
            id="f-qty"
            type="number"
            min={0}
            value={form.quantity}
            onChange={(e) => set('quantity', e.target.value)}
          />
          {errors.quantity && <p className="text-sm text-destructive">{errors.quantity}</p>}
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="f-size">Размер (необязательно)</Label>
          <Input
            id="f-size"
            value={form.size}
            onChange={(e) => set('size', e.target.value)}
            placeholder="например, 120×60×75 см"
          />
        </div>

        <div className="sm:col-span-2">
          <Checkbox
            id="f-management"
            checked={form.isManagement}
            onChange={(e) => set('isManagement', e.target.checked)}
            label="Мебель руководства"
            description="Отмеченная мебель отображается первой в списке категории."
          />
        </div>
      </div>

      {/* Изображения */}
      <div className="space-y-2">
        <Label>Изображения</Label>
        <div className="flex flex-wrap gap-3">
          {existingImages.map((img, index) => (
            <div
              key={img.id}
              draggable
              onDragStart={() => setDragIndex(index)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => onDrop(index)}
              className="group relative h-24 w-24 cursor-move overflow-hidden rounded-lg border border-border"
              title="Перетащите, чтобы изменить порядок"
            >
              <LazyImage src={img.url} alt="" className="h-full w-full" />
              <div className="absolute left-1 top-1 rounded bg-black/50 p-0.5 text-white opacity-0 group-hover:opacity-100">
                <GripVertical className="h-3 w-3" />
              </div>
              <button
                type="button"
                onClick={() => removeExisting(img)}
                className="absolute right-1 top-1 rounded-full bg-destructive p-1 text-destructive-foreground opacity-0 transition-opacity group-hover:opacity-100"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ))}

          {newImages.map((img, index) => (
            <div key={index} className="group relative h-24 w-24 overflow-hidden rounded-lg border border-primary/40">
              <img src={img.preview} alt="" className="h-full w-full object-cover" />
              <span className="absolute bottom-0 left-0 right-0 bg-primary/80 py-0.5 text-center text-[10px] text-primary-foreground">
                Новое
              </span>
              <button
                type="button"
                onClick={() => removeNew(index)}
                className="absolute right-1 top-1 rounded-full bg-destructive p-1 text-destructive-foreground opacity-0 transition-opacity group-hover:opacity-100"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
          >
            <ImagePlus className="h-5 w-5" />
            <span className="text-xs">Добавить</span>
          </button>
          <input ref={fileRef} type="file" accept="image/*" multiple onChange={onFiles} className="hidden" />
        </div>
        {isEdit && existingImages.length > 1 && (
          <p className="text-sm text-muted-foreground">Перетащите изображения, чтобы изменить их порядок.</p>
        )}
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isPending}>
          Отмена
        </Button>
        <Button type="submit" loading={isPending}>
          {isEdit ? 'Сохранить' : 'Добавить мебель'}
        </Button>
      </div>
    </form>
  );
}
