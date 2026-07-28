import { z } from 'zod';

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const createCategorySchema = z.object({
  name: z.string().trim().min(1, 'Укажите название').max(120),
  description: z.string().trim().max(2000).optional().or(z.literal('')),
});

export const updateCategorySchema = z.object({
  name: z.string().trim().min(1, 'Укажите название').max(120).optional(),
  description: z.string().trim().max(2000).optional().or(z.literal('')),
  // Allows clients to explicitly drop an existing image on update.
  removeImage: z
    .union([z.boolean(), z.enum(['true', 'false'])])
    .transform((v) => v === true || v === 'true')
    .optional(),
});

export const listCategoriesQuerySchema = z.object({
  search: z.string().trim().optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
  withCounts: z
    .union([z.boolean(), z.enum(['true', 'false'])])
    .transform((v) => v === true || v === 'true')
    .optional(),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
