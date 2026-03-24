from __future__ import annotations

from typing import Dict, List
import random

from schemas.battery import BatteryHistoryPoint, FleetAlert

_rng = random.Random(42)


def _cell_seed(cell_id: str) -> int:
    return sum(ord(ch) for ch in cell_id)


def mock_battery_history(cell_id: str) -> Dict:
    seed = _cell_seed(cell_id)
    local = random.Random(seed)
    total_cycles = 420 + (seed % 260)
    rul = 150 + (seed % 220)
    start_soh = 1.0
    end_soh = max(0.72, 1.0 - (total_cycles / 4000))

    points: List[BatteryHistoryPoint] = []
    for cycle in range(1, 121):
        frac = cycle / 120
        soh_actual = start_soh - (start_soh - end_soh) * frac + local.uniform(-0.003, 0.003)
        soh_pred = soh_actual + local.uniform(-0.008, 0.008)
        points.append(
            BatteryHistoryPoint(
                cycle_index=cycle,
                SOH_actual=round(soh_actual, 4),
                SOH_predicted=round(soh_pred, 4),
            )
        )

    latest_soh = points[-1].SOH_actual if points else 0.9
    return {
        "cell_id": cell_id,
        "points": points,
        "RUL": rul,
        "SOH": round(latest_soh, 4),
    }


def mock_fleet_summary() -> Dict:
    return {
        "total_batteries": 362,
        "avg_soh": 0.907,
        "avg_rul": 286.3,
        "active_alerts": 19,
    }


def mock_fleet_alerts() -> Dict:
    alerts: List[FleetAlert] = []
    for i in range(1, 11):
        alerts.append(
            FleetAlert(
                cell_id=f"b{i:03d}",
                soh=round(0.75 + _rng.random() * 0.12, 3),
                rul=120 + _rng.randint(0, 120),
                severity="high" if i <= 4 else "medium",
            )
        )
    return {"alerts": alerts}


def mock_metrics() -> Dict:
    return {
        "rmse_soh": 0.021,
        "mae_soh": 0.014,
        "rmse_rul": 47.8,
        "r2_rul": 0.91,
        "model_version": "mock-v1",
    }
