export function requireOutput<T>(output: T | null | undefined): T {
  if (!output) {
    throw new Error('AI response did not match the expected schema.');
  }

  return output;
}
