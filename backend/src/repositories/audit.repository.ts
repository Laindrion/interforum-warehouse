import { AuditLog, AuditAction, AuditEntity } from '../models/AuditLog';
import { PaginationParams } from '../utils/pagination';

export class AuditRepository {
  async record(entry: {
    userId: number | null;
    username?: string | null;
    action: AuditAction;
    entity: AuditEntity;
    entityId: number | null;
    metadata?: Record<string, unknown> | null;
  }): Promise<void> {
    try {
      await AuditLog.create(entry);
    } catch (err) {
      // Audit logging must never break the main operation.
      // eslint-disable-next-line no-console
      console.error('[Audit] failed to record entry', err);
    }
  }

  async list(pagination: PaginationParams): Promise<{ rows: AuditLog[]; count: number }> {
    const { rows, count } = await AuditLog.findAndCountAll({
      order: [['createdAt', 'DESC']],
      limit: pagination.limit,
      offset: pagination.offset,
    });
    return { rows, count };
  }
}

export const auditRepository = new AuditRepository();
