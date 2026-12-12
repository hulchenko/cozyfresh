// @vitest-environment jsdom
import { useEffect, useState } from "react";
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { render, renderHook, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { freezeClock, unfreezeClock } from "../setup/clock";
import { useBookingForm } from "@/hooks/useBookingForm";
import { ExtrasDialog } from "@/components/booking-form/ExtrasDialog";
import { ToggleTile } from "@/components/booking-form/ToggleTile";
import { ErrorMessage } from "@/components/booking-form/ErrorMessage";
import { BusyDayForm } from "@/components/admin/BusyDayForm";
import { estimate } from "@/lib/estimate";
import {
  FridgeCondition,
  PetHairLevel,
  type BookingFormData,
  type FormErrors,
} from "@/types/booking";

const addManualBlockAction = vi.hoisted(() => vi.fn());
vi.mock("@/actions/admin", () => ({ addManualBlockAction }));

let defaults: BookingFormData;
beforeAll(() => {
  defaults = renderHook(() => useBookingForm()).result.current.formData;
});

let latest: BookingFormData;
function ExtrasHarness({
  errors = {},
  onClose = () => {},
  start = {},
}: {
  errors?: FormErrors;
  onClose?: () => void;
  start?: Partial<BookingFormData>;
}) {
  const [formData, setFormData] = useState({ ...defaults, ...start });
  useEffect(() => {
    latest = formData;
  });
  return (
    <ExtrasDialog
      open
      onClose={onClose}
      formData={formData}
      errors={errors}
      estimate={estimate(formData)}
      updateField={(k, v) => setFormData((d) => ({ ...d, [k]: v }))}
    />
  );
}

describe("ToggleTile", () => {
  it("reports the new checked state", async () => {
    const onChange = vi.fn();
    render(<ToggleTile label="Basement" checked={false} onChange={onChange} />);
    await userEvent.click(screen.getByRole("checkbox", { name: "Basement" }));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it("reports unchecking", async () => {
    const onChange = vi.fn();
    render(<ToggleTile label="Basement" checked onChange={onChange} />);
    await userEvent.click(screen.getByRole("checkbox", { name: "Basement" }));
    expect(onChange).toHaveBeenCalledWith(false);
  });

  it("shows the checked state", () => {
    render(<ToggleTile label="Oven" checked onChange={() => {}} />);
    expect(screen.getByRole("checkbox", { name: "Oven" })).toBeChecked();
  });
});

describe("ErrorMessage", () => {
  it("renders nothing without a message", () => {
    const { container } = render(<ErrorMessage />);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders nothing for an empty message", () => {
    const { container } = render(<ErrorMessage message="" />);
    expect(container).toBeEmptyDOMElement();
  });

  it("shows the message", () => {
    render(<ErrorMessage message="Pick a day" />);
    expect(screen.getByText("Pick a day")).toBeInTheDocument();
  });
});

describe("ExtrasDialog", () => {
  it("shows the estimate in the footer", () => {
    render(<ExtrasHarness />);
    expect(screen.getByText("+ GST", { exact: false })).toBeInTheDocument();
  });

  it("sets the pet hair level", async () => {
    render(<ExtrasHarness />);
    await userEvent.click(screen.getByRole("radio", { name: /Heavy/ }));
    expect(latest.petHairLevel).toBe(PetHairLevel.HEAVY);
  });

  it("toggles extra areas", async () => {
    render(<ExtrasHarness />);
    await userEvent.click(screen.getByRole("checkbox", { name: "Basement" }));
    await userEvent.click(
      screen.getByRole("checkbox", { name: "Laundry room" })
    );
    await userEvent.click(
      screen.getByRole("checkbox", { name: "Oven (deep clean)" })
    );
    expect(latest.hasBasement).toBe(true);
    expect(latest.hasLaundryRoom).toBe(true);
    expect(latest.cleanOven).toBe(true);
  });

  it("hides the fridge question until the fridge is ticked", async () => {
    render(<ExtrasHarness />);
    expect(screen.queryByText("How full is the fridge?")).toBeNull();
    await userEvent.click(screen.getByRole("checkbox", { name: "Fridge" }));
    expect(latest.fridge).toBe(FridgeCondition.EMPTIED);
    expect(
      screen.getAllByText("How full is the fridge?").length
    ).toBeGreaterThan(0);
  });

  it("switches the fridge to full", async () => {
    render(<ExtrasHarness start={{ fridge: FridgeCondition.EMPTIED }} />);
    await userEvent.click(screen.getByRole("radio", { name: /Full/ }));
    expect(latest.fridge).toBe(FridgeCondition.FULL);
  });

  it("clears the fridge when unticked", async () => {
    render(<ExtrasHarness start={{ fridge: FridgeCondition.FULL }} />);
    await userEvent.click(screen.getByRole("checkbox", { name: "Fridge" }));
    expect(latest.fridge).toBe(FridgeCondition.NONE);
  });

  it.each([
    ["Interior windows", "windows", 50],
    ["Blinds/Curtains", "blindsWindows", 50],
    ["Bedsheet Changes", "bedsheetChanges", 20],
    ["Staircases", "staircases", 10],
  ] as const)("counts %s up to its limit", async (label, key, max) => {
    render(<ExtrasHarness start={{ [key]: max - 1 }} />);
    const up = screen.getByRole("button", { name: `Increase ${label}` });
    await userEvent.click(up);
    expect(latest[key]).toBe(max);
    expect(up).toBeDisabled();
  });

  it("counts upholstery pieces", async () => {
    render(<ExtrasHarness />);
    const before = latest.furnitureCleaning;
    const key = (Object.keys(before) as (keyof typeof before)[])[0];
    const label = estimate(latest).upholsteryPrices.find(
      (p) => p.key === key
    )!.label;
    await userEvent.click(
      screen.getByRole("button", { name: `Increase ${label}` })
    );
    expect(latest.furnitureCleaning[key]).toBe(before[key] + 1);
  });

  describe("custom service", () => {
    it("starts collapsed", () => {
      render(<ExtrasHarness />);
      expect(screen.getByText("Add a custom service")).toBeInTheDocument();
      expect(screen.queryByLabelText(/Describe the task/)).toBeNull();
    });

    it("opens the card when added", async () => {
      render(<ExtrasHarness />);
      await userEvent.click(screen.getByText("Add a custom service"));
      expect(screen.getByLabelText(/Describe the task/)).toBeInTheDocument();
      expect(screen.getByText("Custom service")).toBeInTheDocument();
    });

    it("opens the card when a service already exists", () => {
      render(
        <ExtrasHarness
          start={{
            customServiceDescription: "Garbage",
            customServiceMinutes: 30,
          }}
        />
      );
      expect(screen.getByLabelText(/Describe the task/)).toHaveValue("Garbage");
    });

    it("stores the typed description", async () => {
      render(<ExtrasHarness />);
      await userEvent.click(screen.getByText("Add a custom service"));
      await userEvent.type(
        screen.getByLabelText(/Describe the task/),
        "Garbage"
      );
      expect(latest.customServiceDescription).toBe("Garbage");
    });

    it("adds time in steps", async () => {
      render(<ExtrasHarness />);
      await userEvent.click(screen.getByText("Add a custom service"));
      await userEvent.click(
        screen.getByRole("button", { name: "Increase Time needed" })
      );
      expect(latest.customServiceMinutes).toBeGreaterThan(0);
    });

    it("removes the service and resets both fields", async () => {
      render(
        <ExtrasHarness
          start={{
            customServiceDescription: "Garbage",
            customServiceMinutes: 30,
          }}
        />
      );
      await userEvent.click(screen.getByRole("button", { name: "Remove" }));
      expect(latest.customServiceDescription).toBe("");
      expect(latest.customServiceMinutes).toBe(0);
      expect(screen.getByText("Add a custom service")).toBeInTheDocument();
    });

    it("closes on Done when the service is complete", async () => {
      const onClose = vi.fn();
      render(
        <ExtrasHarness
          onClose={onClose}
          start={{
            customServiceDescription: "Garbage",
            customServiceMinutes: 30,
          }}
        />
      );
      await userEvent.click(screen.getByRole("button", { name: "Done" }));
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("closes on Done when no service was added", async () => {
      const onClose = vi.fn();
      render(<ExtrasHarness onClose={onClose} />);
      await userEvent.click(screen.getByRole("button", { name: "Done" }));
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("stays open and asks for the time when only a description exists", async () => {
      const onClose = vi.fn();
      render(
        <ExtrasHarness
          onClose={onClose}
          start={{ customServiceDescription: "Garbage" }}
        />
      );
      expect(screen.queryByText("Add how long it takes")).toBeNull();
      await userEvent.click(screen.getByRole("button", { name: "Done" }));
      expect(onClose).not.toHaveBeenCalled();
      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Add how long it takes"
      );
    });

    it("stays open and asks for a description when only time exists", async () => {
      const onClose = vi.fn();
      render(
        <ExtrasHarness onClose={onClose} start={{ customServiceMinutes: 30 }} />
      );
      await userEvent.click(screen.getByRole("button", { name: "Done" }));
      expect(onClose).not.toHaveBeenCalled();
      expect(screen.getByText("Describe the task")).toBeInTheDocument();
    });

    it("shows a server error for the time field right away", () => {
      render(
        <ExtrasHarness
          errors={{ customServiceMinutes: "Add how long it takes" }}
          start={{ customServiceDescription: "Garbage" }}
        />
      );
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Add how long it takes"
      );
    });

    it("clears the warning after Remove", async () => {
      render(<ExtrasHarness start={{ customServiceMinutes: 30 }} />);
      await userEvent.click(screen.getByRole("button", { name: "Done" }));
      await userEvent.click(screen.getByRole("button", { name: "Remove" }));
      expect(screen.queryByText("Describe the task")).toBeNull();
    });
  });
});

describe("BusyDayForm", () => {
  beforeEach(() => {
    freezeClock("2026-12-11T15:00:00Z");
    addManualBlockAction.mockReset();
    addManualBlockAction.mockResolvedValue({});
  });
  afterEach(unfreezeClock);

  const pickDay = async (day: number) => {
    const cells = screen.getAllByRole("button", {
      name: new RegExp(`\\b${day}\\w*,`),
    });
    await userEvent.click(cells[0]);
  };

  it("asks for a day first and disables the button", () => {
    render(<BusyDayForm bookedDates={[]} blockedDates={[]} />);
    const button = screen.getByRole("button", { name: "Select a day" });
    expect(button).toBeDisabled();
  });

  it("names the chosen day on the button", async () => {
    render(<BusyDayForm bookedDates={[]} blockedDates={[]} />);
    await pickDay(21);
    expect(
      screen.getByRole("button", { name: /^Mark .*Dec 21 busy$/ })
    ).toBeEnabled();
  });

  it("sends the date and a trimmed note", async () => {
    render(<BusyDayForm bookedDates={[]} blockedDates={[]} />);
    await pickDay(21);
    await userEvent.type(screen.getByLabelText("Note (optional)"), "  Phone  ");
    await userEvent.click(screen.getByRole("button", { name: /^Mark/ }));
    expect(addManualBlockAction).toHaveBeenCalledWith("2026-12-21", "Phone");
  });

  it("sends null when the note is blank", async () => {
    render(<BusyDayForm bookedDates={[]} blockedDates={[]} />);
    await pickDay(21);
    await userEvent.type(screen.getByLabelText("Note (optional)"), "   ");
    await userEvent.click(screen.getByRole("button", { name: /^Mark/ }));
    expect(addManualBlockAction).toHaveBeenCalledWith("2026-12-21", null);
  });

  it("resets the selection and note after success", async () => {
    render(<BusyDayForm bookedDates={[]} blockedDates={[]} />);
    await pickDay(21);
    await userEvent.type(screen.getByLabelText("Note (optional)"), "Phone");
    await userEvent.click(screen.getByRole("button", { name: /^Mark/ }));
    expect(
      await screen.findByRole("button", { name: "Select a day" })
    ).toBeDisabled();
    expect(screen.getByLabelText("Note (optional)")).toHaveValue("");
  });

  it("shows the server error and keeps the selection", async () => {
    addManualBlockAction.mockResolvedValue({ error: "Already busy" });
    render(<BusyDayForm bookedDates={[]} blockedDates={[]} />);
    await pickDay(21);
    await userEvent.click(screen.getByRole("button", { name: /^Mark/ }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Already busy");
    expect(screen.getByRole("button", { name: /^Mark/ })).toBeEnabled();
  });

  it("shows a fallback message when the action throws", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    addManualBlockAction.mockRejectedValue(new Error("boom"));
    render(<BusyDayForm bookedDates={[]} blockedDates={[]} />);
    await pickDay(21);
    await userEvent.click(screen.getByRole("button", { name: /^Mark/ }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Could not add busy day."
    );
    spy.mockRestore();
  });

  it("does not offer days that are booked or already busy", () => {
    render(
      <BusyDayForm bookedDates={["2026-12-18"]} blockedDates={["2026-12-19"]} />
    );
    expect(
      screen.getAllByRole("button", { name: /\b18\w*,/ })[0]
    ).toBeDisabled();
    expect(
      screen.getAllByRole("button", { name: /\b19\w*,/ })[0]
    ).toBeDisabled();
  });

  it("does not offer days in the past", () => {
    render(<BusyDayForm bookedDates={[]} blockedDates={[]} />);
    expect(
      screen.getAllByRole("button", { name: /\b5\w*,/ })[0]
    ).toBeDisabled();
  });
});
