from __future__ import annotations

from typing import Dict, List

from schemas.battery import CycleInput
from utils.health_index import clamp


def mock_predict_from_cycles(cell_id: str, cycles: List[CycleInput]) -> Dict:
    if not cycles:
        soh = 0.95
        rul = 320
        thermal_abuse_flag = False
    else:
        first_q = max(cycles[0].Q_discharge, 1e-6)
        last_q = cycles[-1].Q_discharge
        soh = clamp(last_q / first_q, 0.5, 1.05)
        cycle_idx = cycles[-1].cycle_index
        rul = max(25, int((1.0 - soh) * -850 + 520 - (cycle_idx * 0.25)))
        thermal_abuse_flag = any((c.T_max or 0) > 45 for c in cycles)

    early_fade_flag = soh < 0.88
    risk_score = clamp((1 - soh) * 120 + (20 if thermal_abuse_flag else 0), 0, 100)

    return {
        "cell_id": cell_id,
        "SOH": round(float(soh), 4),
        "RUL": int(rul),
        "RUL_p10": int(max(0, rul - 40)),
        "RUL_p90": int(rul + 40),
        "risk_score": round(float(risk_score), 2),
        "early_fade_flag": bool(early_fade_flag),
        "thermal_abuse_flag": bool(thermal_abuse_flag),
        "predicted_EOL_cycle": int((cycles[-1].cycle_index if cycles else 200) + rul),
        "model_version": "mock-v1",
    }
