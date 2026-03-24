from fastapi import APIRouter, UploadFile, File
import pandas as pd

from schemas.battery import (
    BatteryHistoryResponse,
    BatteryRiskResponse,
    BatteryScorecardResponse,
    FleetAlertsResponse,
    FleetSummaryResponse,
    InsurancePackagesResponse,
    InsuranceQuoteResponse,
    RiskBreakdown,
    UploadResponse,
)
from utils.health_index import score_to_tier
from utils.mock_data import mock_battery_history, mock_fleet_alerts, mock_fleet_summary
from utils.scorecard import (
    compute_insurance_packages,
    compute_insurance_quote,
    compute_scorecard,
    derive_mock_inputs,
)

router = APIRouter(tags=["battery"])


@router.get("/battery/{cell_id}", response_model=BatteryHistoryResponse)
def battery_history(cell_id: str) -> BatteryHistoryResponse:
    return BatteryHistoryResponse(**mock_battery_history(cell_id))


@router.get("/battery/{cell_id}/risk", response_model=BatteryRiskResponse)
def battery_risk(cell_id: str) -> BatteryRiskResponse:
    history = mock_battery_history(cell_id)
    latest_cycle = history["points"][-1].cycle_index if history["points"] else 1
    scorecard = compute_scorecard(cell_id, derive_mock_inputs(cell_id, history["SOH"], latest_cycle))
    risk_score = round(100 - (0.55 * scorecard["soh_score"] + 0.45 * scorecard["soc_score"]), 2)
    breakdown = RiskBreakdown(
        early_fade=round((100 - scorecard["factors"]["capacity_retention"]) * 0.5, 2),
        thermal_abuse=round((100 - scorecard["factors"]["temp_stability"]) * 0.35, 2),
        charge_aggressiveness=round((100 - scorecard["factors"]["efficiency"]) * 0.4, 2),
        ir_growth=round((100 - scorecard["factors"]["ir_health"]) * 0.35, 2),
    )
    return BatteryRiskResponse(
        cell_id=cell_id,
        risk_score=risk_score,
        tier=score_to_tier(risk_score),
        breakdown=breakdown,
    )


@router.get("/battery/{cell_id}/scorecard", response_model=BatteryScorecardResponse)
def battery_scorecard(cell_id: str) -> BatteryScorecardResponse:
    history = mock_battery_history(cell_id)
    latest_cycle = history["points"][-1].cycle_index if history["points"] else 1
    raw_inputs = derive_mock_inputs(cell_id, history["SOH"], latest_cycle)
    return BatteryScorecardResponse(**compute_scorecard(cell_id, raw_inputs))


@router.get("/battery/{cell_id}/insurance-quote", response_model=InsuranceQuoteResponse)
def battery_insurance_quote(cell_id: str) -> InsuranceQuoteResponse:
    history = mock_battery_history(cell_id)
    latest_cycle = history["points"][-1].cycle_index if history["points"] else 1
    raw_inputs = derive_mock_inputs(cell_id, history["SOH"], latest_cycle)
    scorecard = compute_scorecard(cell_id, raw_inputs)
    return InsuranceQuoteResponse(**compute_insurance_quote(cell_id, scorecard))


@router.get("/battery/{cell_id}/insurance-packages", response_model=InsurancePackagesResponse)
def battery_insurance_packages(cell_id: str) -> InsurancePackagesResponse:
    history = mock_battery_history(cell_id)
    latest_cycle = history["points"][-1].cycle_index if history["points"] else 1
    raw_inputs = derive_mock_inputs(cell_id, history["SOH"], latest_cycle)
    scorecard = compute_scorecard(cell_id, raw_inputs)
    return InsurancePackagesResponse(**compute_insurance_packages(cell_id, scorecard))


@router.get("/fleet/summary", response_model=FleetSummaryResponse)
def fleet_summary() -> FleetSummaryResponse:
    return FleetSummaryResponse(**mock_fleet_summary())


@router.get("/fleet/alerts", response_model=FleetAlertsResponse)
def fleet_alerts() -> FleetAlertsResponse:
    return FleetAlertsResponse(**mock_fleet_alerts())


@router.post("/upload", response_model=UploadResponse)
async def upload(file: UploadFile = File(...)) -> UploadResponse:
    required = ["cycle_index", "Q_discharge", "IR", "T_max", "T_avg", "charge_time"]
    rows = 0
    missing = required.copy()

    if file.filename and file.filename.lower().endswith(".csv"):
        content = await file.read()
        if content:
            df = pd.read_csv(pd.io.common.BytesIO(content))
            rows = len(df)
            missing = [c for c in required if c not in df.columns]

    return UploadResponse(
        message="Mock upload processed",
        rows_received=rows,
        missing_required_columns=missing,
    )
