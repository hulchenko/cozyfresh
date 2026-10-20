import { vi } from "vitest";

export function freezeClock(iso = "2026-11-03T16:00:00Z") {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(iso));
}

export function unfreezeClock() {
  vi.useRealTimers();
}
