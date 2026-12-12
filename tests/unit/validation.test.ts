import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  bookingFormValidator,
  bookingSubmissionSchema,
  contactSchema,
  formatPhoneNumber,
  zodErrorsToFormErrors,
} from "@/lib/validation";
import {
  buildBookingNotes,
  getRecurringFrequency,
  notesWithoutVisitLine,
} from "@/lib/booking-wording";
import { CleaningFrequency, ServiceType } from "@/types/booking";
import { CITIES, makeSubmission, type Overrides } from "../helpers/fixtures";

const parse = (overrides: Overrides = {}) =>
  bookingSubmissionSchema.safeParse(makeSubmission(overrides));

/** The error must be about this field, so a missing unrelated field can't pass the test. */
function rejectedAt(overrides: Overrides, field: string): boolean {
  const result = parse(overrides);
  return (
    !result.success && result.error.issues.some((i) => i.path[0] === field)
  );
}

const accepted = (overrides: Overrides, field: string): boolean =>
  !rejectedAt(overrides, field);

const makeEmail = (length: number) =>
  `${"a".repeat(64)}@${"b".repeat(length - 65 - 4)}.com`;

describe("booking schema: valid payload", () => {
  it("VA-01 accepts a complete payload without client travel flags", () => {
    const result = parse();
    expect(
      result.success,
      JSON.stringify(!result.success && result.error.issues)
    ).toBe(true);
  });

  it("VA-02 each required field missing is reported on that field", () => {
    const required = [
      "serviceType",
      "squareFootage",
      "bedrooms",
      "bathrooms",
      "mainFloor",
      "windows",
      "petHairLevel",
      "hasBasement",
      "blindsWindows",
      "hasLaundryRoom",
      "staircases",
      "bedsheetChanges",
      "fridge",
      "cleanOven",
      "furnitureCleaning",
      "selectedDate",
      "city",
      "name",
      "email",
      "phone",
      "address",
      "termsAccepted",
    ];
    for (const field of required) {
      expect(rejectedAt({ [field]: undefined }, field), field).toBe(true);
    }
  });
});

describe("booking schema: enums", () => {
  it.each([
    ["serviceType", "commercial"],
    ["serviceType", "Regular"],
    ["serviceType", ""],
    ["frequency", "daily"],
    ["mainFloor", ["garage"]],
    ["mainFloor", ["Kitchen"]],
    ["mainFloor", "kitchen"],
    ["mainFloor", ["kitchen", "kitchen"]],
    ["fridge", "dirty"],
    ["fridge", "Full"],
    ["fridge", ""],
    ["fridge", true],
    ["petHairLevel", "extreme"],
    ["petHairLevel", "HEAVY"],
    ["petHairLevel", ""],
    ["city", "toronto"],
    ["city", "Calgary"],
    ["city", ""],
  ])("VA-03 / PR-16 %s = %j is rejected", (field, value) => {
    expect(rejectedAt({ [field]: value }, field)).toBe(true);
  });

  it.each(CITIES)("VA-03 city %s is accepted", (city) => {
    expect(accepted({ city }, "city")).toBe(true);
  });

  it.each(Object.values(ServiceType))(
    "VA-03 service %s is accepted",
    (serviceType) => {
      expect(accepted({ serviceType }, "serviceType")).toBe(true);
    }
  );
});

describe("booking schema: start hour", () => {
  it.each([9, 10, 11])("VA-14 %i is accepted", (startHour) => {
    expect(parse({ startHour }).success).toBe(true);
  });

  it.each([8, 12, 9.5, -9])("VA-14 %s is rejected", (startHour) => {
    expect(rejectedAt({ startHour }, "startHour")).toBe(true);
  });

  it("VA-14 a missing start hour becomes 9", () => {
    const { startHour: _omit, ...rest } = makeSubmission();
    const result = bookingSubmissionSchema.parse(rest);
    expect(result.startHour).toBe(9);
  });
});

describe("booking schema: numbers", () => {
  const bad = [-1, 2.5, Number.NaN, Number.POSITIVE_INFINITY, "2", null];

  it.each([
    ["bedrooms", 0, 20],
    ["bathrooms", 0, 20],
    ["windows", 0, 50],
    ["blindsWindows", 0, 50],
    ["staircases", 0, 10],
    ["bedsheetChanges", 0, 20],
  ])("VA-04 %s accepts %i..%i and nothing outside", (field, min, max) => {
    expect(accepted({ [field]: min }, field)).toBe(true);
    expect(accepted({ [field]: max }, field)).toBe(true);
    expect(rejectedAt({ [field]: max + 1 }, field)).toBe(true);
    expect(rejectedAt({ [field]: min - 1 }, field)).toBe(true);
    for (const value of bad) {
      expect(rejectedAt({ [field]: value }, field), String(value)).toBe(true);
    }
  });

  it.each([
    ["oneSeater", 10],
    ["twoSeater", 10],
    ["threeSeater", 10],
    ["chair", 20],
  ])(
    "VA-04 furniture %s accepts up to %i, rejects over and negative",
    (key, max) => {
      const furniture = (n: number) => ({
        oneSeater: 0,
        twoSeater: 0,
        threeSeater: 0,
        chair: 0,
        [key]: n,
      });
      expect(
        accepted({ furnitureCleaning: furniture(max) }, "furnitureCleaning")
      ).toBe(true);
      expect(
        rejectedAt(
          { furnitureCleaning: furniture(max + 1) },
          "furnitureCleaning"
        )
      ).toBe(true);
      expect(
        rejectedAt({ furnitureCleaning: furniture(-1) }, "furnitureCleaning")
      ).toBe(true);
      expect(
        rejectedAt({ furnitureCleaning: furniture(1.5) }, "furnitureCleaning")
      ).toBe(true);
    }
  );

  it("VA-04 square footage must be a positive integer", () => {
    for (const value of [0, -5, 1.5, "1200", null]) {
      expect(
        rejectedAt({ squareFootage: value }, "squareFootage"),
        String(value)
      ).toBe(true);
    }
  });
});

describe("booking schema: text fields", () => {
  it.each([
    ["whitespace only", "   ", false],
    ["one character", "A", false],
    ["two characters", "Al", true],
    ["accents", "Zoë Müller", true],
    ["non-latin", "李雷", true],
  ])("VA-06 name: %s", (_label, name, ok) => {
    expect(accepted({ name }, "name")).toBe(ok);
  });

  it.each([
    ["no at sign", "anna.example.com"],
    ["spaces inside", "an na@example.com"],
    ["no domain", "anna@"],
    ["no tld", "anna@example"],
    ["double dot", "anna@example..com"],
    ["empty", ""],
  ])("VA-07 email rejects %s", (_label, email) => {
    expect(rejectedAt({ email }, "email")).toBe(true);
  });

  it("VA-07 email is trimmed and lower-cased", () => {
    const result = parse({ email: "  Anna@Example.COM " });
    expect(result.success).toBe(true);
    expect(result.success && result.data.email).toBe("anna@example.com");
  });

  it.each([
    ["nine digits", "403555012", false],
    ["ten digits", "4035550123", true],
    ["formatted", "(403) 555-0123", true],
    ["dotted and dashed", "403.555.0123", true],
    ["with country code", "+1 403 555 0123", true],
    ["with a bare 1", "1-403-555-0123", true],
    ["padded with spaces", "  403 555 0123  ", true],
    ["letters only", "abcdefghij", false],
    ["letters in the number", "403-555-CLEAN", false],
    ["an extension", "403 555 0123 ext 5", false],
    ["area code starting with 0", "000-000-0000", false],
    ["area code starting with 1", "1111111111", false],
    ["one digit repeated", "2222222222", false],
    ["exchange starting with 1", "403 155 0123", false],
    ["too many digits", "4".repeat(25), false],
    ["another country", "+44 20 7946 0958", false],
    ["twelve digits", "140355501234", false],
    ["empty", "", false],
    ["only spaces", "          ", false],
  ])("VA-08 phone: %s", (_label, phone, ok) => {
    expect(accepted({ phone }, "phone")).toBe(ok);
  });

  it.each([
    ["a street", "123 Main St SW", true],
    ["a unit and street", "1204 - 1 Street SE", true],
    ["a rural road", "Range Road 30", true],
    ["accents", "5 Rue Saint-Émile", true],
    ["only a city", "Calgary", false],
    ["repeated letters", "xxxxx", false],
    ["only digits", "12345", false],
    ["too short", "12 A", false],
    ["only spaces", "          ", false],
    ["empty", "", false],
  ])("VA-08b address: %s", (_label, address, ok) => {
    expect(accepted({ address }, "address")).toBe(ok);
  });

  it.each([
    ["only spaces", "      ", false],
    ["a single letter", "A", false],
    ["only digits", "1234", false],
    ["only punctuation", "--", false],
    ["only emoji", "🐶🐶", false],
    ["a first name", "Anna", true],
    ["accents and an apostrophe", "Zoë O'Brien-Müller", true],
    ["non-Latin letters", "李 雷", true],
  ])("VA-08c name: %s", (_label, name, ok) => {
    expect(accepted({ name }, "name")).toBe(ok);
  });

  it("VA-08d text is trimmed and runs of spaces collapse", () => {
    const result = parse({
      name: "  Anna \t  Smith ",
      address: "   12  Oak \n Street   SW  ",
      phone: " (403) 555-0123 ",
      parking: "  Visitor P1  ",
      accessDetails: "   ",
      additionalNotes: " Two cats ",
    });
    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.data).toMatchObject({
      name: "Anna Smith",
      address: "12 Oak Street SW",
      phone: "(403) 555-0123",
      parking: "Visitor P1",
      accessDetails: "",
      additionalNotes: "Two cats",
    });
  });

  it("VA-09 terms must be exactly true", () => {
    for (const value of [false, undefined, "true", 1, null]) {
      expect(
        rejectedAt({ termsAccepted: value }, "termsAccepted"),
        String(value)
      ).toBe(true);
    }
  });
});

describe("booking schema: length limits", () => {
  it.each([
    ["name", 100, (n: number) => "n".repeat(n)],
    ["email", 254, makeEmail],
    ["phone", 30, (n: number) => "4035550123".padEnd(n, " ")],
    ["address", 200, (n: number) => "1 ".padEnd(n, "a")],
    ["parking", 500, (n: number) => "p".repeat(n)],
    ["accessDetails", 500, (n: number) => "d".repeat(n)],
    ["additionalNotes", 500, (n: number) => "x".repeat(n)],
  ])(
    "VA-05 %s: %i characters accepted, one more rejected",
    (field, max, make) => {
      expect(accepted({ [field]: make(max) }, field)).toBe(true);
      expect(rejectedAt({ [field]: make(max + 1) }, field)).toBe(true);
    }
  );
});

describe("booking schema: untrusted input", () => {
  it("VA-10 unknown fields are stripped, never persisted", () => {
    const result = parse({
      status: "completed",
      estimated_subtotal: 1,
      cancellation_token: "mine",
      id: "x",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      for (const key of [
        "status",
        "estimated_subtotal",
        "cancellation_token",
        "id",
      ]) {
        expect(result.data).not.toHaveProperty(key);
      }
    }
  });

  it("VA-11 client travel and price flags are ignored", () => {
    const result = parse({
      city: "calgary",
      requiresTravelFee: false,
      isWithinCalgary: false,
      travelFee: 0,
      total: 1,
    });
    expect(result.success).toBe(true);
    if (result.success) {
      for (const key of [
        "requiresTravelFee",
        "isWithinCalgary",
        "travelFee",
        "total",
      ]) {
        expect(result.data).not.toHaveProperty(key);
      }
    }
  });

  it("VA-12 a missing frequency defaults to one-time", () => {
    const result = parse({ frequency: undefined });
    expect(result.success).toBe(true);
    expect(result.success && result.data.frequency).toBe(
      CleaningFrequency.ONE_TIME
    );
  });

  it("__proto__ keys are ignored", () => {
    const payload = JSON.parse(
      JSON.stringify(makeSubmission()).replace(
        "{",
        '{"__proto__":{"polluted":true},'
      )
    );
    bookingSubmissionSchema.safeParse(payload);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });
});

describe("recurring frequency", () => {
  it.each([
    [CleaningFrequency.WEEKLY, CleaningFrequency.WEEKLY],
    [CleaningFrequency.MONTHLY, CleaningFrequency.MONTHLY],
    [CleaningFrequency.ONE_TIME, null],
  ])("VA-13 %s -> %s", (frequency, expected) => {
    expect(getRecurringFrequency({ frequency })).toBe(expected);
  });

  it("BK-03 the notes start with the recurring line, then the customer's notes", () => {
    expect(
      buildBookingNotes({
        frequency: CleaningFrequency.WEEKLY,
        additionalNotes: "  Gate code 1234 ",
      })
    ).toBe("Would like regular visits: weekly. Gate code 1234");
  });

  it("BK-04b a visit sentence on its own is not customer notes", () => {
    expect(
      notesWithoutVisitLine("Would like regular visits: monthly.", "monthly")
    ).toBeNull();
    expect(
      notesWithoutVisitLine(
        "Would like regular visits: weekly. Gate code 1234",
        "weekly"
      )
    ).toBe("Gate code 1234");
    expect(notesWithoutVisitLine("Gate code 1234", "one-time")).toBe(
      "Gate code 1234"
    );
  });

  it("BK-04 no frequency and no notes gives null", () => {
    expect(
      buildBookingNotes({
        frequency: CleaningFrequency.ONE_TIME,
        additionalNotes: "   ",
      })
    ).toBeNull();
  });
});

describe("booking form validator", () => {
  const form = (overrides: Overrides = {}) => ({
    ...makeSubmission(),
    mainFloorChoice: "skip",
    selectedDate: new Date(2026, 10, 5),
    ...overrides,
  });

  it("accepts a form with only the required fields filled in", () => {
    expect(
      bookingFormValidator.safeParse(
        form({ parking: "", accessDetails: "", additionalNotes: "" })
      ).success
    ).toBe(true);
  });

  it.each(["", "   ", "12 A"])(
    "does not take %j as a street address",
    (address) => {
      const result = bookingFormValidator.safeParse(form({ address }));
      expect(
        !result.success &&
          result.error.issues.some((i) => i.path[0] === "address")
      ).toBe(true);
    }
  );

  it("asks for a day before it lets the form send", () => {
    const result = bookingFormValidator.safeParse(form({ selectedDate: null }));
    expect(!result.success && result.error.issues[0].path).toEqual([
      "selectedDate",
    ]);
  });

  it("requires the email, the phone and the street address", () => {
    for (const field of ["email", "phone", "address"]) {
      const result = bookingFormValidator.safeParse(form({ [field]: "" }));
      expect(
        !result.success && result.error.issues.some((i) => i.path[0] === field),
        field
      ).toBe(true);
    }
  });
});

describe("contact schema", () => {
  const valid = {
    name: "Anna",
    email: "anna@example.com",
    phone: "",
    message: "Do you clean condos?",
  };
  const issueAt = (input: Record<string, unknown>, field: string) => {
    const result = contactSchema.safeParse({ ...valid, ...input });
    return (
      !result.success && result.error.issues.some((i) => i.path[0] === field)
    );
  };

  it("VA-15 a valid message with an empty phone is accepted", () => {
    expect(contactSchema.safeParse(valid).success).toBe(true);
    expect(
      contactSchema.safeParse({ ...valid, phone: undefined }).success
    ).toBe(true);
  });

  it.each([
    ["name", "A", "n".repeat(100), "n".repeat(101)],
    ["message", "too short", "m".repeat(2000), "m".repeat(2001)],
  ])("VA-15 %s: minimum and maximum", (field, tooShort, atMax, overMax) => {
    expect(issueAt({ [field]: tooShort }, field)).toBe(true);
    expect(issueAt({ [field]: atMax }, field)).toBe(false);
    expect(issueAt({ [field]: overMax }, field)).toBe(true);
  });

  it("VA-15 message accepts exactly 10 characters", () => {
    expect(issueAt({ message: "1234567890" }, "message")).toBe(false);
  });

  it("VA-15 phone: nine digits rejected, ten accepted", () => {
    expect(issueAt({ phone: "403555012" }, "phone")).toBe(true);
    expect(issueAt({ phone: "4035550123" }, "phone")).toBe(false);
  });

  it("VA-15 email is validated and normalised", () => {
    expect(issueAt({ email: "nope" }, "email")).toBe(true);
    const result = contactSchema.safeParse({
      ...valid,
      email: " Anna@Example.COM ",
    });
    expect(result.success && result.data.email).toBe("anna@example.com");
  });
});

describe("booking schema: rooms", () => {
  const none = { bedrooms: 0, bathrooms: 0, mainFloor: [] };

  it("VA-04b rejects a booking with no bedrooms, bathrooms or main floor areas", () => {
    expect(rejectedAt(none, "rooms")).toBe(true);
  });

  it.each([
    ["bedrooms", 1],
    ["bathrooms", 1],
    ["mainFloor", ["pantry"]],
  ])("VA-04b accepts when only %s is set", (field, value) => {
    expect(accepted({ ...none, [field]: value }, "rooms")).toBe(true);
  });

  it.each([
    "kitchen",
    "living-room",
    "dining-room",
    "pantry",
    "entrance-hallways",
  ])("VA-04b the main floor area %s is accepted", (area) => {
    expect(accepted({ mainFloor: [area] }, "mainFloor")).toBe(true);
  });

  it("VA-04b the whole main floor is accepted", () => {
    expect(
      accepted(
        {
          mainFloor: [
            "kitchen",
            "living-room",
            "dining-room",
            "pantry",
            "entrance-hallways",
          ],
        },
        "mainFloor"
      )
    ).toBe(true);
  });

  it("VA-04b blocks the form with the same error", () => {
    const result = bookingFormValidator.safeParse({
      ...makeSubmission(none),
      mainFloorChoice: "skip",
      selectedDate: new Date(2026, 10, 5),
    });
    expect(!result.success && result.error.issues[0].path).toEqual(["rooms"]);
  });
});

describe("booking form: the main floor needs a choice", () => {
  const form = (overrides: Overrides = {}) =>
    bookingFormValidator.safeParse({
      ...makeSubmission(overrides),
      selectedDate: new Date(2026, 10, 5),
    });

  it.each([undefined, null, "", "maybe"])(
    "VA-04c %j is refused, with its own message",
    (mainFloorChoice) => {
      const result = form({ mainFloorChoice });
      expect(!result.success && result.error.issues[0]).toMatchObject({
        path: ["mainFloorChoice"],
        message: "Please choose an option for the main floor",
      });
    }
  );

  it.each(["whole", "pick", "skip"])("VA-04c %s is accepted", (choice) => {
    const result = form({ mainFloorChoice: choice });
    expect(result.success).toBe(true);
  });

  it("VA-04c the server does not need the choice, only the areas", () => {
    expect(parse({ mainFloor: [] }).success).toBe(true);
    expect(parse({ mainFloorChoice: undefined }).success).toBe(true);
  });
});

describe("booking schema: the custom service", () => {
  const issueAt = (overrides: Overrides) => {
    const result = parse(overrides);
    return result.success ? undefined : result.error.issues[0];
  };

  it("VA-05 is optional: with neither a description nor a time the booking is fine", () => {
    expect(parse({}).success).toBe(true);
    expect(
      parse({ customServiceDescription: "", customServiceMinutes: 0 }).success
    ).toBe(true);
  });

  it.each([15, 30, 120, 480])(
    "VA-05 %i minutes with a description is accepted",
    (minutes) => {
      expect(
        parse({
          customServiceDescription: "Bag up the garbage",
          customServiceMinutes: minutes,
        }).success
      ).toBe(true);
    }
  );

  it("VA-05 a description without a time is refused at the time", () => {
    expect(
      issueAt({ customServiceDescription: "Bag up the garbage" })
    ).toMatchObject({
      path: ["customServiceMinutes"],
      message: "Add how long it takes",
    });
  });

  it("VA-05 a time without a description is refused at the description", () => {
    expect(issueAt({ customServiceMinutes: 60 })).toMatchObject({
      path: ["customServiceDescription"],
      message: "Describe the task",
    });
  });

  it("VA-05 a description of only spaces counts as no description", () => {
    expect(
      issueAt({ customServiceDescription: "   ", customServiceMinutes: 60 })
    ).toMatchObject({ path: ["customServiceDescription"] });
  });

  it.each([-15, 10, 20, 7.5, 495, 500, Number.NaN, "60", null])(
    "VA-05 a time of %j is refused",
    (minutes) => {
      expect(
        rejectedAt(
          {
            customServiceDescription: "Bag up the garbage",
            customServiceMinutes: minutes,
          },
          "customServiceMinutes"
        )
      ).toBe(true);
    }
  );

  it("VA-05 the description is tidied and limited to 200 characters", () => {
    const tidy = parse({
      customServiceDescription: "  Bag   up the\n garbage  ",
      customServiceMinutes: 60,
    });
    expect(tidy.success && tidy.data.customServiceDescription).toBe(
      "Bag up the garbage"
    );
    expect(
      accepted(
        { customServiceDescription: "x".repeat(200), customServiceMinutes: 60 },
        "customServiceDescription"
      )
    ).toBe(true);
    expect(
      rejectedAt(
        { customServiceDescription: "x".repeat(201), customServiceMinutes: 60 },
        "customServiceDescription"
      )
    ).toBe(true);
  });

  it("VA-05 a page loaded before this field existed can still send", () => {
    const old = makeSubmission();
    delete old.customServiceDescription;
    delete old.customServiceMinutes;
    expect(bookingSubmissionSchema.safeParse(old).success).toBe(true);
  });
});

describe("formatPhoneNumber", () => {
  it.each([
    ["10 digits", "8255612558", "(825) 561-2558"],
    ["10 digits with punctuation", "825.561.2558", "(825) 561-2558"],
    ["11 digits starting with 1", "18255612558", "+1 (825) 561-2558"],
  ])("formats %s", (_label, input, expected) => {
    expect(formatPhoneNumber(input)).toBe(expected);
  });

  it.each([
    ["an empty string", ""],
    ["a partly typed number", "825 56"],
    ["11 digits not starting with 1", "28255612558"],
    ["12 digits", "182556125580"],
    ["an overseas number", "+44 20 7946 0958"],
  ])("returns %s unchanged", (_label, input) => {
    expect(formatPhoneNumber(input)).toBe(input);
  });

  it("gives the same text when run on its own output", () => {
    const once = formatPhoneNumber("8255612558");
    expect(formatPhoneNumber(once)).toBe(once);
  });
});

describe("zodErrorsToFormErrors", () => {
  const errorsFor = (schema: z.ZodType, data: unknown) => {
    const result = schema.safeParse(data);
    if (result.success) throw new Error("expected the data to be invalid");
    return zodErrorsToFormErrors(result.error);
  };

  it("keys each message by its dotted field path", () => {
    const schema = z.object({
      furniture: z.object({ oneSeater: z.number().min(0, "No negatives") }),
    });
    expect(errorsFor(schema, { furniture: { oneSeater: -1 } })).toEqual({
      "furniture.oneSeater": "No negatives",
    });
  });

  it("keeps only the first message for a field", () => {
    const schema = z.object({
      email: z.string().min(5, "Too short").email("Not an email"),
    });
    expect(errorsFor(schema, { email: "ab" })).toEqual({ email: "Too short" });
  });

  it("keeps one message for each field", () => {
    expect(
      errorsFor(contactSchema, { name: "", email: "", message: "" })
    ).toEqual({
      name: expect.any(String),
      email: expect.any(String),
      message: expect.any(String),
    });
  });
});
