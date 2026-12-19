"use client"

import { useRef, useState } from "react"
import { ChevronRight } from "lucide-react"
import { useScrollScrub } from "@/lib/use-scroll-scrub"
import { useLiveAttribute } from "@/lib/grid-runtime"

/**
 * Incident Replay — an example SentinelSOL detection, scrubbed by scroll.
 *
 * Not a recorded incident, and labelled as an example. Its automated timings
 * are SentinelSOL's own settings added up, so keep them in step with that repo:
 * 10s poll + 10s scrape + 10s rule interval + for: 2m + 10s group_wait.
 *
 * Not a reveal, not a slideshow. As the card scrolls a playhead travels the
 * timeline, each step comes online in order, and the status board (state + T+
 * clock) advances the way it would during a real incident. The automated half
 * (signal -> 3sigma -> PromQL -> Alertmanager -> Telegram) takes ~2m40s; the
 * human half (investigation -> resolution) is where the minutes go.
 *
 * Implementation: one rAF-throttled scroll handler writes progress to a CSS
 * variable (--p) that drives the rail fill (scaleY) and playhead (top) with no
 * React re-render; only the active-step index is state, and it changes at most
 * 8 times. Everything is opacity / scaleY / top% inside the card, so it cannot
 * overflow the viewport. Each step change re-keys two tiny decorations: a ping
 * ring off the playhead and a tick on the clock readout. A signal band runs
 * down the filled rail while the card is in view (CSS, paused offscreen).
 */
type Phase = "BASELINE" | "DETECT" | "ALERT" | "RESPOND" | "RESOLVED"

interface Step {
  t: string
  phase: Phase
  title: string
  detail: string
}

const STEPS: Step[] = [
  {
    t: "T+00:00",
    phase: "BASELINE",
    title: "Vote Credit Velocity",
    detail: "Vote-credit rate tracked against its own rolling one-hour mean. Nominal.",
  },
  {
    t: "T+00:10",
    phase: "DETECT",
    title: "Deviation Detected",
    detail: "The daemon's next 10s poll sees credits accruing slower than usual.",
  },
  {
    t: "T+00:30",
    phase: "DETECT",
    title: "Threshold Breached",
    detail: "Scraped, then evaluated. The Z-score is 3σ below the baseline, so the alert goes pending.",
  },
  {
    t: "T+02:30",
    phase: "DETECT",
    title: "Alert Fires",
    detail: "The PromQL expression has held for 2 minutes (for: 2m), so it isn't a brief packet drop.",
  },
  {
    t: "T+02:40",
    phase: "ALERT",
    title: "Alertmanager Triggered",
    detail: "Waits 10s to group related alerts, then sends one message.",
  },
  {
    t: "T+02:41",
    phase: "ALERT",
    title: "Telegram Notification",
    detail: "The operator gets the severity, the affected instance and what went wrong.",
  },
  {
    t: "T+03:30",
    phase: "RESPOND",
    title: "Operator Investigation",
    detail: "Check peer set and slot progression; rule out an epoch boundary.",
  },
  {
    t: "T+08:00",
    phase: "RESOLVED",
    title: "Resolution",
    detail: "Here the peer set reconnects before the validator is marked delinquent, and the rate returns to its baseline.",
  },
]

const STATE: Record<Phase, { label: string; tone: number }> = {
  BASELINE: { label: "NOMINAL", tone: 0.5 },
  DETECT: { label: "DETECTING", tone: 0.78 },
  ALERT: { label: "ALERTING", tone: 1 },
  RESPOND: { label: "INVESTIGATING", tone: 0.86 },
  RESOLVED: { label: "RESOLVED", tone: 0.62 },
}

export function IncidentReplay() {
  const ref = useRef<HTMLDivElement>(null)
  const active = useScrollScrub(ref, STEPS.length)
  useLiveAttribute(ref)
  // Phones only (CSS, globals.css): the replay folds behind a toggle, since it
  // is over a screen tall there. Wider screens always show it; the toggle is
  // hidden and this state does nothing.
  const [open, setOpen] = useState(false)

  const current = STEPS[active]
  const state = STATE[current.phase]

  return (
    <div className="sentinel-visual incident-replay mb-8" ref={ref} data-open={open ? "true" : "false"}>
      <div className="sentinel-visual-bar">
        <div className="flex items-center gap-3">
          <span className="incident-pip" aria-hidden="true" />
          <span className="font-mono text-xs text-[rgba(230,241,255,0.78)]">Incident Replay</span>
          {/* Phones have no room for it beside the clock; the toggle and the
              note there both say "example". */}
          <span className="subsystem-label hidden sm:inline">EXAMPLE</span>
        </div>
        <div className="incident-board flex items-center gap-3">
          <span
            className="incident-status font-mono"
            style={{
              color: `rgba(var(--mode-rgb), ${(0.55 + state.tone * 0.45).toFixed(2)})`,
              borderColor: `rgba(var(--mode-rgb), ${(0.18 + state.tone * 0.3).toFixed(2)})`,
              background: `rgba(var(--mode-rgb), ${(0.04 + state.tone * 0.06).toFixed(2)})`,
            }}
          >
            <span className="incident-status-dot" />
            {state.label}
          </span>
          <span key={current.t} className="incident-clock font-mono tabular-nums">{current.t}</span>
        </div>
      </div>

      <button
        type="button"
        className="disclosure-toggle incident-toggle"
        aria-expanded={open}
        aria-controls="incident-replay-content"
        onClick={() => setOpen((v) => !v)}
      >
        <ChevronRight
          className="h-3.5 w-3.5 shrink-0 transition-transform"
          style={{ transform: open ? "rotate(90deg)" : "none" }}
        />
        <span>{open ? "Hide the replay" : "Replay an example incident"}</span>
        <span className="en-hint">{STEPS.length} steps</span>
      </button>

      <div id="incident-replay-content" className="incident-content">
        <p className="incident-note">
          An example, not a recorded incident. Detection timings come from SentinelSOL&apos;s own config.
        </p>
        <ol
          className="incident-steps"
          aria-label="Example SentinelSOL incident timeline, vote-credit velocity to resolution"
        >
          <div className="incident-rail-base" aria-hidden="true" />
          <div className="incident-rail-fill" aria-hidden="true" />
          <div className="incident-playhead" aria-hidden="true">
            <span key={active} className="incident-ping" />
          </div>

          {STEPS.map((step, i) => {
            const stepState = i < active ? "past" : i === active ? "active" : "future"
            return (
              <li key={step.t + step.title} className="incident-step" data-state={stepState}>
                <span className="incident-time font-mono">{step.t}</span>
                <span className="incident-marker" aria-hidden="true" />
                <div className="incident-body">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="incident-title">{step.title}</span>
                    <span className="incident-phase font-mono">{step.phase}</span>
                  </div>
                  <p className="incident-detail">{step.detail}</p>
                </div>
              </li>
            )
          })}
        </ol>

        <div className="incident-summary">
          <span>
            <b>~2m40s</b>
            drop to page · automated
          </span>
          <span>
            <b>2m</b>
            sustained before it fires
          </span>
          <span>
            <b>~5m</b>
            page to resolve · example
          </span>
        </div>
      </div>
    </div>
  )
}
