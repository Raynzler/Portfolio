"use client"

import {
  Activity,
  BellRing,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Cpu,
  Database,
  ExternalLink,
  FileText,
  Github,
  Map as MapIcon,
  Maximize2,
  RadioTower,
  RotateCcw,
  Server,
  ShieldCheck,
  TrendingUp,
  Trophy,
  Workflow,
  type LucideIcon,
} from "lucide-react"
import Link from "next/link"
import { motion, AnimatePresence, useInView } from "framer-motion"
import { useRef, useState, useSyncExternalStore, type CSSProperties } from "react"
import { fadeUp, duration, ease } from "@/lib/motion"
import { useGridOnline, useLiveAttribute } from "@/lib/grid-runtime"
import { IncidentReplay } from "@/components/incident-replay"
import { ArchitectureReveal, type ArchStage } from "@/components/architecture-reveal"
import { SectionSep } from "@/components/section-sep"
import { SectionHeading } from "@/components/section-heading"

interface PipelineNode {
  label: string
  icon: LucideIcon
}

interface Metric {
  value: string
  label: string
}

interface ArchitectureNote {
  title: string
  body: string
}

interface CaseStudy {
  problem: string
  decisions: string[]
  lessons: string[]
  failureModes: string[]
}

interface Project {
  id: string
  subsystem: string
  title: string
  status: string
  url: string
  // Says what the link really opens: none of these sites is the running system.
  linkLabel: string
  repo?: string
  tagline: string
  // The candidate's own part, stated only where both the CV and the repo
  // history show it (SentinelSOL had a second contributor).
  built?: string
  description: string
  stack: string[]
  deployment: string
  award: string | null
  tradeoffs: string[]
  publication?: string
  pipeline?: PipelineNode[]
  metrics?: Metric[]
  notes?: ArchitectureNote[]
  architecture?: ArchStage[]
  caseStudy?: CaseStudy
}

const projects: Project[] = [
  {
    id: "sentinelsol",
    subsystem: "DAEMON",
    title: "SentinelSOL",
    status: "open source",
    url: "https://sentinelsol-sre.vercel.app",
    linkLabel: "Project site",
    repo: "https://github.com/Raynzler/SentinelSOL",
    tagline: "Separate-process telemetry and anomaly detection for Solana validators.",
    built:
      "The Go telemetry daemon and the 3σ alert rules. I also fixed the denominator bug that silenced the alert as a validator stalled.",
    description:
      "A Go daemon polls the validator's Solana JSON-RPC out of process and exports vote-credit accrual and slot progression to Prometheus. 3-sigma Z-score over a rolling one-hour baseline, routed through Alertmanager to Telegram.",
    stack: ["Go", "Prometheus", "PromQL", "Alertmanager", "Telegram API", "Docker Compose"],
    deployment: "Docker Compose, bare-metal",
    award: "Winner, Superteam Germany / neosfer Ideathon Frankfurt 2026.",
    tradeoffs: [
      "A separate process with a configurable RPC endpoint, rather than a sidecar, so it can be moved to an isolated host without touching the validator",
      "3-sigma over a rolling one-hour mean and standard deviation, learned from the validator's own history rather than a fixed threshold",
      "Telegram over PagerDuty for cost and latency in crypto ops context",
    ],
    caseStudy: {
      problem:
        "A validator's rewards slow the moment vote credits drop, but stock dashboards only surface delinquency after it has already cost an epoch. There was no early signal an operator could act on.",
      decisions: [
        "Poll the RPC from a separate process instead of injecting a sidecar, so the collector can be relocated to its own host without redeploying the validator.",
        "Detect anomalies with a 3σ Z-score over a rolling one-hour baseline rather than a static threshold, so it adapts to each validator's normal.",
        "Page over Telegram: zero cost, sub-second delivery, and where the crypto-ops conversation already happens.",
      ],
      lessons: [
        "Vote-credit velocity is the leading indicator; slot progression alone lags the actual impact.",
        "A baseline that re-learns is the hard part. A fixed threshold either pages constantly or never fires.",
      ],
      failureModes: [
        "RPC unreachable: the daemon has to alert on its own silence, or an outage reads as calm.",
        "Cold start: the first hour has no baseline, so thresholds stay wide until enough history accrues.",
        "Epoch boundaries cause legitimate velocity dips that must be excluded from paging.",
      ],
    },
  },
  {
    id: "autosre",
    subsystem: "NODE",
    title: "AutoSRE",
    status: "in development",
    url: "https://auto-sre.vercel.app",
    linkLabel: "Project site",
    // No repo link while Raynzler/Auto-SRE is private: it would 404 for visitors.
    tagline: "Chaos engineering platform: inject failure into live services and prove the resilience patterns hold.",
    built:
      "End to end: the fault-injection control plane, the circuit breaker and rate limiter, RED metrics with SLO alert rules, and the security-scanned CI. I then moved the main API from Python to Go behind a contract suite of over 100 cases.",
    description:
      "Injects latency, errors, CPU burn and memory pressure into live services through a REST control plane. Every fault has a hard limit, and the route that stops it can never be injected. RED metrics on every request against a p95 500ms SLO, alerting at 750ms.",
    stack: ["Go", "Python", "FastAPI", "Prometheus", "Docker", "Docker Compose", "GitHub Actions"],
    deployment: "Docker Compose",
    award: null,
    pipeline: [
      { label: "Go API + Python services · RED metrics", icon: Server },
      { label: "Prometheus scrape + recording rules", icon: Activity },
      { label: "SLO alert rules · p95, errors, burn rate", icon: BellRing },
      { label: "Runbook-linked alert · human responder", icon: RotateCcw },
    ],
    metrics: [
      { value: "500ms", label: "p95 latency SLO" },
      { value: "100+", label: "API contract cases" },
      { value: "93.9%", label: "shared library coverage" },
    ],
    notes: [
      {
        title: "Instrumented",
        body: "RED metrics on every request via the Prometheus client (counters, histograms, labeled gauges).",
      },
      {
        title: "Health-checked",
        body: "Readiness returns 503 while a downstream dependency's circuit breaker is open.",
      },
      {
        title: "Reproducible",
        body: "The whole stack comes up with one Docker Compose command. GitHub Actions tests, scans and tags releases.",
      },
    ],
    architecture: [
      { label: "Metric", icon: Activity, body: "RED metrics on every request through middleware, against a p95 500ms SLO." },
      { label: "Alert", icon: BellRing, body: "The budget breaches and a Prometheus rule fires, carrying a severity and a runbook link." },
      { label: "Bound", icon: Workflow, body: "Every fault is range-checked. CPU and memory faults end on their own; latency and errors stay on until reset. The control plane is exempt from injection." },
      { label: "Recovery", icon: RotateCcw, body: "Per-client token-bucket rate limiting returns 429 with Retry-After; a three-state circuit breaker sheds load from a failing dependency." },
      { label: "Healthy", icon: ShieldCheck, body: "Readiness returns 503 while a dependency's breaker is open. Auto-remediation is deliberately out of scope." },
    ],
    tradeoffs: [
      "FastAPI over Flask for async support and OpenAPI generation",
      "p95 500ms SLO with a 750ms alert threshold, defined as Prometheus rules",
      "Auto-remediation deliberately out of scope, so failures stay observable rather than being masked by a restart",
    ],
    caseStudy: {
      problem:
        "You cannot claim a system is resilient until you have watched it fail. The hard part is injecting real failure into a live service without the experiment itself becoming the outage.",
      decisions: [
        "Instrument RED metrics on every request so the signal is request-shaped, not host-shaped.",
        "Define the p95 500ms SLO and its 750ms alert threshold as Prometheus rules, unit-tested to assert every alert carries severity and a runbook link.",
        "Keep remediation human: the platform observes and notifies, so a failure stays visible instead of being masked by an automatic restart.",
      ],
      lessons: [
        "Blast radius is the whole design: hard limits on every fault, and an abort path that can never be made unreachable.",
        "Any action that can loop needs a circuit breaker, or the recovery becomes the incident.",
      ],
      failureModes: [
        "A forgotten experiment: latency and error faults stay on until someone resets them. So an alert fires once a fault has been active for a minute, and the control plane is exempt from injection, so the reset always works.",
      ],
    },
  },
  {
    id: "gridcast",
    subsystem: "VECTOR",
    title: "GridCast",
    status: "B.E. capstone",
    url: "https://heatwave-watch-system.vercel.app",
    linkLabel: "Front end",
    tagline: "LSTM-based regional temperature forecasting system.",
    description:
      "28 LSTM models across 7 regions × 4 IMD seasons. 70 years of daily max temperature grids (1951–2021). 14-step input window, 7-step forecast. Optuna TPE per-subset hyperparameter search. Only the front end is hosted: the forecast API runs locally, so forecasts don't load there.",
    stack: ["Python", "TensorFlow", "Keras", "LSTM", "Flask", "React.js", "Optuna", "GeoPandas"],
    deployment: "Flask inference API + React frontend",
    publication: "IEEE ICSPCRE 2024 · Paper ID 652 (submitted)",
    award: null,
    pipeline: [
      { label: "IMD gridded temperatures · 1951–2021", icon: Database },
      { label: "28 LSTM models · 7 regions × 4 seasons", icon: Cpu },
      { label: "Flask inference API", icon: Server },
      { label: "React + D3 heatwave map", icon: MapIcon },
    ],
    metrics: [
      { value: "28", label: "region × season models" },
      { value: "70 yrs", label: "daily temp grids" },
      { value: "7-day", label: "forecast horizon" },
    ],
    notes: [
      {
        title: "Partitioned",
        body: "Per-region, per-season models over a single global network for interpretability.",
      },
      {
        title: "Tuned",
        body: "Optuna TPE hyperparameter search run independently across all 28 model subsets.",
      },
      {
        title: "Full-stack",
        body: "Flask REST inference backend with a React + D3 geospatial visualisation frontend.",
      },
    ],
    architecture: [
      { label: "Dataset", icon: Database, body: "70 years of IMD daily-max temperature grids, 1951 to 2021, partitioned by region." },
      { label: "Training", icon: Cpu, body: "28 LSTM models, one per region and IMD season, tuned with Optuna TPE per subset." },
      { label: "Forecast", icon: TrendingUp, body: "A 14-step input window predicts a 7-day temperature horizon per cell." },
      { label: "Output", icon: MapIcon, body: "A Flask inference API serves a React and D3 heatwave map." },
    ],
    tradeoffs: [
      "Region × season model partitioning over single global model for interpretability",
      "14-step input window balances temporal context vs. computational cost",
      "Optuna TPE over grid search for efficient hyperparameter exploration",
    ],
    caseStudy: {
      problem:
        "Regional heatwave forecasting has to respect that monsoon-season and dry-season dynamics are different physical regimes. A single global model blurs them together and loses both accuracy and explainability.",
      decisions: [
        "Train 28 per-region, per-season models instead of one network, so each fits its own regime and stays interpretable.",
        "Use a 14-step input window as the balance between temporal context and training cost across all 28 subsets.",
        "Run Optuna TPE per subset rather than grid search; the joint space was too large to sweep.",
      ],
      lessons: [
        "Partitioning by domain knowledge (region × season) beat a larger single model on both accuracy and explainability.",
        "Per-subset tuning is expensive to orchestrate; the bookkeeping across 28 runs was the real engineering.",
      ],
      failureModes: [
        "Sparse subsets: some region/season splits have thin data and overfit without heavier regularisation.",
        "Distribution shift: a 70-year baseline underweights recent warming, so the latest years skew residuals.",
      ],
    },
  },
]

const statusColors = {
  "open source": { bg: "rgba(var(--mode-rgb), 0.08)",  text: "var(--cyan-bright)", dot: "var(--cyan-bright)"  },
  "in development": { bg: "rgba(var(--mode-rgb), 0.05)", text: "var(--cyan)", dot: "var(--cyan)" },
  "B.E. capstone": { bg: "rgba(107, 118, 132, 0.12)",    text: "var(--foreground-muted)", dot: "var(--foreground-dim)"  },
} as const

const sentinelPipeline: PipelineNode[] = [
  { label: "Solana JSON-RPC", icon: RadioTower },
  { label: "Go telemetry daemon", icon: Server },
  { label: "Prometheus / PromQL", icon: Activity },
  { label: "Alertmanager → Telegram", icon: BellRing },
]

// Read with the engineering notes, not on the card face: the card already
// says each of these in its description and pipeline.
const sentinelNotes: ArchitectureNote[] = [
  { title: "Predictive", body: "Vote-credit velocity moves before the node is marked delinquent." },
  { title: "Decoupled", body: "Runs as its own process against a configurable RPC endpoint, deployable on an isolated host." },
  { title: "Reproducible", body: "The whole telemetry stack comes up from one Docker Compose command, dashboards provisioned as code." },
]

function PipelineMap({ nodes }: { nodes: PipelineNode[] }) {
  return (
    <div className="architecture-map">
      {nodes.map(({ label, icon: Icon }, index) => (
        <div key={label} className="architecture-node" style={{ "--i": index } as CSSProperties}>
          <Icon className="h-4 w-4 text-[rgba(var(--mode-rgb),0.58)]" />
          <span>{label}</span>
          {index < nodes.length - 1 && <i aria-hidden="true" />}
        </div>
      ))}
    </div>
  )
}

function MetricRail({ metrics }: { metrics: Metric[] }) {
  return (
    <div className="sentinel-metric-rail" aria-label="Operating metrics">
      {metrics.map((m) => (
        <span key={m.label}>
          <b>{m.value}</b>
          {m.label}
        </span>
      ))}
    </div>
  )
}

function ArchitectureNotes({ notes }: { notes: ArchitectureNote[] }) {
  return (
    <div className="architecture-notes">
      {notes.map((n) => (
        <div key={n.title}>
          <span>{n.title}</span>
          <p>{n.body}</p>
        </div>
      ))}
    </div>
  )
}

// Below 1024px the dashboard shows the slot-progression panel alone. On phones
// its axis text still lands near 6px, so the snapshot links to whichever crop
// is showing, at full resolution, to open and zoom.
const NARROW_QUERY = "(max-width: 1023px)"
function subscribeNarrow(onChange: () => void) {
  const query = window.matchMedia(NARROW_QUERY)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

function SentinelOperationalAssets({ inView }: { inView: boolean }) {
  // Powers on when the assets themselves are reached, not when the panel top
  // is: metrics light and the pipeline starts carrying packets in view.
  const ref = useRef<HTMLDivElement>(null)
  const reached = useInView(ref, { once: true, margin: "-15% 0px" })
  const narrow = useSyncExternalStore(subscribeNarrow, () => window.matchMedia(NARROW_QUERY).matches, () => false)
  const fullSize = narrow ? "/sentinelsol/graphs-slot.webp" : "/sentinelsol/graphs-panels.webp"

  return (
    <motion.div
      ref={ref}
      className="sentinel-assets mb-8"
      data-power={inView && reached ? "on" : "off"}
      initial={{ opacity: 0, y: 6 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
      transition={{ duration: duration.reveal, ease: ease.outSoft }}
    >
      <div className="sentinel-visual sentinel-visual-dashboard">
        <div className="sentinel-visual-bar">
          <div className="flex items-center gap-3">
            <img
              src="/sentinelsol/logo.webp"
              alt=""
              width={20}
              height={20}
              loading="lazy"
              decoding="async"
              className="h-5 w-5 object-contain opacity-85"
            />
            <span className="font-mono text-xs text-[rgba(230,241,255,0.76)]">
              SentinelSOL Telemetry
            </span>
          </div>
          <span className="subsystem-label">SNAPSHOT</span>
        </div>
        {/* Real panels only: crops of the original snapshot
            (docs/sentinelsol-dashboard.png), whose lower row is a mock. From 1024px the top row
            with both panels; below that the slot-progression panel alone, so
            its axis stays readable. Sizing lives in .sentinel-graph-frame. */}
        <div className="sentinel-graph-frame">
          <a href={fullSize} target="_blank" rel="noopener noreferrer" className="sentinel-graph-link">
            <picture>
              <source media={NARROW_QUERY} srcSet="/sentinelsol/graphs-slot.webp" />
              <img
                src="/sentinelsol/graphs-panels.webp"
                loading="lazy"
                decoding="async"
                alt="Snapshot of the SentinelSOL Grafana dashboard fed by the Go telemetry daemon: node slot progression, with absolute vote credits beside it on wide screens."
              />
            </picture>
            <span className="sr-only">Opens full size in a new tab.</span>
            <Maximize2 className="sentinel-graph-expand" aria-hidden="true" />
          </a>
          <span className="dashboard-scan" aria-hidden="true" />
        </div>
        <MetricRail
          metrics={[
            { value: "3σ", label: "Z-score anomaly window" },
            { value: "10s", label: "poll + scrape interval" },
            { value: "5s", label: "refresh cadence" },
          ]}
        />
      </div>

      <div className="sentinel-visual sentinel-visual-architecture">
        <div className="sentinel-visual-bar">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-4 w-4 text-[rgba(var(--mode-rgb),0.54)]" />
            <span className="font-mono text-xs text-[rgba(230,241,255,0.76)]">
              Architecture Overview
            </span>
          </div>
          <span className="subsystem-label">PIPELINE</span>
        </div>

        <PipelineMap nodes={sentinelPipeline} />
      </div>
    </motion.div>
  )
}

function CaseStudyList({ label, items }: { label: string; items: string[] }) {
  return (
    <div>
      <p className="subsystem-label mb-3">{label}</p>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li
            key={i}
            className="text-sm leading-relaxed pl-4"
            style={{
              color: "var(--foreground-muted)",
              borderLeft: "1px solid rgba(var(--mode-rgb), 0.14)",
            }}
          >
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}

// The depth behind each card: everything here stays one click away, so the
// card face can stop restating it.
function CaseStudyBody({
  cs,
  tradeoffs,
  notes,
}: {
  cs: CaseStudy
  tradeoffs: string[]
  notes?: ArchitectureNote[]
}) {
  return (
    <div className="case-study pt-5 grid gap-7">
      <div>
        <p className="subsystem-label mb-3">Problem</p>
        <p className="text-sm leading-relaxed" style={{ color: "var(--foreground-muted)" }}>
          {cs.problem}
        </p>
      </div>
      <CaseStudyList label="Key Decisions" items={cs.decisions} />
      <CaseStudyList label="Tradeoffs" items={tradeoffs} />
      {notes && (
        <div>
          <p className="subsystem-label mb-3">Architecture Notes</p>
          <ArchitectureNotes notes={notes} />
        </div>
      )}
      <div className="grid gap-7 md:grid-cols-2">
        <CaseStudyList label="Lessons Learned" items={cs.lessons} />
        <CaseStudyList label="Failure Modes" items={cs.failureModes} />
      </div>
    </div>
  )
}

function ProjectActions({
  project,
  notesOpen,
  onNotes,
}: {
  project: Project
  notesOpen: boolean
  onNotes: () => void
}) {
  return (
    <div className="project-actions mb-8" role="group" aria-label={`${project.title} actions`}>
      <Link
        href={project.url}
        target="_blank"
        rel="noopener noreferrer"
        className="project-action project-action-primary cta-sheen"
      >
        <ExternalLink aria-hidden="true" />
        <span>{project.linkLabel}</span>
      </Link>
      {project.repo && (
        <Link
          href={project.repo}
          target="_blank"
          rel="noopener noreferrer"
          className="project-action"
        >
          <Github aria-hidden="true" />
          <span>Source Code</span>
        </Link>
      )}
      {/* In-page, not a link: it opens the same notes as the toggle at the
          foot of the card (same name), and the down chevron says so. */}
      {project.caseStudy && (
        <button
          type="button"
          className="project-action"
          onClick={onNotes}
          aria-expanded={notesOpen}
          aria-controls={`notes-${project.id}`}
        >
          <FileText aria-hidden="true" />
          <span>Engineering notes</span>
          <ChevronDown aria-hidden="true" />
        </button>
      )}
    </div>
  )
}

function ProjectPanel({ project, index }: { project: Project; index: number }) {
  const ref = useRef<HTMLElement>(null)
  const isInView = useInView(ref, { once: true, margin: "-60px 0px" })
  // A panel powers on once it is in view and the Grid is online, so nothing
  // activates unseen behind the boot overlay (e.g. a reload mid-page).
  const online = useGridOnline()
  const powered = isInView && online
  useLiveAttribute(ref)
  const sc = statusColors[project.status as keyof typeof statusColors] ?? statusColors["B.E. capstone"]
  const [showNotes, setShowNotes] = useState(false)
  const notesRef = useRef<HTMLDivElement>(null)
  // The notes sit far below the panel top, so their toggle gets its own
  // one-time cue when it is actually reached (see [data-cue] in globals.css).
  const notesReached = useInView(notesRef, { once: true, margin: "-20% 0px" })

  // From the action row: open the notes (never close them) and go there.
  const openNotes = () => {
    setShowNotes(true)
    window.setTimeout(() => {
      notesRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })
    }, 80)
  }

  return (
    <motion.article
      ref={ref}
      variants={fadeUp}
      initial="hidden"
      animate={powered ? "visible" : "hidden"}
      style={{ transitionDelay: `${index * 0.05}s` }}
    >
      {/* ── Panel container ────────────────────────────────────────────── */}
      <div
        className="tron-panel project-module rounded-sm overflow-hidden"
        style={{ padding: "0" }}
        data-power={powered ? "on" : "off"}
      >
        {/* Power-on trace along the top and left edges, once */}
        <span className="panel-power" aria-hidden="true" />

        {/* Panel top bar: subsystem code and status */}
        <div
          className="flex items-center justify-between px-6 py-3 border-b"
          style={{ borderColor: "var(--glass-border)" }}
        >
          <span className="subsystem-label">{project.subsystem}</span>
          <span
            className="project-status flex items-center gap-1.5 font-mono text-xs px-2 py-0.5 rounded-sm"
            style={{ background: sc.bg, color: sc.text }}
          >
            <span
              className="status-dot w-1 h-1 rounded-full"
              style={{
                background: sc.dot,
                ...(project.status === "in development"
                  ? { animation: "pulse-dot 3s ease-in-out infinite", boxShadow: `0 0 4px ${sc.dot}` }
                  : {}),
              }}
            />
            {project.status}
          </span>
        </div>

        {/* Panel body: what it is, its credential, where to look, how it
            works, then the evidence. Depth waits behind the notes. */}
        <div className="px-6 pt-6 pb-8">
          <h3
            className="text-lg sm:text-xl font-medium tracking-tight mb-1.5"
            style={{ color: "var(--foreground)" }}
          >
            {project.title}
          </h3>
          <p className="text-[0.9375rem] leading-relaxed mb-4" style={{ color: "var(--foreground-muted)" }}>
            {project.tagline}
          </p>
          {project.built && (
            <p className="mb-4 text-sm leading-relaxed" style={{ color: "var(--foreground-muted)" }}>
              <span className="subsystem-label mr-1">What I built</span>{" "}
              {project.built}
            </p>
          )}

          {/* Credential: award or publication, one line each */}
          {project.award && (
            <p className="mb-2 flex items-start gap-2.5 text-sm leading-relaxed" style={{ color: "var(--foreground)" }}>
              <Trophy className="mt-[3px] h-3.5 w-3.5 shrink-0" style={{ color: "rgb(var(--mode-rgb))" }} />
              {project.award}
            </p>
          )}
          {project.publication && (
            <p className="mb-2 flex items-start gap-2.5 text-sm leading-relaxed" style={{ color: "var(--foreground)" }}>
              <BookOpen className="mt-[3px] h-3.5 w-3.5 shrink-0" style={{ color: "rgb(var(--mode-rgb))" }} />
              {project.publication}
            </p>
          )}

          <div className="mt-5">
            <ProjectActions project={project} notesOpen={showNotes} onNotes={openNotes} />
          </div>

          <p className="text-sm leading-relaxed mb-8" style={{ color: "var(--foreground-dim)" }}>
            {project.description}
          </p>

          {project.id === "sentinelsol" ? (
            <>
              <SentinelOperationalAssets inView={powered} />
              <IncidentReplay />
            </>
          ) : project.architecture ? (
            <ArchitectureReveal
              title={`${project.title} · Architecture`}
              flow="DATA FLOW"
              stages={project.architecture}
              metrics={project.metrics}
            />
          ) : null}

          {/* Engineering notes: problem, decisions, tradeoffs, lessons, failure modes */}
          {project.caseStudy && (
            <div
              className="mb-8"
              ref={notesRef}
              style={{ scrollMarginTop: "96px" }}
              data-cue={powered && notesReached ? "on" : undefined}
            >
              <button
                type="button"
                onClick={() => setShowNotes((v) => !v)}
                aria-expanded={showNotes}
                aria-controls={`notes-${project.id}`}
                className="disclosure-toggle"
              >
                <ChevronRight
                  className="h-3.5 w-3.5 shrink-0 transition-transform"
                  style={{ transform: showNotes ? "rotate(90deg)" : "none" }}
                />
                <span>Engineering notes</span>
                <span className="en-hint">problem · decisions · tradeoffs · lessons · failure modes</span>
              </button>
              <AnimatePresence initial={false}>
                {showNotes && (
                  <motion.div
                    id={`notes-${project.id}`}
                    key="notes"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.28, ease: ease.outSoft }}
                    style={{ overflow: "hidden" }}
                  >
                    <CaseStudyBody
                      cs={project.caseStudy}
                      tradeoffs={project.tradeoffs}
                      notes={project.id === "sentinelsol" ? sentinelNotes : undefined}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* Stack */}
          <div className="flex flex-wrap gap-2">
            {project.stack.map((tech) => (
              <span
                key={tech}
                className="stack-tag font-mono text-xs px-2 py-0.5 rounded-sm"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </div>
    </motion.article>
  )
}

export function Projects() {
  return (
    <section id="projects">
      {/* Section separator */}
      <SectionSep />

      <div className="py-24">
        <div className="max-w-5xl mx-auto px-6">
          <SectionHeading eyebrow="OBSERVE" title="Selected Projects" className="mb-12" />

          <div className="space-y-8">
            {projects.map((project, i) => (
              <ProjectPanel key={project.id} project={project} index={i} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
