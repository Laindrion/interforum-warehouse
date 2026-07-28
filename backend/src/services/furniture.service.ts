import { furnitureRepository } from '../repositories/furniture.repository';
import { categoryRepository } from '../repositories/category.repository';
import { auditRepository } from '../repositories/audit.repository';
import { NotFoundError, BadRequestError } from '../utils/errors';
import { parsePagination, buildPaginated } from '../utils/pagination';
import { serializeFurniture } from '../utils/serializers';
import { storage } from '../utils/storage';
import type { AuthUser } from '../types/express';
import type {
  CreateFurnitureInput,
  UpdateFurnitureInput,
  ListFurnitureQuery,
} from '../validators/furniture.validators';

export class FurnitureService {
  private serialize = (f: Parameters<typeof serializeFurniture>[0]) => serializeFurniture(f);

  async list(query: ListFurnitureQuery) {
    const pagination = parsePagination(query, { limit: 12 });
    const [{ rows, count }, totalUnits] = await Promise.all([
      furnitureRepository.findAndCount(query, pagination),
      furnitureRepository.sumQuantity(query),
    ]);
    // `pagination.total` = number of matching positions; `totalUnits` = sum of
    // their quantities. Both reflect the current search/filters.
    return {
      ...buildPaginated(rows.map(this.serialize), count, pagination),
      summary: { totalPositions: count, totalUnits },
    };
  }

  async getById(id: number) {
    const furniture = await furnitureRepository.findById(id);
    if (!furniture) throw new NotFoundError('Мебель не найдена');
    return this.serialize(furniture);
  }

  private async assertCategoryExists(categoryId: number): Promise<void> {
    const category = await categoryRepository.findById(categoryId);
    if (!category) throw new BadRequestError('Выбранная категория не существует');
  }

  private normalize(input: CreateFurnitureInput | UpdateFurnitureInput): Record<string, unknown> {
    const data: Record<string, unknown> = {};
    if (input.name !== undefined) data.name = input.name;
    if (input.description !== undefined) data.description = input.description || null;
    if (input.categoryId !== undefined) data.categoryId = input.categoryId;
    if (input.quantity !== undefined) data.quantity = input.quantity;
    if (input.size !== undefined) data.size = input.size || null;
    if (input.isManagement !== undefined) data.isManagement = input.isManagement;
    return data;
  }

  async create(input: CreateFurnitureInput, imageFilenames: string[], actor: AuthUser) {
    await this.assertCategoryExists(input.categoryId);
    const data = this.normalize(input);

    const furniture = await furnitureRepository.create(data, imageFilenames);

    await auditRepository.record({
      userId: actor.id,
      username: actor.username,
      action: 'create',
      entity: 'furniture',
      entityId: furniture.id,
      metadata: { name: furniture.name },
    });

    return this.getById(furniture.id);
  }

  async update(
    id: number,
    input: UpdateFurnitureInput,
    imageFilenames: string[],
    actor: AuthUser
  ) {
    const furniture = await furnitureRepository.findById(id);
    if (!furniture) throw new NotFoundError('Мебель не найдена');

    if (input.categoryId !== undefined) {
      await this.assertCategoryExists(input.categoryId);
    }

    const data = this.normalize(input);

    // Resolve which stored image files will be deleted so we can unlink them.
    let removedFilenames: string[] = [];
    if (input.removeImageIds?.length) {
      const existing = await furnitureRepository.getImages(id);
      removedFilenames = existing
        .filter((img) => input.removeImageIds!.includes(img.id))
        .map((img) => img.image);
    }

    await furnitureRepository.update(furniture, data, {
      newImages: imageFilenames,
      removeImageIds: input.removeImageIds,
      imageOrder: input.imageOrder,
    });

    await Promise.all(removedFilenames.map((f) => storage.remove(f)));

    await auditRepository.record({
      userId: actor.id,
      username: actor.username,
      action: 'update',
      entity: 'furniture',
      entityId: id,
      metadata: { fields: Object.keys(data) },
    });

    return this.getById(id);
  }

  async remove(id: number, actor: AuthUser) {
    const furniture = await furnitureRepository.findById(id);
    if (!furniture) throw new NotFoundError('Мебель не найдена');

    await furnitureRepository.softDelete(furniture);

    await auditRepository.record({
      userId: actor.id,
      username: actor.username,
      action: 'delete',
      entity: 'furniture',
      entityId: id,
      metadata: { name: furniture.name },
    });

    return { success: true };
  }
}

export const furnitureService = new FurnitureService();
