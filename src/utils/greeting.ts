/**
 * Returns a time-aware greeting for the dashboard heading.
 *
 * Rules:
 *  - 05:00–11:59  → "Good morning"
 *  - 12:00–16:59  → "Good afternoon"
 *  - 17:00–04:59  → "Good evening"
 *
 * When a name is supplied it is appended after a comma.
 * The caller passes `hour` (0-23) so the function stays pure and testable.
 */
export function greetingPhrase(hour: number, name?: string): string {
  let salutation: string
  if (hour >= 5 && hour < 12) {
    salutation = 'Good morning'
  } else if (hour >= 12 && hour < 17) {
    salutation = 'Good afternoon'
  } else {
    salutation = 'Good evening'
  }
  return name ? `${salutation}, ${name}` : salutation
}

/** Convenience wrapper that uses the current local time. */
export function currentGreeting(name?: string): string {
  return greetingPhrase(new Date().getHours(), name)
}
