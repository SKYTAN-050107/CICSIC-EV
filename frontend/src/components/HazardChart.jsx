import { useEffect, useState } from 'react'

const LABELS = {
  early_fade: 'Capacity Fade Patterns',
  thermal_abuse: 'Thermal Stress Events',
  charge_aggressiveness: 'High-Rate Charging Impact',
  ir_growth: 'Internal Resistance Rise',
}

const COLORS = {
  early_fade: '#00e5a0',
  thermal_abuse: '#ff6b35',
  charge_aggressiveness: '#00b8ff',
  ir_growth: '#a78bfa',
}

export default function HazardChart({ breakdown }) {
  const [mounted, setMounted] = useState(false)
  
  useEffect(() => {
    // Trigger animation after mount
    const t = setTimeout(() => setMounted(true), 100)
    return () => clearTimeout(t)
  }, [])

  if (!breakdown) return null

  // Calculate total to normalize bars if needed, or just use values directly if they are comparable.
  // Based on mockApi, they are parts of the risk score.
  // Let's find the max value to scale the bars relative to the highest factor.
  const maxValue = Math.max(...Object.values(breakdown), 1)

  return (
    <div className="card">
      <h3 style={{ marginTop: 0, marginBottom: '20px' }}>Risk Factor Breakdown</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {Object.entries(breakdown).map(([key, value], i) => (
          <div key={key}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '0.9rem' }}>
              <span style={{ color: 'rgba(255,255,255,0.8)' }}>
                {LABELS[key] || key}
              </span>
              <span style={{ fontWeight: 700, color: COLORS[key] || '#fff' }}>
                {value}
              </span>
            </div>
            
            <div style={{ 
              height: '8px', 
              background: 'rgba(255,255,255,0.06)', 
              borderRadius: '4px',
              overflow: 'hidden' 
            }}>
              <div 
                style={{
                  height: '100%',
                  width: mounted ? `${(value / maxValue) * 100}%` : '0%',
                  background: COLORS[key] || '#ccc',
                  borderRadius: '4px',
                  transition: `width 1s cubic-bezier(0.16, 1, 0.3, 1) ${i * 0.1}s`,
                  boxShadow: `0 0 12px ${COLORS[key]}66` 
                }}
              />
            </div>
            {/* Optional description or context per item if we had it */}
          </div>
        ))}
      </div>
    </div>
  )
}
