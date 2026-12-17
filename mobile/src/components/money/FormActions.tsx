import { StyleSheet, View } from "react-native";
import { spacing } from "../../theme/theme";
import { Button } from "../Button";

type FormActionsProps = {
  saveLabel: string;
  saving: boolean;
  onSave: () => void;
  /** Only given while editing; asks for confirmation before it fires. */
  onDelete?: () => void;
  deleting?: boolean;
};

/** Pinned save (and delete) buttons shared by the money forms. */
export function FormActions({ saveLabel, saving, onSave, onDelete, deleting = false }: FormActionsProps) {
  return (
    <View style={styles.stack}>
      <Button label={saveLabel} onPress={onSave} loading={saving} />
      {onDelete ? (
        <Button label="Delete" variant="danger" onPress={onDelete} loading={deleting} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.sm },
});
