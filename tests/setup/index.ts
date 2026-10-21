import { vi } from "vitest";
import "./guard";

vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  after: (task: () => unknown) => void task(),
}));

vi.mock("resend", async () => {
  const { Resend } = await import("./fake-resend");
  return { Resend };
});
