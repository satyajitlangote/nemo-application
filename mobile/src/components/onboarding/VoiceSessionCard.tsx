import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useVoice } from "../../hooks/voice-context";
import { colors, fontFamilies, fontSizes, spacing } from "../../theme/theme";
import { Button } from "../Button";
import { VoiceReviewCard } from "./VoiceReviewCard";

const EDITING_NOTE = "Type your answer below — the form works as usual.";
const DONE_NOTE = "All set for this step. Keep typing or continue.";

/** One short line of card copy. */
function Notice({ text }: { text: string }) {
  return <Text style={styles.notice}>{text}</Text>;
}

/** The question text while Nemo is speaking it. */
function AskingCard() {
  const { current } = useVoice();
  return (
    <View style={styles.block}>
      <Text style={styles.status}>Nemo is asking…</Text>
      {current ? <Text style={styles.prompt}>{current.prompt}</Text> : null}
    </View>
  );
}

/** Recording indicator with a way to end the answer early. */
function ListeningCard() {
  const { current, stopRecording } = useVoice();
  return (
    <View style={styles.block}>
      <Text style={styles.status}>Listening… speak now</Text>
      {current ? <Text style={styles.prompt}>{current.prompt}</Text> : null}
      <Button label="Stop" variant="secondary" onPress={() => void stopRecording()} />
    </View>
  );
}

/** The recording is on its way to the server. */
function ThinkingCard() {
  return (
    <View style={styles.inline}>
      <ActivityIndicator color={colors.primary} />
      <Text style={styles.status}>Understanding your answer…</Text>
    </View>
  );
}

/** Something failed: re-ask, or fall back to the typed form. */
function ErrorCard() {
  const { note, askAgain, toggle } = useVoice();
  return (
    <View style={styles.block}>
      {note ? <Notice text={note} /> : null}
      <Button label="Try again" onPress={askAgain} />
      <Button label="Type instead" variant="secondary" onPress={() => void toggle()} />
    </View>
  );
}

/** The user chose to type: keep the question open and offer voice back. */
function EditingCard() {
  const { askAgain } = useVoice();
  return (
    <View style={styles.block}>
      <Notice text={EDITING_NOTE} />
      <Button label="Ask the question again" variant="secondary" onPress={askAgain} />
    </View>
  );
}

/** The live body of the voice session for the step's current phase. */
export function VoiceSessionCard() {
  const { phase, note } = useVoice();

  if (phase === "review") return <VoiceReviewCard />;
  if (phase === "asking") return <AskingCard />;
  if (phase === "listening") return <ListeningCard />;
  if (phase === "thinking") return <ThinkingCard />;
  if (phase === "error") return <ErrorCard />;
  if (phase === "editing") return <EditingCard />;
  if (phase === "done") return <Notice text={DONE_NOTE} />;
  if (note) return <Notice text={note} />;
  return null;
}

const styles = StyleSheet.create({
  block: { gap: spacing.sm },
  inline: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  status: { fontFamily: fontFamilies.medium, fontSize: fontSizes.sm, color: colors.primary },
  prompt: { fontFamily: fontFamilies.regular, fontSize: fontSizes.md, color: colors.text },
  notice: { fontFamily: fontFamilies.regular, fontSize: fontSizes.sm, color: colors.textMuted },
});
