import { AudioModule, RecordingPresets, setAudioModeAsync, useAudioRecorder } from "expo-audio";

// Recording for one voice answer: permission in, file URI out. Every failure
// resolves to false or null so the machine decides what the user sees.

export type VoiceRecorder = {
  requestPermission: () => Promise<boolean>;
  start: (seconds: number) => Promise<boolean>;
  stop: () => Promise<string | null>;
  abort: () => void;
};

export function useVoiceRecorder(): VoiceRecorder {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);

  async function requestPermission(): Promise<boolean> {
    const permission = await AudioModule.requestRecordingPermissionsAsync();
    if (!permission.granted) return false;
    await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
    return true;
  }

  async function start(seconds: number): Promise<boolean> {
    try {
      await recorder.prepareToRecordAsync();
      recorder.record({ forDuration: seconds });
      return true;
    } catch {
      return false;
    }
  }

  async function stop(): Promise<string | null> {
    try {
      if (recorder.isRecording) await recorder.stop();
      return recorder.uri;
    } catch {
      return null;
    }
  }

  function abort(): void {
    if (recorder.isRecording) void recorder.stop();
  }

  return { requestPermission, start, stop, abort };
}
