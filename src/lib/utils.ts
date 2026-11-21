/**
 * Utility function to conditionally join CSS class names cleanly without external dependencies.
 */
export function cn(...inputs: (string | boolean | undefined | null)[]): string {
  return inputs.filter(Boolean).join(" ");
}
