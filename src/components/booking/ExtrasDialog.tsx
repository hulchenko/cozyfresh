"use client";

import { useState, type ReactNode } from "react";
import {
  BookingFormData,
  FormErrors,
  FridgeCondition,
  PetHairLevel,
} from "@/types/booking";
import { ChoiceGroup } from "@/components/booking/ChoiceGroup";
import {
  FloatingField,
  FLOATING_INPUT_CLASS,
} from "@/components/FloatingField";
import { Input } from "@/components/ui/input";
import { formatDuration } from "@/lib/estimate-view";
import { customServiceProblem, LIMITS } from "@/lib/validation";
import type { UpdateField } from "@/hooks/useBookingForm";
import { GroupTitle } from "@/components/booking/GroupTitle";
import { ModalDialog } from "@/components/booking/ModalDialog";
import { OptionalButton } from "@/components/booking/HomeSection";
import { ToggleTile } from "@/components/booking/ToggleTile";
import { Stepper } from "@/components/booking/Stepper";
import { formatCents } from "@/lib/pricing-calculator";
import { PRICING_CONFIG } from "@/lib/pricing-config";
import { cn } from "@/lib/utils";

interface ExtrasDialogProps {
  open: boolean;
  onClose: () => void;
  formData: BookingFormData;
  updateField: UpdateField;
  errors: FormErrors;
  subtotalCents: number;
}

const PET_OPTIONS = [
  { value: PetHairLevel.NONE, label: "No pets" },
  { value: PetHairLevel.LIGHT, label: "Light" },
  { value: PetHairLevel.MODERATE, label: "Moderate" },
  { value: PetHairLevel.HEAVY, label: "Heavy" },
];

const FRIDGE_OPTIONS = [
  {
    value: FridgeCondition.EMPTIED,
    label: "Emptied out",
    description: "Nothing inside, ready to clean",
  },
  {
    value: FridgeCondition.FULL,
    label: "Full",
    description: "We empty it first",
  },
];

const price = (dollars: number) => `$${dollars}`;

export function ExtrasDialog({
  open,
  onClose,
  formData,
  updateField,
  errors,
  subtotalCents,
}: ExtrasDialogProps) {
  const { furnitureCleaning: furniture } = formData;
  const hasFridge = formData.fridge !== FridgeCondition.NONE;
  const [adding, setAdding] = useState(false);
  const [triedDone, setTriedDone] = useState(false);

  // The card shows once opened, and whenever it holds something.
  const showCard =
    adding ||
    formData.customServiceDescription !== "" ||
    formData.customServiceMinutes > 0;
  // A half-filled service is flagged only after Done, or after a send that failed on it.
  const flagged =
    triedDone ||
    Boolean(errors.customServiceDescription || errors.customServiceMinutes);
  const problem = flagged ? customServiceProblem(formData) : null;

  const startCustomService = () => {
    setAdding(true);
    requestAnimationFrame(() =>
      document.getElementById("customServiceDescription")?.focus()
    );
  };
  const removeCustomService = () => {
    updateField("customServiceDescription", "");
    updateField("customServiceMinutes", 0);
    setAdding(false);
    setTriedDone(false);
  };
  const close = () => {
    setTriedDone(false);
    onClose();
  };
  const finish = () => {
    if (customServiceProblem(formData)) setTriedDone(true);
    else close();
  };
  const setFurniture = (key: keyof typeof furniture, value: number) =>
    updateField("furnitureCleaning", { ...furniture, [key]: value });

  return (
    <ModalDialog
      open={open}
      onClose={close}
      onDone={finish}
      title="Anything extra?"
      description="Optional. Skip this if you just need the basics."
      footer={
        <>
          Estimate{" "}
          <strong className="text-primary">{formatCents(subtotalCents)}</strong>{" "}
          + GST
        </>
      }
    >
      <section>
        <GroupTitle>Pet hair</GroupTitle>
        <ChoiceGroup
          name="petHairLevel"
          legend="Pet hair"
          value={formData.petHairLevel}
          onChange={(value) => updateField("petHairLevel", value)}
          options={PET_OPTIONS}
          className="grid-cols-2 min-[480px]:grid-cols-4"
        />
      </section>

      <section>
        <GroupTitle>Extra areas</GroupTitle>
        <div className="grid grid-cols-2 gap-2">
          <ToggleTile
            label="Basement"
            checked={formData.hasBasement}
            onChange={(checked) => updateField("hasBasement", checked)}
          />
          <ToggleTile
            label="Laundry room"
            checked={formData.hasLaundryRoom}
            onChange={(checked) => updateField("hasLaundryRoom", checked)}
          />
          <ToggleTile
            label="Fridge"
            checked={hasFridge}
            onChange={(checked) =>
              updateField(
                "fridge",
                checked ? FridgeCondition.EMPTIED : FridgeCondition.NONE
              )
            }
          />
          <ToggleTile
            label="Oven (deep clean)"
            checked={formData.cleanOven}
            onChange={(checked) => updateField("cleanOven", checked)}
          />
        </div>
        {hasFridge && (
          <div className="mt-3">
            <GroupTitle>How full is the fridge?</GroupTitle>
            <ChoiceGroup
              name="fridge"
              legend="How full is the fridge?"
              value={formData.fridge}
              onChange={(value) => updateField("fridge", value)}
              options={FRIDGE_OPTIONS}
              layout="cards"
              className="grid-cols-1 min-[480px]:grid-cols-2"
            />
          </div>
        )}
      </section>

      <section className="space-y-3">
        <GroupTitle>Other services</GroupTitle>
        <Stepper
          label="Interior windows"
          value={formData.windows}
          onChange={(value) => updateField("windows", value)}
          max={50}
        />
        <Stepper
          label="Blinds/Curtains"
          value={formData.blindsWindows}
          onChange={(value) => updateField("blindsWindows", value)}
          max={50}
        />
        <Stepper
          label="Bedsheet Changes"
          value={formData.bedsheetChanges}
          onChange={(value) => updateField("bedsheetChanges", value)}
          max={20}
        />
        <Stepper
          label="Staircases"
          value={formData.staircases}
          onChange={(value) => updateField("staircases", value)}
          max={10}
        />
      </section>

      <section className="space-y-3">
        <GroupTitle>Upholstery cleaning</GroupTitle>
        <Stepper
          label={`1-Seater · ${price(PRICING_CONFIG.furniture.oneSeater)}`}
          value={furniture.oneSeater}
          onChange={(value) => setFurniture("oneSeater", value)}
          max={10}
        />
        <Stepper
          label={`2-Seater · ${price(PRICING_CONFIG.furniture.twoSeater)}`}
          value={furniture.twoSeater}
          onChange={(value) => setFurniture("twoSeater", value)}
          max={10}
        />
        <Stepper
          label={`3-Seater · ${price(PRICING_CONFIG.furniture.threeSeater)}`}
          value={furniture.threeSeater}
          onChange={(value) => setFurniture("threeSeater", value)}
          max={10}
        />
        <Stepper
          label={`Chair · ${price(PRICING_CONFIG.furniture.chair)}`}
          value={furniture.chair}
          onChange={(value) => setFurniture("chair", value)}
          max={20}
        />
      </section>
      <section>
        {showCard ? (
          <div className="space-y-3 rounded-lg border border-border bg-card p-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-foreground">
                Custom service
              </h3>
              <button
                type="button"
                onClick={removeCustomService}
                className="text-[13px] font-semibold text-destructive underline underline-offset-2"
              >
                Remove
              </button>
            </div>
            <FloatingField
              id="customServiceDescription"
              label="Describe the task, e.g. garbage removal"
              error={
                problem?.field === "customServiceDescription"
                  ? problem.message
                  : undefined
              }
            >
              <Input
                className={FLOATING_INPUT_CLASS}
                id="customServiceDescription"
                maxLength={LIMITS.customService}
                placeholder=" "
                aria-invalid={problem?.field === "customServiceDescription"}
                value={formData.customServiceDescription}
                onChange={(e) =>
                  updateField("customServiceDescription", e.target.value)
                }
              />
            </FloatingField>
            <Stepper
              label="Time needed"
              value={formData.customServiceMinutes}
              onChange={(value) => updateField("customServiceMinutes", value)}
              step={PRICING_CONFIG.customService.stepMinutes}
              max={PRICING_CONFIG.customService.maxMinutes}
              format={formatDuration}
            />
            {problem?.field === "customServiceMinutes" && (
              <p
                className="text-[13px] text-destructive"
                role="alert"
                data-invalid="true"
              >
                {problem.message}
              </p>
            )}
          </div>
        ) : (
          <OptionalButton
            title="Add a custom service"
            hint="A task we do not list, like removing garbage"
            count={0}
            onClick={startCustomService}
          />
        )}
      </section>
    </ModalDialog>
  );
}
