import { FurnitureBrowser } from '@/components/shared/FurnitureBrowser';

export function SearchPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Поиск по складу</h1>
        <p className="text-muted-foreground">
          Поиск мебели по названию.
        </p>
      </div>
      <FurnitureBrowser showCategoryFilter pageSize={16} />
    </div>
  );
}
