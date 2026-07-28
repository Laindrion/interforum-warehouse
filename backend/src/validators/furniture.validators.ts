import { z } from 'zod';

const optionalString = (max: number) =>
  z.string().trim().max(max).optional().or(z.literal(''));

// Coerce a multipart/form-data value ('true' | 'false' | boolean) into a boolean.
const boolFromForm = z
  .union([z.boolean(), z.enum(['true', 'false'])])
  .transform((v) => v === true || v === 'true');

const jsonIdArray = z
  .string()
  .optional()
  .transform((v) => {
    if (!v) return undefined;
    try {
      const parsed = JSON.parse(v);
      return Array.isArray(parsed) ? parsed.map(Number) : undefined;
    } catch {
      return undefined;
    }
  });

export const createFurnitureSchema = z.object({
  name: z.string().trim().min(1, 'Укажите название').max(200),
  description: optionalString(5000),
  categoryId: z.coerce.number().int().positive({ message: 'Выберите категорию' }),
  quantity: z.coerce.number().int().min(0, 'Количество должно быть ≥ 0').default(0),
  size: optionalString(120),
  isManagement: boolFromForm.optional(),
  // Order for existing images kept on update, as JSON array of image ids.
  imageOrder: jsonIdArray,
  // Ids of existing images to delete on update.
  removeImageIds: jsonIdArray,
});

export const updateFurnitureSchema = createFurnitureSchema.partial();

/** Accepts either a real array or a comma/JSON string of ids (query strings). */
const idArray = z
  .union([z.array(z.coerce.number().int().positive()), z.string(), z.number()])
  .optional()
  .transform((v) => {
    if (v === undefined || v === '') return undefined;
    if (Array.isArray(v)) return v;
    if (typeof v === 'number') return [v];
    try {
      const parsed = JSON.parse(v);
      if (Array.isArray(parsed)) return parsed.map(Number).filter(Number.isFinite);
    } catch {
      /* fall through to comma-separated parsing */
    }
    const parts = v
      .split(',')
      .map((s) => Number(s.trim()))
      .filter(Number.isFinite);
    return parts.length ? parts : undefined;
  });

export const listFurnitureQuerySchema = z.object({
  search: z.string().trim().optional(),
  categoryId: z.coerce.number().int().positive().optional(),
  // Explicit selections used by the export picker.
  ids: idArray,
  categoryIds: idArray,
  isManagement: boolFromForm.optional(),
  sortBy: z.enum(['name', 'quantity', 'createdAt']).optional(),
  sortDir: z.enum(['asc', 'desc']).optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
});

/** Body of POST /api/furniture/export. */
export const exportFurnitureSchema = listFurnitureQuerySchema
  .omit({ page: true, limit: true })
  .extend({
    format: z.enum(['xlsx', 'docx', 'pdf']).default('xlsx'),
  });

export type ExportFurnitureInput = z.infer<typeof exportFurnitureSchema>;

export type CreateFurnitureInput = z.infer<typeof createFurnitureSchema>;
export type UpdateFurnitureInput = z.infer<typeof updateFurnitureSchema>;
export type ListFurnitureQuery = z.infer<typeof listFurnitureQuerySchema>;
