import { Op, WhereOptions, Order, literal, Transaction } from 'sequelize';
import { Furniture } from '../models/Furniture';
import { FurnitureImage } from '../models/FurnitureImage';
import { Category } from '../models/Category';
import { sequelize } from '../config/database';
import { PaginationParams } from '../utils/pagination';
import type { ListFurnitureQuery } from '../validators/furniture.validators';

const SORT_COLUMN_MAP: Record<string, string> = {
  name: 'name',
  quantity: 'quantity',
  createdAt: 'created_at',
};

export class FurnitureRepository {
  private buildWhere(filters: ListFurnitureQuery): WhereOptions {
    const and: WhereOptions[] = [];

    // Explicit id selection (used by the export picker).
    if (filters.ids?.length) {
      and.push({ id: { [Op.in]: filters.ids } } as WhereOptions);
    }
    if (filters.categoryId) {
      and.push({ categoryId: filters.categoryId } as WhereOptions);
    }
    // Multi-category selection (used by the export picker).
    if (filters.categoryIds?.length) {
      and.push({ categoryId: { [Op.in]: filters.categoryIds } } as WhereOptions);
    }
    // `true` → only management furniture, `false` → only non-management.
    // Undefined leaves the filter off entirely.
    if (typeof filters.isManagement === 'boolean') {
      and.push({ isManagement: filters.isManagement } as WhereOptions);
    }
    if (filters.search) {
      const term = `%${filters.search}%`;
      and.push({
        [Op.or]: [
          { name: { [Op.iLike]: term } },
          { description: { [Op.iLike]: term } },
        ],
      } as WhereOptions);
    }

    return and.length ? ({ [Op.and]: and } as WhereOptions) : {};
  }

  /**
   * Ordering always floats management furniture ("Мебель руководства") to the
   * top, then applies the requested sort.
   */
  private buildOrder(filters: ListFurnitureQuery): Order {
    const sortColumn = SORT_COLUMN_MAP[filters.sortBy ?? 'createdAt'] ?? 'created_at';
    const sortDir = (filters.sortDir ?? 'desc').toUpperCase() as 'ASC' | 'DESC';
    return [
      [literal(`"Furniture"."is_management"`), 'DESC'],
      [literal(`"Furniture"."${sortColumn}"`), sortDir],
    ];
  }

  async findAndCount(
    filters: ListFurnitureQuery,
    pagination: PaginationParams
  ): Promise<{ rows: Furniture[]; count: number }> {
    const where = this.buildWhere(filters);

    const { rows, count } = await Furniture.findAndCountAll({
      where,
      include: [
        { model: Category, as: 'category', attributes: ['id', 'name'] },
        {
          model: FurnitureImage,
          as: 'images',
          attributes: ['id', 'image', 'sortOrder'],
          separate: true,
          order: [['sortOrder', 'ASC']],
        },
      ],
      order: this.buildOrder(filters),
      limit: pagination.limit,
      offset: pagination.offset,
      distinct: true,
    });

    return { rows, count };
  }

  /** Sum of quantities across every record matching the filters (all pages). */
  async sumQuantity(filters: ListFurnitureQuery): Promise<number> {
    const where = this.buildWhere(filters);
    const total = await Furniture.sum('quantity', { where });
    return total ?? 0;
  }

  async findById(id: number): Promise<Furniture | null> {
    return Furniture.findByPk(id, {
      include: [
        { model: Category, as: 'category', attributes: ['id', 'name', 'description'] },
        {
          model: FurnitureImage,
          as: 'images',
          attributes: ['id', 'image', 'sortOrder'],
        },
      ],
      order: [[{ model: FurnitureImage, as: 'images' }, 'sortOrder', 'ASC']],
    });
  }

  async create(
    data: Record<string, unknown>,
    images: string[],
    transaction?: Transaction
  ): Promise<Furniture> {
    const runner = async (t: Transaction) => {
      // Data is validated at the service layer; cast for the dynamic shape.
      const furniture = await Furniture.create(data as never, { transaction: t });
      if (images.length) {
        await FurnitureImage.bulkCreate(
          images.map((image, index) => ({
            furnitureId: furniture.id,
            image,
            sortOrder: index,
          })),
          { transaction: t }
        );
      }
      return furniture;
    };
    if (transaction) return runner(transaction);
    return sequelize.transaction(runner);
  }

  async update(
    furniture: Furniture,
    data: Record<string, unknown>,
    opts: {
      newImages?: string[];
      removeImageIds?: number[];
      imageOrder?: number[];
    }
  ): Promise<Furniture> {
    return sequelize.transaction(async (t) => {
      await furniture.update(data, { transaction: t });

      if (opts.removeImageIds?.length) {
        await FurnitureImage.destroy({
          where: { id: { [Op.in]: opts.removeImageIds }, furnitureId: furniture.id },
          transaction: t,
        });
      }

      // Reorder existing images if an explicit order is provided.
      if (opts.imageOrder?.length) {
        await Promise.all(
          opts.imageOrder.map((imageId, index) =>
            FurnitureImage.update(
              { sortOrder: index },
              { where: { id: imageId, furnitureId: furniture.id }, transaction: t }
            )
          )
        );
      }

      if (opts.newImages?.length) {
        const currentMax = (await FurnitureImage.max('sortOrder', {
          where: { furnitureId: furniture.id },
          transaction: t,
        })) as number | null;
        const startOrder = (currentMax ?? -1) + 1;
        await FurnitureImage.bulkCreate(
          opts.newImages.map((image, index) => ({
            furnitureId: furniture.id,
            image,
            sortOrder: startOrder + index,
          })),
          { transaction: t }
        );
      }

      return furniture;
    });
  }

  async softDelete(furniture: Furniture): Promise<void> {
    await furniture.destroy();
  }

  async getImages(furnitureId: number): Promise<FurnitureImage[]> {
    return FurnitureImage.findAll({
      where: { furnitureId },
      order: [['sortOrder', 'ASC']],
    });
  }

  /** Full list for exports (no pagination). */
  async findAllForExport(filters: ListFurnitureQuery): Promise<Furniture[]> {
    const where = this.buildWhere(filters);
    return Furniture.findAll({
      where,
      include: [
        { model: Category, as: 'category', attributes: ['id', 'name'] },
        { model: FurnitureImage, as: 'images' },
      ],
      order: this.buildOrder(filters),
    });
  }
}

export const furnitureRepository = new FurnitureRepository();
