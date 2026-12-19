"use client"

import { MapPin, ArrowDown, Download, ExternalLink } from "lucide-react"
import Link from "next/link"
import { motion } from "framer-motion"
import { useEffect, useRef } from "react"
import {
  ease,
  heroItem,
  heroSequence,
  heroSubline,
  proofCell,
  proofIgnite,
  proofRail,
  proofText,
} from "@/lib/motion"
import { AVAILABILITY, BOOT } from "@/lib/constants"
import { bringGridOnline, useGridOnline, useLiveAttribute } from "@/lib/grid-runtime"
import { resumeHref } from "@/components/cv-section"
import { IdentityRing } from "@/components/identity-ring"

const proof = [
  { label: "AWARD · 2026", value: "Winner · Superteam Germany Solana Ideathon" },
  { label: "OPEN SOURCE", value: "SentinelSOL · Solana validator observability" },
  { label: "M.SC.", value: "Distributed Systems · RPTU Kaiserslautern" },
  { label: "PRODUCTION", value: "Sole DevOps owner · −27% AWS spend · $230→$168/mo" },
]

export function Landing() {
  // The hero waits for the Grid to come online: as the boot overlay fades on a
  // first visit, straight away on a repeat visit.
  const online = useGridOnline()
  const sectionRef = useRef<HTMLElement>(null)
  useLiveAttribute(sectionRef)

  // Safety net: never leave the hero dark if the boot hand-off is missed.
  useEffect(() => {
    const fallback = window.setTimeout(bringGridOnline, BOOT.totalMs + 2500)
    return () => window.clearTimeout(fallback)
  }, [])

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative min-h-[88vh] flex items-center overflow-hidden"
    >

      {/* ── Atmospheric grid overlay — masked out toward the bottom edge so
          it blends into the next section. A mask rather than an opaque fade
          band, which would cut across the perspective floor behind it. ── */}
      <div
        className="grid-overlay absolute inset-0 pointer-events-none"
        style={{
          opacity: 0.025,
          backgroundImage: `
            linear-gradient(rgba(var(--mode-rgb), 1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(var(--mode-rgb), 1) 1px, transparent 1px)
          `,
          backgroundSize: "64px 64px",
          maskImage: "linear-gradient(to bottom, #000 calc(100% - 8rem), transparent)",
          WebkitMaskImage: "linear-gradient(to bottom, #000 calc(100% - 8rem), transparent)",
        }}
      />

      {/* ── Left edge accent line — powers up top to bottom ────────────── */}
      <motion.div
        className="absolute left-0 top-0 bottom-0 w-px pointer-events-none origin-top"
        style={{
          background:
            "linear-gradient(to bottom, transparent 0%, rgba(var(--mode-rgb), 0.22) 30%, rgba(var(--mode-rgb), 0.34) 60%, transparent 100%)",
        }}
        initial={{ scaleY: 0, opacity: 0 }}
        animate={online ? { scaleY: 1, opacity: 1 } : undefined}
        transition={{ duration: 1.2, ease: ease.outSoft }}
      />

      <div className="relative max-w-5xl mx-auto px-6 pt-[4.5rem] md:pt-24 pb-12 w-full">


        {/* ── Main identity block: who, what, for whom, then the actions and
            the proof. Phones get a smaller headline so the status and the
            buttons still land on the first screen. ───────────────────── */}
        <motion.div
          className="hero-copy max-w-2xl"
          variants={heroSequence}
          initial="hidden"
          animate={online ? "visible" : "hidden"}
        >
          <motion.p
            variants={heroItem}
            className="font-mono text-xs mb-3 sm:mb-5 tracking-widest uppercase"
            style={{ color: "rgba(var(--mode-rgb), 0.8)" }}
          >
            Hamza Shaikh
          </motion.p>

          <motion.h1
            variants={heroItem}
            className="text-[1.5rem] sm:text-3xl md:text-4xl font-light leading-tight mb-4 sm:mb-6 text-balance"
            style={{
              color: "var(--foreground)",
              letterSpacing: "-0.01em",
              lineHeight: "1.25",
            }}
          >
            Site reliability and infrastructure engineer.
            <br />
            <motion.span variants={heroSubline} style={{ color: "var(--foreground-muted)", fontWeight: 300 }}>
              I keep production systems observable,
              {/* Phones wrap the line on their own; a forced break leaves "observable," stranded. */}
              <br className="hidden sm:inline" />{" "}
              quick to recover, and cheap to run.
            </motion.span>
          </motion.h1>

          <motion.p
            variants={heroItem}
            className="text-[0.8125rem] sm:text-sm leading-relaxed mb-5 sm:mb-6 max-w-xl"
            style={{ color: "var(--foreground-dim)" }}
          >
            In practice that&apos;s validator telemetry, Prometheus alerting, CI/CD,
            and the production cloud underneath them, usually with me as the only person on call.
          </motion.p>

          {/* ── Status: who this is for, straight after the pitch ───────── */}
          <motion.div variants={heroItem} className="mb-6 sm:mb-7 space-y-2 max-w-xl">
            <div className="flex items-start gap-3">
              {/* Pulse dot: pings once as the hero finishes coming online.
                  The signal path leaves from here. */}
              <span className="flex h-[1.375rem] w-3.5 shrink-0 items-center justify-center">
                <span
                  className="signal-dot w-1.5 h-1.5 rounded-full"
                  style={{
                    backgroundColor: "rgb(var(--mode-rgb))",
                    animation: "pulse-dot 3.5s ease-in-out infinite",
                    boxShadow: "0 0 6px rgba(var(--mode-rgb), 0.5)",
                  }}
                />
              </span>
              <p className="text-sm leading-[1.375rem]">
                <span style={{ color: "var(--foreground)" }}>{AVAILABILITY.roles}</span>
                <span
                  className="mt-0.5 block text-xs sm:text-[0.8125rem] leading-relaxed"
                  style={{ color: "var(--foreground-muted)" }}
                >
                  {AVAILABILITY.elsewhere}. {AVAILABILITY.authorisation}. {AVAILABILITY.blueCard}
                </span>
              </p>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--label)" }} />
              <span className="font-mono text-[0.6875rem] sm:text-xs sm:tracking-wider" style={{ color: "var(--foreground-dim)" }}>
                {/* Each place stays whole when the line wraps */}
                <span className="whitespace-nowrap">Kaiserslautern, DE</span> ·{" "}
                <span className="whitespace-nowrap">Dammam, KSA</span> ·{" "}
                <span className="whitespace-nowrap">Mumbai, IND</span>
              </span>
            </div>
          </motion.div>

          {/* ── Primary actions ───────────────────────────────────────────── */}
          <motion.div variants={heroItem} className="flex flex-wrap items-center gap-3 mb-8">
            <Link
              href="#projects"
              className="hero-cta hero-cta-primary cta-sheen inline-flex min-h-11 items-center gap-2 rounded-sm px-3.5 sm:px-4 py-2.5 font-mono text-xs uppercase tracking-[0.12em] sm:tracking-[0.14em]"
            >
              View Projects
              <ArrowDown className="h-3.5 w-3.5" />
            </Link>
            {/* Straight to the PDF: the same file and download attribute as
                the CV section, so a recruiter can grab it from the first screen.
                No prefetch: a file has no route payload, so Next's viewport
                prefetch of it only ever 404s. */}
            <Link
              href={resumeHref}
              download
              prefetch={false}
              className="hero-cta hero-cta-ghost inline-flex min-h-11 items-center gap-2 rounded-sm px-3.5 sm:px-4 py-2.5 font-mono text-xs uppercase tracking-[0.12em] sm:tracking-[0.14em]"
            >
              Download CV
              <Download className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="https://github.com/Raynzler"
              target="_blank"
              rel="noopener noreferrer"
              className="hero-cta hero-cta-ghost inline-flex min-h-11 items-center gap-2 rounded-sm px-3.5 sm:px-4 py-2.5 font-mono text-xs uppercase tracking-[0.12em] sm:tracking-[0.14em]"
            >
              GitHub
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </motion.div>

          {/* ── Proof rail: the evidence behind the pitch ─────────────────── */}
          <motion.div
            variants={proofRail}
            className="grid grid-cols-2 sm:grid-cols-4 gap-px rounded-sm overflow-hidden"
            style={{
              background: "rgba(var(--mode-rgb), 0.10)",
              border: "1px solid rgba(var(--mode-rgb), 0.10)",
            }}
          >
            {proof.map((item) => (
              <motion.div
                key={item.label}
                variants={proofCell}
                className="relative px-4 py-3"
                style={{ background: "var(--bg-panel)" }}
              >
                <motion.span className="proof-ignite" variants={proofIgnite} aria-hidden="true" />
                <motion.p variants={proofText} className="subsystem-label mb-1.5">
                  {item.label}
                </motion.p>
                <motion.p
                  variants={proofText}
                  className="text-xs leading-snug"
                  style={{ color: "var(--foreground)" }}
                >
                  {item.value}
                </motion.p>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        {/* ── Corner geometry — subtle TRON framing ─────────────────────── */}
        <div
          className="absolute bottom-12 right-6 pointer-events-none hidden md:block"
          aria-hidden="true"
        >
          {/* Top-left corner mark */}
          <svg width="24" height="24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <motion.path
              d="M1 24V1h23"
              stroke="rgba(var(--mode-rgb),0.18)"
              strokeWidth="1"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={online ? { pathLength: 1, opacity: 1 } : undefined}
              transition={{ duration: 0.8, delay: 0.4, ease: ease.outSoft }}
            />
          </svg>
        </div>

        {/* ── Identity ring — the hero's identity object, beside the text ── */}
        <IdentityRing />
      </div>
    </section>
  )
}
