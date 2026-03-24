import { useNavigate } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'

const METRICS = [
  { label: 'State of Charge', value: 87, unit: '%', color: '#00e5a0' },
  { label: 'State of Health', value: 94, unit: '%', color: '#00b8ff' },
  { label: 'Cycle Age', value: 312, unit: 'cycles', color: '#ff6b35' },
  { label: 'Thermal Stability', value: 98, unit: '%', color: '#a78bfa' },
]

const STEPS = [
  {
    num: '01',
    title: 'Connect EV Input Stream',
    desc: 'Unlock telemetry and insurance workflows from your EV data pipeline.',
    icon: '⚡',
  },
  {
    num: '02',
    title: 'Compute Battery Scorecard',
    desc: 'Generate explainable SoC and SoH composition from 5 battery factors.',
    icon: '🔬',
  },
  {
    num: '03',
    title: 'Apply Insurance Logic',
    desc: 'Produce policy tier, insured amount, and premium estimate instantly.',
    icon: '🛡️',
  },
]

const FEATURES = [
  {
    title: 'Battery Scorecards',
    tag: 'CORE OUTPUT',
    desc: 'Transparent SoC / SoH factors from capacity, voltage, thermal stability, cycle age, and IR health.',
    accent: '#00e5a0',
  },
  {
    title: 'Insurance Decisioning',
    tag: 'RISK ENGINE',
    desc: 'Recommend policy tier and annual premium based on connected EV risk profile.',
    accent: '#00b8ff',
  },
  {
    title: 'Fleet Operations',
    tag: 'MONITORING',
    desc: 'Track alerts, model KPIs, battery details, and prediction outputs in one workflow.',
    accent: '#ff6b35',
  },
  {
    title: 'Mock-First, API-Ready',
    tag: 'AVAILABILITY',
    desc: 'Works immediately with synthetic data. Switches to live backend when available.',
    accent: '#a78bfa',
  },
]

function AnimatedBar({ value, color, delay = 0 }) {
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const t = setTimeout(() => setWidth(value), 600 + delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return (
    <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: 4, height: 6, overflow: 'hidden' }}>
      <div
        style={{
          height: '100%',
          width: `${width}%`,
          background: color,
          borderRadius: 4,
          transition: 'width 1.2s cubic-bezier(0.16, 1, 0.3, 1)',
          boxShadow: `0 0 12px ${color}88`,
        }}
      />
    </div>
  )
}

function CountUp({ target, duration = 1500, delay = 0 }) {
  const [val, setVal] = useState(0)
  useEffect(() => {
    const t = setTimeout(() => {
      const start = Date.now()
      const frame = () => {
        const elapsed = Date.now() - start
        const progress = Math.min(elapsed / duration, 1)
        const ease = 1 - Math.pow(1 - progress, 3)
        setVal(Math.round(ease * target))
        if (progress < 1) requestAnimationFrame(frame)
      }
      requestAnimationFrame(frame)
    }, delay)
    return () => clearTimeout(t)
  }, [target, duration, delay])
  return val
}

function BatteryCell({ charge, active }) {
  return (
    <div
      style={{
        width: 28,
        height: 48,
        border: `1.5px solid ${active ? '#00e5a0' : 'rgba(255,255,255,0.15)'}`,
        borderRadius: 4,
        overflow: 'hidden',
        position: 'relative',
        transition: 'border-color 0.4s',
      }}
    >
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: `${charge}%`,
          background: active
            ? `linear-gradient(to top, #00e5a0, #00b8ff)`
            : 'rgba(255,255,255,0.1)',
          transition: 'height 1s cubic-bezier(0.16,1,0.3,1)',
          boxShadow: active ? '0 0 8px #00e5a088' : 'none',
        }}
      />
    </div>
  )
}

const INSURANCE_METRICS = [
  { label: 'Driver Risk Score', value: 12, unit: '/100', color: '#00e5a0' },
  { label: 'Premium Savings', value: 450, unit: '$/yr', color: '#00b8ff' },
  { label: 'Claims Probability', value: 2.4, unit: '%', color: '#ff6b35' },
  { label: 'Policy Coverage', value: 100, unit: '%', color: '#a78bfa' },
]

export default function LandingPage() {
  const navigate = useNavigate()
  const [hovered, setHovered] = useState(null)
  const [activeTab, setActiveTab] = useState('analytics')
  const [activeStep, setActiveStep] = useState(0)
  const [batteryAnimated, setBatteryAnimated] = useState(false)

  useEffect(() => {
    // Reset animation trigger when switching tabs
    setBatteryAnimated(false)
    const t = setTimeout(() => setBatteryAnimated(true), 400)
    return () => clearTimeout(t)
  }, [activeTab])

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep(s => (s + 1) % STEPS.length)
    }, 2800)
    return () => clearInterval(interval)
  }, [])

  const cells = [92, 87, 94, 78, 88, 95, 83, 91]
  const currentMetrics = activeTab === 'analytics' ? METRICS : INSURANCE_METRICS

  return (
    <div style={styles.shell}>
      {/* Background grid */}
      <div style={styles.gridBg} />
      <div style={styles.gradientOrb1} />
      <div style={styles.gradientOrb2} />

      {/* Nav */}
      <nav style={styles.nav}>
        <div style={styles.navLogo}>
          <span style={styles.logoDot} />
          <span style={styles.logoText}>EV<strong>IQ</strong></span>
        </div>
        <div style={styles.navLinks}>
          <span 
            style={{...styles.navLink, color: activeTab === 'analytics' ? '#00e5a0' : 'rgba(255,255,255,0.5)'}} 
            onClick={() => setActiveTab('analytics')}
          >
            Analytics
          </span>
          <span 
            style={{...styles.navLink, color: activeTab === 'insurance' ? '#00b8ff' : 'rgba(255,255,255,0.5)'}} 
            onClick={() => setActiveTab('insurance')}
          >
            Insurance
          </span>
        </div>
        <button style={styles.navCta} onClick={() => navigate('/login')}>
          Get Access
        </button>
      </nav>

      <main style={styles.main}>
        {/* Hero */}
        <section style={styles.hero}>
          <div style={styles.heroContent}>
            <div style={styles.badge}>
              <span style={styles.badgeDot} />
              {activeTab === 'analytics' ? 'SECURING YOUR ELECTRIC VEHICLE' : 'SMART INSURANCE POLICIES'}
            </div>
            
            {activeTab === 'analytics' ? (
              <>
                <h1 style={styles.heroTitle}>
                  Battery Health
                  <br />
                  <span style={styles.heroAccent}>Intelligence</span>
                  <br />
                  at Scale
                </h1>
                <p style={styles.heroDesc}>
                  Join thousands of users in our app that contribute to a total impact of safer batteries and optimized fleets.
                  Scorecard-driven battery risk visibility for operations.
                </p>
              </>
            ) : (
              <>
                <h1 style={styles.heroTitle}>
                  Decide your EV
                  <br />
                  <span style={{...styles.heroAccent, background: 'linear-gradient(90deg, #00b8ff, #a78bfa)'}}>Insurance Policy</span>
                  <br />
                  by Metrics
                </h1>
                <p style={styles.heroDesc}>
                  Decide your electric vehicle insurance policy by organized and reasonable metrics.
                  Fair premiums based on actual battery health and driving data.
                </p>
              </>
            )}

            <div style={styles.heroCtas}>
              <button
                style={{
                  ...styles.btnPrimary,
                  background: activeTab === 'analytics' 
                    ? 'linear-gradient(135deg, #00e5a0, #00c47a)' 
                    : 'linear-gradient(135deg, #00b8ff, #0091ff)',
                  transform: hovered === 'open' ? 'translateY(-2px)' : 'none',
                  boxShadow: hovered === 'open' ? '0 8px 32px #00e5a044' : '0 0 0 transparent',
                }}
                onMouseEnter={() => setHovered('open')}
                onMouseLeave={() => setHovered(null)}
                onClick={() => navigate('/login')}
              >
                Open Login →
              </button>
              <button
                style={{
                  ...styles.btnGhost,
                  transform: hovered === 'demo' ? 'translateY(-2px)' : 'none',
                }}
                onMouseEnter={() => setHovered('demo')}
                onMouseLeave={() => setHovered(null)}
                onClick={() => navigate('/login')}
              >
                Explore Demo
              </button>
            </div>
          </div>

          {/* Live metrics panel */}
          <div style={styles.heroVisual}>
            <div style={styles.metricsCard}>
              <div style={styles.metricsHeader}>
                <span style={styles.metricsTitle}>
                  {activeTab === 'analytics' ? 'Live Battery Profile' : 'Policy Risk Assessment'}
                </span>
                <span style={{...styles.livePulse, color: activeTab === 'analytics' ? '#00e5a0' : '#00b8ff'}}>● ACTIVE</span>
              </div>

              {/* Battery cells visualization or Graph placeholder */}
              {activeTab === 'analytics' ? (
                <div style={styles.cellsRow}>
                  {cells.map((c, i) => (
                    <BatteryCell key={i} charge={batteryAnimated ? c : 0} active={i < 6} />
                  ))}
                </div>
              ) : (
                <div style={{height: '60px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '20px', gap: '8px'}}>
                   {/* Mock Bar Graph for Insurance */}
                   {[40, 65, 30, 85, 55, 90, 45, 70].map((h, i) => (
                     <div key={i} style={{
                       width: '100%', 
                       height: batteryAnimated ? `${h}%` : '0%', 
                       background: `linear-gradient(to top, #00b8ff, rgba(0, 184, 255, 0.2))`,
                       borderRadius: '4px',
                       transition: `height 0.8s cubic-bezier(0.16, 1, 0.3, 1) ${i * 0.1}s`
                     }} />
                   ))}
                </div>
              )}

              {/* Metrics */}
              <div style={styles.metricsList}>
                {currentMetrics.map((m, i) => (
                  <div key={m.label} style={styles.metricRow}>
                    <div style={styles.metricLabelRow}>
                      <span style={styles.metricLabel}>{m.label}</span>
                      <span style={{ color: m.color, fontWeight: 700, fontSize: '0.85rem' }}>
                        <CountUp target={m.value} delay={i * 200} />
                        {m.unit}
                      </span>
                    </div>
                    <AnimatedBar value={activeTab === 'analytics' ? m.value : (m.value > 100 ? 100 : m.value * 2)} color={m.color} delay={i * 150} />
                  </div>
                ))}
              </div>

              <div style={styles.scoreRow}>
                <div style={styles.scorePill}>
                  <span style={{ fontSize: '0.65rem', opacity: 0.6 }}>RISK TIER</span>
                  <span style={{ color: '#00e5a0', fontWeight: 800, fontSize: '1rem' }}>LOW</span>
                </div>
                <div style={styles.scorePill}>
                  <span style={{ fontSize: '0.65rem', opacity: 0.6 }}>PREMIUM EST.</span>
                  <span style={{ color: '#00b8ff', fontWeight: 800, fontSize: '1rem' }}>$420/yr</span>
                </div>
                <div style={styles.scorePill}>
                  <span style={{ fontSize: '0.65rem', opacity: 0.6 }}>INSURED</span>
                  <span style={{ color: '#a78bfa', fontWeight: 800, fontSize: '1rem' }}>$38K</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stats strip */}
        <div style={styles.statsStrip}>
          {[
            { n: 99, suffix: '%', label: 'Uptime SLA' },
            { n: 5, suffix: 'ms', label: 'Avg. Latency' },
            { n: 12, suffix: 'M+', label: 'Battery Records' },
            { n: 340, suffix: '+', label: 'Fleet Operators' },
          ].map((s, i) => (
            <div key={s.label} style={styles.statItem}>
              <span style={styles.statNum}>
                <CountUp target={s.n} delay={800 + i * 150} />
                {s.suffix}
              </span>
              <span style={styles.statLabel}>{s.label}</span>
            </div>
          ))}
        </div>

        {/* Feature cards */}
        <section style={styles.section}>
          <div style={styles.sectionLabel}>CAPABILITIES</div>
          <h2 style={styles.sectionTitle}>Everything you need to assess battery risk</h2>
          <div style={styles.featureGrid}>
            {FEATURES.map((f, i) => (
              <div
                key={f.title}
                style={{
                  ...styles.featureCard,
                  borderColor: hovered === `feat-${i}` ? f.accent : 'rgba(255,255,255,0.08)',
                  transform: hovered === `feat-${i}` ? 'translateY(-4px)' : 'none',
                  background: hovered === `feat-${i}`
                    ? `linear-gradient(135deg, rgba(255,255,255,0.05), rgba(0,0,0,0.2))`
                    : 'rgba(255,255,255,0.03)',
                }}
                onMouseEnter={() => setHovered(`feat-${i}`)}
                onMouseLeave={() => setHovered(null)}
              >
                <span style={{ ...styles.featureTag, color: f.accent, borderColor: `${f.accent}44` }}>
                  {f.tag}
                </span>
                <h3 style={styles.featureTitle}>{f.title}</h3>
                <p style={styles.featureDesc}>{f.desc}</p>
                <div style={{ ...styles.featureAccentBar, background: f.accent }} />
              </div>
            ))}
          </div>
        </section>

        {/* How it works — animated steps */}
        <section style={styles.section}>
          <div style={styles.sectionLabel}>WORKFLOW</div>
          <h2 style={styles.sectionTitle}>How it works</h2>
          <div style={styles.stepsLayout}>
            <div style={styles.stepsList}>
              {STEPS.map((s, i) => (
                <div
                  key={s.num}
                  style={{
                    ...styles.stepItem,
                    borderColor: activeStep === i ? '#00e5a0' : 'rgba(255,255,255,0.08)',
                    background: activeStep === i ? 'rgba(0,229,160,0.06)' : 'rgba(255,255,255,0.02)',
                    cursor: 'pointer',
                  }}
                  onClick={() => setActiveStep(i)}
                >
                  <div style={{ ...styles.stepNum, color: activeStep === i ? '#00e5a0' : 'rgba(255,255,255,0.3)' }}>
                    {s.num}
                  </div>
                  <div>
                    <div style={styles.stepTitle}>{s.icon} {s.title}</div>
                    <div style={styles.stepDesc}>{s.desc}</div>
                  </div>
                  {activeStep === i && <div style={styles.stepActive} />}
                </div>
              ))}
            </div>
            <div style={styles.stepVisual}>
              <div style={styles.stepVisualInner}>
                <div style={styles.stepBigNum}>{STEPS[activeStep].num}</div>
                <div style={styles.stepBigIcon}>{STEPS[activeStep].icon}</div>
                <div style={styles.stepBigTitle}>{STEPS[activeStep].title}</div>
                <div style={styles.stepBigDesc}>{STEPS[activeStep].desc}</div>
                <div style={styles.stepProgress}>
                  {STEPS.map((_, i) => (
                    <div
                      key={i}
                      style={{
                        width: activeStep === i ? 24 : 8,
                        height: 4,
                        borderRadius: 2,
                        background: activeStep === i ? '#00e5a0' : 'rgba(255,255,255,0.2)',
                        transition: 'all 0.4s',
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section style={styles.ctaSection}>
          <div style={styles.ctaGlow} />
          <h2 style={styles.ctaTitle}>Ready to assess your fleet?</h2>
          <p style={styles.ctaDesc}>Start with synthetic data today. Connect your live backend when ready.</p>
          <div style={styles.heroCtas}>
            <button style={styles.btnPrimary} onClick={() => navigate('/login')}>
              Start Free →
            </button>
            <button style={styles.btnGhost} onClick={() => navigate('/login')}>
              View Demo
            </button>
          </div>
        </section>
      </main>
    </div>
  )
}

const styles = {
  shell: {
    minHeight: '100vh',
    background: '#080d12',
    color: '#e8edf2',
    fontFamily: "'DM Sans', 'Sora', system-ui, sans-serif",
    position: 'relative',
    overflow: 'hidden',
  },
  gridBg: {
    position: 'fixed',
    inset: 0,
    backgroundImage: `
      linear-gradient(rgba(0,229,160,0.03) 1px, transparent 1px),
      linear-gradient(90deg, rgba(0,229,160,0.03) 1px, transparent 1px)
    `,
    backgroundSize: '48px 48px',
    pointerEvents: 'none',
    zIndex: 0,
  },
  gradientOrb1: {
    position: 'fixed',
    top: -200,
    right: -200,
    width: 600,
    height: 600,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(0,184,255,0.08) 0%, transparent 70%)',
    pointerEvents: 'none',
    zIndex: 0,
  },
  gradientOrb2: {
    position: 'fixed',
    bottom: -300,
    left: -200,
    width: 700,
    height: 700,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(0,229,160,0.06) 0%, transparent 70%)',
    pointerEvents: 'none',
    zIndex: 0,
  },
  nav: {
    position: 'relative',
    zIndex: 10,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '20px 48px',
    borderBottom: '1px solid rgba(255,255,255,0.06)',
    backdropFilter: 'blur(12px)',
    background: 'rgba(8,13,18,0.8)',
    position: 'sticky',
    top: 0,
  },
  navLogo: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  logoDot: {
    display: 'inline-block',
    width: 8,
    height: 8,
    borderRadius: '50%',
    background: '#00e5a0',
    boxShadow: '0 0 8px #00e5a0',
  },
  logoText: {
    fontSize: '1.2rem',
    letterSpacing: '-0.02em',
    color: '#e8edf2',
  },
  navLinks: {
    display: 'flex',
    gap: 32,
  },
  navLink: {
    fontSize: '0.85rem',
    color: 'rgba(255,255,255,0.5)',
    cursor: 'pointer',
    letterSpacing: '0.04em',
    transition: 'color 0.2s',
  },
  navCta: {
    background: 'transparent',
    border: '1px solid rgba(0,229,160,0.4)',
    color: '#00e5a0',
    padding: '8px 20px',
    borderRadius: 6,
    fontSize: '0.85rem',
    cursor: 'pointer',
    letterSpacing: '0.04em',
    transition: 'all 0.2s',
  },
  main: {
    position: 'relative',
    zIndex: 1,
    maxWidth: 1200,
    margin: '0 auto',
    padding: '0 32px 80px',
  },
  hero: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 64,
    alignItems: 'center',
    paddingTop: 80,
    paddingBottom: 80,
  },
  heroContent: {},
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    fontSize: '0.7rem',
    letterSpacing: '0.12em',
    color: '#00e5a0',
    background: 'rgba(0,229,160,0.1)',
    border: '1px solid rgba(0,229,160,0.2)',
    padding: '5px 12px',
    borderRadius: 100,
    marginBottom: 24,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: '50%',
    background: '#00e5a0',
    boxShadow: '0 0 6px #00e5a0',
    animation: 'pulse 2s infinite',
  },
  heroTitle: {
    fontSize: 'clamp(2.4rem, 4vw, 3.6rem)',
    fontWeight: 800,
    lineHeight: 1.05,
    letterSpacing: '-0.04em',
    margin: '0 0 20px',
    color: '#f0f4f8',
  },
  heroAccent: {
    background: 'linear-gradient(90deg, #00e5a0, #00b8ff)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  heroDesc: {
    fontSize: '1rem',
    color: 'rgba(255,255,255,0.5)',
    lineHeight: 1.7,
    maxWidth: 440,
    margin: '0 0 32px',
  },
  heroCtas: {
    display: 'flex',
    gap: 12,
    flexWrap: 'wrap',
  },
  btnPrimary: {
    background: 'linear-gradient(135deg, #00e5a0, #00c47a)',
    color: '#080d12',
    border: 'none',
    padding: '14px 28px',
    borderRadius: 8,
    fontSize: '0.9rem',
    fontWeight: 700,
    cursor: 'pointer',
    letterSpacing: '0.02em',
    transition: 'all 0.25s cubic-bezier(0.16,1,0.3,1)',
  },
  btnGhost: {
    background: 'transparent',
    color: 'rgba(255,255,255,0.7)',
    border: '1px solid rgba(255,255,255,0.15)',
    padding: '14px 28px',
    borderRadius: 8,
    fontSize: '0.9rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.25s',
  },
  heroVisual: {
    display: 'flex',
    justifyContent: 'center',
  },
  metricsCard: {
    width: '100%',
    maxWidth: 400,
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 16,
    padding: 24,
    backdropFilter: 'blur(20px)',
    boxShadow: '0 24px 64px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.08)',
  },
  metricsHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  metricsTitle: {
    fontSize: '0.8rem',
    fontWeight: 600,
    letterSpacing: '0.06em',
    color: 'rgba(255,255,255,0.6)',
    textTransform: 'uppercase',
  },
  livePulse: {
    fontSize: '0.65rem',
    color: '#00e5a0',
    letterSpacing: '0.08em',
    animation: 'pulse 1.5s infinite',
  },
  cellsRow: {
    display: 'flex',
    gap: 6,
    justifyContent: 'center',
    marginBottom: 20,
    padding: '12px 0',
    borderBottom: '1px solid rgba(255,255,255,0.06)',
  },
  metricsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 14,
    marginBottom: 20,
  },
  metricRow: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  metricLabelRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: '0.75rem',
    color: 'rgba(255,255,255,0.5)',
  },
  scoreRow: {
    display: 'flex',
    gap: 8,
    paddingTop: 16,
    borderTop: '1px solid rgba(255,255,255,0.06)',
  },
  scorePill: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 2,
    background: 'rgba(255,255,255,0.04)',
    borderRadius: 8,
    padding: '10px 8px',
  },
  statsStrip: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    borderRadius: 12,
    border: '1px solid rgba(255,255,255,0.08)',
    overflow: 'hidden',
    marginBottom: 80,
  },
  statItem: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '28px 16px',
    borderRight: '1px solid rgba(255,255,255,0.06)',
    background: 'rgba(255,255,255,0.02)',
  },
  statNum: {
    fontSize: '2rem',
    fontWeight: 800,
    letterSpacing: '-0.04em',
    background: 'linear-gradient(135deg, #e8edf2, rgba(255,255,255,0.5))',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    lineHeight: 1,
    marginBottom: 6,
  },
  statLabel: {
    fontSize: '0.72rem',
    color: 'rgba(255,255,255,0.4)',
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
  },
  section: {
    marginBottom: 80,
  },
  sectionLabel: {
    fontSize: '0.7rem',
    letterSpacing: '0.14em',
    color: '#00e5a0',
    marginBottom: 10,
    fontWeight: 600,
  },
  sectionTitle: {
    fontSize: 'clamp(1.6rem, 2.5vw, 2.2rem)',
    fontWeight: 800,
    letterSpacing: '-0.03em',
    color: '#f0f4f8',
    margin: '0 0 40px',
    maxWidth: 500,
  },
  featureGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: 16,
  },
  featureCard: {
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 12,
    padding: 28,
    position: 'relative',
    overflow: 'hidden',
    cursor: 'default',
    transition: 'all 0.3s cubic-bezier(0.16,1,0.3,1)',
  },
  featureTag: {
    display: 'inline-block',
    fontSize: '0.65rem',
    letterSpacing: '0.1em',
    fontWeight: 700,
    border: '1px solid',
    borderRadius: 4,
    padding: '2px 8px',
    marginBottom: 14,
  },
  featureTitle: {
    fontSize: '1.1rem',
    fontWeight: 700,
    letterSpacing: '-0.02em',
    margin: '0 0 10px',
    color: '#f0f4f8',
  },
  featureDesc: {
    fontSize: '0.85rem',
    color: 'rgba(255,255,255,0.5)',
    lineHeight: 1.7,
    margin: 0,
  },
  featureAccentBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    opacity: 0.6,
  },
  stepsLayout: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 32,
    alignItems: 'start',
  },
  stepsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  stepItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 16,
    padding: 20,
    borderRadius: 10,
    border: '1px solid',
    position: 'relative',
    cursor: 'pointer',
    transition: 'all 0.3s',
    overflow: 'hidden',
  },
  stepNum: {
    fontSize: '1.1rem',
    fontWeight: 800,
    letterSpacing: '-0.04em',
    minWidth: 32,
    transition: 'color 0.3s',
  },
  stepTitle: {
    fontSize: '0.9rem',
    fontWeight: 700,
    marginBottom: 4,
    color: '#f0f4f8',
  },
  stepDesc: {
    fontSize: '0.8rem',
    color: 'rgba(255,255,255,0.45)',
    lineHeight: 1.6,
  },
  stepActive: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
    background: '#00e5a0',
    borderRadius: '0 2px 2px 0',
    boxShadow: '0 0 10px #00e5a0',
  },
  stepVisual: {
    position: 'sticky',
    top: 88,
  },
  stepVisualInner: {
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 16,
    padding: 40,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 12,
    minHeight: 260,
    transition: 'all 0.4s',
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06)',
  },
  stepBigNum: {
    fontSize: '3.5rem',
    fontWeight: 900,
    color: 'rgba(0,229,160,0.15)',
    lineHeight: 1,
    letterSpacing: '-0.04em',
  },
  stepBigIcon: {
    fontSize: '2rem',
    marginTop: -10,
  },
  stepBigTitle: {
    fontSize: '1.2rem',
    fontWeight: 800,
    color: '#f0f4f8',
    letterSpacing: '-0.02em',
  },
  stepBigDesc: {
    fontSize: '0.9rem',
    color: 'rgba(255,255,255,0.5)',
    lineHeight: 1.7,
  },
  stepProgress: {
    display: 'flex',
    gap: 6,
    marginTop: 'auto',
    paddingTop: 16,
  },
  ctaSection: {
    textAlign: 'center',
    padding: '80px 32px',
    position: 'relative',
    borderRadius: 20,
    border: '1px solid rgba(0,229,160,0.1)',
    background: 'rgba(0,229,160,0.03)',
    overflow: 'hidden',
  },
  ctaGlow: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 400,
    height: 200,
    background: 'radial-gradient(ellipse, rgba(0,229,160,0.1) 0%, transparent 70%)',
    pointerEvents: 'none',
  },
  ctaTitle: {
    fontSize: 'clamp(1.8rem, 3vw, 2.8rem)',
    fontWeight: 800,
    letterSpacing: '-0.04em',
    margin: '0 0 16px',
    color: '#f0f4f8',
  },
  ctaDesc: {
    fontSize: '1rem',
    color: 'rgba(255,255,255,0.5)',
    marginBottom: 32,
  },
}