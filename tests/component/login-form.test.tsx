// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const loginAdmin = vi.hoisted(() => vi.fn());
vi.mock("@/actions/admin", () => ({ loginAdmin }));

import { LoginForm } from "@/components/admin/LoginForm";

async function submit() {
  const user = userEvent.setup();
  const inputs = document.querySelectorAll("input");
  await user.type(inputs[0], "owner");
  await user.type(inputs[1], "secret");
  await user.click(screen.getByRole("button", { name: "Sign In" }));
}

describe("admin LoginForm", () => {
  beforeEach(() => loginAdmin.mockReset());

  it("shows no error at first", () => {
    render(<LoginForm />);
    expect(screen.getByRole("button", { name: "Sign In" })).toBeEnabled();
    expect(screen.queryByText(/invalid/i)).not.toBeInTheDocument();
  });

  it("sends the username and password", async () => {
    loginAdmin.mockResolvedValue({});
    render(<LoginForm />);
    await submit();
    const form = loginAdmin.mock.calls[0][1] as FormData;
    expect([...form.values()]).toEqual(
      expect.arrayContaining(["owner", "secret"])
    );
  });

  it("shows the error the server returns", async () => {
    loginAdmin.mockResolvedValue({ error: "Invalid credentials" });
    render(<LoginForm />);
    await submit();
    expect(await screen.findByText("Invalid credentials")).toBeInTheDocument();
  });

  it("shows Signing in... while waiting", async () => {
    let finish: (v: object) => void = () => {};
    loginAdmin.mockReturnValue(new Promise((r) => (finish = r)));
    render(<LoginForm />);
    await submit();
    expect(
      await screen.findByRole("button", { name: "Signing in..." })
    ).toBeDisabled();
    finish({});
  });
});
