import { useState, FormEvent, useRef } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { LazyImage } from '@/components/shared/LazyImage';
import { useCategoryMutations } from '@/features/categories/hooks';
import { useToast } from '@/components/ui/toast';
import { getApiErrorMessage } from '@/lib/api';
import type { Category } from '@/types';

interface CategoryFormProps {
  category?: Category | null;
  onSuccess: () => void;
  onCancel: () => void;
}

export function CategoryForm({ category, onSuccess, onCancel }: CategoryFormProps) {
  const { create, update } = useCategoryMutations();
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(category?.name ?? '');
  const [description, setDescription] = useState(category?.description ?? '');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(category?.image ?? null);
  const [removeImage, setRemoveImage] = useState(false);
  const [isTemporary, setIsTemporary] = useState(category?.isTemporary ?? false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const isEdit = !!category;
  const isPending = create.isPending || update.isPending;

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
    setRemoveImage(false);
  };

  const clearImage = () => {
    setImageFile(null);
    setPreview(null);
    setRemoveImage(true);
    if (fileRef.current) fileRef.current.value = '';
  };

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = 'Укажите название';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const fd = new FormData();
    fd.append('name', name.trim());
    fd.append('description', description.trim());
    if (imageFile) fd.append('image', imageFile);
    if (isEdit && removeImage) fd.append('removeImage', 'true');
    fd.append('isTemporary', String(isTemporary));

    try {
      if (isEdit) {
        await update.mutateAsync({ id: category!.id, data: fd });
        toast('Категория обновлена', 'success');
      } else {
        await create.mutateAsync(fd);
        toast('Категория создана', 'success');
      }
      onSuccess();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="cat-name">Название *</Label>
        <Input
          id="cat-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="например, Офисные кресла"
        />
        {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="cat-desc">Описание</Label>
        <Textarea
          id="cat-desc"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Краткое описание категории"
        />
      </div>

      <div className="space-y-1.5">
        <Label>Изображение</Label>
        <div className="flex items-center gap-4">
          <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full ring-1 ring-border">
            <LazyImage src={preview} alt="preview" className="h-full w-full" />
          </div>
          <div className="flex flex-col gap-2">
            <input ref={fileRef} type="file" accept="image/*" onChange={onFile} className="hidden" />
            <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()} className="gap-2">
              <ImagePlus className="h-4 w-4" /> Выбрать изображение
            </Button>
            {preview && (
              <Button type="button" variant="ghost" size="sm" onClick={clearImage} className="gap-2 text-destructive">
                <X className="h-4 w-4" /> Удалить
              </Button>
            )}
          </div>
        </div>
      </div>

      <Checkbox
        id="cat-temporary"
        checked={isTemporary}
        onChange={(e) => setIsTemporary(e.target.checked)}
        label="Временное хранение"
        description="Такие категории показываются отдельным блоком внизу главной страницы."
      />

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isPending}>
          Отмена
        </Button>
        <Button type="submit" loading={isPending}>
          {isEdit ? 'Сохранить' : 'Создать категорию'}
        </Button>
      </div>
    </form>
  );
}
