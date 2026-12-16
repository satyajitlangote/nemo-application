import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Button } from "../components/Button";
import { CategoryIcon } from "../components/CategoryIcon";
import { BlueHeader } from "../components/BlueHeader";
import { Input } from "../components/Input";
import { Screen } from "../components/Screen";
import { SectionHeader } from "../components/SectionHeader";
import {
  EXPENSE_CATEGORIES,
  EXPENSE_CATEGORY_COLORS,
  EXPENSE_CATEGORY_ICONS,
} from "../constants/categories";
import { AppStackScreenProps } from "../navigation/types";
import { colors, fontFamilies, fontSizes, radius, spacing } from "../theme/theme";
import { AddExpenseFormValues, addExpenseSchema } from "../validation/transactionSchemas";

type Props = AppStackScreenProps<"AddExpense">;

export function AddExpenseScreen({ navigation }: Props) {
  const { control, handleSubmit, setValue, formState } = useForm<AddExpenseFormValues>({
    resolver: zodResolver(addExpenseSchema),
    defaultValues: { amount: "", description: "", category: "Other" },
  });

  const selectedCategory = useWatch({ control, name: "category" });

  // The transactions API lands in the next module; for now a valid form closes
  // the sheet so the flow can be demoed end to end.
  const onSubmit = handleSubmit(() => navigation.goBack());

  return (
    <Screen
      scroll
      padded={false}
      footer={<Button label="Save expense" onPress={onSubmit} loading={formState.isSubmitting} />}
    >
      <BlueHeader title="Add expense" onBack={() => navigation.goBack()} />

      <View style={styles.content}>
        <Controller
          control={control}
          name="amount"
          render={({ field, fieldState }) => (
            <Input
              label="Amount"
              placeholder="0.00"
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
          name="description"
          render={({ field, fieldState }) => (
            <Input
              label="Description"
              placeholder="What was it for?"
              value={field.value}
              onBlur={field.onBlur}
              onChangeText={field.onChange}
              ref={field.ref}
              error={fieldState.error?.message}
            />
          )}
        />

        <SectionHeader title="Category" />
        <View style={styles.grid}>
          {EXPENSE_CATEGORIES.map((category) => {
            const isSelected = category === selectedCategory;
            return (
              <Pressable
                key={category}
                accessibilityRole="radio"
                accessibilityState={{ selected: isSelected }}
                onPress={() => setValue("category", category, { shouldValidate: true })}
                style={[styles.gridItem, isSelected && styles.gridItemSelected]}
              >
                <CategoryIcon
                  icon={EXPENSE_CATEGORY_ICONS[category]}
                  color={EXPENSE_CATEGORY_COLORS[category]}
                />
                <Text style={styles.gridLabel} numberOfLines={1}>
                  {category}
                </Text>
              </Pressable>
            );
          })}
        </View>
        {formState.errors.category ? (
          <Text style={styles.categoryError}>{formState.errors.category.message}</Text>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxxl },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: spacing.md,
  },
  gridItem: {
    width: "31%",
    alignItems: "center",
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  gridItemSelected: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  gridLabel: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.xs,
    color: colors.text,
    textAlign: "center",
  },
  categoryError: { fontFamily: fontFamilies.regular, fontSize: fontSizes.xs, color: colors.expense },
});
