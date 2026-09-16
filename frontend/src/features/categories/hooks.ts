import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { categoriesApi } from '@/lib/services';

export const categoryKeys = {
  all: ['categories'] as const,
  list: (params: object) => ['categories', 'list', params] as const,
  options: (search?: string) => ['categories', 'options', search ?? ''] as const,
  detail: (id: number) => ['categories', 'detail', id] as const,
};

export function useCategories(
  params: { search?: string; temporary?: 'true' | 'false'; page?: number; limit?: number } = {}
) {
  return useQuery({
    queryKey: categoryKeys.list(params),
    queryFn: () => categoriesApi.list(params),
    placeholderData: (prev) => prev,
  });
}

export function useCategoryOptions(search?: string) {
  return useQuery({
    queryKey: categoryKeys.options(search),
    queryFn: () => categoriesApi.options(search),
    staleTime: 60_000,
  });
}

export function useCategory(id: number, enabled = true) {
  return useQuery({
    queryKey: categoryKeys.detail(id),
    queryFn: () => categoriesApi.get(id),
    enabled: enabled && Number.isFinite(id),
  });
}

export function useCategoryMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: categoryKeys.all });
    qc.invalidateQueries({ queryKey: ['stats'] });
  };

  const create = useMutation({
    mutationFn: (data: FormData) => categoriesApi.create(data),
    onSuccess: invalidate,
  });
  const update = useMutation({
    mutationFn: ({ id, data }: { id: number; data: FormData }) => categoriesApi.update(id, data),
    onSuccess: invalidate,
  });
  const remove = useMutation({
    mutationFn: (id: number) => categoriesApi.remove(id),
    onSuccess: invalidate,
  });

  return { create, update, remove };
}
