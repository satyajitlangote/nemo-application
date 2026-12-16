import { Control, Controller } from "react-hook-form";
import { Input } from "../Input";
import { FrequencyField } from "../FrequencyField";
import { ProfileSetupFormValues } from "../../validation/authSchemas";

type ProfileSetupFieldsProps = {
  control: Control<ProfileSetupFormValues>;
  frequency: ProfileSetupFormValues["incomeFrequency"];
  onFrequencyChange: (value: ProfileSetupFormValues["incomeFrequency"]) => void;
};

/** The four inputs of profile setup, kept out of the screen so it stays small. */
export function ProfileSetupFields({
  control,
  frequency,
  onFrequencyChange,
}: ProfileSetupFieldsProps) {
  return (
    <>
      <Controller
        control={control}
        name="name"
        render={({ field, fieldState }) => (
          <Input
            label="Your name"
            placeholder="How should Nemo greet you?"
            value={field.value}
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            ref={field.ref}
            error={fieldState.error?.message}
            autoComplete="name"
          />
        )}
      />

      <Controller
        control={control}
        name="monthlyIncome"
        render={({ field, fieldState }) => (
          <Input
            label="Monthly income (₹)"
            placeholder="45000"
            value={field.value}
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            ref={field.ref}
            error={fieldState.error?.message}
            keyboardType="decimal-pad"
          />
        )}
      />

      <Controller
        control={control}
        name="monthlyExpense"
        render={({ field, fieldState }) => (
          <Input
            label="Monthly expenses (₹)"
            placeholder="32000"
            value={field.value}
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            ref={field.ref}
            error={fieldState.error?.message}
            keyboardType="decimal-pad"
          />
        )}
      />

      <FrequencyField value={frequency} onChange={onFrequencyChange} />
    </>
  );
}
