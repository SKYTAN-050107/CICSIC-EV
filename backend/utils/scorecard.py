from __future__ import annotations

import math
import random
from typing import Dict

from utils.health_index import clamp


def _seed(cell_id: str) -> int:
    return sum(ord(ch) for ch in cell_id)


def derive_mock_inputs(cell_id: str, soh: float, cycle_index: int = 120) -> Dict:
    local = random.Random(_seed(cell_id))
    q0 = 1.10
    q_calc = clamp(q0 * soh + local.uniform(-0.01, 0.01), 0.6, q0)

    u_nominal = 3.70
    u_min = clamp(3.35 + local.uniform(0.0, 0.30), 3.2, 3.7)

    temp_max_limit = 50.0
    temp_std = clamp(1.0 + local.uniform(0.0, 8.0), 0.5, 12.0)

    e_in = 100.0
    e_out = clamp(92.0 + local.uniform(0.0, 7.0), 86.0, 100.0)

    cycle_life_ref = 800
    ir0 = 0.015
    ir_current = clamp(ir0 * (1.0 + (1.0 - soh) * 1.8 + local.uniform(0.0, 0.12)), ir0, 0.05)

    return {
        "q0": q0,
        "q_calc": q_calc,
        "u_nominal": u_nominal,
        "u_min": u_min,
        "temp_std": temp_std,
        "temp_max_limit": temp_max_limit,
        "e_out": e_out,
        "e_in": e_in,
        "cycle_index": cycle_index,
        "cycle_life_ref": cycle_life_ref,
        "ir0": ir0,
        "ir_current": ir_current,
    }


def compute_scorecard(cell_id: str, raw_inputs: Dict) -> Dict:
    q0 = max(raw_inputs["q0"], 1e-6)
    u_nominal = max(raw_inputs["u_nominal"], 1e-6)
    t_max = max(raw_inputs["temp_max_limit"], 1e-6)
    e_in = max(raw_inputs["e_in"], 1e-6)
    cycle_life_ref = max(int(raw_inputs["cycle_life_ref"]), 1)
    ir_current = max(raw_inputs["ir_current"], 1e-6)

    capacity_retention = clamp((raw_inputs["q_calc"] / q0) * 100.0, 0.0, 100.0)
    voltage_health = clamp(100.0 - abs((raw_inputs["u_min"] - u_nominal) / u_nominal) * 100.0, 0.0, 100.0)
    temp_stability = clamp(100.0 * math.exp(-raw_inputs["temp_std"] / t_max), 0.0, 100.0)
    efficiency = clamp((raw_inputs["e_out"] / e_in) * 100.0, 0.0, 100.0)
    cycle_health = clamp((1.0 - (raw_inputs["cycle_index"] / cycle_life_ref)) * 100.0, 0.0, 100.0)
    ir_health = clamp((raw_inputs["ir0"] / ir_current) * 100.0, 0.0, 100.0)

    soc_score = clamp(0.4 * capacity_retention + 0.3 * efficiency + 0.3 * voltage_health, 0.0, 100.0)
    soh_score = clamp(0.5 * capacity_retention + 0.2 * temp_stability + 0.15 * cycle_health + 0.15 * ir_health, 0.0, 100.0)

    if soh_score >= 90 and soc_score >= 90:
        tier = "Preferred"
    elif soh_score >= 80 and soc_score >= 80:
        tier = "Standard"
    elif soh_score >= 70 and soc_score >= 70:
        tier = "Conditional"
    else:
        tier = "High-Risk"

    return {
        "cell_id": cell_id,
        "soc_score": round(soc_score, 2),
        "soh_score": round(soh_score, 2),
        "factors": {
            "capacity_retention": round(capacity_retention, 2),
            "voltage_health": round(voltage_health, 2),
            "temp_stability": round(temp_stability, 2),
            "efficiency": round(efficiency, 2),
            "cycle_health": round(cycle_health, 2),
            "ir_health": round(ir_health, 2),
        },
        "raw_inputs": {
            "q0": round(raw_inputs["q0"], 4),
            "q_calc": round(raw_inputs["q_calc"], 4),
            "u_nominal": round(raw_inputs["u_nominal"], 4),
            "u_min": round(raw_inputs["u_min"], 4),
            "temp_std": round(raw_inputs["temp_std"], 4),
            "temp_max_limit": round(raw_inputs["temp_max_limit"], 4),
            "e_out": round(raw_inputs["e_out"], 4),
            "e_in": round(raw_inputs["e_in"], 4),
            "cycle_index": int(raw_inputs["cycle_index"]),
            "cycle_life_ref": int(raw_inputs["cycle_life_ref"]),
            "ir0": round(raw_inputs["ir0"], 6),
            "ir_current": round(raw_inputs["ir_current"], 6),
        },
        "recommended_policy_tier": tier,
        "maintenance_flag": bool(soh_score < 80 or capacity_retention < 80),
    }


def compute_insurance_quote(cell_id: str, scorecard: Dict) -> Dict:
    base_insured_amount = 50000.0
    tier = scorecard["recommended_policy_tier"]

    if tier == "Preferred":
        multiplier = 1.20
        premium_rate = 1.8
        notes = "Eligible for enhanced coverage and lowest risk premium band."
    elif tier == "Standard":
        multiplier = 1.0
        premium_rate = 2.6
        notes = "Standard coverage terms with regular premium band."
    elif tier == "Conditional":
        multiplier = 0.82
        premium_rate = 3.8
        notes = "Conditional cover advised; maintenance plan required."
    else:
        multiplier = 0.65
        premium_rate = 5.2
        notes = "High-risk profile; reduced insured amount recommended."

    recommended_amount = base_insured_amount * multiplier
    estimated_annual_premium = recommended_amount * (premium_rate / 100.0)

    return {
        "cell_id": cell_id,
        "policy_tier": tier,
        "base_insured_amount": round(base_insured_amount, 2),
        "recommended_insured_amount": round(recommended_amount, 2),
        "premium_rate_percent": round(premium_rate, 2),
        "estimated_annual_premium": round(estimated_annual_premium, 2),
        "notes": notes,
    }


def compute_insurance_packages(cell_id: str, scorecard: Dict) -> Dict:
    quote = compute_insurance_quote(cell_id, scorecard)
    base = quote["recommended_insured_amount"]

    packages = [
        {
            "package_code": "PKG-ESS",
            "package_name": "Essential Protect",
            "policy_tier": "Entry",
            "insured_amount": round(base * 0.85, 2),
            "premium_rate_percent": 2.1,
            "estimated_annual_premium": round(base * 0.85 * 0.021, 2),
            "coverage_summary": "Core battery fault and thermal incident cover.",
            "recommended": False,
        },
        {
            "package_code": "PKG-BAL",
            "package_name": "Balanced Care",
            "policy_tier": quote["policy_tier"],
            "insured_amount": round(base, 2),
            "premium_rate_percent": quote["premium_rate_percent"],
            "estimated_annual_premium": quote["estimated_annual_premium"],
            "coverage_summary": "Balanced coverage with predictive maintenance add-on.",
            "recommended": True,
        },
        {
            "package_code": "PKG-PRM",
            "package_name": "Premium Shield",
            "policy_tier": "Extended",
            "insured_amount": round(base * 1.2, 2),
            "premium_rate_percent": round(quote["premium_rate_percent"] + 0.9, 2),
            "estimated_annual_premium": round(base * 1.2 * ((quote["premium_rate_percent"] + 0.9) / 100.0), 2),
            "coverage_summary": "Extended replacement and roadside energy-loss support.",
            "recommended": False,
        },
    ]

    return {"cell_id": cell_id, "packages": packages}
