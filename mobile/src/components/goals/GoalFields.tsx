import type { Control, FieldPath } from "react-hook-form";
import { Controller } from "react-hook-form";
import type { KeyboardTypeOptions } from "react-native";
import { Input } from "../Input";
import type { GoalFormValues } from "../../validation/goalSchemas";

type GoalFieldsProps = {
  control: Control<GoalFormValues>;
};

type FieldProps = {
  control: Control<GoalFormValues>;
  name: FieldPath<GoalFormValues>;
  label: string;
  placeholder: string;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
};

/** One labelled text field wired to the goal form. */
function GoalField({ control, name, label, placeholder, keyboardType, autoCapitalize }: FieldProps) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Input
          label={label}
          placeholder={placeholder}
          value={field.value}
          onBlur={field.onBlur}
          onChangeText={field.onChange}
          ref={field.ref}
          error={fieldState.error?.message}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
        />
      )}
    />
  );
}

/** The goal form's four inputs: name, target, deadline and monthly plan. */
export function GoalFields({ control }: GoalFieldsProps) {
  return (
    <>
      <GoalField
        control={control}
        name="name"
        label="What are you saving for?"
        placeholder="Emergency fund, laptop, holiday..."
      />
      <GoalField
        control={control}
        name="target"
        label="Target amount"
        placeholder="0"
        keyboardType="decimal-pad"
      />
      <GoalField
        control={control}
        name="targetMonth"
        label="Target month (optional)"
        placeholder="2027-06"
        autoCapitalize="none"
      />
      <GoalField
        control={control}
        name="monthly"
        label="Monthly contribution (optional)"
        placeholder="0"
        keyboardType="decimal-pad"
      />
    </>
  );
}
