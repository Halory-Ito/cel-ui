export const timing = { press: 150, settle: 200 } as const
export const easing = {
  elastic: "cubic-bezier(0.34, 1.56, 0.64, 1)",
  out: "cubic-bezier(0.23, 1, 0.32, 1)",
  inOut: "cubic-bezier(0.77, 0, 0.175, 1)",
} as const

export interface MotionOptions {
  duration?: number
  signal?: AbortSignal
}

const active = new WeakMap<Element, Animation>()

export function stop(target: Element): void {
  active.get(target)?.cancel()
  active.delete(target)
}

// Transient feedback only. Persistent state belongs to the component.
export function animate(
  target: Element,
  frames: Keyframe[],
  options: MotionOptions = {},
): Animation | null {
  const { duration = timing.settle, signal } = options
  if (signal?.aborted) return null
  stop(target)
  const media = target.ownerDocument.defaultView?.matchMedia?.("(prefers-reduced-motion: reduce)")
  if (media?.matches || !Number.isFinite(duration) || duration <= 0 || !target.animate) return null

  const animation = target.animate(frames, { duration, composite: "add" })
  active.set(target, animation)
  const cancel = () => animation.cancel()
  const cleanup = () => {
    if (active.get(target) === animation) active.delete(target)
    signal?.removeEventListener("abort", cancel)
    media?.removeEventListener("change", cancel)
  }
  signal?.addEventListener("abort", cancel, { once: true })
  media?.addEventListener("change", cancel, { once: true })
  void animation.finished.then(cleanup, cleanup)
  return animation
}
