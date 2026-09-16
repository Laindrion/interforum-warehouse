import { categoryRepository } from '../repositories/category.repository';
import { auditRepository } from '../repositories/audit.repository';
import { ConflictError, NotFoundError, BadRequestError } from '../utils/errors';
import { parsePagination, buildPaginated } from '../utils/pagination';
import { serializeCategory } from '../utils/serializers';
import { storage } from '../utils/storage';
import type { AuthUser } from '../types/express';
import type {
  CreateCategoryInput,
  UpdateCategoryInput,
} from '../validators/category.validators';

export class CategoryService {
  async list(query: {
    search?: string;
    temporary?: 'true' | 'false';
    page?: number;
    limit?: number;
    withCounts?: boolean;
    paginate?: boolean;
  }) {
    const pagination = query.paginate === false ? undefined : parsePagination(query, { limit: 20 });
    const temporary =
      query.temporary === undefined ? undefined : query.temporary === 'true';
    const { rows, count } = await categoryRepository.findAllWithCounts({
      search: query.search,
      temporary,
      pagination,
    });
    const data = rows.map(serializeCategory);
    if (!pagination) return { data };
    return buildPaginated(data, count, pagination);
  }

  /** Lightweight options list for searchable selects. */
  async options(search?: string) {
    return categoryRepository.findOptions(search);
  }

  async getById(id: number) {
    const category = await categoryRepository.findByIdWithCount(id);
    if (!category) throw new NotFoundError('Категория не найдена');
    return serializeCategory(category);
  }

  async create(input: CreateCategoryInput & { image?: string | null }, actor: AuthUser) {
    const existing = await categoryRepository.findByName(input.name);
    if (existing) {
      throw new ConflictError('Категория с таким названием уже существует');
    }

    const category = await categoryRepository.create({
      name: input.name,
      description: input.description || null,
      image: input.image ?? null,
      isTemporary: input.isTemporary ?? false,
    });

    await auditRepository.record({
      userId: actor.id,
      username: actor.username,
      action: 'create',
      entity: 'category',
      entityId: category.id,
      metadata: { name: category.name },
    });

    return this.getById(category.id);
  }

  async update(
    id: number,
    input: UpdateCategoryInput & { image?: string | null },
    actor: AuthUser
  ) {
    const category = await categoryRepository.findById(id);
    if (!category) throw new NotFoundError('Категория не найдена');

    if (input.name && input.name !== category.name) {
      const existing = await categoryRepository.findByName(input.name);
      if (existing && existing.id !== id) {
        throw new ConflictError('Категория с таким названием уже существует');
      }
    }

    const updates: Record<string, unknown> = {};
    if (input.name !== undefined) updates.name = input.name;
    if (input.description !== undefined) updates.description = input.description || null;
    if (input.isTemporary !== undefined) updates.isTemporary = input.isTemporary;

    const oldImage = category.image;
    if (input.image) {
      updates.image = input.image;
    } else if (input.removeImage) {
      updates.image = null;
    }

    await categoryRepository.update(category, updates);

    // Clean up replaced/removed image file.
    if ((input.image || input.removeImage) && oldImage) {
      await storage.remove(oldImage);
    }

    await auditRepository.record({
      userId: actor.id,
      username: actor.username,
      action: 'update',
      entity: 'category',
      entityId: id,
      metadata: { fields: Object.keys(updates) },
    });

    return this.getById(id);
  }

  async remove(id: number, actor: AuthUser) {
    const category = await categoryRepository.findById(id);
    if (!category) throw new NotFoundError('Категория не найдена');

    const furnitureCount = await categoryRepository.countFurniture(id);
    if (furnitureCount > 0) {
      throw new BadRequestError(
        `Нельзя удалить категорию, в которой ещё есть мебель (${furnitureCount} шт.). Сначала переместите или удалите её.`
      );
    }

    await categoryRepository.softDelete(category);

    await auditRepository.record({
      userId: actor.id,
      username: actor.username,
      action: 'delete',
      entity: 'category',
      entityId: id,
      metadata: { name: category.name },
    });

    return { success: true };
  }
}

export const categoryService = new CategoryService();
