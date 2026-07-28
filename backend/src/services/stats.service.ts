import { statsRepository } from '../repositories/stats.repository';
import { auditRepository } from '../repositories/audit.repository';
import { parsePagination, buildPaginated } from '../utils/pagination';

export class StatsService {
  async dashboard() {
    return statsRepository.getDashboardStats();
  }

  async auditLog(query: { page?: number; limit?: number }) {
    const pagination = parsePagination(query, { limit: 20 });
    const { rows, count } = await auditRepository.list(pagination);
    return buildPaginated(
      rows.map((r) => r.toJSON()),
      count,
      pagination
    );
  }
}

export const statsService = new StatsService();
