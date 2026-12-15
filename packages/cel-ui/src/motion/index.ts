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
