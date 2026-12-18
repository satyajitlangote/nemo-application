// Verbatim messages for voice mode, as read to the user and shown in UI.

export const VOICE_MESSAGES = {
  unavailable: "Voice mode needs the Gemini key configured on the server.",
  serverError: "Nemo could not understand that recording. Please try again.",
  micDenied: "Microphone access is off. Type your answers instead — the form below works normally.",
  recordingFailed: "Nemo could not start recording. Type your answer instead.",
  uploadFailed: "Nemo could not hear that. Please try recording again.",
  tooLong: "That answer was too long. Please keep it under a minute.",
  permissionNeeded: "Nemo needs the microphone for voice answers. Allow access to continue.",
  askAgain: "I did not catch that. Please say it again.",
  noQuestions: "There is nothing to ask on this step yet.",
  stopFirst: "Finish or stop the current question first.",
} as const;

/** Shown while the recording is capped; the machine stops at the same moment. */
export const VOICE_RECORDING_LIMIT_SECONDS = 60;

/** Server rejects anything larger before it reaches the model. */
export const VOICE_MAX_AUDIO_BYTES = 5 * 1024 * 1024;
