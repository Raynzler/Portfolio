"use client"

import { useEffect } from "react"
import { scrollState } from "@/lib/scroll-state"
import { pauseWhileHidden, tickSignal } from "@/lib/grid-runtime"

// Still frames before the loop sleeps. Long enough for the scroll signal to fade
// to zero first: its slowest release (4% a frame) takes about 100.
const IDLE_FRAMES = 150

// Input that can start a scroll or a surge. Native scrolling (touch, scrollbar)
// wakes the loop through Lenis's own scroll event instead.
const WAKE_EVENTS = ["wheel", "keydown", "click"] as const

/**
 * Lenis smooth-scroll foundation, and the one frame loop the site runs.
 * Renders nothing; all work runs client-side in an effect, and Lenis is loaded
 * with a dynamic import so it never touches the server bundle (Vercel SSR-safe).
 *
 * - Honors prefers-reduced-motion: leaves native scroll untouched.
 * - smoothTouch stays off (Lenis default), so mobile keeps native touch scroll.
 * - Runs its own rAF loop and tears it down + destroys Lenis on cleanup. The
 *   loop sleeps once the page is still: a frame loop makes the browser update
 *   every CSS animation on the main thread, even when nothing scrolls.
 * - Publishes the instance + scroll velocity to lib/scroll-state for nav
 *   routing, and feeds velocity to the Grid runtime's signal from the same
 *   frame (no second loop). The narrative scrubbers read window.scrollY, which
 *   Lenis updates natively, so the Zero-Friction Exit math is unaffected.
 * - Holds continuous CSS animation while the tab is hidden.
 */
export function SmoothScroller() {
  useEffect(() => {
    if (typeof window === "undefined") return
    const stopPausing = pauseWhileHidden()
    const reduce =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduce) return stopPausing

    let rafId = 0
    let cancelled = false
    let stopWaking = () => {}
    let lenisInstance: import("lenis").default | null = null

    import("lenis")
      .then(({ default: Lenis }) => {
        if (cancelled) return
        const lenis = new Lenis({
          duration: 1.05,
          // expo-out: quick to settle, no rubber-banding
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
          wheelMultiplier: 1,
          touchMultiplier: 1.6,
        })
        lenisInstance = lenis
        scrollState.lenis = lenis

        let still = 0
        const raf = (time: number) => {
          lenis.raf(time)
          // Read the live value: Lenis zeroes velocity when a scroll settles.
          tickSignal(lenis.velocity)
          const moving = lenis.isScrolling === "smooth" || lenis.velocity !== 0
          still = moving ? 0 : still + 1
          rafId = still < IDLE_FRAMES ? requestAnimationFrame(raf) : 0
        }
        const wake = () => {
          still = 0
          if (rafId) return
          // Lenis advances by the time since its last frame. Without this the
          // first scroll after a sleep would count the whole sleep and jump.
          lenis.raf(performance.now())
          rafId = requestAnimationFrame(raf)
        }

        lenis.on("scroll", (e: { velocity: number }) => {
          scrollState.velocity = e.velocity
          wake()
        })
        // Capture phase, so the clock is caught up before Lenis or a click
        // handler starts a scroll.
        const options = { capture: true, passive: true }
        WAKE_EVENTS.forEach((type) => window.addEventListener(type, wake, options))
        stopWaking = () => WAKE_EVENTS.forEach((type) => window.removeEventListener(type, wake, options))
        wake()
      })
      .catch(() => {
        // If Lenis fails to load, the site falls back to native scroll cleanly.
      })

    return () => {
      cancelled = true
      stopWaking()
      if (rafId) cancelAnimationFrame(rafId)
      if (lenisInstance) lenisInstance.destroy()
      scrollState.lenis = null
      scrollState.velocity = 0
      stopPausing()
    }
  }, [])

  return null
}
