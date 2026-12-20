"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { peekAdminEntity } from "@/lib/admin/adminEntityCache";
import { ADMIN_QUERY_STALE_MS, adminSettingsQueryKey } from "@/lib/admin/adminQueryKeys";
import { currentAdminWorkspaceId, subscribeSessionUser } from "@/lib/auth/currentWorkspace";
import {
  fetchWorkspaceSettings,
  mockSendNotification,
  patchWorkspaceSettings,
  type WorkspaceSettingsDto,
} from "@/lib/bookslot/workspaceSettingsApi";
import { loadWorkspacePrefs, type WorkspacePrefs } from "./workspacePrefs";

export function useWorkspacePrefs() {
  const workspaceId = useSyncExternalStore(subscribeSessionUser, currentAdminWorkspaceId, () => "");
  const queryClient = useQueryClient();
  const migratedRef = useRef(false);

  const { data: prefs = {}, isLoading, error } = useQuery({
    queryKey: adminSettingsQueryKey(workspaceId),
    queryFn: () => fetchWorkspaceSettings(workspaceId),
    enabled: Boolean(workspaceId),
    staleTime: ADMIN_QUERY_STALE_MS,
    placeholderData: () => peekAdminEntity<WorkspaceSettingsDto>(`settings:${workspaceId}`),
  });

  useEffect(() => {
    if (migratedRef.current || !workspaceId || isLoading) return;
    const local = loadWorkspacePrefs(workspaceId);
    const hasLocal = Object.keys(local).length > 0;
    const emptyRemote =
      !prefs.vouchers?.length && !prefs.hotSlots?.length && prefs.bookingLeadDays == null;
    if (!hasLocal || !emptyRemote) {
      migratedRef.current = true;
      return;
    }
    migratedRef.current = true;
    void patchWorkspaceSettings(workspaceId, local as WorkspaceSettingsDto).then(() => {
      queryClient.invalidateQueries({ queryKey: adminSettingsQueryKey(workspaceId) });
    });
  }, [workspaceId, isLoading, prefs, queryClient]);

  const save = useCallback(
    async (next: WorkspacePrefs) => {
      const updated = await patchWorkspaceSettings(workspaceId, next);
      queryClient.setQueryData(adminSettingsQueryKey(workspaceId), updated);
    },
    [workspaceId, queryClient],
  );

  const patch = useCallback(
    async (partial: Partial<WorkspacePrefs>) => {
      const updated = await patchWorkspaceSettings(workspaceId, partial);
      queryClient.setQueryData(adminSettingsQueryKey(workspaceId), updated);
    },
    [workspaceId, queryClient],
  );

  const appendNotification = useCallback(
    async (channel: string, message: string) => {
      const updated = await mockSendNotification(workspaceId, channel, message);
      queryClient.setQueryData(adminSettingsQueryKey(workspaceId), updated);
      const log = updated.notificationLog ?? [];
      return log[log.length - 1];
    },
    [workspaceId, queryClient],
  );

  return { workspaceId, prefs, save, patch, appendNotification, isLoading, error };
}