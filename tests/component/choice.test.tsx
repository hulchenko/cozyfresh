// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Choice, ChoiceGroup } from "@/components/ui/choice";

describe("Choice", () => {
  it("reports checking", async () => {
    const onChange = vi.fn();
    render(<Choice label="Basement" checked={false} onChange={onChange} />);
    await userEvent.click(screen.getByRole("checkbox", { name: "Basement" }));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it("reports unchecking", async () => {
    const onChange = vi.fn();
    render(<Choice label="Basement" checked onChange={onChange} />);
    await userEvent.click(screen.getByRole("checkbox", { name: "Basement" }));
    expect(onChange).toHaveBeenCalledWith(false);
  });

  it("shows the checked state", () => {
    render(<Choice label="Oven" checked onChange={() => {}} />);
    expect(screen.getByRole("checkbox", { name: "Oven" })).toBeChecked();
  });

  it("works as a radio", () => {
    render(<Choice type="radio" label="Weekly" checked onChange={() => {}} />);
    expect(screen.getByRole("radio", { name: "Weekly" })).toBeChecked();
  });

  it("does not change while disabled", async () => {
    const onChange = vi.fn();
    render(
      <Choice label="Oven" checked={false} disabled onChange={onChange} />
    );
    await userEvent.click(screen.getByRole("checkbox", { name: "Oven" }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("is at least 44px tall", () => {
    render(<Choice label="Oven" checked={false} onChange={() => {}} />);
    expect(screen.getByText("Oven").closest("label")).toHaveClass("min-h-11");
  });
});

describe("ChoiceGroup", () => {
  it("picks one option with the keyboard", async () => {
    const onChange = vi.fn();
    render(
      <ChoiceGroup
        name="size"
        legend="Size"
        value="a"
        onChange={onChange}
        options={[
          { value: "a", label: "Small" },
          { value: "b", label: "Large" },
        ]}
      />
    );
    await userEvent.click(screen.getByRole("radio", { name: "Small" }));
    await userEvent.keyboard("{ArrowDown}");
    expect(onChange).toHaveBeenCalledWith("b");
  });
});
