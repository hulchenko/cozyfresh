import { vi } from "vitest";
import "./guard";

vi.mock("resend", async () => {
  const { Resend } = await import("./fake-resend");
  return { Resend };
});
