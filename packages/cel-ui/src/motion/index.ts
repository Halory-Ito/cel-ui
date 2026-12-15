import { animate, easing, timing, type MotionOptions } from "./animate"

export { animate, easing, stop, timing, type MotionOptions } from "./animate"

export interface EffectOptions extends MotionOptions {
  /** 0 disables feedback, 1 gives full amplitude. */
  intensity?: number
}

function play(
  target: Element,
  options: EffectOptions,
  duration: number,
  poses: number[],
  transform: (value: number) => string,
) {
  const amount = Math.min(1, Math.max(0, options.intensity ?? 1))
  const frames = poses.map((value, index) => ({
    transform: transform(value * amount),
    easing: index === poses.length - 2 ? easing.elastic : easing.out,
  }))
  return animate(target, frames, {
    ...options,
    duration: amount ? (options.duration ?? duration) : 0,
  })
}

export function squash(target: Element, options: EffectOptions = {}) {
  return play(
    target,
    options,
    timing.settle,
    [0, 0.075, 0],
    (value) => `scale(${1 + value}, ${1 / (1 + value)})`,
  )
}

export function anticipate(target: Element, options: EffectOptions = {}) {
  return play(target, options, timing.settle, [0, -2, 4, 0], (value) => `translateX(${value}px)`)
}

export function followThrough(target: Element, options: EffectOptions = {}) {
  return play(target, options, timing.settle, [0, 4, -1, 0], (value) => `rotate(${value}deg)`)
}

export interface ArcOptions extends EffectOptions {
  /** Horizontal displacement in px. */
  x?: number
  /** Vertical displacement in px. */
  y?: number
  /** Upward parabolic lift at the midpoint in px. */
  lift?: number
  /** Subtle rotation in deg at the apex. */
  tilt?: number
}

export function arc(target: Element, options: ArcOptions = {}) {
  const amount = Math.min(1, Math.max(0, options.intensity ?? 1))
  const dx = (options.x ?? 0) * amount
  const dy = (options.y ?? 0) * amount
  const lift = (options.lift ?? 28) * amount
  const tilt = (options.tilt ?? 4) * amount
  const cx = dx * 0.5
  const cy = Math.min(0, dy) - lift
  const steps = 6
  const frames: Keyframe[] = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const inv = 1 - t
    const px = 2 * inv * t * cx + t * t * dx
    const py = 2 * inv * t * cy + t * t * dy
    const rot = Math.sin(t * Math.PI) * tilt
    frames.push({
      transform: `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) rotate(${rot.toFixed(1)}deg)`,
    })
  }
  return animate(target, frames, {
    ...options,
    duration: amount ? (options.duration ?? timing.settle) : 0,
  })
}
