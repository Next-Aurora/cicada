import type { Metadata } from "next"

import { getLocale } from "@/lib/i18n/get-locale"
import { messages } from "@/lib/i18n/messages"

export async function generateMetadata(): Promise<Metadata> {
  const copy = messages[await getLocale()].diet
  return {
    title: copy.title,
    description: copy.description,
  }
}

export default function DietLayout({ children }: { children: React.ReactNode }) {
  return children
}
