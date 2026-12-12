import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth", () => ({
  auth: (handler: (req: unknown) => Response) => handler,
}));

import { config, proxy } from "@/proxy";

type Handler = (req: { nextUrl: URL; auth: unknown }) => Response;
const run = (path: string, auth: unknown) =>
  (proxy as unknown as Handler)({
    nextUrl: new URL(`http://localhost${path}`),
    auth,
  });

describe("proxy", () => {
  it("sends a signed-out visitor to the login page and back afterwards", () => {
    const res = run("/admin/dashboard/bookings", null);
    expect(res.status).toBe(307);
    const location = new URL(res.headers.get("location")!);
    expect(location.pathname).toBe("/admin/login");
    expect(location.searchParams.get("callbackUrl")).toBe(
      "/admin/dashboard/bookings"
    );
  });

  it("treats a session without a user as signed out", () => {
    expect(run("/admin/dashboard", {}).status).toBe(307);
  });

  it("lets a signed-in admin through", () => {
    const res = run("/admin/dashboard", { user: { name: "Admin" } });
    expect(res.headers.get("location")).toBeNull();
    expect(res.headers.get("x-middleware-next")).toBe("1");
  });

  it("only runs on dashboard routes", () => {
    expect(config.matcher).toEqual(["/admin/dashboard/:path*"]);
  });
});
