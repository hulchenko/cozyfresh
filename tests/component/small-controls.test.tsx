// @vitest-environment jsdom
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Counter } from "@/components/booking-form/Counter";
import { ChoiceGroup } from "@/components/booking-form/ChoiceGroup";
import { OptionalButton } from "@/components/booking-form/OptionalButton";
import { RepeatSection } from "@/components/booking-form/RepeatSection";
import {
  ModalDialog,
  closeOnBackdropClick,
} from "@/components/booking-form/ModalDialog";
import { CleaningFrequency } from "@/types/booking";

describe("Counter", () => {
  it("steps up and down by one", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Counter value={2} onChange={onChange} label="Bedrooms" />);
    await user.click(screen.getByRole("button", { name: "Increase Bedrooms" }));
    await user.click(screen.getByRole("button", { name: "Decrease Bedrooms" }));
    expect(onChange).toHaveBeenNthCalledWith(1, 3);
    expect(onChange).toHaveBeenNthCalledWith(2, 1);
  });

  it("disables Decrease at zero", () => {
    render(<Counter value={0} onChange={() => {}} label="Bedrooms" />);
    expect(
      screen.getByRole("button", { name: "Decrease Bedrooms" })
    ).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Increase Bedrooms" })
    ).toBeEnabled();
  });

  it("disables Increase at the max", () => {
    render(<Counter value={5} max={5} onChange={() => {}} label="Pets" />);
    expect(
      screen.getByRole("button", { name: "Increase Pets" })
    ).toBeDisabled();
  });

  it("uses the step and blocks a step that would go below zero", () => {
    render(<Counter value={15} step={30} onChange={() => {}} label="Time" />);
    expect(
      screen.getByRole("button", { name: "Decrease Time" })
    ).toBeDisabled();
  });

  it("steps by the given amount", async () => {
    const onChange = vi.fn();
    render(<Counter value={30} step={30} onChange={onChange} label="Time" />);
    await userEvent.click(
      screen.getByRole("button", { name: "Increase Time" })
    );
    expect(onChange).toHaveBeenCalledWith(60);
  });

  it("shows the formatted value", () => {
    render(
      <Counter
        value={90}
        onChange={() => {}}
        label="Time"
        format={(v) => `${v} min`}
      />
    );
    expect(
      screen.getByRole("status", { name: "Time count" })
    ).toHaveTextContent("90 min");
  });

  it("falls back to plain button names without a label", () => {
    render(<Counter value={1} onChange={() => {}} />);
    expect(
      screen.getByRole("button", { name: "Increase" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Decrease" })
    ).toBeInTheDocument();
  });
});

describe("ChoiceGroup", () => {
  const options = [
    { value: "a", label: "Alpha", description: "first" },
    { value: "b", label: "Beta", disabled: true },
    { value: "c", label: "Gamma" },
  ];

  it("checks only the selected option", () => {
    render(
      <ChoiceGroup
        name="x"
        legend="Letters"
        value="c"
        onChange={() => {}}
        options={options}
      />
    );
    expect(screen.getByRole("radio", { name: /Gamma/ })).toBeChecked();
    expect(screen.getByRole("radio", { name: /Alpha/ })).not.toBeChecked();
  });

  it("checks none when the value is null", () => {
    render(
      <ChoiceGroup
        name="x"
        legend="Letters"
        value={null}
        onChange={() => {}}
        options={options}
      />
    );
    for (const r of screen.getAllByRole("radio")) expect(r).not.toBeChecked();
  });

  it("is a named group and shows descriptions", () => {
    render(
      <ChoiceGroup
        name="x"
        legend="Letters"
        value={null}
        onChange={() => {}}
        options={options}
      />
    );
    expect(screen.getByRole("group", { name: "Letters" })).toBeInTheDocument();
    expect(screen.getByText("first")).toBeInTheDocument();
  });

  it("reports the picked value", async () => {
    const onChange = vi.fn();
    render(
      <ChoiceGroup
        name="x"
        legend="L"
        value="a"
        onChange={onChange}
        options={options}
      />
    );
    await userEvent.click(screen.getByRole("radio", { name: /Gamma/ }));
    expect(onChange).toHaveBeenCalledWith("c");
  });

  it("ignores a disabled option", async () => {
    const onChange = vi.fn();
    render(
      <ChoiceGroup
        name="x"
        legend="L"
        value="a"
        onChange={onChange}
        options={options}
      />
    );
    const beta = screen.getByRole("radio", { name: /Beta/ });
    expect(beta).toBeDisabled();
    await userEvent.click(beta);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("keeps number values as numbers", async () => {
    const onChange = vi.fn();
    render(
      <ChoiceGroup
        name="n"
        legend="N"
        value={1}
        onChange={onChange}
        options={[
          { value: 1, label: "One" },
          { value: 2, label: "Two" },
        ]}
      />
    );
    await userEvent.click(screen.getByRole("radio", { name: "Two" }));
    expect(onChange).toHaveBeenCalledWith(2);
  });
});

describe("OptionalButton", () => {
  it("shows title and hint without a badge at zero", () => {
    render(
      <OptionalButton
        title="Extras"
        hint="Add more"
        count={0}
        onClick={() => {}}
      />
    );
    expect(screen.getByRole("button", { name: /Extras/ })).toHaveTextContent(
      "Add more"
    );
    expect(screen.queryByText("0")).not.toBeInTheDocument();
  });

  it("shows the count badge", () => {
    render(
      <OptionalButton
        title="Extras"
        hint="Add more"
        count={3}
        onClick={() => {}}
      />
    );
    expect(screen.getByText("3")).toBeInTheDocument();
  });

  it("calls onClick", async () => {
    const onClick = vi.fn();
    render(
      <OptionalButton title="Extras" hint="h" count={0} onClick={onClick} />
    );
    await userEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledOnce();
  });
});

describe("RepeatSection", () => {
  it("offers every frequency and marks the current one", () => {
    render(
      <RepeatSection
        frequency={CleaningFrequency.ONE_TIME}
        onChange={() => {}}
      />
    );
    const radios = screen.getAllByRole("radio");
    expect(radios).toHaveLength(Object.values(CleaningFrequency).length);
    expect(radios.filter((r) => (r as HTMLInputElement).checked)).toHaveLength(
      1
    );
  });

  it("reports the picked frequency", async () => {
    const onChange = vi.fn();
    render(
      <RepeatSection
        frequency={CleaningFrequency.ONE_TIME}
        onChange={onChange}
      />
    );
    const other = screen
      .getAllByRole("radio")
      .find((r) => !(r as HTMLInputElement).checked)!;
    await userEvent.click(other);
    expect(onChange).toHaveBeenCalledWith((other as HTMLInputElement).value);
  });
});

function Harness({ onDone }: { onDone?: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>open</button>
      <ModalDialog
        open={open}
        onClose={() => setOpen(false)}
        onDone={onDone}
        title="Notes"
        description="Tell us more"
        footer="foot"
      >
        <p>body</p>
      </ModalDialog>
    </>
  );
}

describe("ModalDialog", () => {
  it("renders no body while closed", () => {
    render(<Harness />);
    expect(screen.queryByText("body")).not.toBeInTheDocument();
  });

  it("opens with title, description, body and footer", async () => {
    render(<Harness />);
    await userEvent.click(screen.getByText("open"));
    expect(screen.getByRole("dialog", { name: "Notes" })).toBeInTheDocument();
    expect(screen.getByText("Tell us more")).toBeInTheDocument();
    expect(screen.getByText("body")).toBeInTheDocument();
    expect(screen.getByText("foot")).toBeInTheDocument();
  });

  it("locks page scroll while open and restores it on close", async () => {
    render(<Harness />);
    await userEvent.click(screen.getByText("open"));
    expect(document.documentElement.style.overflow).toBe("hidden");
    expect(document.body.style.overflow).toBe("hidden");
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(document.documentElement.style.overflow).toBe("");
    expect(document.body.style.overflow).toBe("");
  });

  it("closes with Done by default", async () => {
    render(<Harness />);
    await userEvent.click(screen.getByText("open"));
    await userEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(screen.queryByText("body")).not.toBeInTheDocument();
  });

  it("runs a custom onDone instead of closing", async () => {
    const onDone = vi.fn();
    render(<Harness onDone={onDone} />);
    await userEvent.click(screen.getByText("open"));
    await userEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(onDone).toHaveBeenCalledOnce();
    expect(screen.getByText("body")).toBeInTheDocument();
  });

  it("closes on a backdrop click only", async () => {
    render(<Harness />);
    await userEvent.click(screen.getByText("open"));
    await userEvent.click(screen.getByText("body"));
    expect(screen.getByText("body")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("dialog", { hidden: true }));
    expect(screen.queryByText("body")).not.toBeInTheDocument();
  });
});

describe("closeOnBackdropClick", () => {
  it("closes only when the click lands on the dialog itself", () => {
    const close = vi.fn();
    const dialog = { close };
    closeOnBackdropClick({ target: dialog, currentTarget: dialog } as never);
    expect(close).toHaveBeenCalledOnce();
    closeOnBackdropClick({ target: {}, currentTarget: dialog } as never);
    expect(close).toHaveBeenCalledOnce();
  });
});
