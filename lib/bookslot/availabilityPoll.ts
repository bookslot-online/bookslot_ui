import { ApiRequestError } from "@/lib/api";

export function shouldPauseAvailabilityPoll(err: unknown): boolean {
  return err instanceof ApiRequestError && err.status === 429;
}
