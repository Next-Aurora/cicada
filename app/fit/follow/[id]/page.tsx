import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { FollowPlayer } from "@/components/fit/follow-player"
import { FOLLOW_PROGRAMS, getFollowProgram } from "@/lib/fit/programs"

type Props = { params: Promise<{ id: string }> }

export function generateStaticParams() {
  return FOLLOW_PROGRAMS.map((program) => ({ id: program.id }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const program = getFollowProgram(id)
  if (!program) return { title: "跟练课程未找到" }
  return { title: program.title, description: program.description }
}

export default async function FollowPlayerPage({ params }: Props) {
  const { id } = await params
  const program = getFollowProgram(id)
  if (!program) notFound()

  return <FollowPlayer program={program} />
}
