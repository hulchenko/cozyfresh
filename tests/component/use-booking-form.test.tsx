// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useBookingForm } from "@/hooks/useBookingForm";
import { MainFloorChoice, ServiceType } from "@/types/booking";
import type { BookingFormData } from "@/types/booking";

const complete = (base: BookingFormData): BookingFormData => ({
  ...base,
  name: "Anna Smith",
  email: "anna@example.com",
  phone: "(403) 555-0123",
  address: "123 Main St SW",
  mainFloorChoice: MainFloorChoice.WHOLE,
  selectedDate: new Date(2026, 11, 20),
  termsAccepted: true,
});

function setup() {
  return renderHook(() => useBookingForm());
}

describe("useBookingForm", () => {
  it("starts with a typical home already filled in", () => {
    const { result } = setup();
    expect(result.current.formData).toMatchObject({
      serviceType: ServiceType.REGULAR,
      bedrooms: 2,
      bathrooms: 1,
      mainFloorChoice: null,
      name: "",
      city: "calgary",
    });
    expect(result.current.errors).toEqual({});
  });

  it("updates one field and leaves the rest alone", () => {
    const { result } = setup();
    act(() => result.current.updateField("name", "Anna"));
    expect(result.current.formData.name).toBe("Anna");
    expect(result.current.formData.bedrooms).toBe(2);
  });

  it("reports every problem of an empty form and keeps them in state", () => {
    const { result } = setup();
    let found: Record<string, string> = {};
    act(() => {
      found = result.current.validate(result.current.formData);
    });
    expect(Object.keys(found)).toEqual(
      expect.arrayContaining(["name", "email", "phone", "address"])
    );
    expect(result.current.errors).toEqual(found);
  });

  it("clears only the error of the field the customer edits", () => {
    const { result } = setup();
    act(() => {
      result.current.validate(result.current.formData);
    });
    act(() => result.current.updateField("name", "Anna"));
    expect(result.current.errors.name).toBeUndefined();
    expect(result.current.errors.email).toBeDefined();
  });

  it("clears the shared rooms error when bedrooms change", () => {
    const { result } = setup();
    act(() => {
      result.current.validate({
        ...complete(result.current.formData),
        bedrooms: 0,
        bathrooms: 0,
        mainFloorChoice: MainFloorChoice.SKIP,
        mainFloor: [],
      });
    });
    expect(result.current.errors.rooms).toBeDefined();
    act(() => result.current.updateField("bedrooms", 1));
    expect(result.current.errors.rooms).toBeUndefined();
  });

  it("keeps the same errors object when clearing a key that has no error", () => {
    const { result } = setup();
    act(() => {
      result.current.validate(result.current.formData);
    });
    const before = result.current.errors;
    act(() => result.current.clearErrors("selectedDate-not-there"));
    expect(result.current.errors).toBe(before);
  });

  it("returns no errors for a complete submission", () => {
    const { result } = setup();
    let found: Record<string, string> = { x: "y" };
    act(() => {
      found = result.current.validate({ ...complete(result.current.formData) });
    });
    expect(found).toEqual({});
    expect(result.current.errors).toEqual({});
  });
});
