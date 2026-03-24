import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const ROLES = [
  {
    id: 'Fleet Operator',
    icon: '🚛',
    tag: 'OPERATIONS',
    note: 'Monitor battery telemetry, run predictions, and manage fleet operations.',
    accent: '#00e5a0',
    features: ['Battery SoC / SoH Scorecards', 'Fleet Alert Dashboard', 'Prediction Models'],
  },
  {
    id: 'Insurance Enterprise',
    icon: '🛡️',
    tag: 'RISK ENGINE',
    note: 'Connect EV input and evaluate scorecard-driven insurance policy decisions.',
    accent: '#00b8ff',
    features: ['Policy Tier Engine', 'Premium Estimator', 'Risk Scorecard Export'],
  },
]

function FloatingParticle({ delay, x, size }) {
  return (
    <div
      style={{
        position: 'absolute',
        left: `${x}%`,
        bottom: '-10px',
        width: size,
        height: size,
        borderRadius: '50%',
        background: 'rgba(0,229,160,0.15)',
        animation: `floatUp ${3 + Math.random() * 4}s ${delay}s infinite linear`,
        pointerEvents: 'none',
      }}
    />
  )
}

export default function Login() {
  const [email, setEmail] = useState('demo@example.com')
  const [password, setPassword] = useState('password')
  const [role, setRole] = useState('Fleet Operator')
  const [showPassword, setShowPassword] = useState(false)
  const [focused, setFocused] = useState(null)
  const [loading, setLoading] = useState(false)
  const [shake, setShake] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [backHover, setBackHover] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const activeRole = ROLES.find(r => r.id === role)

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 50)
    return () => clearTimeout(t)
  }, [])

  const onSubmit = (e) => {
    e.preventDefault()
    if (!email || !password) {
      setShake(true)
      setTimeout(() => setShake(false), 500)
      return
    }
    setLoading(true)
    setTimeout(() => {
      login(role)
      navigate(role === 'Insurance Enterprise' ? '/connect-vehicle' : '/dashboard')
    }, 1200)
  }

  const particles = Array.from({ length: 12 }, (_, i) => ({
    delay: i * 0.6,
    x: (i * 8.3) + Math.random() * 5,
    size: 2 + Math.random() * 4,
  }))

  return (
    <div style={s.shell}>
      <style>{`
        @keyframes floatUp {
          0% { transform: translateY(0) scale(1); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 0.4; }
          100% { transform: translateY(-100vh) scale(0.3); opacity: 0; }
        }
        @keyframes shake {
          0%,100% { transform: translateX(0); }
          20% { transform: translateX(-8px); }
          40% { transform: translateX(8px); }
          60% { transform: translateX(-5px); }
          80% { transform: translateX(5px); }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse {
          0%,100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
        @keyframes scanline {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(400px); }
        }
      `}</style>

      {/* Grid background */}
      <div style={s.gridBg} />
      <div style={s.orb1} />
      <div style={s.orb2} />

      {/* Particles */}
      <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
        {particles.map((p, i) => <FloatingParticle key={i} {...p} />)}
      </div>

      <main style={s.main}>
        {/* Left panel — role context */}
        <div
          style={{
            ...s.leftPanel,
            opacity: mounted ? 1 : 0,
            transform: mounted ? 'translateX(0)' : 'translateX(-24px)',
            transition: 'all 0.7s cubic-bezier(0.16,1,0.3,1)',
          }}
        >
          <div style={s.brand}>
            <span style={s.brandDot} />
            <span style={s.brandName}>EV<strong>IQ</strong></span>
          </div>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div style={s.panelLabel}>ACTIVE ROLE</div>
            <div
              style={{
                ...s.roleDisplay,
                borderColor: `${activeRole.accent}33`,
                background: `${activeRole.accent}08`,
                transition: 'all 0.4s',
              }}
            >
              <div style={{ fontSize: '2.4rem', marginBottom: 8 }}>{activeRole.icon}</div>
              <div style={{ ...s.roleDisplayTag, color: activeRole.accent }}>{activeRole.tag}</div>
              <div style={s.roleDisplayTitle}>{activeRole.id}</div>
              <p style={s.roleDisplayNote}>{activeRole.note}</p>

              <div style={s.featureList}>
                {activeRole.features.map((f, i) => (
                  <div
                    key={f}
                    style={{
                      ...s.featureItem,
                      animationDelay: `${i * 0.1}s`,
                      animation: 'fadeSlideUp 0.4s ease forwards',
                    }}
                  >
                    <span style={{ ...s.featureDot, background: activeRole.accent }} />
                    {f}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right panel — login form */}
        <div
          style={{
            ...s.formPanel,
            opacity: mounted ? 1 : 0,
            transform: mounted ? 'translateY(0)' : 'translateY(24px)',
            transition: 'all 0.7s 0.15s cubic-bezier(0.16,1,0.3,1)',
            animation: shake ? 'shake 0.5s ease' : 'none',
          }}
        >
          {/* Scanline effect */}
          <div style={s.scanline} />

          <div style={s.formHeader}>
            <button
              type="button"
              style={{
                ...s.backBtn,
                background: `linear-gradient(135deg, ${activeRole.accent}, ${activeRole.accent}cc)`,
                transform: backHover ? 'translateY(-2px)' : 'none',
                boxShadow: backHover ? `0 8px 32px ${activeRole.accent}44` : '0 0 0 transparent',
              }}
              onMouseEnter={() => setBackHover(true)}
              onMouseLeave={() => setBackHover(false)}
              onClick={() => navigate('/')}
            >
              ← Back
            </button>
            <h1 style={s.formTitle}>Sign In</h1>
            <p style={s.formSub}>EV Battery Health Intelligence</p>
          </div>

          {/* Role toggle */}
          <div style={s.roleToggleWrap}>
            <div style={s.roleToggleLabel}>Login as</div>
            <div style={s.roleToggle}>
              {ROLES.map(r => (
                <button
                  key={r.id}
                  type="button"
                  style={{
                    ...s.roleToggleBtn,
                    color: role === r.id ? '#080d12' : 'rgba(255,255,255,0.5)',
                    background: role === r.id ? r.accent : 'transparent',
                    boxShadow: role === r.id ? `0 0 16px ${r.accent}44` : 'none',
                    transition: 'all 0.3s cubic-bezier(0.16,1,0.3,1)',
                  }}
                  onClick={() => setRole(r.id)}
                >
                  {r.icon} {r.id}
                </button>
              ))}
            </div>
          </div>

          {/* Form */}
          <form style={s.form} onSubmit={onSubmit}>
            {/* Email */}
            <div style={s.fieldWrap}>
              <label style={s.label} htmlFor="login-email">Email</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="login-email"
                  style={{
                    ...s.input,
                    borderColor: focused === 'email'
                      ? activeRole.accent
                      : 'rgba(255,255,255,0.1)',
                    boxShadow: focused === 'email'
                      ? `0 0 0 3px ${activeRole.accent}22`
                      : 'none',
                    transition: 'all 0.25s',
                  }}
                  placeholder="demo@example.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  onFocus={() => setFocused('email')}
                  onBlur={() => setFocused(null)}
                  autoComplete="email"
                />
                <span style={{ ...s.inputIcon, opacity: focused === 'email' ? 1 : 0.3 }}>✉</span>
              </div>
            </div>

            {/* Password */}
            <div style={s.fieldWrap}>
              <label style={s.label} htmlFor="login-password">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="login-password"
                  style={{
                    ...s.input,
                    borderColor: focused === 'pass'
                      ? activeRole.accent
                      : 'rgba(255,255,255,0.1)',
                    boxShadow: focused === 'pass'
                      ? `0 0 0 3px ${activeRole.accent}22`
                      : 'none',
                    paddingRight: 60,
                    transition: 'all 0.25s',
                  }}
                  placeholder="••••••••"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  onFocus={() => setFocused('pass')}
                  onBlur={() => setFocused(null)}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  style={s.toggleBtn}
                  onClick={() => setShowPassword(v => !v)}
                  tabIndex={-1}
                >
                  {showPassword ? '🙈' : '👁'}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              style={{
                ...s.submitBtn,
                background: loading
                  ? 'rgba(255,255,255,0.08)'
                  : `linear-gradient(135deg, ${activeRole.accent}, ${activeRole.accent}cc)`,
                color: loading ? 'rgba(255,255,255,0.5)' : '#080d12',
                boxShadow: loading ? 'none' : `0 4px 24px ${activeRole.accent}44`,
                cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'all 0.3s',
              }}
            >
              {loading ? (
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                  <span style={s.spinner} />
                  Authenticating…
                </span>
              ) : (
                `Sign In as ${activeRole.id} →`
              )}
            </button>
          </form>

          {/* Demo note */}
          <div style={s.demoNote}>
            <div style={s.demoNoteTitle}>⚡ Demo Mode Active</div>
            <p style={s.demoNoteText}>
              Any email / password works. Role selection controls which workspace opens after sign-in.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}

const s = {
  shell: {
    minHeight: '100vh',
    background: '#080d12',
    color: '#e8edf2',
    fontFamily: "'DM Sans', 'Sora', system-ui, sans-serif",
    display: 'flex',
    alignItems: 'stretch',
    position: 'relative',
    overflow: 'hidden',
  },
  gridBg: {
    position: 'fixed',
    inset: 0,
    backgroundImage: `
      linear-gradient(rgba(0,229,160,0.025) 1px, transparent 1px),
      linear-gradient(90deg, rgba(0,229,160,0.025) 1px, transparent 1px)
    `,
    backgroundSize: '48px 48px',
    pointerEvents: 'none',
    zIndex: 0,
  },
  orb1: {
    position: 'fixed',
    top: -200,
    left: -200,
    width: 600,
    height: 600,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(0,229,160,0.07) 0%, transparent 70%)',
    pointerEvents: 'none',
    zIndex: 0,
  },
  orb2: {
    position: 'fixed',
    bottom: -200,
    right: -100,
    width: 500,
    height: 500,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(0,184,255,0.06) 0%, transparent 70%)',
    pointerEvents: 'none',
    zIndex: 0,
  },
  main: {
    position: 'relative',
    zIndex: 1,
    width: '100%',
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    minHeight: '100vh',
  },
  leftPanel: {
    display: 'flex',
    flexDirection: 'column',
    padding: '40px 48px',
    borderRight: '1px solid rgba(255,255,255,0.06)',
    background: 'rgba(0,0,0,0.2)',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    marginBottom: 0,
  },
  brandDot: {
    display: 'inline-block',
    width: 8,
    height: 8,
    borderRadius: '50%',
    background: '#00e5a0',
    boxShadow: '0 0 8px #00e5a0',
    animation: 'pulse 2s infinite',
  },
  brandName: {
    fontSize: '1.2rem',
    letterSpacing: '-0.02em',
    color: '#e8edf2',
  },
  panelLabel: {
    fontSize: '0.65rem',
    letterSpacing: '0.14em',
    color: 'rgba(255,255,255,0.35)',
    fontWeight: 600,
    marginBottom: 16,
  },
  roleDisplay: {
    border: '1px solid',
    borderRadius: 14,
    padding: 28,
  },
  roleDisplayTag: {
    fontSize: '0.65rem',
    letterSpacing: '0.12em',
    fontWeight: 700,
    marginBottom: 6,
  },
  roleDisplayTitle: {
    fontSize: '1.4rem',
    fontWeight: 800,
    letterSpacing: '-0.03em',
    color: '#f0f4f8',
    marginBottom: 10,
  },
  roleDisplayNote: {
    fontSize: '0.82rem',
    color: 'rgba(255,255,255,0.45)',
    lineHeight: 1.7,
    margin: '0 0 20px',
  },
  featureList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  featureItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    fontSize: '0.8rem',
    color: 'rgba(255,255,255,0.6)',
  },
  featureDot: {
    width: 6,
    height: 6,
    borderRadius: '50%',
    flexShrink: 0,
  },
  panelFooter: {
    marginTop: 'auto',
  },
  secureTag: {
    fontSize: '0.7rem',
    color: 'rgba(255,255,255,0.3)',
    letterSpacing: '0.06em',
  },
  formPanel: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    padding: '60px 64px',
    position: 'relative',
    overflow: 'hidden',
  },
  scanline: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    background: 'linear-gradient(90deg, transparent, rgba(0,229,160,0.15), transparent)',
    animation: 'scanline 6s linear infinite',
    pointerEvents: 'none',
  },
  formHeader: {
    position: 'relative',
    paddingTop: 36,
    marginBottom: 32,
  },
  backBtn: {
    position: 'absolute',
    top: 0,
    right: 0,
    border: '1px solid rgba(255,255,255,0.2)',
    background: 'linear-gradient(135deg, #00e5a0, #00c47a)',
    color: '#080d12',
    borderRadius: 8,
    padding: '10px 14px',
    fontSize: '0.8rem',
    fontWeight: 700,
    letterSpacing: '0.02em',
    cursor: 'pointer',
    transition: 'all 0.25s cubic-bezier(0.16,1,0.3,1)',
  },
  formTitle: {
    fontSize: '2.4rem',
    fontWeight: 900,
    letterSpacing: '-0.05em',
    color: '#f0f4f8',
    margin: '0 0 6px',
  },
  formSub: {
    fontSize: '0.85rem',
    color: 'rgba(255,255,255,0.4)',
    margin: 0,
  },
  roleToggleWrap: {
    marginBottom: 28,
  },
  roleToggleLabel: {
    fontSize: '0.72rem',
    color: 'rgba(255,255,255,0.4)',
    letterSpacing: '0.08em',
    marginBottom: 8,
  },
  roleToggle: {
    display: 'flex',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 10,
    padding: 4,
    gap: 4,
  },
  roleToggleBtn: {
    flex: 1,
    padding: '10px 12px',
    border: 'none',
    borderRadius: 7,
    fontSize: '0.8rem',
    fontWeight: 600,
    cursor: 'pointer',
    letterSpacing: '0.01em',
    fontFamily: 'inherit',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
    marginBottom: 24,
  },
  fieldWrap: {
    display: 'flex',
    flexDirection: 'column',
    gap: 7,
  },
  label: {
    fontSize: '0.75rem',
    fontWeight: 600,
    letterSpacing: '0.06em',
    color: 'rgba(255,255,255,0.5)',
    textTransform: 'uppercase',
  },
  input: {
    width: '100%',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid',
    borderRadius: 8,
    padding: '13px 42px 13px 14px',
    fontSize: '0.9rem',
    color: '#e8edf2',
    outline: 'none',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
  },
  inputIcon: {
    position: 'absolute',
    right: 14,
    top: '50%',
    transform: 'translateY(-50%)',
    fontSize: '0.9rem',
    transition: 'opacity 0.2s',
    pointerEvents: 'none',
  },
  toggleBtn: {
    position: 'absolute',
    right: 10,
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '1rem',
    padding: 4,
    lineHeight: 1,
  },
  submitBtn: {
    width: '100%',
    padding: '15px',
    border: 'none',
    borderRadius: 10,
    fontSize: '0.9rem',
    fontWeight: 700,
    letterSpacing: '0.02em',
    fontFamily: 'inherit',
    marginTop: 4,
  },
  spinner: {
    display: 'inline-block',
    width: 16,
    height: 16,
    border: '2px solid rgba(255,255,255,0.2)',
    borderTopColor: 'rgba(255,255,255,0.8)',
    borderRadius: '50%',
    animation: 'spin 0.7s linear infinite',
  },
  demoNote: {
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: 10,
    padding: '16px 18px',
  },
  demoNoteTitle: {
    fontSize: '0.78rem',
    fontWeight: 700,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 6,
    letterSpacing: '0.04em',
  },
  demoNoteText: {
    fontSize: '0.78rem',
    color: 'rgba(255,255,255,0.35)',
    lineHeight: 1.6,
    margin: 0,
  },
}