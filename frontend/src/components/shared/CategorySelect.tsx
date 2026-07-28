import { useMemo } from 'react';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { useCategoryOptions } from '@/features/categories/hooks';

interface CategorySelectProps {
  value: number | null | undefined;
  onChange: (value: number | null) => void;
  placeholder?: string;
  className?: string;
  id?: string;
  /** When true, includes an "All categories" clear affordance (filter use). */
  clearable?: boolean;
}

/**
 * A searchable Select whose options are always loaded from PostgreSQL via the
 * API. New categories created by admins appear automatically — nothing here is
 * hardcoded.
 */
export function CategorySelect({
  value,
  onChange,
  placeholder = 'Выберите категорию',
  className,
  id,
  clearable = true,
}: CategorySelectProps) {
  const { data, isLoading } = useCategoryOptions();

  const options = useMemo(
    () => (data ?? []).map((c) => ({ value: c.id, label: c.name })),
    [data]
  );

  return (
    <SearchableSelect
      id={id}
      options={options}
      value={value ?? null}
      onChange={(v) => onChange(v === null ? null : Number(v))}
      placeholder={placeholder}
      searchPlaceholder="Поиск категорий…"
      emptyText="Категории не найдены"
      clearable={clearable}
      loading={isLoading}
      className={className}
    />
  );
}
