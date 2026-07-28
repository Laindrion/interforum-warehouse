import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { furnitureApi } from '@/lib/services';
import type { FurnitureFilters } from '@/types';

export const furnitureKeys = {
  all: ['furniture'] as const,
  list: (filters: FurnitureFilters) => ['furniture', 'list', filters] as const,
  detail: (id: number) => ['furniture', 'detail', id] as const,
};

export function useFurnitureList(filters: FurnitureFilters = {}) {
  return useQuery({
    queryKey: furnitureKeys.list(filters),
    queryFn: () => furnitureApi.list(filters),
    placeholderData: (prev) => prev,
  });
}

export function useFurniture(id: number, enabled = true) {
  return useQuery({
    queryKey: furnitureKeys.detail(id),
    queryFn: () => furnitureApi.get(id),
    enabled: enabled && Number.isFinite(id),
  });
}

export function useFurnitureMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: furnitureKeys.all });
    qc.invalidateQueries({ queryKey: ['categories'] });
    qc.invalidateQueries({ queryKey: ['stats'] });
  };

  const create = useMutation({
    mutationFn: (data: FormData) => furnitureApi.create(data),
    onSuccess: invalidate,
  });
  const update = useMutation({
    mutationFn: ({ id, data }: { id: number; data: FormData }) => furnitureApi.update(id, data),
    onSuccess: invalidate,
  });
  const remove = useMutation({
    mutationFn: (id: number) => furnitureApi.remove(id),
    onSuccess: invalidate,
  });

  return { create, update, remove };
}
