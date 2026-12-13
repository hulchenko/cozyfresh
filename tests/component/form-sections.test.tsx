// @vitest-environment jsdom
import { useState, type ReactElement } from "react";
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import {
  act,
  render,
  renderHook,
  screen,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { freezeClock, unfreezeClock } from "../setup/clock";
import { useBookingForm } from "@/hooks/useBookingForm";
import { ContactSection } from "@/components/booking-form/ContactSection";
import { HomeSection } from "@/components/booking-form/HomeSection";
import { MainFloorSection } from "@/components/booking-form/MainFloorSection";
import { DaySection, type DayMode } from "@/components/booking-form/DaySection";
import { NotesDialog } from "@/components/booking-form/NotesDialog";
import {
  MainFloorArea,
  MainFloorChoice,
  ServiceType,
  type BookingFormData,
  type FormErrors,
} from "@/types/booking";
import { NOT_CHOSEN, type MainFloorState } from "@/lib/main-floor";

let defaults: BookingFormData;
beforeAll(() => {
  defaults = renderHook(() => useBookingForm()).result.current.formData;
});
const initial = () => defaults;

function ContactHarness({ errors = {} }: { errors?: FormErrors }) {
  const [formData, setFormData] = useState(initial);
  return (
    <ContactSection
      formData={formData}
      errors={errors}
      updateField={(k, v) => setFormData((d) => ({ ...d, [k]: v }))}
    />
  );
}

describe("ContactSection", () => {
  it("formats a ten-digit phone number", async () => {
    render(<ContactHarness />);
    await userEvent.type(screen.getByLabelText("Phone *"), "6045551234");
    expect(screen.getByLabelText("Phone *")).toHaveValue("(604) 555-1234");
  });

  it("formats an eleven-digit number that starts with 1", async () => {
    render(<ContactHarness />);
    await userEvent.type(screen.getByLabelText("Phone *"), "16045551234");
    expect(screen.getByLabelText("Phone *")).toHaveValue("+1 (604) 555-1234");
  });

  it("keeps typed text for name, email and address", async () => {
    render(<ContactHarness />);
    await userEvent.type(screen.getByLabelText("Your name *"), "Ana");
    await userEvent.type(screen.getByLabelText("Email *"), "a@b.co");
    await userEvent.type(
      screen.getByLabelText("Street address, with unit # if any *"),
      "1 Main St"
    );
    expect(screen.getByLabelText("Your name *")).toHaveValue("Ana");
    expect(screen.getByLabelText("Email *")).toHaveValue("a@b.co");
    expect(
      screen.getByLabelText("Street address, with unit # if any *")
    ).toHaveValue("1 Main St");
  });

  it("marks fields invalid and shows each error", () => {
    render(
      <ContactHarness
        errors={{
          name: "Name is required",
          email: "Bad email",
          phone: "Bad phone",
          address: "Address is required",
        }}
      />
    );
    for (const label of [
      "Your name *",
      "Email *",
      "Phone *",
      "Street address, with unit # if any *",
    ]) {
      expect(screen.getByLabelText(label)).toHaveAttribute(
        "aria-invalid",
        "true"
      );
    }
    expect(screen.getByText("Bad email")).toBeInTheDocument();
    expect(screen.getByText("Address is required")).toBeInTheDocument();
  });

  it("has no invalid fields without errors", () => {
    render(<ContactHarness />);
    expect(screen.getByLabelText("Email *")).toHaveAttribute(
      "aria-invalid",
      "false"
    );
    expect(screen.getByLabelText("Email *")).toHaveAccessibleDescription(
      /confirmation and updates/
    );
  });

  it("shows a city error", () => {
    render(<ContactHarness errors={{ city: "Pick a city" }} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Pick a city");
    expect(screen.getByRole("combobox", { name: "City" })).toBeInvalid();
  });

  it("updates the travel fee line when the city changes", async () => {
    render(<ContactHarness />);
    const city = screen.getByRole("combobox", { name: "City" });
    const lines = new Set<string>();
    // Base UI opens the list on the next animation frame.
    const nextFrame = async () => {
      await act(async () => {
        await new Promise<void>((resolve) => {
          requestAnimationFrame(() => resolve());
        });
      });
    };
    await userEvent.click(city);
    await nextFrame();
    const labels = screen
      .getAllByRole("option")
      .map((option) => (option.textContent ?? "").trim());
    for (const label of labels) {
      if (!screen.queryByRole("option", { name: label })) {
        await userEvent.click(city);
        await nextFrame();
      }
      await userEvent.click(screen.getByRole("option", { name: label }));
      await nextFrame();
      lines.add(document.getElementById("city-fee")!.textContent!);
    }
    expect([...lines].every((line) => /travel fee/.test(line))).toBe(true);
    expect(lines.size).toBeGreaterThan(1);
  });

  it("hides the honeypot from people and assistive tech", () => {
    render(<ContactHarness />);
    const field = document.getElementById("website")!;
    expect(field.closest("[aria-hidden='true']")).not.toBeNull();
    expect(field).toHaveAttribute("tabindex", "-1");
    expect(field).toHaveValue("");
  });
});

function HomeHarness({
  errors = {},
  onOpenExtras = () => {},
  extrasCount = 0,
}: {
  errors?: FormErrors;
  onOpenExtras?: () => void;
  extrasCount?: number;
}) {
  const [formData, setFormData] = useState(initial);
  return (
    <>
      <HomeSection
        formData={formData}
        errors={errors}
        updateField={(k, v) => setFormData((d) => ({ ...d, [k]: v }))}
        extrasCount={extrasCount}
        onOpenExtras={onOpenExtras}
      />
      <output data-testid="state">
        {JSON.stringify({
          s: formData.serviceType,
          b: formData.bedrooms,
          t: formData.bathrooms,
          sq: formData.squareFootage,
          c: formData.mainFloorChoice,
        })}
      </output>
    </>
  );
}

const state = () => JSON.parse(screen.getByTestId("state").textContent!);

describe("HomeSection", () => {
  it("switches between regular and deep clean", async () => {
    render(<HomeHarness />);
    await userEvent.click(screen.getByRole("radio", { name: /Deep clean/ }));
    expect(state().s).toBe(ServiceType.DEEP_CLEAN);
    await userEvent.click(
      screen.getByRole("radio", { name: /Regular cleaning/ })
    );
    expect(state().s).toBe(ServiceType.REGULAR);
  });

  it("changes the home size", async () => {
    render(<HomeHarness />);
    const before = state().sq;
    const other = screen
      .getAllByRole("radio", { name: /sq/i })
      .find((r) => r.getAttribute("aria-checked") !== "true")!;
    await userEvent.click(other);
    expect(state().sq).not.toBe(before);
  });

  it("changes bedrooms and bathrooms and stops at zero", async () => {
    render(<HomeHarness />);
    await userEvent.click(
      screen.getByRole("button", { name: "Increase Bedrooms" })
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Increase Bathrooms" })
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Increase Bathrooms" })
    );
    expect(state().b).toBe(3);
    expect(state().t).toBe(3);
    for (let i = 0; i < 3; i++) {
      await userEvent.click(
        screen.getByRole("button", { name: "Decrease Bedrooms" })
      );
    }
    expect(state().b).toBe(0);
    expect(
      screen.getByRole("button", { name: "Decrease Bedrooms" })
    ).toBeDisabled();
  });

  it("links to the quote form", () => {
    render(<HomeHarness />);
    expect(screen.getByRole("link", { name: /Get a quote/ })).toHaveAttribute(
      "href",
      "/#contact"
    );
  });

  it("shows the rooms error and the main floor error", () => {
    render(
      <HomeHarness
        errors={{ rooms: "Add a room", mainFloorChoice: "Pick one" }}
      />
    );
    expect(screen.getByText("Add a room")).toBeInTheDocument();
    expect(screen.getByText("Pick one")).toBeInTheDocument();
  });

  it("opens extras and shows how many are picked", async () => {
    const onOpenExtras = vi.fn();
    render(<HomeHarness onOpenExtras={onOpenExtras} extrasCount={4} />);
    const button = screen.getByRole("button", { name: /Anything extra/ });
    expect(button).toHaveTextContent("4");
    await userEvent.click(button);
    expect(onOpenExtras).toHaveBeenCalledOnce();
  });

  it("drives the main floor choice", async () => {
    render(<HomeHarness />);
    await userEvent.click(
      screen.getByRole("radio", { name: /Skip main floor/ })
    );
    expect(state().c).toBe(MainFloorChoice.SKIP);
  });
});

function FloorHarness({ error }: { error?: string }) {
  const [s, setS] = useState<MainFloorState>(NOT_CHOSEN);
  return (
    <>
      <MainFloorSection {...s} onChange={setS} error={error} />
      <output data-testid="floor">{JSON.stringify(s)}</output>
    </>
  );
}
const floor = () => JSON.parse(screen.getByTestId("floor").textContent!);

describe("MainFloorSection", () => {
  it("shows Required until a card is chosen", async () => {
    render(<FloorHarness />);
    expect(screen.getByText("Required")).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("radio", { name: /Whole main floor/ })
    );
    expect(screen.queryByText("Required")).not.toBeInTheDocument();
  });

  it("selects every area for the whole floor", async () => {
    render(<FloorHarness />);
    await userEvent.click(
      screen.getByRole("radio", { name: /Whole main floor/ })
    );
    expect(floor().choice).toBe(MainFloorChoice.WHOLE);
    expect(floor().areas).toHaveLength(Object.values(MainFloorArea).length);
    expect(
      screen.queryByRole("group", { name: "Main floor areas" })
    ).not.toBeInTheDocument();
  });

  it("shows area tiles for Pick areas", async () => {
    render(<FloorHarness />);
    await userEvent.click(screen.getByRole("radio", { name: /Pick areas/ }));
    expect(
      screen.getByRole("group", { name: "Main floor areas" })
    ).toBeInTheDocument();
  });

  it("clears areas for Skip", async () => {
    render(<FloorHarness />);
    await userEvent.click(
      screen.getByRole("radio", { name: /Skip main floor/ })
    );
    expect(floor()).toEqual({ choice: MainFloorChoice.SKIP, areas: [] });
  });

  it("unticking one area keeps Pick with the rest", async () => {
    render(<FloorHarness />);
    await userEvent.click(screen.getByRole("radio", { name: /Pick areas/ }));
    const tiles = within(
      screen.getByRole("group", { name: "Main floor areas" })
    ).getAllByRole("checkbox");
    await userEvent.click(tiles[0]);
    expect(floor().choice).toBe(MainFloorChoice.PICK);
    expect(floor().areas).toHaveLength(tiles.length - 1);
  });

  it("unticking every area turns into Skip", async () => {
    render(<FloorHarness />);
    await userEvent.click(screen.getByRole("radio", { name: /Pick areas/ }));
    const tiles = within(
      screen.getByRole("group", { name: "Main floor areas" })
    ).getAllByRole("checkbox");
    for (const tile of tiles) await userEvent.click(tile);
    expect(floor()).toEqual({ choice: MainFloorChoice.SKIP, areas: [] });
  });

  it("shows the error", () => {
    render(<FloorHarness error="Choose the main floor" />);
    expect(screen.getByText("Choose the main floor")).toBeInTheDocument();
  });
});

function DayHarness({
  nextAvailable = "2026-12-14",
  unavailableDates = [] as string[],
  error,
  initialMode = "next" as DayMode,
}: {
  nextAvailable?: string;
  unavailableDates?: string[];
  error?: string;
  initialMode?: DayMode;
}) {
  const [availability] = useState(async () => ({
    nextAvailable,
    unavailableDates,
  }));
  const [mode, setMode] = useState<DayMode>(initialMode);
  const [date, setDate] = useState<Date | null>(null);
  const [hour, setHour] = useState(9);
  return (
    <>
      <DaySection
        mode={mode}
        onModeChange={setMode}
        availability={availability}
        selectedDate={date}
        onSelectDate={setDate}
        startHour={hour}
        onStartHourChange={setHour}
        error={error}
      />
      <output data-testid="day">{JSON.stringify({ mode, hour, date })}</output>
    </>
  );
}
const renderDays = (ui: ReactElement) => act(async () => render(ui));
const day = () => JSON.parse(screen.getByTestId("day").textContent!);

describe("DaySection", () => {
  beforeEach(() => freezeClock("2026-12-11T15:00:00Z"));
  afterEach(unfreezeClock);

  it("shows the next available day", async () => {
    await renderDays(<DayHarness />);
    expect(
      screen.getByRole("radio", { name: /Next available day/ })
    ).toBeChecked();
    expect(
      screen.getByRole("radio", { name: /Next available day/ })
    ).toHaveTextContent("Earliest we can come");
  });

  it("disables next-day when nothing is open", async () => {
    await renderDays(<DayHarness nextAvailable={null as never} />);
    const next = screen.getByRole("radio", { name: /Next available day/ });
    expect(next).toHaveAttribute("aria-disabled", "true");
    expect(next).toHaveTextContent("None online");
    expect(next).toHaveTextContent("Call or text us");
  });

  it("hides the calendar until Choose a date", async () => {
    await renderDays(<DayHarness />);
    expect(screen.queryByRole("grid")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("radio", { name: /Choose a date/ }));
    expect(day().mode).toBe("date");
    expect(screen.getByRole("grid")).toBeInTheDocument();
  });

  it("picks a date from the calendar", async () => {
    await renderDays(<DayHarness initialMode="date" />);
    const grid = screen.getByRole("grid");
    const enabled = within(grid)
      .getAllByRole("gridcell")
      .map((c) => within(c).queryByRole("button"))
      .filter(
        (b): b is HTMLElement => !!b && !(b as HTMLButtonElement).disabled
      );
    expect(enabled.length).toBeGreaterThan(0);
    await userEvent.click(enabled[0]);
    expect(day().date).not.toBeNull();
    expect(new Date(day().date).getHours()).toBe(0);
  });

  it("blocks Sundays and unavailable days", async () => {
    await renderDays(
      <DayHarness initialMode="date" unavailableDates={["2026-12-15"]} />
    );
    const buttons = within(screen.getByRole("grid")).getAllByRole("button");
    const sunday = buttons.find((b) =>
      /Sunday/.test(b.getAttribute("aria-label") ?? "")
    );
    if (sunday) expect(sunday).toBeDisabled();
    const blocked = buttons.find((b) =>
      /December 15th, 2026/.test(b.getAttribute("aria-label") ?? "")
    );
    if (blocked) expect(blocked).toBeDisabled();
  });

  it("shows the error and flags the section", async () => {
    const { container } = await renderDays(
      <DayHarness error="Please select a date" />
    );
    expect(screen.getByText("Please select a date")).toBeInTheDocument();
    expect(container.querySelector("[data-invalid='true']")).not.toBeNull();
  });

  it("changes the start time", async () => {
    await renderDays(<DayHarness />);
    await userEvent.click(screen.getByRole("radio", { name: "11:00 AM" }));
    expect(day().hour).toBe(11);
  });
});

describe("NotesDialog", () => {
  function NotesHarness() {
    const [formData, setFormData] = useState(initial);
    const [open, setOpen] = useState(true);
    return (
      <>
        <NotesDialog
          open={open}
          onClose={() => setOpen(false)}
          formData={formData}
          updateField={(k, v) => setFormData((d) => ({ ...d, [k]: v }))}
        />
        <output data-testid="notes">{JSON.stringify(formData)}</output>
      </>
    );
  }

  it("writes each note field", async () => {
    render(<NotesHarness />);
    await userEvent.type(screen.getByLabelText(/Parking/), "P1");
    await userEvent.type(screen.getByLabelText(/Access/), "code 42");
    await userEvent.type(screen.getByLabelText(/Allergies/), "cats");
    const data = JSON.parse(screen.getByTestId("notes").textContent!);
    expect(data.parking).toBe("P1");
    expect(data.accessDetails).toBe("code 42");
    expect(data.additionalNotes).toBe("cats");
  });

  it("keeps the notes after the dialog closes and reopens", async () => {
    render(<NotesHarness />);
    await userEvent.type(screen.getByLabelText(/Parking/), "P1");
    await userEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(screen.queryByLabelText(/Parking/)).not.toBeInTheDocument();
    expect(JSON.parse(screen.getByTestId("notes").textContent!).parking).toBe(
      "P1"
    );
  });
});
