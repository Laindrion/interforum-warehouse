import { QueryTypes } from 'sequelize';
import { sequelize } from '../config/database';

export interface CategoryStat {
  id: number;
  name: string;
  furnitureCount: number;
  totalQuantity: number;
}

export interface DashboardStats {
  totalCategories: number;
  totalFurniture: number;
  totalUnits: number;
  managementCount: number;
  categoryBreakdown: CategoryStat[];
}

export class StatsRepository {
  async getDashboardStats(): Promise<DashboardStats> {
    const [totals] = await sequelize.query<{
      total_categories: string;
      total_furniture: string;
      total_units: string;
      management_count: string;
    }>(
      `
      SELECT
        (SELECT COUNT(*)::int FROM categories WHERE deleted_at IS NULL) AS total_categories,
        (SELECT COUNT(*)::int FROM furniture WHERE deleted_at IS NULL) AS total_furniture,
        (SELECT COALESCE(SUM(quantity),0)::int FROM furniture WHERE deleted_at IS NULL) AS total_units,
        (SELECT COUNT(*)::int FROM furniture WHERE deleted_at IS NULL AND is_management = true) AS management_count
      `,
      { type: QueryTypes.SELECT }
    );

    const breakdown = await sequelize.query<{
      id: number;
      name: string;
      furniture_count: string;
      total_quantity: string;
    }>(
      `
      SELECT c.id, c.name,
             COUNT(f.id)::int AS furniture_count,
             COALESCE(SUM(f.quantity),0)::int AS total_quantity
      FROM categories c
      LEFT JOIN furniture f ON f.category_id = c.id AND f.deleted_at IS NULL
      WHERE c.deleted_at IS NULL
      GROUP BY c.id, c.name
      ORDER BY furniture_count DESC, c.name ASC
      `,
      { type: QueryTypes.SELECT }
    );

    return {
      totalCategories: Number(totals.total_categories),
      totalFurniture: Number(totals.total_furniture),
      totalUnits: Number(totals.total_units),
      managementCount: Number(totals.management_count),
      categoryBreakdown: breakdown.map((b) => ({
        id: b.id,
        name: b.name,
        furnitureCount: Number(b.furniture_count),
        totalQuantity: Number(b.total_quantity),
      })),
    };
  }
}

export const statsRepository = new StatsRepository();
