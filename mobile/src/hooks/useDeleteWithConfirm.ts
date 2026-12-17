import { useCallback, useState } from "react";
import { Alert } from "react-native";
import { readErrorMessage } from "../services/api";

type DeleteWithConfirm = {
  deleting: boolean;
  /** The delete failure, if the API rejected it. */
  error: string | null;
  /** Asks first; runs `remove` only once the user confirms. */
  confirmDelete: (title: string, message: string, remove: () => Promise<void>) => void;
};

/**
 * Every destructive money action goes through this: one confirmation
 * dialog, then the request, then the caller's success path. A failure
 * keeps the screen open and reports the message.
 */
export function useDeleteWithConfirm(onDeleted: () => void): DeleteWithConfirm {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runDelete = useCallback(
    async (remove: () => Promise<void>) => {
      setDeleting(true);
      setError(null);
      try {
        await remove();
        onDeleted();
      } catch (cause: unknown) {
        setDeleting(false);
        setError(readErrorMessage(cause));
      }
    },
    [onDeleted],
  );

  const confirmDelete = useCallback(
    (title: string, message: string, remove: () => Promise<void>) => {
      Alert.alert(title, message, [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => void runDelete(remove) },
      ]);
    },
    [runDelete],
  );

  return { deleting, error, confirmDelete };
}
