import type { Role } from "./auth";

export interface AuditLog {
  id: number;
  businessId: number;
  actorUserId: number | null;
  actorRole: Role | null;
  actorName?: string | null;
  action: string;
  resourceType: string;
  resourceId: number | null;
  resourceName?: string | null;
  changes: Record<string, unknown> | null;
  createdAt: string;
  ipAddress?: string | null;
  organizationCode?: string | null;
}

export interface AuditLogQuery {
  page: number;
  pageSize: number;
  action?: string;
  /** One or more record types, comma-separated. */
  resourceType?: string;
  userId?: string;
  startDate?: string;
  endDate?: string;
}

export interface AuditLogUser {
  id: number;
  name: string;
}

export interface AuditLogListResponse {
  logs: AuditLog[];
  page: number;
  pageSize: number;
  count: number;
}
