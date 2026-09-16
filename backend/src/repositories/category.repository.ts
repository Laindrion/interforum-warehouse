import { Op, literal, WhereOptions } from 'sequelize';
import { Category } from '../models/Category';
import { Furniture } from '../models/Furniture';
import { PaginationParams } from '../utils/pagination';

export interface CategoryWithCount {
  id: number;
  name: string;
  description: string | null;
  image: string | null;
  isTemporary: boolean;
  createdAt: Date;
  updatedAt: Date;
  furnitureCount: number;
}

export class CategoryRepository {
  async findById(id: number): Promise<Category | null> {
    return Category.findByPk(id);
  }

  async findByName(name: string): Promise<Category | null> {
    return Category.findOne({ where: { name } });
  }

  /**
   * Returns categories with a live furniture count computed via SQL COUNT.
   * The count is never persisted; it is derived on every read.
   */
  async findAllWithCounts(options: {
    search?: string;
    temporary?: boolean;
    pagination?: PaginationParams;
  }): Promise<{ rows: CategoryWithCount[]; count: number }> {
    const where: WhereOptions = {};
    if (options.search) {
      (where as Record<string, unknown>).name = { [Op.iLike]: `%${options.search}%` };
    }
    if (typeof options.temporary === 'boolean') {
      (where as Record<string, unknown>).isTemporary = options.temporary;
    }

    const total = await Category.count({ where });

    const rows = await Category.findAll({
      where,
      attributes: {
        include: [
          [
            // Count only non-soft-deleted furniture rows.
            literal(
              `(SELECT COUNT(*)::int FROM "furniture" AS f
                WHERE f."category_id" = "Category"."id" AND f."deleted_at" IS NULL)`
            ),
            'furnitureCount',
          ],
        ],
      },
      order: [['name', 'ASC']],
      limit: options.pagination?.limit,
      offset: options.pagination?.offset,
    });

    const mapped = rows.map((r) => {
      const json = r.toJSON() as CategoryWithCount;
      json.furnitureCount = Number(json.furnitureCount ?? 0);
      return json;
    });

    return { rows: mapped, count: total };
  }

  async findByIdWithCount(id: number): Promise<CategoryWithCount | null> {
    const row = await Category.findByPk(id, {
      attributes: {
        include: [
          [
            literal(
              `(SELECT COUNT(*)::int FROM "furniture" AS f
                WHERE f."category_id" = "Category"."id" AND f."deleted_at" IS NULL)`
            ),
            'furnitureCount',
          ],
        ],
      },
    });
    if (!row) return null;
    const json = row.toJSON() as CategoryWithCount;
    json.furnitureCount = Number(json.furnitureCount ?? 0);
    return json;
  }

  async create(data: {
    name: string;
    description?: string | null;
    image?: string | null;
    isTemporary?: boolean;
  }): Promise<Category> {
    return Category.create(data);
  }

  async update(category: Category, data: Partial<Category>): Promise<Category> {
    return category.update(data);
  }

  async softDelete(category: Category): Promise<void> {
    await category.destroy();
  }

  async countFurniture(categoryId: number): Promise<number> {
    return Furniture.count({ where: { categoryId } });
  }

  /** Lightweight list for populating searchable selects (id + name only). */
  async findOptions(search?: string): Promise<{ id: number; name: string }[]> {
    const where: WhereOptions = {};
    if (search) {
      (where as Record<string, unknown>).name = { [Op.iLike]: `%${search}%` };
    }
    const rows = await Category.findAll({
      where,
      attributes: ['id', 'name'],
      order: [['name', 'ASC']],
      limit: 500,
    });
    return rows.map((r) => ({ id: r.id, name: r.name }));
  }
}

export const categoryRepository = new CategoryRepository();
