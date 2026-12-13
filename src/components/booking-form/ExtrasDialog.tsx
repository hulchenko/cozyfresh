"use client";

import { useState } from "react";
import {
  BookingFormData,
  FormErrors,
  FridgeCondition,
  PetHairLevel,
  UpdateField,
} from "@/types/booking";
import { Button } from "@/components/ui/button";
import { Choice, ChoiceGroup } from "@/components/ui/choice";
import { Field } from "@/components/ui/field";
import { customServiceProblem, LIMITS } from "@/lib/validation";
import { FieldGroupTitle } from "@/components/booking-form/FieldGroupTitle";
import { ModalDialog } from "@/components/booking-form/ModalDialog";
import { OptionalButton } from "@/components/booking-form/OptionalButton";
import { Counter } from "@/components/booking-form/Counter";
import { formatCents, formatDuration, type Estimate } from "@/lib/estimate";
import { PRICING_CONFIG } from "@/lib/pricing-config";
import { Text } from "@/components/ui/text";

interface ExtrasDialogProps {
  open: boolean;
  onClose: () => void;
  formData: BookingFormData;
  updateField: UpdateField;
  errors: FormErrors;
  estimate: Estimate;
}

const PET_OPTIONS = [
  { value: PetHairLevel.NONE, label: "No pets" },
  { value: PetHairLevel.LIGHT, label: "Light" },
  { value: PetHairLevel.MODERATE, label: "Moderate" },
  { value: PetHairLevel.HEAVY, label: "Heavy" },
];

const UPHOLSTERY_MAX = {
  oneSeater: 10,
  twoSeater: 10,
  threeSeater: 10,
  chair: 20,
};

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

export function ExtrasDialog({
  open,
  onClose,
  formData,
  updateField,
  errors,
  estimate,
}: ExtrasDialogProps) {
  const { furnitureCleaning: furniture } = formData;
  const hasFridge = formData.fridge !== FridgeCondition.NONE;
  const [adding, setAdding] = useState(false);
  const [triedDone, setTriedDone] = useState(false);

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
          <strong className="text-primary">
            {formatCents(estimate.subtotalCents)}
          </strong>{" "}
          + GST
        </>
      }
    >
      <section>
        <FieldGroupTitle>Pet hair</FieldGroupTitle>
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
        <FieldGroupTitle>Extra areas</FieldGroupTitle>
        <div className="grid grid-cols-2 gap-2">
          <Choice
            label="Basement"
            checked={formData.hasBasement}
            onChange={(checked) => updateField("hasBasement", checked)}
          />
          <Choice
            label="Laundry room"
            checked={formData.hasLaundryRoom}
            onChange={(checked) => updateField("hasLaundryRoom", checked)}
          />
          <Choice
            label="Fridge"
            checked={hasFridge}
            onChange={(checked) =>
              updateField(
                "fridge",
                checked ? FridgeCondition.EMPTIED : FridgeCondition.NONE
              )
            }
          />
          <Choice
            label="Oven (deep clean)"
            checked={formData.cleanOven}
            onChange={(checked) => updateField("cleanOven", checked)}
          />
        </div>
        {hasFridge && (
          <div className="mt-3">
            <FieldGroupTitle>How full is the fridge?</FieldGroupTitle>
            <ChoiceGroup
              name="fridge"
              legend="How full is the fridge?"
              value={formData.fridge}
              onChange={(value) => updateField("fridge", value)}
              options={FRIDGE_OPTIONS}
              align="start"
              className="grid-cols-1 min-[480px]:grid-cols-2"
            />
          </div>
        )}
      </section>

      <section className="space-y-1">
        <FieldGroupTitle>Other services</FieldGroupTitle>
        <Counter
          label="Interior windows"
          value={formData.windows}
          onChange={(value) => updateField("windows", value)}
          max={50}
        />
        <Counter
          label="Blinds/Curtains"
          value={formData.blindsWindows}
          onChange={(value) => updateField("blindsWindows", value)}
          max={50}
        />
        <Counter
          label="Bedsheet Changes"
          value={formData.bedsheetChanges}
          onChange={(value) => updateField("bedsheetChanges", value)}
          max={20}
        />
        <Counter
          label="Staircases"
          value={formData.staircases}
          onChange={(value) => updateField("staircases", value)}
          max={10}
        />
      </section>

      <section className="space-y-1">
        <FieldGroupTitle>Upholstery cleaning</FieldGroupTitle>
        {estimate.upholsteryPrices.map(({ key, label }) => (
          <Counter
            key={key}
            label={label}
            value={furniture[key]}
            onChange={(value) => setFurniture(key, value)}
            max={UPHOLSTERY_MAX[key]}
          />
        ))}
      </section>
      <section>
        {showCard ? (
          <div className="space-y-3 rounded-lg border border-border bg-card p-3">
            <div className="flex items-center justify-between gap-2">
              <Text role="label" as="h3" className="font-semibold">
                Custom service
              </Text>
              <Button
                variant="link"
                onClick={removeCustomService}
                className="text-destructive"
              >
                Remove
              </Button>
            </div>
            <Field
              id="customServiceDescription"
              label="Describe the task, e.g. garbage removal"
              error={
                problem?.field === "customServiceDescription"
                  ? problem.message
                  : undefined
              }
              maxLength={LIMITS.customService}
              value={formData.customServiceDescription}
              onChange={(e) =>
                updateField("customServiceDescription", e.target.value)
              }
            />
            <Counter
              label="Time needed"
              value={formData.customServiceMinutes}
              onChange={(value) => updateField("customServiceMinutes", value)}
              step={PRICING_CONFIG.customService.stepMinutes}
              max={PRICING_CONFIG.customService.maxMinutes}
              format={formatDuration}
            />
            {problem?.field === "customServiceMinutes" && (
              <Text
                role="small"
                className="text-destructive"
                ariaRole="alert"
                data-invalid="true"
              >
                {problem.message}
              </Text>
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
