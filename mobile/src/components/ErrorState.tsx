import { EmptyState, EmptyStateProps } from "./EmptyState";

export type ErrorStateProps = Omit<EmptyStateProps, "tone">;

/** Failure state for a screen: red icon, plain message, optional retry. */
export function ErrorState(props: ErrorStateProps) {
  return <EmptyState tone="error" {...props} />;
}
