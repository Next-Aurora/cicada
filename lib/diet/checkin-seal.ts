export type DietCheckinSeal = "today" | "three" | "seven"

export function dietCheckinSeal(streakDays: number): DietCheckinSeal | null {
  if (streakDays >= 7) return "seven"
  if (streakDays >= 3) return "three"
  if (streakDays >= 1) return "today"
  return null
}
