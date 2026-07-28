import { useMemo, useState } from 'react';
import { Search, CheckSquare, Square } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CheckboxOption {
  value: number;
  label: string;
  hint?: string;
}

interface CheckboxListProps {
  options: CheckboxOption[];
  selected: number[];
  onChange: (selected: number[]) => void;
  searchPlaceholder?: string;
  emptyText?: string;
  loading?: boolean;
  /** Height of the scrollable area. */
  className?: string;
}

/**
 * A searchable list of checkboxes. Selecting nothing is treated by callers as
 * "everything", which keeps the common case (export all) a single click.
 */
export function CheckboxList({
  options,
  selected,
  onChange,
  searchPlaceholder = 'Поиск…',
  emptyText = 'Ничего не найдено',
  loading = false,
  className,
}: CheckboxListProps) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.label.toLowerCase().includes(q));
  }, [options, query]);

  const toggle = (value: number) => {
    onChange(
      selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value]
    );
  };

  const allVisibleSelected =
    filtered.length > 0 && filtered.every((o) => selected.includes(o.value));

  const toggleAllVisible = () => {
    if (allVisibleSelected) {
      const visible = new Set(filtered.map((o) => o.value));
      onChange(selected.filter((v) => !visible.has(v)));
    } else {
      const merged = new Set([...selected, ...filtered.map((o) => o.value)]);
      onChange([...merged]);
    }
  };

  return (
    <div className="rounded-lg border border-border">
      <div className="flex items-center gap-2 border-b border-border px-3">
        <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={searchPlaceholder}
          className="h-10 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
        <button
          type="button"
          onClick={toggleAllVisible}
          className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded px-2 py-1 text-xs font-medium text-primary hover:bg-accent"
        >
          {allVisibleSelected ? <Square className="h-3.5 w-3.5" /> : <CheckSquare className="h-3.5 w-3.5" />}
          {allVisibleSelected ? 'Снять все' : 'Выбрать все'}
        </button>
      </div>

      <div className={cn('scrollbar-thin overflow-y-auto p-1', className ?? 'max-h-52')}>
        {loading ? (
          <p className="px-3 py-6 text-center text-sm text-muted-foreground">Загрузка…</p>
        ) : filtered.length === 0 ? (
          <p className="px-3 py-6 text-center text-sm text-muted-foreground">{emptyText}</p>
        ) : (
          filtered.map((option) => {
            const checked = selected.includes(option.value);
            return (
              <label
                key={option.value}
                className={cn(
                  'flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors hover:bg-accent/60',
                  checked && 'bg-accent/40'
                )}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggle(option.value)}
                  className="h-4 w-4 shrink-0 cursor-pointer rounded border-input accent-primary"
                />
                <span className="flex-1 truncate">{option.label}</span>
                {option.hint && (
                  <span className="shrink-0 text-xs text-muted-foreground">{option.hint}</span>
                )}
              </label>
            );
          })
        )}
      </div>
    </div>
  );
}
