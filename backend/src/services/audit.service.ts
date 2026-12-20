import { AuditLog } from '../models/AuditLog';
import { logger } from '../utils/logger';

export async function recordAudit(params: {
  actorId?: string;
  actorEmail?: string;
  actorRole?: string;
  action: string;
  targetType?: string;
  targetId?: string;
  ip?: string;
  metadata?: Record<string, any>;
}) {
  try {
    await AuditLog.create(params);
  } catch (err: any) {
    logger.warn(`Audit log failed: ${err?.message}`);
  }
}
