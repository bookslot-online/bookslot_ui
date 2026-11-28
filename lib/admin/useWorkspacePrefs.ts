"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { currentAdminWorkspaceId } from "@/lib/auth/currentWorkspace";
import {
  fetchWorkspaceSettings,
  mockSendNotification,
  patchWorkspaceSettings,
  type WorkspaceSettingsDto,
} from "@/lib/bookslot/workspaceSettingsApi";
import { loadWorkspacePrefs, type WorkspacePrefs } from "./workspacePrefs";

export function useWorkspacePrefs() {
  const workspaceId = useMemo(() => currentAdminWorkspaceId(), []);
  const queryClient = useQueryClient();
  const migratedRef = useRef(false);

  const { data: prefs = {}, isLoading, error } = useQuery({
    queryKey: ["bookslot", "settings", workspaceId],
    queryFn: () => fetchWorkspaceSettings(workspaceId),
    enabled: Boolean(workspaceId),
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
      queryClient.invalidateQueries({ queryKey: ["bookslot", "settings", workspaceId] });
    });
  }, [workspaceId, isLoading, prefs, queryClient]);

  const save = useCallback(
    async (next: WorkspacePrefs) => {
      const updated = await patchWorkspaceSettings(workspaceId, next);
      queryClient.setQueryData(["bookslot", "settings", workspaceId], updated);
    },
    [workspaceId, queryClient],
  );

  const patch = useCallback(
    async (partial: Partial<WorkspacePrefs>) => {
      const updated = await patchWorkspaceSettings(workspaceId, partial);
      queryClient.setQueryData(["bookslot", "settings", workspaceId], updated);
    },
    [workspaceId, queryClient],
  );

  const appendNotification = useCallback(
    async (channel: string, message: string) => {
      const updated = await mockSendNotification(workspaceId, channel, message);
      queryClient.setQueryData(["bookslot", "settings", workspaceId], updated);
      const log = updated.notificationLog ?? [];
      return log[log.length - 1];
    },
    [workspaceId, queryClient],
  );

  return { workspaceId, prefs, save, patch, appendNotification, isLoading, error };
}