// Unwraps Gemini's generateContent envelope down to the model's answer text.
// Returns null when the shape is wrong, so each caller words its own error.

export function geminiAnswerText(envelope: string): string | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(envelope);
  } catch {
    return null;
  }
  const root = parsed as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: unknown }> } }>;
  };
  const text = root?.candidates?.[0]?.content?.parts?.[0]?.text;
  return typeof text === "string" ? text : null;
}
