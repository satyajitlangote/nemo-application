import { View } from "react-native";
import { useVoice } from "../../hooks/voice-context";
import { stepStyles } from "./stepStyles";
import { VoiceSessionCard } from "./VoiceSessionCard";
import { VoiceToggle } from "./VoiceToggle";

/** Toggle plus the live session card; steps with no questions stay quiet. */
export function VoiceControls() {
  const { questionCount } = useVoice();

  if (questionCount === 0) return null;
  return (
    <View style={stepStyles.card}>
      <VoiceToggle />
      <VoiceSessionCard />
    </View>
  );
}
