import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api } from "@/api";
import { queryKeys } from "@/lib/query/keys";
import { buildQueryString } from "@/lib/core/utils";
import type { AuditLogListResponse, AuditLogQuery, AuditLogUser } from "@/types/audit-log";

export function useAuditLogs(query: AuditLogQuery) {
  return useQuery({
    queryKey: queryKeys.auditLogs.list(query),
    queryFn: async () => {
      const res = await api.get<AuditLogListResponse>(`/audit?${buildQueryString({ ...query })}`);
      return res.data;
    },
    placeholderData: keepPreviousData,
  });
}

/** People who appear in the log. */
export function useAuditUsers() {
  return useQuery({
    queryKey: queryKeys.auditLogs.users(),
    queryFn: async () => {
      const res = await api.get<{ users: AuditLogUser[] }>("/audit/users");
      return res.data.users;
    },
  });
}

export function useResourceAuditLogs(resourceType: string, resourceId: number | undefined) {
  return useQuery({
    queryKey: queryKeys.auditLogs.resource(resourceType, resourceId),
    queryFn: async () => {
      const res = await api.get<AuditLogListResponse>(`/audit/${resourceType}/${resourceId}`);
      return res.data;
    },
    enabled: !!resourceId,
  });
}
