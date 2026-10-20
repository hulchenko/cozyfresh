import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthError } from "next-auth";
import { signIn } from "@/lib/auth";
import { loginAdmin } from "@/actions/admin";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/auth", () => ({
  auth: vi.fn(),
  signIn: vi.fn(),
  signOut: vi.fn(),
}));

const form = (username: string, password: string) => {
  const data = new FormData();
  data.set("username", username);
  data.set("password", password);
  return data;
};

beforeEach(() => {
  vi.mocked(signIn).mockReset();
});

describe("AU-02 login action", () => {
  it("shows one generic message for any failure, including lockout", async () => {
    vi.mocked(signIn).mockImplementation(async () => {
      throw new AuthError("CredentialsSignin");
    });
    expect(await loginAdmin({}, form("a", "b"))).toEqual({
      error: "Invalid username or password",
    });
  });

  it("always sends the admin to the dashboard, never to a caller-supplied URL", async () => {
    vi.mocked(signIn).mockImplementation(async () => {
      throw new Error("NEXT_REDIRECT");
    });
    const data = form("a", "b");
    data.set("callbackUrl", "https://evil.example");
    data.set("redirectTo", "https://evil.example");
    await expect(loginAdmin({}, data)).rejects.toThrow("NEXT_REDIRECT");
    expect(signIn).toHaveBeenCalledWith("credentials", {
      username: "a",
      password: "b",
      redirectTo: "/admin/dashboard",
    });
  });

  it("a redirect thrown by a successful sign-in is passed on, not swallowed", async () => {
    const redirect = Object.assign(new Error("NEXT_REDIRECT"), {
      digest: "NEXT_REDIRECT;/admin/dashboard",
    });
    vi.mocked(signIn).mockImplementation(async () => {
      throw redirect;
    });
    await expect(loginAdmin({}, form("a", "b"))).rejects.toBe(redirect);
  });
});
