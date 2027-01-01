"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { isAuthRedirectError, prepareApiSession } from "@/lib/api";
import { apiUrl } from "@/lib/apiBase";
import { sseBlockRequestsCalendarRefresh, splitSseBlocks } from "@/lib/bookslot/hooks/calendarLive";

const RETRY_MS = 2_000;

export function useCalendarLive(workspaceId: string) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!workspaceId) {
      return;
    }
    const abort = new AbortController();
    let closed = false;

    const refresh = () => {
      void queryClient.invalidateQueries({ queryKey: ["bookslot", "reservations", workspaceId] });
    };

    const run = async () => {
      while (!closed) {
        try {
          const url = apiUrl("/api/v1/bookslot/admin/calendar/live");
          url.searchParams.set("workspaceId", workspaceId);
          const res = await fetch(
            url.toString(),
            await prepareApiSession(url.toString(), {
              method: "GET",
              headers: { Accept: "text/event-stream", "Content-Type": "text/event-stream" },
              signal: abort.signal,
            }),
          );
          if (res.status === 401) {
            return;
          }
          if (!res.ok || !res.body) {
            await wait(RETRY_MS);
            continue;
          }
          await readStream(res.body, abort.signal, refresh);
        } catch (error) {
          if (closed || abort.signal.aborted || isAuthRedirectError(error)) {
            return;
          }
          await wait(RETRY_MS);
        }
      }
    };

    void run();
    return () => {
      closed = true;
      abort.abort();
    };
  }, [queryClient, workspaceId]);
}

async function readStream(
  body: ReadableStream<Uint8Array>,
  signal: AbortSignal,
  onCalendar: () => void,
) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    while (!signal.aborted) {
      const { done, value } = await reader.read();
      if (done) {
        return;
      }
      buffer += decoder.decode(value, { stream: true });
      const split = splitSseBlocks(buffer);
      buffer = split.rest;
      for (const block of split.blocks) {
        if (sseBlockRequestsCalendarRefresh(block)) {
          onCalendar();
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}

function wait(ms: number) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}
