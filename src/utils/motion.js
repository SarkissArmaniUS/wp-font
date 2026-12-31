import { gsap } from 'gsap'

const NO_MOTION_PREFERENCE = '(prefers-reduced-motion: no-preference)'

// Animations run only when the visitor has not asked for reduced motion.
function motionAllowed() {
  return typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia(NO_MOTION_PREFERENCE).matches
}

// Short scale "pop" for a button that was just turned on.
export function popElement(el) {
  if (!el || !motionAllowed()) return
  gsap.fromTo(
    el,
    { scale: 1 },
    {
      scale: 1.18,
      duration: 0.14,
      ease: 'power2.out',
      yoyo: true,
      repeat: 1,
      // clearProps on a yoyo tween leaves a leftover transform, so it is cleared after the last step.
      onComplete: () => gsap.set(el, { clearProps: 'transform' }),
    },
  )
}

// A number slides in from below when its value changes.
export function bumpNumber(el) {
  if (!el || !motionAllowed()) return
  gsap.fromTo(el, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.25, ease: 'power2.out', clearProps: 'transform,opacity' })
}

// Elements appear one after another. The returned function reverts the styles on cleanup.
export function staggerIn(els) {
  if (!motionAllowed()) return () => {}
  const ctx = gsap.context(() => {
    gsap.fromTo(
      els,
      { y: 12, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.4, stagger: 0.08, ease: 'power2.out', clearProps: 'transform,opacity' },
    )
  })
  return () => ctx.revert()
}
