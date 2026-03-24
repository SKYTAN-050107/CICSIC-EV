const wait = (ms = 180) => new Promise((r) => setTimeout(r, ms))

const seed = (text) => Array.from(text).reduce((sum, ch) => sum + ch.charCodeAt(0), 0)

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))

const mkHistory = (cellId) => {
  const s = seed(cellId)
  const points = Array.from({ length: 120 }, (_, idx) => {
    const cycle = idx + 1
    const base = 1 - idx * (0.0012 + ((s % 5) * 0.0001))
    const actual = Math.max(0.72, Number((base + Math.sin(idx / 9) * 0.002).toFixed(4)))
    const predicted = Math.max(0.7, Number((actual + Math.sin(idx / 11) * 0.004).toFixed(4)))
    return { cycle_index: cycle, SOH_actual: actual, SOH_predicted: predicted }
  })

  const SOH = points.at(-1)?.SOH_actual ?? 0.9
  const RUL = Math.max(80, Math.round((SOH - 0.7) * 1200))

  return { cell_id: cellId, points, SOH: Number(SOH.toFixed(4)), RUL }
}

const mkScorecard = (cellId) => {
  const history = mkHistory(cellId)
  const s = seed(cellId)
  const q0 = 1.1
  const q_calc = clamp(q0 * history.SOH + ((s % 5) - 2) * 0.002, 0.6, q0)
  const u_nominal = 3.7
  const u_min = clamp(3.35 + (s % 7) * 0.04, 3.2, 3.7)
  const temp_std = clamp(1 + (s % 9) * 0.8, 0.5, 12)
  const temp_max_limit = 50
  const e_in = 100
  const e_out = clamp(92 + (s % 8), 86, 100)
  const cycle_index = history.points.at(-1)?.cycle_index || 120
  const cycle_life_ref = 800
  const ir0 = 0.015
  const ir_current = clamp(ir0 * (1 + (1 - history.SOH) * 1.7), ir0, 0.05)

  const capacity_retention = clamp((q_calc / q0) * 100, 0, 100)
  const voltage_health = clamp(100 - Math.abs((u_min - u_nominal) / u_nominal) * 100, 0, 100)
  const temp_stability = clamp(100 * Math.exp(-temp_std / temp_max_limit), 0, 100)
  const efficiency = clamp((e_out / e_in) * 100, 0, 100)
  const cycle_health = clamp((1 - cycle_index / cycle_life_ref) * 100, 0, 100)
  const ir_health = clamp((ir0 / ir_current) * 100, 0, 100)

  const soc_score = clamp(0.4 * capacity_retention + 0.3 * efficiency + 0.3 * voltage_health, 0, 100)
  const soh_score = clamp(0.5 * capacity_retention + 0.2 * temp_stability + 0.15 * cycle_health + 0.15 * ir_health, 0, 100)

  const tier = soh_score >= 90 && soc_score >= 90
    ? 'Preferred'
    : soh_score >= 80 && soc_score >= 80
      ? 'Standard'
      : soh_score >= 70 && soc_score >= 70
        ? 'Conditional'
        : 'High-Risk'

  return {
    cell_id: cellId,
    soc_score: Number(soc_score.toFixed(2)),
    soh_score: Number(soh_score.toFixed(2)),
    factors: {
      capacity_retention: Number(capacity_retention.toFixed(2)),
      voltage_health: Number(voltage_health.toFixed(2)),
      temp_stability: Number(temp_stability.toFixed(2)),
      efficiency: Number(efficiency.toFixed(2)),
      cycle_health: Number(cycle_health.toFixed(2)),
      ir_health: Number(ir_health.toFixed(2)),
    },
    raw_inputs: { q0, q_calc, u_nominal, u_min, temp_std, temp_max_limit, e_out, e_in, cycle_index, cycle_life_ref, ir0, ir_current },
    recommended_policy_tier: tier,
    maintenance_flag: soh_score < 80 || capacity_retention < 80,
  }
}

const mkInsuranceQuote = (cellId) => {
  const scorecard = mkScorecard(cellId)
  const base = 50000
  let multiplier = 1
  let premium = 2.6
  let notes = 'Standard coverage terms with regular premium band.'

  if (scorecard.recommended_policy_tier === 'Preferred') {
    multiplier = 1.2
    premium = 1.8
    notes = 'Eligible for enhanced coverage and lowest risk premium band.'
  } else if (scorecard.recommended_policy_tier === 'Conditional') {
    multiplier = 0.82
    premium = 3.8
    notes = 'Conditional cover advised; maintenance plan required.'
  } else if (scorecard.recommended_policy_tier === 'High-Risk') {
    multiplier = 0.65
    premium = 5.2
    notes = 'High-risk profile; reduced insured amount recommended.'
  }

  const amount = base * multiplier
  return {
    cell_id: cellId,
    policy_tier: scorecard.recommended_policy_tier,
    base_insured_amount: base,
    recommended_insured_amount: Number(amount.toFixed(2)),
    premium_rate_percent: premium,
    estimated_annual_premium: Number((amount * (premium / 100)).toFixed(2)),
    notes,
  }
}

const mkInsurancePackages = (cellId) => {
  const quote = mkInsuranceQuote(cellId)
  const base = quote.recommended_insured_amount
  return {
    cell_id: cellId,
    packages: [
      {
        package_code: 'PKG-ESS',
        package_name: 'Essential Protect',
        policy_tier: 'Entry',
        insured_amount: Number((base * 0.85).toFixed(2)),
        premium_rate_percent: 2.1,
        estimated_annual_premium: Number((base * 0.85 * 0.021).toFixed(2)),
        coverage_summary: 'Core battery fault and thermal incident cover.',
        recommended: false,
      },
      {
        package_code: 'PKG-BAL',
        package_name: 'Balanced Care',
        policy_tier: quote.policy_tier,
        insured_amount: base,
        premium_rate_percent: quote.premium_rate_percent,
        estimated_annual_premium: quote.estimated_annual_premium,
        coverage_summary: 'Balanced coverage with predictive maintenance add-on.',
        recommended: true,
      },
      {
        package_code: 'PKG-PRM',
        package_name: 'Premium Shield',
        policy_tier: 'Extended',
        insured_amount: Number((base * 1.2).toFixed(2)),
        premium_rate_percent: Number((quote.premium_rate_percent + 0.9).toFixed(2)),
        estimated_annual_premium: Number((base * 1.2 * ((quote.premium_rate_percent + 0.9) / 100)).toFixed(2)),
        coverage_summary: 'Extended replacement and roadside energy-loss support.',
        recommended: false,
      },
    ],
  }
}

const mkAlert = (idx) => {
  const soh = Number((0.76 + (idx % 6) * 0.025).toFixed(3))
  return {
    cell_id: `b${String(idx + 1).padStart(3, '0')}`,
    soh,
    rul: 110 + idx * 12,
    severity: soh < 0.82 ? 'high' : 'medium',
  }
}

export const mockApi = {
  async health() {
    await wait()
    return { status: 'ok', mode: 'mock' }
  },

  async getFleetSummary() {
    await wait()
    return {
      total_batteries: 362,
      avg_soh: 0.907,
      avg_rul: 286.3,
      active_alerts: 19,
    }
  },

  async getFleetAlerts() {
    await wait()
    return { alerts: Array.from({ length: 10 }, (_, i) => mkAlert(i)) }
  },

  async getBattery(cellId) {
    await wait()
    return mkHistory(cellId)
  },

  async getBatteryRisk(cellId) {
    await wait()
    const history = mkHistory(cellId)
    const risk = Number(((1 - history.SOH) * 105).toFixed(2))
    return {
      cell_id: cellId,
      risk_score: risk,
      tier: risk < 25 ? 'Low' : risk < 50 ? 'Medium' : risk < 75 ? 'High' : 'Reject',
      breakdown: {
        early_fade: Number((risk * 0.36).toFixed(2)),
        thermal_abuse: Number((risk * 0.2).toFixed(2)),
        charge_aggressiveness: Number((risk * 0.24).toFixed(2)),
        ir_growth: Number((risk * 0.2).toFixed(2)),
      },
    }
  },

  async getBatteryScorecard(cellId) {
    await wait()
    return mkScorecard(cellId)
  },

  async getInsuranceQuote(cellId) {
    await wait()
    return mkInsuranceQuote(cellId)
  },

  async getInsurancePackages(cellId) {
    await wait()
    return mkInsurancePackages(cellId)
  },

  async getMetrics() {
    await wait()
    return {
      rmse_soh: 0.021,
      mae_soh: 0.014,
      rmse_rul: 47.8,
      r2_rul: 0.91,
      model_version: 'mock-v1',
    }
  },

  async predictBatch(payload) {
    await wait()
    const results = (payload?.cells || []).map((cell, index) => {
      const q0 = cell.cycles?.[0]?.Q_discharge ?? 1
      const qn = cell.cycles?.at(-1)?.Q_discharge ?? q0 * 0.95
      const soh = Math.max(0.68, Math.min(1.02, Number((qn / q0).toFixed(4))))
      const rul = Math.max(60, Math.round(560 - (1 - soh) * 840 - index * 11))
      return {
        cell_id: cell.cell_id,
        SOH: soh,
        RUL: rul,
        RUL_p10: Math.max(0, rul - 40),
        RUL_p90: rul + 40,
        risk_score: Number(((1 - soh) * 120).toFixed(2)),
        early_fade_flag: soh < 0.88,
        thermal_abuse_flag: (cell.cycles || []).some((c) => (c.T_max ?? 0) > 45),
        predicted_EOL_cycle: (cell.cycles?.at(-1)?.cycle_index ?? 200) + rul,
        model_version: 'mock-v1',
      }
    })
    return { results }
  },

  async uploadCsv(file) {
    await wait()
    return {
      message: file ? `Mock upload accepted: ${file.name}` : 'Mock upload accepted',
      rows_received: file ? 120 : 0,
      missing_required_columns: [],
    }
  },
}
