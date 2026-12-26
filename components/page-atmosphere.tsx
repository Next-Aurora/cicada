/** 全站轻量渐变背景，不挡交互 */
export function PageAtmosphere() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="bg-atmosphere absolute inset-0" />
      <div className="bg-primary/12 dark:bg-primary/10 absolute -top-40 -right-32 size-[min(90vw,28rem)] rounded-full blur-3xl" />
      <div className="diet-sky-blob absolute top-[38%] -left-24 size-72 rounded-full bg-sky-400/15 blur-3xl dark:bg-sky-500/10" />
    </div>
  )
}
